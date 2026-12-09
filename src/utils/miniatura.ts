import { log } from './log';
import { pedirLocal } from './httpLocal';

/**
 * Miniaturas de um .gcode.
 *
 * A impressora serve uma PNG 144x144 em /thumbnail/<nome>.png — é a imagem
 * gerada pelo slicer, a mesma que a interface oficial mostra.
 *
 * Quando não existe (404 em ficheiros antigos), o próprio .gcode traz a
 * miniatura embutida no cabeçalho:
 *
 *   ; THUMBNAIL_BLOCK_START
 *   ; thumbnail begin 144x144 3092
 *   ; iVBORw0KGgo...
 *   ; thumbnail end
 *
 * Basta ler os primeiros 256 KiB do ficheiro. O servidor responde 416 quando
 * o intervalo pedido é maior que o ficheiro (ficheiros pequenos), por isso há
 * uma segunda tentativa sem Range.
 */

const baseDoNome = (nome: string) => nome.split('/').pop() ?? nome;

export const urlMiniatura = (ip: string, nome: string, isMoonraker = false) => {
  const base = baseDoNome(nome);
  if (isMoonraker) {
    const ipSemPorta = ip.replace(':3030', '');
    const semExtensao = base.replace(/\.[^/.]+$/, '');
    return `http://${ipSemPorta}/server/files/gcodes/.thumbs/${encodeURIComponent(semExtensao)}-144x144.png`;
  }
  return `http://${ip}/thumbnail/${encodeURIComponent(base)}.png`;
};

