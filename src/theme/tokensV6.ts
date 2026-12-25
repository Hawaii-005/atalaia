import { Platform } from 'react-native';
import type { EstadoTrabalho } from '../types';

/**
 * Ataláia — tokens de design (v6)
 * Valores em dp, para um ecrã de referência de 412 × 915.
 * Regra: nenhum ecrã ou componente usa cor ou número solto; tudo vem daqui.
 */

// ───────────────────────── Paleta ─────────────────────────

export type NomeTema = 'precisao' | 'precisaoNoite';

export interface Paleta {
  modo: 'escuro' | 'claro';
  // Superfícies
  fundo: string; //            fundo do ecrã
  cartao: string; //           cartões (r20)
  cartaoAlt: string; //        elementos dentro de cartões (campos, botões secundários, chips inactivos)
  trilha: string; //           trilhos de slider/progresso, anel vazio, contornos fracos
  contorno: string; //         linhas e contornos de botões secundários
  barraNav: string; //         barra inferior
  pilulaNav: string; //        pílula do item activo na barra
  // Texto
  texto: string;
  textoSecundario: string;
  // Acção principal
  primaria: string;
  textoSobrePrimaria: string;
  // Estados
  sucesso: string;
  sucessoFundo: string; //     fundo de pílulas «Imprimindo», «Em uso»
  aviso: string;
  avisoFundo: string;
  perigo: string;
  perigoFundo: string; //      fundo de pílulas «AO VIVO», erros
  textoSobrePerigo: string;
  // Dados de impressão (temperaturas)
  bico: string;
  mesa: string;
  camara: string;
  // Precisão Laranja: acento gráfico (vivo) vs texto (escurecido p/ AA)
  primariaTexto: string; //    laranja legível como texto sobre superfícies
  acentoGrafico: string; //    laranja técnico vivo (gráficos, ilhas, anéis)
  // Ilhas escuras de telemetria (Prusa) dentro das superfícies (Apple)
  ilha: string;
  ilhaAlt: string;
  ilhaTexto: string;
  ilhaTextoSecundario: string;
  ilhaContorno: string;
  barraMaterial: string; //    material translúcido (barra/mini-player)
  // Câmara e sobreposições
  sobreposicao: string; //     escurecimento por trás de diálogos
  cameraTopo: string; //       gradiente de substituição quando não há imagem
  cameraBase: string;
}

/**
 * «Precisão Laranja» — conceito D (Apple × Prusa), predefinido desde a
 * fase 2: superfícies claras agrupadas estilo Apple (fundo #F2F2F7, cartões
 * brancos inset, separadores hairline) com ilhas escuras de telemetria
 * estilo Prusa e laranja técnico próprio (#F26B1D gráfico; #B84A06 quando
 * é texto, para AA). Vermelho continua só para perigo/parar.
 */
const precisaoLaranja: Paleta = {
  modo: 'claro',
  fundo: '#F2F2F7',
  cartao: '#FFFFFF',
  cartaoAlt: '#EDEDF2',
  trilha: '#E3E3EA',
  contorno: '#D9D9E0',
  barraNav: '#F9F9FB',
  pilulaNav: '#FFE8D6',
  texto: '#1C1C1E',
  textoSecundario: '#5F5F66',
  primaria: '#C75009',
  textoSobrePrimaria: '#FFFFFF',
  sucesso: '#177245',
  sucessoFundo: '#DDF2E4',
  aviso: '#92580A',
  avisoFundo: '#FCEFD2',
  perigo: '#C81E1E',
  perigoFundo: '#FDE3E3',
  textoSobrePerigo: '#FFFFFF',
  bico: '#B84A06',
  mesa: '#38618C',
  camara: '#177245',
  primariaTexto: '#B84A06',
  acentoGrafico: '#F26B1D',
  ilha: '#111114',
  ilhaAlt: '#1C1C21',
  ilhaTexto: '#F5F5F7',
  ilhaTextoSecundario: '#A7A7B3',
  ilhaContorno: '#2C2C33',
  barraMaterial: 'rgba(249,249,251,0.82)',
  sobreposicao: 'rgba(20,20,24,0.45)',
  cameraTopo: '#232329',
  cameraBase: '#111114',
};

