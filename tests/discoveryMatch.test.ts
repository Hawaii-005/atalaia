import { corresponder, ipSemPorta } from '../src/utils/discoveryMatch';
import type { DiscoveredPrinter } from '../src/utils/PrinterDiscovery';

const centauri = {
  id: 'p-centauri',
  printerName: 'Centauri Carbon',
  ipAddress: '192.168.1.4',
  mainboardId: 'board-centauri',
};
const saturn = {
  id: 'p-saturn',
  printerName: 'Saturn 3 Ultra',
  ipAddress: '192.168.1.5',
};

const device = (extra: Partial<DiscoveredPrinter>): DiscoveredPrinter => ({
  ip: '192.168.1.4',
  name: 'Centauri Carbon',
  kind: 'fdm',
  firmwareFlavor: 'sdcp',
  ...extra,
});

describe('ipSemPorta', () => {
  it('tira a porta e deixa os IPs sem porta intactos', () => {
    expect(ipSemPorta('192.168.1.4:7125')).toBe('192.168.1.4');
    expect(ipSemPorta('192.168.1.4')).toBe('192.168.1.4');
  });
});

describe('corresponder', () => {
  it('marca como adicionada quando o IP já está guardado, mesmo com porta diferente', () => {
    expect(
      corresponder(
        [centauri],
        device({ ip: '192.168.1.4:7125', mainboardId: 'outro' })
      )
    ).toEqual({ estado: 'adicionada' });
    expect(
      corresponder(
        [{ ...centauri, ipAddress: '192.168.1.4:7125' }],
        device({ ip: '192.168.1.4' })
      )
    ).toEqual({ estado: 'adicionada' });
  });

  it('atualiza pelo mainboardId quando o DHCP trocou o IP', () => {
    expect(
      corresponder(
        [centauri],
        device({ ip: '192.168.1.44', mainboardId: 'BOARD-CENTAURI' })
      )
    ).toEqual({ estado: 'atualizar', id: 'p-centauri' });
  });

  it('atualiza pelo nome quando não há mainboardId, ignorando «(COSMOS)»', () => {
    expect(
      corresponder(
        [saturn],
        device({ ip: '192.168.1.55', name: 'Saturn 3 Ultra', kind: 'resin' })
      )
    ).toEqual({ estado: 'atualizar', id: 'p-saturn' });
    // Nome conhecido sem mainboard; anúncio Moonraker traz «(COSMOS)».
    expect(
      corresponder(
        [saturn],
        device({
          ip: '192.168.1.55',
          name: 'Saturn 3 Ultra (COSMOS)',
          firmwareFlavor: 'moonraker',
        })
      )
    ).toEqual({ estado: 'atualizar', id: 'p-saturn' });
  });

  it('manda adicionar uma máquina desconhecida', () => {
    expect(
      corresponder(
        [centauri],
        device({ ip: '192.168.1.99', name: 'Outra', mainboardId: 'novo' })
      )
    ).toEqual({ estado: 'adicionar' });
  });

  it('escolhe a printer certa com duas guardadas e uma muda de IP', () => {
    const duas = [centauri, saturn];
    expect(
      corresponder(
        duas,
        device({ ip: '192.168.1.44', mainboardId: 'board-centauri' })
      )
    ).toEqual({ estado: 'atualizar', id: 'p-centauri' });
    expect(
      corresponder(
        duas,
        device({ ip: '192.168.1.45', name: 'Saturn 3 Ultra', kind: 'resin' })
      )
    ).toEqual({ estado: 'atualizar', id: 'p-saturn' });
  });
});
