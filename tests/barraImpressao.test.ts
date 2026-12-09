import { impressaoActiva } from '../src/utils/barraImpressao';
import type { Printer, PrintInfo } from '../src/types';

const info = (parcial: Partial<PrintInfo>): PrintInfo => ({
  Status: 6,
  CurrentLayer: 10,
  TotalLayer: 100,
  CurrentTicks: 600,
  TotalTicks: 3600,
  Filename: 'peca.gcode',
  TaskId: '1',
  PrintSpeedPct: 100,
  Progress: 42,
  ...parcial,
});

const impressora = (parcial: Partial<Printer>): Printer =>
  ({
    id: 'p1',
    printerName: 'Centauri',
    ipAddress: '192.168.1.10',
    kind: 'fdm',
    connectionStatus: 'connected',
    status: {
      TempOfNozzle: 210.4,
      TempOfHotbed: 59.6,
      PrintInfo: info({}),
    },
    ...parcial,
  }) as Printer;

describe('impressaoActiva', () => {
  it('sem trabalho a correr, a barra não aparece', () => {
    expect(impressaoActiva([])).toBeNull();
    expect(
      impressaoActiva([
        impressora({
          status: {
            TempOfNozzle: 25,
            TempOfHotbed: 24,
            PrintInfo: info({ Status: 0, Filename: '', Progress: 0 }),
          } as Printer['status'],
        }),
      ])
    ).toBeNull();
  });

  it('a imprimir: progresso, restante e temperaturas arredondadas', () => {
    const activa = impressaoActiva([impressora({})]);
    expect(activa?.estado).toBe('imprimindo');
    expect(activa?.progresso).toBe(42);
    expect(activa?.restanteSeg).toBe(3000);
    expect(activa?.bico).toBe(210);
    expect(activa?.mesa).toBe(60);
  });

  it('sem ligação não mostra barra (estado desconhecido)', () => {
    expect(
      impressaoActiva([impressora({ connectionStatus: 'disconnected' })])
    ).toBeNull();
  });

  it('entre duas a imprimir, ganha a de maior progresso', () => {
    const outra = impressora({
      id: 'p2',
      printerName: 'Saturn',
      kind: 'resin',
      status: {
        TempOfNozzle: 0,
        TempOfHotbed: 0,
        PrintInfo: info({ Progress: 80 }),
      } as Printer['status'],
    });
    const activa = impressaoActiva([impressora({}), outra]);
    expect(activa?.printer.id).toBe('p2');
    // Resina não tem bico/mesa para mostrar.
    expect(activa?.bico).toBeNull();
    expect(activa?.mesa).toBeNull();
  });

  it('a imprimir ganha a uma em pausa, mesmo com menos progresso', () => {
    const pausada = impressora({
      id: 'p2',
      status: {
        TempOfNozzle: 210,
        TempOfHotbed: 60,
        PrintInfo: info({ Status: 20, Progress: 90 }),
      } as Printer['status'],
    });
    // Status 20 com ficheiro classifica como preparação/pausa; a que está
    // mesmo a imprimir (6) tem prioridade na barra.
    const activa = impressaoActiva([pausada, impressora({})]);
    expect(activa?.printer.id).toBe('p1');
  });
});