/** Variante nocturna: superfícies escurecem, as ilhas ficam, o laranja fica. */
const precisaoNoite: Paleta = {
  modo: 'escuro',
  fundo: '#0B0B0E',
  cartao: '#1C1C1E',
  cartaoAlt: '#2C2C2E',
  trilha: '#38383C',
  contorno: '#38383C',
  barraNav: '#161618',
  pilulaNav: '#3A2415',
  texto: '#F5F5F7',
  textoSecundario: '#A7A7B3',
  primaria: '#FF7A29',
  textoSobrePrimaria: '#1A0E02',
  sucesso: '#4ADE80',
  sucessoFundo: '#123524',
  aviso: '#FBBF24',
  avisoFundo: '#3A2C0C',
  perigo: '#F87171',
  perigoFundo: '#3D1717',
  textoSobrePerigo: '#2B0B0B',
  bico: '#FF9A52',
  mesa: '#7FB2E5',
  camara: '#4ADE80',
  primariaTexto: '#FF9A52',
  acentoGrafico: '#FF8A3D',
  ilha: '#17171B',
  ilhaAlt: '#222228',
  ilhaTexto: '#F5F5F7',
  ilhaTextoSecundario: '#A7A7B3',
  ilhaContorno: '#2E2E36',
  barraMaterial: 'rgba(22,22,24,0.82)',
  sobreposicao: 'rgba(0,0,0,0.65)',
  cameraTopo: '#232329',
  cameraBase: '#111114',
};

export const temas: Record<NomeTema, Paleta> = {
  precisao: precisaoLaranja,
  precisaoNoite,
};
export const temaPredefinido: NomeTema = 'precisao';

export const nomesDosTemas: Record<NomeTema, string> = {
  precisao: 'Precisão Laranja',
  precisaoNoite: 'Precisão Noite',
};

/**
 * Temas retirados → um dos dois actuais (mantém claro/escuro). Usado para
 * converter a escolha guardada nos telefones que já têm a app instalada.
 */
const TEMAS_ANTIGOS: Record<string, NomeTema> = {
  oficina: 'precisao',
  quartzo: 'precisao',
  azulejo: 'precisao',
  ametista: 'precisaoNoite',
  esmeralda: 'precisaoNoite',
  cobre: 'precisaoNoite',
  citrino: 'precisaoNoite',
  conceito: 'precisaoNoite', // renome anterior do ametista
};

/** Devolve o tema actual correspondente (inclui os retirados), ou null. */
export const normalizarTema = (
  id: string | null | undefined
): NomeTema | null => {
  if (!id) return null;
  if (id in temas) return id as NomeTema;
  return TEMAS_ANTIGOS[id] ?? null;
};

export const obterPaleta = (nome: NomeTema | undefined): Paleta =>
  temas[nome ?? temaPredefinido] ?? precisaoLaranja;

// ───────────────────────── Forma e espaço ─────────────────────────

/** Grade de 8 dp (4 só para ajustes finos). */
export const espaco = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/** Margem lateral de todos os ecrãs. */
export const margemEcra = 16;

export const raio = {
  cartao: 24,
  interno: 16, //   botões, campos, linhas seleccionadas, miniaturas
  botao: 16,
  pilulaNav: 15, // pílula do item activo na barra
  chip: 999, //     chips, pílulas de estado, interruptor, trilho de slider
  painel: 28, //    painel inferior (diálogos) e ecrã de câmara
} as const;

export const contornoLargura = { fino: 1, normal: 1.5, forte: 2 } as const;

/**
 * Sombra suave dos cartões. No claro (Oficina Clara) é quente e difusa, para
 * os cartões «flutuarem» sobre a porcelana sem contorno duro; no escuro é
 * quase só elevação, porque sombra preta sobre fundo preto não se lê.
 */
export const sombraCartao = (p: Paleta) =>
  p.modo === 'claro'
    ? {
        shadowColor: '#1C1C1E',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 20,
        elevation: 3,
      }
    : {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 12,
        elevation: 3,
      };

// ───────────────────────── Tipografia ─────────────────────────
// Família: Inter (a mesma do Figma). Se não estiver incluída, a app cai em Roboto.

export const fonte = {
  regular: 'Inter_400Regular',
  media: 'Inter_500Medium',
  seminegrito: 'Inter_600SemiBold',
  negrito: 'Inter_700Bold',
  alternativa: 'Roboto',
} as const;

/**
 * Números de largura fixa: 62 % e 61 % ocupam o mesmo espaço, por isso a
 * leitura não treme a cada actualização de estado.
 */
export const fonteNumeros: string = (Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
}) ?? 'monospace') as string;

export interface EstiloTexto {
  fontSize: number;
  lineHeight: number;
  fontWeight: '400' | '500' | '600' | '700' | '800';
  letterSpacing?: number;
}

/** Mínimo absoluto: 12 sp. */
export const texto: Record<string, EstiloTexto> = {
  tituloGrande: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  tituloEcra: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: -0.3,
  }, //  «Início», «Definições»
  tituloBarra: { fontSize: 22, lineHeight: 28, fontWeight: '700' }, // título de ecrã interno
  secao: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    letterSpacing: -0.2,
  }, //       «Histórico recente»
  tituloCartao: { fontSize: 17, lineHeight: 22, fontWeight: '700' }, // «Mover eixos», nome da impressora
  corpo: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  corpoForte: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  botao: { fontSize: 16, lineHeight: 20, fontWeight: '700' },
  legenda: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  legendaForte: { fontSize: 13, lineHeight: 18, fontWeight: '700' },
  micro: { fontSize: 12, lineHeight: 16, fontWeight: '400' }, //       rótulos de barra e chips
  microForte: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  valorTemperatura: { fontSize: 25, lineHeight: 30, fontWeight: '700' },
  percentagemGrande: { fontSize: 32, lineHeight: 38, fontWeight: '700' },
  percentagemAnel: { fontSize: 28, lineHeight: 32, fontWeight: '700' },
  percentagemCartao: { fontSize: 17, lineHeight: 20, fontWeight: '700' },
};

