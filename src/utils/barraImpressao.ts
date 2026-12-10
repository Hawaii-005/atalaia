/**
 * Lógica pura da barra persistente da impressão activa.
 *
 * A barra aparece sobre as três abas quando há um trabalho a correr
 * (a imprimir, a preparar ou em pausa) e desaparece quando está tudo
 * parado — nada de barra vazia a ocupar ecrã. Com duas máquinas a
 * trabalhar, mostra a que está mesmo a imprimir; em empate, a de maior
 * progresso (é a que termina primeiro e a que pede atenção mais cedo).
 */

import type { Printer } from '../types';
import {
  estadoDoTrabalho,
  limitarPercentagem,
  restanteEmSegundos,
  type EstadoTrabalho,
} from './inicio/formatadores';

export interface ImpressaoActiva {
  printer: Printer;
  estado: EstadoTrabalho;
  /** 0..100, já limitado. */
  progresso: number;
  restanteSeg: number;
  /** Temperaturas actuais; null na resina (não tem bico/mesa). */
  bico: number | null;
  mesa: number | null;
  ficheiro: string;
  camadaActual: number;
  camadaTotal: number;
}

/** Acção principal do mini-player expandido, conforme o estado. */
export type AccaoMiniPlayer = 'pausar' | 'retomar' | null;

export const accaoMiniPlayer = (estado: EstadoTrabalho): AccaoMiniPlayer =>
  estado === 'imprimindo' ? 'pausar' : estado === 'pausada' ? 'retomar' : null;

/** Parar só faz sentido com trabalho a correr (e pede confirmação). */
export const podeParar = (estado: EstadoTrabalho): boolean =>
  estado === 'imprimindo' || estado === 'pausada' || estado === 'preparando';

const PRIORIDADE: Partial<Record<EstadoTrabalho, number>> = {
  imprimindo: 3,
  preparando: 2,
  pausada: 1,
};

export const impressaoActiva = (
  printers: Printer[]
): ImpressaoActiva | null => {
  let melhor: ImpressaoActiva | null = null;

  for (const printer of printers) {
    const estado = estadoDoTrabalho({
      ligada: printer.connectionStatus === 'connected',
      printInfo: printer.status?.PrintInfo,
    });
    const prioridade = PRIORIDADE[estado];
    if (!prioridade) continue;

    const candidata: ImpressaoActiva = {
      printer,
      estado,
      progresso: limitarPercentagem(printer.status?.PrintInfo?.Progress ?? 0),
      restanteSeg: restanteEmSegundos(printer.status?.PrintInfo),
      bico:
        printer.kind === 'resin'
          ? null
          : Math.round(printer.status?.TempOfNozzle ?? 0),
      mesa:
        printer.kind === 'resin'
          ? null
          : Math.round(printer.status?.TempOfHotbed ?? 0),
      ficheiro: printer.status?.PrintInfo?.Filename ?? '',
      camadaActual: printer.status?.PrintInfo?.CurrentLayer ?? 0,
      camadaTotal: printer.status?.PrintInfo?.TotalLayer ?? 0,
    };

    if (
      !melhor ||
      prioridade > (PRIORIDADE[melhor.estado] ?? 0) ||
      (prioridade === PRIORIDADE[melhor.estado] &&
        candidata.progresso > melhor.progresso)
    ) {
      melhor = candidata;
    }
  }

  return melhor;
};
