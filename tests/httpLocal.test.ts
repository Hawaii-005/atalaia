/**
 * O salto do 302 é decidido aqui: o módulo nativo devolve o 3xx sem o seguir.
 * Um redirect para fora da rede privada tem de ser recusado, não seguido.
 * Vale para todas as famílias migradas: GET de JSON/texto, POST da consola
 * e upload multipart.
 */
import fs from 'fs';
import path from 'path';

const pedir = jest.fn();

jest.mock('react-native', () => ({ NativeModules: { HttpLocal: { pedir } } }), {
  virtual: true,
});

import {
  hostPrivado,
  pedirJsonLocal,
  pedirLocal,
} from '../src/utils/httpLocal';

describe('hostPrivado', () => {
  it.each([
    'http://192.168.1.50/x',
    'http://10.0.0.5:3030/',
    'http://172.16.0.9/',
    'http://100.100.1.2/', // Tailscale
    'http://centauri.local/',
    'http://maquina.tail1234.ts.net/',
    '192.168.1.50:7125',
  ])('%s é privado', url => {
    expect(hostPrivado(url)).toBe(true);
  });

  it.each([
    'http://example.com/',
    'http://8.8.8.8/',
    'http://172.32.0.1/', // logo a seguir ao /12 privado
    'http://192.168.1.999/', // octeto impossível
    'http://192.168.1.1@example.com/', // userinfo não disfarça o host
    'http://192.168.1.1.evil.com/',
  ])('%s não é privado', url => {
    expect(hostPrivado(url)).toBe(false);
  });
});

describe('redirect em rede privada', () => {
  beforeEach(() => pedir.mockReset());

  it('host público é recusado antes de qualquer pedido', async () => {
    await expect(pedirLocal('http://example.com/')).rejects.toThrow(
      'host_fora_da_rede'
    );
    expect(pedir).not.toHaveBeenCalled();
  });

  it('302 para um endereço público é recusado', async () => {
    pedir.mockResolvedValue({
      status: 302,
      location: 'http://example.com/',
    });
    await expect(pedirJsonLocal('http://192.168.1.50/')).rejects.toThrow(
      'redirect_fora_da_rede'
    );
    // Não houve segunda chamada: o destino público nunca foi pedido.
    expect(pedir).toHaveBeenCalledTimes(1);
  });

  it('302 para outro IP privado é seguido e devolve o JSON', async () => {
    pedir
      .mockResolvedValueOnce({ status: 302, location: 'http://192.168.1.51/x' })
      .mockResolvedValueOnce({ status: 200, body: '{"ok":true}' });
    await expect(pedirJsonLocal('http://192.168.1.50/')).resolves.toEqual({
      ok: true,
    });
    expect(pedir).toHaveBeenCalledTimes(2);
    expect(pedir).toHaveBeenLastCalledWith(
      'http://192.168.1.51/x',
      'GET',
      {},
      null,
      null,
      4000
    );
  });

  it('não segue 3xx sem Location', async () => {
    pedir.mockResolvedValue({ status: 302, location: null });
    await expect(pedirJsonLocal('http://192.168.1.50/')).rejects.toThrow(
      'redirect_sem_destino'
    );
  });

  it('desiste após demasiados saltos', async () => {
    pedir.mockResolvedValue({
      status: 302,
      location: 'http://192.168.1.50/outra-vez',
    });
    await expect(pedirLocal('http://192.168.1.50/')).rejects.toThrow(
      'demasiados_redireccionamentos'
    );
    expect(pedir).toHaveBeenCalledTimes(4); // inicial + SALTO_MAX
  });
});

