/**
 * Regressão: com duas impressoras na rede — uma SDCP que responde ao UDP
 * (Saturn) e uma COSMOS/Moonraker que só responde ao varrimento HTTP — a
 * descoberta tem de devolver as duas. Antes, se o UDP encontrava alguma,
 * o varrimento /24 nunca corria e a COSMOS ficava de fora.
 */
jest.mock('expo-network', () => ({
  getIpAddressAsync: jest.fn().mockResolvedValue('192.168.1.10'),
}));

const emitirUdp = { cb: null as null | ((data: any, remote: any) => void) };

jest.mock('react-native-udp', () => ({
  createSocket: jest.fn(() => {
    const handlers: Record<string, (data: any, remote: any) => void> = {};
    return {
      on: (evento: string, cb: (data: any, remote: any) => void) => {
        handlers[evento] = cb;
      },
      bind: (_porta: number, cb: () => void) => {
        cb();
        const cbMsg = handlers.message;
        if (cbMsg) {
          emitirUdp.cb = cbMsg;
          setTimeout(() => {
            cbMsg(
              Buffer.from(
                JSON.stringify({
                  Id: 'sessao-saturn',
                  Data: {
                    Attributes: {
                      MachineName: 'ELEGOO Saturn 3 Ultra',
                      MainboardIP: '192.168.1.11',
                      ProtocolVersion: 'V1.5.4',
                      MainboardID: 'mb-saturn',
                    },
                  },
                })
              ),
              { address: '192.168.1.11' }
            );
          }, 5);
        }
      },
      send: jest.fn(),
      close: jest.fn(),
    };
  }),
}));

import { discoverPrinters } from '../src/utils/PrinterDiscovery';

describe('descoberta com UDP + varrimento', () => {
  const originalFetch = global.fetch;
  const originalWebSocket = global.WebSocket;

  afterEach(() => {
    global.fetch = originalFetch;
    (global as any).WebSocket = originalWebSocket;
  });

  it('devolve a Saturn (UDP) e a COSMOS (varrimento HTTP) na mesma análise', async () => {
    (global as any).fetch = jest.fn(async (url: string) => {
      if (url.startsWith('http://192.168.1.9/server/info')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ result: { klippy_state: 'ready' } }),
        };
      }
      throw new Error('Connection refused');
    });

    class WsFalha {
      onopen: (() => void) | null = null;
      onmessage: ((ev: any) => void) | null = null;
      onerror: (() => void) | null = null;
      onclose: (() => void) | null = null;
      constructor() {
        setTimeout(() => this.onerror?.(), 0);
      }
      send() {}
      close() {}
    }
    (global as any).WebSocket = WsFalha;

    const resultado = await discoverPrinters();

    const nomes = resultado.map(p => p.name);
    expect(nomes).toContain('ELEGOO Saturn 3 Ultra');
    expect(nomes.some(n => n.includes('COSMOS'))).toBe(true);
    // O IP da COSMOS vem do varrimento.
    expect(resultado.some(p => p.ip === '192.168.1.9')).toBe(true);
    // A Saturn não aparece duplicada (UDP semeia o mapa, o varrimento salta-a).
    expect(resultado.filter(p => p.ip === '192.168.1.11')).toHaveLength(1);
  }, 30000);
});
