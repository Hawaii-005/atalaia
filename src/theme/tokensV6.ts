import { Platform } from 'react-native';
import type { EstadoTrabalho } from '../types';

/**
 * Ataláia — tokens de design (v6)
 * Valores em dp, para um ecrã de referência de 412 × 915.
 * Regra: nenhum ecrã ou componente usa cor ou número solto; tudo vem daqui.
 */

// ───────────────────────── Paleta ─────────────────────────

export type NomeTema =
  | 'precisao'
  | 'precisaoNoite'
  | 'oficina'
  | 'ametista'
  | 'esmeralda'
  | 'cobre'
  | 'citrino'
  | 'quartzo'
  | 'azulejo';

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
 * Sete temas: «Oficina Clara» (claro, o predefinido desde 2026-12-09) e os
 * seis anteriores, de pedra e metal, incluindo o escuro «Meia-noite» como
 * opção nocturna. Os identificadores antigos mantêm-se para não perder a
 * escolha já guardada nos telefones que têm a app instalada: quem escolheu
 * um tema continua com ele; só instalações novas (ou sem escolha guardada)
 * arrancam em Oficina Clara.
 */
/**
 * «Oficina Clara» — conceito B escolhido pelo Bruno (2026-12-09) e novo
 * predefinido: porcelana quente, teal como acção principal e laranja só
 * para calor/acento. O vermelho continua reservado a perigo/parar, para a
 * cor de marca nunca se confundir com um estado destrutivo. Os pares
 * texto/fundo têm contraste verificado em tests/temas.test.ts.
 */
const oficinaClara: Paleta = {
  modo: 'claro',
  fundo: '#F7F3EC',
  cartao: '#FFFDF8',
  cartaoAlt: '#F1EADD',
  trilha: '#E4D9C4',
  contorno: '#D9CCB2',
  barraNav: '#FFFDF8',
  pilulaNav: '#D3ECE6',
  texto: '#29241D',
  textoSecundario: '#655C4F',
  primaria: '#0F766E',
  textoSobrePrimaria: '#FFFFFF',
  sucesso: '#166534',
  sucessoFundo: '#DCF0DF',
  aviso: '#92400E',
  avisoFundo: '#FBEED3',
  perigo: '#B91C1C',
  perigoFundo: '#FBE3E0',
  textoSobrePerigo: '#FFFFFF',
  bico: '#C2410C',
  mesa: '#0F766E',
  camara: '#166534',
  primariaTexto: '#B84A06',
  acentoGrafico: '#E85D04',
  ilha: '#1D1A16',
  ilhaAlt: '#2A251F',
  ilhaTexto: '#F7F3EC',
  ilhaTextoSecundario: '#C9BFA9',
  ilhaContorno: '#3A332A',
  barraMaterial: 'rgba(255,253,248,0.86)',
  sobreposicao: 'rgba(43,33,20,0.48)',
  cameraTopo: '#E9DFCC',
  cameraBase: '#C9B998',
};

const meiaNoite: Paleta = {
  modo: 'escuro',
  fundo: '#05080F',
  cartao: '#0D1424',
  cartaoAlt: '#1A2540',
  trilha: '#222E4A',
  contorno: '#222E4A',
  barraNav: '#080E1A',
  pilulaNav: '#26345E',
  texto: '#F2F6FF',
  textoSecundario: '#93A1BE',
  primaria: '#8B7CF6',
  textoSobrePrimaria: '#0A0D18',
  sucesso: '#34D399',
  sucessoFundo: '#0E3A2A',
  aviso: '#FBBF24',
  avisoFundo: '#3A2C0C',
  perigo: '#F87171',
  perigoFundo: '#3C1620',
  textoSobrePerigo: '#FFFFFF',
  bico: '#FBBF24',
  mesa: '#8B7CF6',
  camara: '#34D399',
  primariaTexto: '#A99BFF',
  acentoGrafico: '#8B7CF6',
  ilha: '#0D1424',
  ilhaAlt: '#1A2540',
  ilhaTexto: '#F2F6FF',
  ilhaTextoSecundario: '#93A1BE',
  ilhaContorno: '#26345E',
  barraMaterial: 'rgba(8,14,26,0.86)',
  sobreposicao: 'rgba(2,5,12,0.70)',
  cameraTopo: '#0D1424',
  cameraBase: '#05080F',
};