export const urlGcode = (ip: string, nome: string, isMoonraker = false) => {
  const limpo = nome
    .replace(/^\/?(local\/|gcodes\/)?\/?/, '')
    .replace(/^\//, '');
  if (isMoonraker) {
    const ipSemPorta = ip.replace(':3030', '').split(':')[0];
    return `http://${ipSemPorta}/server/files/gcodes/${encodeURIComponent(limpo)}`;
  }
  return `http://${ip}/local/${encodeURIComponent(limpo)}`;
};

const cacheEmbutidas = new Map<string, string | null>();

/** Esquece as miniaturas já tentadas (o botão de recarregar volta a pedi-las). */
export const limparCacheMiniaturas = () => cacheEmbutidas.clear();
const MAX_CACHE = 64;

const guardarCache = (chave: string, valor: string | null) => {
  if (cacheEmbutidas.size >= MAX_CACHE) {
    const maisAntiga = cacheEmbutidas.keys().next().value;
    if (maisAntiga) cacheEmbutidas.delete(maisAntiga);
  }
  cacheEmbutidas.set(chave, valor);
};

const MAX_LEITURA = 400_000;

/**
 * Lê só o início do ficheiro. Nunca aceita uma resposta sem Range que traga o
 * G-code inteiro (o servidor da impressora responde 416 quando o intervalo é
 * maior que o ficheiro — nesse caso o chamador repete sem Range).
 */
const lerPrimeirosBytes = async (url: string, comRange: boolean) => {
  const resposta = await pedirLocal(
    url,
    { headers: comRange ? { Range: 'bytes=0-262143' } : undefined },
    15000
  );
  if (resposta.status === 416) return { texto: '', estado: 416 };
  if (!resposta.ok) return { texto: '', estado: resposta.status };
  const tamanho = Number(resposta.headers.get('content-length') ?? 0);
  // Sem Range, ou com um servidor que o ignora, não vale a pena arrastar
  // dezenas de MB para a memória por causa de uma miniatura.
  if (tamanho > MAX_LEITURA && (resposta.status !== 206 || !comRange)) {
    return { texto: '', estado: resposta.status };
  }
  return { texto: await resposta.text(), estado: resposta.status };
};

/** Devolve um data URI com a PNG embutida, ou null. */
export const extrairMiniaturaEmbutida = async (
  ip: string,
  nome: string
): Promise<string | null> => {
  const chave = `${ip}|${nome}`;
  if (cacheEmbutidas.has(chave)) return cacheEmbutidas.get(chave) ?? null;
  try {
    const url = urlGcode(ip, nome);
    let leitura = await lerPrimeirosBytes(url, true);
    if (!leitura.texto && leitura.estado === 416) {
      leitura = await lerPrimeirosBytes(url, false);
    }
    if (!leitura.texto) {
      guardarCache(chave, null);
      return null;
    }
    const texto = leitura.texto;
    const inicio = texto.indexOf('thumbnail begin');
    const fim = inicio >= 0 ? texto.indexOf('thumbnail end', inicio) : -1;
    if (inicio < 0 || fim < 0) {
      guardarCache(chave, null);
      return null;
    }
    const bloco = texto.slice(
      texto.indexOf('\n', inicio) + 1,
      fim > inicio ? fim : undefined
    );
    // Só base64: tira os '; ' de cada linha e tudo o que não pertença ao alfabeto.
    const base64 = bloco.replace(/[^A-Za-z0-9+/=]/g, '');
    if (base64.length < 100) {
      guardarCache(chave, null);
      return null;
    }
    const uri = `data:image/png;base64,${base64}`;
    guardarCache(chave, uri);
    log('[miniatura] embutida ok', baseDoNome(nome));
    return uri;
  } catch (erro) {
    log(
      'miniatura embutida falhou',
      erro instanceof Error ? erro.stack : String(erro)
    );
    cacheEmbutidas.set(chave, null);
    return null;
  }
};

/**
 * A mesma extração, mas com fila.
 *
 * Na lista há dezenas de ficheiros sem /thumbnail na impressora; disparar 25
 * leituras de 256 KiB ao mesmo tempo faz o servidor dela largar ligações e
 * ficam ficheiros sem imagem (era o sintoma de "só algumas carregam").
 */
const MAX_PARALELAS = 3;
let ativas = 0;
const espera: Array<() => void> = [];

const vez = () =>
  new Promise<void>(resolve => {
    if (ativas < MAX_PARALELAS) {
      ativas += 1;
      resolve();
      return;
    }
    espera.push(() => {
      ativas += 1;
      resolve();
    });
  });

const largar = () => {
  ativas -= 1;
  const seguinte = espera.shift();
  if (seguinte) seguinte();
};

export const extrairMiniaturaEmbutidaFila = async (
  ip: string,
  nome: string
): Promise<string | null> => {
  await vez();
  try {
    return await extrairMiniaturaEmbutida(ip, nome);
  } finally {
    largar();
  }
};

const cacheUsados = new Map<string, Set<number> | null>();
const MAX_USADOS = 40;
/**
 * Que ferramentas o .gcode usa mesmo, lido das primeiras linhas.
 *
 * O fatiador escreve sempre os 8 slots do AMS no Cmd 260, mesmo numa peça de
 * uma cor. Quem diz a verdade é o cabeçalho:
 *   ; filament used [g] = 125.96, 0.00, 0.00, 0.00
 */
export const ferramentasUsadas = async (
  ip: string,
  nome: string,
  tamanho?: number,
  isMoonraker = false
): Promise<Set<number> | null> => {
  const chave = `u|${ip}|${nome}`;
  if (cacheUsados.has(chave)) return cacheUsados.get(chave) ?? null;
  try {
    const url = urlGcode(ip, nome, isMoonraker);
    let leitura = await lerPrimeirosBytes(url, true);
    if (!leitura.texto && leitura.estado === 416) {
      leitura = await lerPrimeirosBytes(url, false);
    }
    let texto = leitura.texto;
    let linha = texto.match(/;\s*filament used \[g\]\s*=\s*(.+)/i);
    // O fatiador da Elegoo escreve o resumo no FIM do ficheiro: se o cabeçalho
    // não o traz, lê os últimos 64 KiB pelo tamanho que o Cmd 258 já deu.
    if (!linha && tamanho && tamanho > 65536) {
      const inicio = tamanho - 65536;
      const resposta = await pedirLocal(
        url,
        { headers: { Range: `bytes=${inicio}-${tamanho - 1}` } },
        15000
      );
      if (resposta.ok || resposta.status === 206) {
        texto = await resposta.text();
        linha = texto.match(/;\s*filament used \[g\]\s*=\s*(.+)/i);
      }
    }
    if (!texto || !linha) return null;
    if (!linha) {
      cacheUsados.set(chave, null);
      return null;
    }
    const usados = new Set<number>();
    linha[1]
      .split(',')
      .map(v => Number(v.trim()))
      .forEach((gramas, i) => {
        if (Number.isFinite(gramas) && gramas > 0) usados.add(i);
      });
    if (usados.size === 0) {
      cacheUsados.set(chave, null);
      return null;
    }
    if (cacheUsados.size >= MAX_USADOS) {
      const primeiro = cacheUsados.keys().next().value;
      if (primeiro) cacheUsados.delete(primeiro);
    }
    cacheUsados.set(chave, usados);
    return usados;
  } catch {
    return null;
  }
};