// ───────────────────────── Dimensões dos componentes ─────────────────────────

export const tamanho = {
  alvoToqueMinimo: 48,
  botao: { altura: 48, alturaPequena: 40 },
  botaoCirculo: 46, //            voltar, definições
  pilulaImpressora: { altura: 44 }, // selector de máquina no topo da aba Impressora
  segmentado: { altura: 40, margemInterna: 3 },
  chip: { altura: 32, alturaPequena: 28 },
  pilulaEstado: { altura: 26 }, //   «Imprimindo», «Em uso», «AO VIVO»
  campo: { altura: 48 }, //          pesquisa, IP
  interruptor: { largura: 50, altura: 30, botao: 22 },
  slider: { trilho: 8, botao: 24 },
  barraNav: { altura: 76, pilulaLargura: 64, pilulaAltura: 34, icone: 24 },
  cartaoTemperatura: { altura: 88, barra: 4 },
  cartaoImpressora: { altura: 100 }, // cartão no Início
  linhaLista: { altura: 64, miniatura: 44 },
  cartaoSlotCanvas: { largura: 184, altura: 138 },
  cameraMiniatura: { altura: 128 },
  joystick: { raioExterior: 68, raioCentro: 23 }, // reservado; a Centauri não tem mover eixos
} as const;

/** Anel de progresso. Caixa 110, raio 50, traço 10 (grande); variantes menores. */
export const anel = {
  grande: { caixa: 110, raio: 50, traco: 10 },
  medio: { caixa: 80, raio: 36, traco: 8 },
  pequeno: { caixa: 64, raio: 28, traco: 7 },
} as const;

export const circunferencia = (raioAnel: number) => 2 * Math.PI * raioAnel;
/** Valor para `strokeDasharray` de um anel: [parte preenchida, resto]. */
export const tracoDoAnel = (
  raioAnel: number,
  percentagem: number
): [number, number] => {
  const c = circunferencia(raioAnel);
  const p = Math.max(0, Math.min(100, percentagem));
  return [(c * p) / 100, c];
};

// ───────────────────────── Movimento ─────────────────────────

export const movimento = {
  rapido: 150, //   toque, interruptor
  normal: 250, //   troca de secção, painel inferior
  miniPlayer: 280, // expandir/recolher o mini-player
  anelProgresso: 400,
} as const;

/** Duração efectiva: 0 quando o utilizador pede movimento reduzido. */
export const duracaoMovimento = (base: number, reduzido: boolean): number =>
  reduzido ? 0 : base;

export const opacidade = { desactivado: 0.4, pressionado: 0.85 } as const;

// ───────────────────────── Estados de uma impressora ─────────────────────────

export type EstadoImpressora = EstadoTrabalho | 'foraDeCasa';

export const corDoEstado = (p: Paleta, e: EstadoImpressora) =>
  ({
    imprimindo: { ponto: p.sucesso, fundo: p.sucessoFundo, texto: p.sucesso },
    pausada: { ponto: p.aviso, fundo: p.avisoFundo, texto: p.aviso },
    preparando: { ponto: p.aviso, fundo: p.avisoFundo, texto: p.aviso },
    terminada: {
      ponto: p.textoSecundario,
      fundo: p.cartaoAlt,
      texto: p.textoSecundario,
    },
    parada: { ponto: p.perigo, fundo: p.perigoFundo, texto: p.perigo },
    erro: { ponto: p.perigo, fundo: p.perigoFundo, texto: p.perigo },
    pronta: { ponto: p.sucesso, fundo: p.cartaoAlt, texto: p.textoSecundario },
    semLigacao: { ponto: p.perigo, fundo: p.perigoFundo, texto: p.perigo },
    foraDeCasa: {
      ponto: p.textoSecundario,
      fundo: p.avisoFundo,
      texto: p.aviso,
    },
  })[e];

/** Cor de um material a partir do hex que a máquina envia (Canvas, cmd 324). */
export const corDoSlot = (hex: string | undefined, p: Paleta) =>
  hex && /^#?[0-9a-fA-F]{6}$/.test(hex)
    ? hex.startsWith('#')
      ? hex
      : `#${hex}`
    : p.trilha;

/** Acrescenta transparência a um hex #RRGGBB (0–1). */
export const comAlfa = (hex: string, alfa: number) => {
  const a = Math.round(Math.max(0, Math.min(1, alfa)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${a}`;
};

export type Tema = Paleta;