const esmeralda: Paleta = {
  modo: 'escuro',
  fundo: '#0E1A15',
  cartao: '#16261F',
  cartaoAlt: '#1E3329',
  trilha: '#2A4438',
  contorno: '#2A4438',
  barraNav: '#0C1712',
  pilulaNav: '#1E4B3A',
  texto: '#FFFFFF',
  textoSecundario: '#9CB3A8',
  primaria: '#34D399',
  textoSobrePrimaria: '#06261A',
  sucesso: '#4ADE80',
  sucessoFundo: '#16352A',
  aviso: '#FBBF24',
  avisoFundo: '#3A2A08',
  perigo: '#F87171',
  perigoFundo: '#3B1F22',
  textoSobrePerigo: '#2B0B0B',
  bico: '#FBBF24',
  mesa: '#34D399',
  camara: '#A3E635',
  primariaTexto: '#34D399',
  acentoGrafico: '#34D399',
  ilha: '#101F18',
  ilhaAlt: '#1E3329',
  ilhaTexto: '#FFFFFF',
  ilhaTextoSecundario: '#9CB3A8',
  ilhaContorno: '#2A4438',
  barraMaterial: 'rgba(12,23,18,0.86)',
  sobreposicao: 'rgba(0,0,0,0.62)',
  cameraTopo: '#1B2B24',
  cameraBase: '#4F5F45',
};

const cobre: Paleta = {
  modo: 'escuro',
  fundo: '#1A1210',
  cartao: '#241A16',
  cartaoAlt: '#2F211C',
  trilha: '#40302A',
  contorno: '#40302A',
  barraNav: '#150F0D',
  pilulaNav: '#4A2C21',
  texto: '#FFF6F0',
  textoSecundario: '#B9A196',
  primaria: '#F97316',
  textoSobrePrimaria: '#2A1206',
  sucesso: '#4ADE80',
  sucessoFundo: '#1E3527',
  aviso: '#FBBF24',
  avisoFundo: '#3A2A08',
  perigo: '#F87171',
  perigoFundo: '#3B1F1F',
  textoSobrePerigo: '#2B0B0B',
  bico: '#FDBA74',
  mesa: '#F97316',
  camara: '#4ADE80',
  primariaTexto: '#FDBA74',
  acentoGrafico: '#F97316',
  ilha: '#1E1512',
  ilhaAlt: '#2F211C',
  ilhaTexto: '#FFF6F0',
  ilhaTextoSecundario: '#B9A196',
  ilhaContorno: '#40302A',
  barraMaterial: 'rgba(21,15,13,0.86)',
  sobreposicao: 'rgba(0,0,0,0.62)',
  cameraTopo: '#2A211D',
  cameraBase: '#6B5344',
};

/** Verde-lima sobre base azeitona: o verde e o laranja juntos. */
const citrino: Paleta = {
  modo: 'escuro',
  fundo: '#131A12',
  cartao: '#1C261A',
  cartaoAlt: '#26331F',
  trilha: '#35452A',
  contorno: '#35452A',
  barraNav: '#101610',
  pilulaNav: '#3E5222',
  texto: '#F7FFF0',
  textoSecundario: '#A8B79B',
  primaria: '#A3E635',
  textoSobrePrimaria: '#1A2405',
  sucesso: '#22C55E',
  sucessoFundo: '#1B3320',
  aviso: '#FB923C',
  avisoFundo: '#3A2410',
  perigo: '#F87171',
  perigoFundo: '#3B1F1F',
  textoSobrePerigo: '#2B0B0B',
  bico: '#FB923C',
  mesa: '#A3E635',
  camara: '#FB923C',
  primariaTexto: '#A3E635',
  acentoGrafico: '#A3E635',
  ilha: '#182114',
  ilhaAlt: '#26331F',
  ilhaTexto: '#F7FFF0',
  ilhaTextoSecundario: '#A8B79B',
  ilhaContorno: '#35452A',
  barraMaterial: 'rgba(16,22,16,0.86)',
  sobreposicao: 'rgba(0,0,0,0.62)',
  cameraTopo: '#222B1B',
  cameraBase: '#5F6540',
};

