/**
 * Único ponto de saída HTTP em claro para as impressoras. A app fala com elas
 * por IP privado (LAN, Tailscale) e o `network_security_config` deixa passar
 * cleartext para qualquer host — por isso a garantia tem de estar aqui: nada
 * sai para fora da rede privada, nem por redireccionamento.
 *
 * PONYTAIL: o `fetch` do React Native é `whatwg-fetch` sobre o XHR nativo e
 * ignora `redirect: 'manual'` (verificado no código do RN 0.79: o polyfill não
 * lê essa opção e o OkHttp segue por omissão). Por isso, em Android, os
 * pedidos vão pelo módulo nativo `HttpLocal` (HttpURLConnection com
 * instanceFollowRedirects=false) e o salto é decidido em JS. O caminho
 * `fetch` abaixo fica só como recurso fora do Android: continua **por
 * verificar** em aparelho real.
 *
 * O corpo da resposta atravessa a ponte como texto — chega para JSON, G-code
 * e mensagens de erro, que é tudo o que os chamadores lêem. Descargas
 * binárias grandes com progresso (transferir.ts, snapshot, renomear) não
 * passam por aqui; ver docs/seguranca.md.
 */

/** RFC1918 + loopback + CGNAT do Tailscale (100.64.0.0/10) + nomes locais. */
export const hostPrivado = (endereco: string): boolean => {
  const semEsquema = endereco.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '');
  const autoridade = semEsquema.split(/[/?#]/)[0];
  // Sem o userinfo: `http://192.168.1.1@exemplo.com/` é exemplo.com.
  const hostPorta = autoridade.slice(autoridade.lastIndexOf('@') + 1);
  const host = (
    hostPorta.startsWith('[')
      ? hostPorta.slice(1, hostPorta.indexOf(']'))
      : hostPorta.split(':')[0]
  ).toLowerCase();
  if (
    host === 'localhost' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.ts.net')
  ) {
    return true;
  }
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!m) return false;
  const octetos = m.slice(1).map(Number);
  if (octetos.some(o => o > 255)) return false;
  const [a, b] = octetos;
  return (
    a === 127 ||
    a === 10 ||
    (a === 192 && b === 168) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 100 && b >= 64 && b <= 127)
  );
};

/** Destino de um redireccionamento continua dentro da rede privada? */
export const destinoPermitido = (
  atual: string,
  localizacao: string
): boolean => {
  try {
    return hostPrivado(new URL(localizacao, atual).toString());
  } catch {
    return false;
  }
};

export const SALTO_MAX = 3;

interface ParteMultipart {
  nome: string;
  valor?: string;
  uri?: string;
  nomeFicheiro?: string;
  tipo?: string;
}

interface RespostaNativa {
  status: number;
  location?: string | null;
  headers?: Record<string, string>;
  body?: string;
}

interface ModuloNativo {
  pedir?: (
    url: string,
    metodo: string,
    cabecalhos: Record<string, string>,
    corpoTexto: string | null,
    partes: ParteMultipart[] | null,
    tempoLimiteMs: number
  ) => Promise<RespostaNativa>;
  pedirJson?: (url: string, tempoLimiteMs: number) => Promise<RespostaNativa>;
}

const moduloNativo = (): ModuloNativo | undefined => {
  // `require` preguiçoso: importar 'react-native' no topo quebra o Jest (ESM).
  try {
    return require('react-native').NativeModules?.HttpLocal;
  } catch {
    return undefined;
  }
};

const cabecalhosDe = (init: RequestInit): Record<string, string> => {
  const saida: Record<string, string> = {};
  const h = init.headers as
    | Record<string, string>
    | [string, string][]
    | { forEach?: (cb: (valor: string, nome: string) => void) => void }
    | undefined;
  if (!h) return saida;
  if (Array.isArray(h)) {
    h.forEach(([nome, valor]) => {
      saida[nome] = valor;
    });
  } else if (typeof h.forEach === 'function') {
    h.forEach((valor, nome) => {
      saida[nome] = valor;
    });
  } else {
    Object.assign(saida, h);
  }
  return saida;
};

/**
 * O FormData do React Native guarda as partes em `_parts`:
 * `[nome, texto]` ou `[nome, { uri, name, type }]`. É essa forma que o
 * módulo nativo sabe escrever em multipart sem carregar o ficheiro em JS.
 */
const partesDe = (corpo: unknown): ParteMultipart[] | null => {
  const partes = (corpo as { _parts?: unknown })?._parts;
  if (!Array.isArray(partes)) return null;
  return partes.map(parte => {
    const [nome, valor] = parte as [string, unknown];
    if (typeof valor === 'string') return { nome, valor };
    const ficheiro = valor as { uri: string; name?: string; type?: string };
    return {
      nome,
      uri: ficheiro.uri,
      nomeFicheiro: ficheiro.name,
      tipo: ficheiro.type,
    };
  });
};

