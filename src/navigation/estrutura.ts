/**
 * Estrutura de navegação da Precisão Laranja (fase 1).
 *
 * Quatro destinos — Agora, Máquinas, Biblioteca e Ajustes — substituem as
 * três abas antigas (Início, Impressora, Definições). Os nomes de rota
 * internos antigos (`Inicio`, `Impressora`, `Settings`) mantêm-se de
 * propósito: deep links, a partilha do Android e chamadas espalhadas pela
 * app continuam a funcionar sem migração. O que muda é o rótulo, o ícone e
 * a casa de cada ecrã, registados aqui para os testes garantirem que
 * nenhum ecrã fica órfão.
 */

export type Destino = 'agora' | 'maquinas' | 'biblioteca' | 'ajustes';

export interface DestinoInfo {
  destino: Destino;
  /** Nome de rota interno (legado nos três primeiros). */
  rota: string;
  /** Chave i18n do rótulo visível. */
  rotulo: string;
  iconeActivo: string;
  iconeInactivo: string;
}

export const DESTINOS: DestinoInfo[] = [
  {
    destino: 'agora',
    rota: 'Inicio',
    rotulo: 'nav.agora',
    iconeActivo: 'pulse',
    iconeInactivo: 'pulse-outline',
  },
  {
    destino: 'maquinas',
    rota: 'Impressora',
    rotulo: 'nav.maquinas',
    iconeActivo: 'print',
    iconeInactivo: 'print-outline',
  },
  {
    destino: 'biblioteca',
    rota: 'Biblioteca',
    rotulo: 'nav.biblioteca',
    iconeActivo: 'library',
    iconeInactivo: 'library-outline',
  },
  {
    destino: 'ajustes',
    rota: 'Settings',
    rotulo: 'nav.ajustes',
    iconeActivo: 'settings',
    iconeInactivo: 'settings-outline',
  },
];

/**
 * Casa nova de cada ecrã/fluxo inventariado. Ecrãs de stack raiz apontam
 * para o destino a partir do qual se abrem; `transversal` são estados e
 * fluxos que vivem sobre qualquer destino (offline, erro, confirmação,
 * boas-vindas, partilha recebida).
 */
export const CASA_DOS_ECRAS: Record<string, Destino | 'transversal'> = {
  // Agora — visão de estado
  Inicio: 'agora',
  // Máquinas — seletor + folha da máquina
  Impressora: 'maquinas',
  Painel: 'maquinas',
  Estado: 'maquinas',
  Camera: 'maquinas',
  Consola: 'maquinas',
  Filamentos: 'maquinas',
  PrinterDetails: 'maquinas',
  Resina: 'maquinas',
  AddEditPrinter: 'maquinas',
  Discovery: 'maquinas',
  WhereIsIp: 'maquinas',
  EditarIp: 'maquinas',
  // Biblioteca — ficheiros e trabalho guardado
  Biblioteca: 'biblioteca',
  Files: 'biblioteca',
  DetalheFicheiro: 'biblioteca',
  Camadas: 'biblioteca',
  Fila: 'biblioteca',
  DetalheItemFila: 'biblioteca',
  SeletorModo: 'biblioteca',
  History: 'biblioteca',
  Stats: 'biblioteca',
  Inventario: 'biblioteca',
  Fatiador: 'biblioteca',
  // Ajustes — definições e as suas seis secções
  Settings: 'ajustes',
  'Settings.Impressoras': 'ajustes',
  'Settings.Aparencia': 'ajustes',
  'Settings.FilaNotificacoes': 'ajustes',
  'Settings.Filamentos': 'ajustes',
  'Settings.Dados': 'ajustes',
  'Settings.Sobre': 'ajustes',
  // Transversais
  Welcome: 'transversal',
  ReceberPartilha: 'transversal',
  Offline: 'transversal',
  Erro: 'transversal',
  ConfirmacaoDestrutiva: 'transversal',
  TabletRail: 'transversal',
};

export const destinoDaRota = (rota: string): Destino | undefined =>
  DESTINOS.find(d => d.rota === rota)?.destino;

/** Secções da folha da máquina (Painel/Câmara/Consola + apoio). */
export type VistaFolha = 'painel' | 'camara' | 'consola';

export const VISTAS_FOLHA: { vista: VistaFolha; rotulo: string }[] = [
  { vista: 'painel', rotulo: 'folha.painel' },
  { vista: 'camara', rotulo: 'comum.camara' },
  { vista: 'consola', rotulo: 'folha.consola' },
];