/** Claro: a mesma ideia do Ametista, em fundo de porcelana. */
const quartzo: Paleta = {
  modo: 'claro',
  fundo: '#F6F4FB',
  cartao: '#FFFFFF',
  cartaoAlt: '#EDE9F7',
  trilha: '#D9D3EA',
  contorno: '#D9D3EA',
  barraNav: '#FFFFFF',
  pilulaNav: '#E4DBFA',
  texto: '#1B1730',
  textoSecundario: '#6B6480',
  primaria: '#7C3AED',
  textoSobrePrimaria: '#FFFFFF',
  sucesso: '#15803D',
  sucessoFundo: '#DCFCE7',
  aviso: '#B45309',
  avisoFundo: '#FEF3C7',
  perigo: '#DC2626',
  perigoFundo: '#FEE2E2',
  textoSobrePerigo: '#FFFFFF',
  bico: '#B45309',
  mesa: '#7C3AED',
  camara: '#15803D',
  primariaTexto: '#7C3AED',
  acentoGrafico: '#7C3AED',
  ilha: '#211B38',
  ilhaAlt: '#2E2750',
  ilhaTexto: '#F6F4FB',
  ilhaTextoSecundario: '#B9B2D4',
  ilhaContorno: '#3D3560',
  barraMaterial: 'rgba(255,255,255,0.86)',
  sobreposicao: 'rgba(18,14,40,0.45)',
  cameraTopo: '#CFCADD',
  cameraBase: '#A9A2BA',
};

/** Claro sem roxo: branco de azulejo com azul. */
const azulejo: Paleta = {
  modo: 'claro',
  fundo: '#F2F6FB',
  cartao: '#FFFFFF',
  cartaoAlt: '#E7EEF8',
  trilha: '#CFDBEA',
  contorno: '#CFDBEA',
  barraNav: '#FFFFFF',
  pilulaNav: '#D8E6FB',
  texto: '#152238',
  textoSecundario: '#5B6B82',
  primaria: '#2563EB',
  textoSobrePrimaria: '#FFFFFF',
  sucesso: '#15803D',
  sucessoFundo: '#DCFCE7',
  aviso: '#B45309',
  avisoFundo: '#FEF3C7',
  perigo: '#DC2626',
  perigoFundo: '#FEE2E2',
  textoSobrePerigo: '#FFFFFF',
  bico: '#B45309',
  mesa: '#2563EB',
  camara: '#15803D',
  primariaTexto: '#2563EB',
  acentoGrafico: '#2563EB',
  ilha: '#16263E',
  ilhaAlt: '#21365A',
  ilhaTexto: '#F2F6FB',
  ilhaTextoSecundario: '#A9BCD4',
  ilhaContorno: '#2E4A73',
  barraMaterial: 'rgba(255,255,255,0.86)',
  sobreposicao: 'rgba(12,24,44,0.45)',
  cameraTopo: '#C9D6E6',
  cameraBase: '#A2B0C2',
};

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
  oficina: oficinaClara,
  ametista: meiaNoite,
  esmeralda,
  cobre,
  citrino,
  quartzo,
  azulejo,
};
export const temaPredefinido: NomeTema = 'precisao';

export const nomesDosTemas: Record<NomeTema, string> = {
  precisao: 'Precisão Laranja',
  precisaoNoite: 'Precisão Noite',
  oficina: 'Oficina Clara',
  ametista: 'Meia-noite',
  esmeralda: 'Esmeralda',
  cobre: 'Cobre',
  citrino: 'Citrino',
  quartzo: 'Quartzo',
  azulejo: 'Azulejo',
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
  barraNav: { altura: 88, pilulaLargura: 64, pilulaAltura: 34, icone: 24 },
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
