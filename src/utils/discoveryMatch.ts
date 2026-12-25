import type { DiscoveredPrinter } from './PrinterDiscovery';

export interface ImpressoraGuardada {
  id: string;
  printerName: string;
  ipAddress: string;
  mainboardId?: string;
}

export type Correspondencia =
  | { estado: 'adicionada' }
  | { estado: 'atualizar'; id: string }
  | { estado: 'adicionar' };

/**
 * Normaliza um IP para comparação: um pode vir de Moonraker com porta
 * (`192.168.1.4:7125`) e o guardado sem ela (`192.168.1.4`), ou vice-versa.
 */
export const ipSemPorta = (ip: string) => ip.replace(/:\d+$/, '');

const nomeNormalizado = (nome: string) =>
  nome
    .toLowerCase()
    .replace(/\s*\(cosmos\)/g, '')
    .trim();

/**
 * Decide o que fazer com uma impressora descoberta na rede:
 * - `adicionada` — já existe com este IP (ignorar);
 * - `atualizar` — é uma máquina guardada com outro IP (por mainboardId ou nome);
 * - `adicionar` — desconhecida.
 */
export const corresponder = (
  impressoras: ImpressoraGuardada[],
  device: DiscoveredPrinter
): Correspondencia => {
  if (
    impressoras.some(p => ipSemPorta(p.ipAddress) === ipSemPorta(device.ip))
  ) {
    return { estado: 'adicionada' };
  }
  const porHardware = impressoras.find(
    p =>
      p.mainboardId &&
      device.mainboardId &&
      p.mainboardId.toLowerCase() === device.mainboardId.toLowerCase()
  );
  if (porHardware) {
    return { estado: 'atualizar', id: porHardware.id };
  }
  const porNome = impressoras.find(
    p => nomeNormalizado(p.printerName) === nomeNormalizado(device.name)
  );
  if (porNome) {
    return { estado: 'atualizar', id: porNome.id };
  }
  return { estado: 'adicionar' };
};