/** Resposta mínima com a forma que os chamadores usam de um `Response`. */
const respostaDe = (nativa: RespostaNativa): Response => {
  const cabecalhos = new Map<string, string>();
  Object.entries(nativa.headers ?? {}).forEach(([nome, valor]) => {
    cabecalhos.set(nome.toLowerCase(), valor);
  });
  if (nativa.location && !cabecalhos.has('location')) {
    cabecalhos.set('location', nativa.location);
  }
  const corpo = nativa.body ?? '';
  return {
    ok: nativa.status >= 200 && nativa.status < 300,
    status: nativa.status,
    headers: {
      get: (nome: string) => cabecalhos.get(nome.toLowerCase()) ?? null,
    },
    text: async () => corpo,
    json: async () => JSON.parse(corpo || 'null'),
  } as unknown as Response;
};

const ehRedireccionamento = (estado: number) => estado >= 300 && estado < 400;

const pedirComFetch = async (
  url: string,
  metodo: string,
  cabecalhos: Record<string, string>,
  corpo: unknown,
  tempoLimite: number
): Promise<Response> => {
  const controlador = tempoLimite > 0 ? new AbortController() : null;
  const relogio = controlador
    ? setTimeout(() => controlador.abort(), tempoLimite)
    : null;
  try {
    return await fetch(url, {
      method: metodo,
      headers: cabecalhos,
      body: corpo as BodyInit | undefined,
      redirect: 'manual',
      signal: controlador?.signal,
    });
  } finally {
    if (relogio) clearTimeout(relogio);
  }
};

/**
 * Pedido com prazo e sem sair da rede privada. Segue redireccionamentos à mão
 * (até [SALTO_MAX]) e recusa os que apontem para fora. `tempoLimite <= 0`
 * significa sem prazo (consola: um script pode demorar minutos).
 * Um `signal` já abortado é respeitado; abortar a meio não cancela o pedido
 * nativo — o prazo é quem o limita.
 */
export const pedirLocal = async (
  url: string,
  init: RequestInit = {},
  tempoLimite = 4000
): Promise<Response> => {
  if (init.signal?.aborted) {
    const erro = new Error('AbortError');
    erro.name = 'AbortError';
    throw erro;
  }
  let metodo = (init.method ?? 'GET').toUpperCase();
  let corpo: unknown = init.body ?? undefined;
  const cabecalhos = cabecalhosDe(init);
  const nativo = moduloNativo();

  let atual = url;
  for (let salto = 0; salto <= SALTO_MAX; salto += 1) {
    if (!hostPrivado(atual)) throw new Error('host_fora_da_rede');

    let resposta: Response;
    if (nativo?.pedir) {
      const partes = corpo === undefined ? null : partesDe(corpo);
      if (corpo !== undefined && typeof corpo !== 'string' && !partes) {
        throw new Error('corpo_nao_suportado');
      }
      resposta = respostaDe(
        await nativo.pedir(
          atual,
          metodo,
          cabecalhos,
          typeof corpo === 'string' ? corpo : null,
          partes,
          tempoLimite
        )
      );
    } else if (nativo?.pedirJson && metodo === 'GET' && corpo === undefined) {
      // Binário antigo, só com o GET de JSON do AFC.
      resposta = respostaDe(await nativo.pedirJson(atual, tempoLimite));
    } else {
      resposta = await pedirComFetch(
        atual,
        metodo,
        cabecalhos,
        corpo,
        tempoLimite
      );
    }

    if (!ehRedireccionamento(resposta.status)) return resposta;
    const localizacao = resposta.headers.get('location');
    if (!localizacao) {
      // Sem destino não há salto a decidir: devolve o 3xx como o fetch faria
      // com redirect manual, excepto no JSON (ver pedirJsonLocal).
      return resposta;
    }
    if (salto === SALTO_MAX) throw new Error('demasiados_redireccionamentos');
    if (!destinoPermitido(atual, localizacao)) {
      throw new Error('redirect_fora_da_rede');
    }
    // Como o fetch: 303 (e 301/302 sobre POST) repete como GET sem corpo;
    // 307/308 mantêm método e corpo.
    if (
      resposta.status === 303 ||
      ((resposta.status === 301 || resposta.status === 302) &&
        metodo === 'POST')
    ) {
      metodo = 'GET';
      corpo = undefined;
      delete cabecalhos['Content-Type'];
      delete cabecalhos['content-type'];
    }
    atual = new URL(localizacao, atual).toString();
  }
  throw new Error('demasiados_redireccionamentos');
};

export const pedirJsonLocal = async (
  url: string,
  tempoLimite = 4000
): Promise<any> => {
  const resposta = await pedirLocal(url, {}, tempoLimite);
  if (ehRedireccionamento(resposta.status)) {
    // pedirLocal só devolve um 3xx quando ele não traz Location.
    throw new Error('redirect_sem_destino');
  }
  return resposta.json();
};