describe('pedidos legítimos passam', () => {
  beforeEach(() => pedir.mockReset());

  it('GET com Range devolve estado, cabeçalhos e texto (miniaturas)', async () => {
    pedir.mockResolvedValue({
      status: 206,
      headers: { 'content-length': '1000' },
      body: '; thumbnail begin',
    });
    const resposta = await pedirLocal(
      'http://192.168.1.4/local/peca.gcode',
      { headers: { Range: 'bytes=0-262143' } },
      15000
    );
    expect(resposta.ok).toBe(true);
    expect(resposta.status).toBe(206);
    expect(resposta.headers.get('content-length')).toBe('1000');
    await expect(resposta.text()).resolves.toBe('; thumbnail begin');
    expect(pedir).toHaveBeenCalledWith(
      'http://192.168.1.4/local/peca.gcode',
      'GET',
      { Range: 'bytes=0-262143' },
      null,
      null,
      15000
    );
  });

  it('POST de texto da consola vai com método, tipo e corpo', async () => {
    pedir.mockResolvedValue({ status: 200, body: '{"result":"ok"}' });
    const resposta = await pedirLocal(
      'http://192.168.1.50/printer/gcode/script',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ script: 'G28' }),
      },
      0
    );
    expect(resposta.ok).toBe(true);
    expect(pedir).toHaveBeenCalledWith(
      'http://192.168.1.50/printer/gcode/script',
      'POST',
      { 'Content-Type': 'application/json' },
      '{"script":"G28"}',
      null,
      0
    );
  });

  it('302 sobre POST repete como GET sem corpo; 307 mantém o POST', async () => {
    pedir
      .mockResolvedValueOnce({
        status: 302,
        location: 'http://192.168.1.50/fim',
      })
      .mockResolvedValueOnce({ status: 200, body: 'ok' });
    await pedirLocal('http://192.168.1.50/printer/gcode/script', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"script":"G28"}',
    });
    expect(pedir).toHaveBeenLastCalledWith(
      'http://192.168.1.50/fim',
      'GET',
      {},
      null,
      null,
      4000
    );

    pedir.mockReset();
    pedir
      .mockResolvedValueOnce({
        status: 307,
        location: 'http://192.168.1.50/outro',
      })
      .mockResolvedValueOnce({ status: 200, body: 'ok' });
    await pedirLocal('http://192.168.1.50/printer/gcode/script', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"script":"G28"}',
    });
    expect(pedir).toHaveBeenLastCalledWith(
      'http://192.168.1.50/outro',
      'POST',
      { 'Content-Type': 'application/json' },
      '{"script":"G28"}',
      null,
      4000
    );
  });

  it('upload multipart entrega as partes do FormData ao nativo', async () => {
    pedir.mockResolvedValue({ status: 200, body: '{"success":true}' });
    // Forma do FormData do React Native.
    const form = {
      _parts: [
        ['root', 'gcodes'],
        [
          'file',
          {
            uri: 'file:///cache/peca.gcode',
            name: 'peca.gcode',
            type: 'application/octet-stream',
          },
        ],
      ],
    };
    const resposta = await pedirLocal(
      'http://192.168.1.50/server/files/upload',
      { method: 'POST', body: form as unknown as FormData },
      120000
    );
    await expect(resposta.json()).resolves.toEqual({ success: true });
    expect(pedir).toHaveBeenCalledWith(
      'http://192.168.1.50/server/files/upload',
      'POST',
      {},
      null,
      [
        { nome: 'root', valor: 'gcodes' },
        {
          nome: 'file',
          uri: 'file:///cache/peca.gcode',
          nomeFicheiro: 'peca.gcode',
          tipo: 'application/octet-stream',
        },
      ],
      120000
    );
  });

  it('redirect do upload para fora da rede é recusado', async () => {
    pedir.mockResolvedValue({
      status: 307,
      location: 'http://example.com/roubar',
    });
    const form = { _parts: [['file', { uri: 'file:///cache/peca.gcode' }]] };
    await expect(
      pedirLocal('http://192.168.1.50:3030/uploadFile/upload', {
        method: 'POST',
        body: form as unknown as FormData,
      })
    ).rejects.toThrow('redirect_fora_da_rede');
    expect(pedir).toHaveBeenCalledTimes(1);
  });
});

describe('fronteira única', () => {
  it('nenhum ficheiro de src/ chama fetch fora de httpLocal.ts', () => {
    const raiz = path.join(__dirname, '..', 'src');
    const culpados: string[] = [];
    const andar = (dir: string) => {
      fs.readdirSync(dir, { withFileTypes: true }).forEach((e: any) => {
        const caminho = path.join(dir, e.name);
        if (e.isDirectory()) andar(caminho);
        else if (/\.(ts|tsx)$/.test(e.name)) {
          const texto = fs.readFileSync(caminho, 'utf8');
          if (/\bfetch\s*\(/.test(texto)) {
            culpados.push(path.relative(raiz, caminho));
          }
        }
      });
    };
    andar(raiz);
    expect(culpados).toEqual(['utils/httpLocal.ts']);
  });
});
