import {
  importarFicheiros,
  importarFilamentos,
  importarFila,
  lerBackup,
  montarBackup,
  VERSAO_BACKUP,
} from '../src/utils/backup';
import { estadoVazio as estadoFicheirosVazio } from '../src/utils/ficheiros/modelo';
import { estadoVazio } from '../src/utils/filamentos/armazenamento';

const impressoras = [
  {
    printerName: 'Centauri Carbon',
    ipAddress: '192.168.1.7',
    mainboardId: 'abc',
  },
];

const bobina = {
  id: 'b1',
  printerId: 'p1',
  nome: 'PLA preto',
  marca: 'Elegoo',
  material: 'PLA',
  cor: '#111111',
  pesoInicial: 1000,
  restante: 500,
  preco: 20,
  criadoEm: 1000,
};

describe('montarBackup', () => {
  it('leva impressoras, preferências e inventário', () => {
    const estado = estadoVazio();
    estado.bobinas.push(bobina);
    const backup = montarBackup({
      impressoras,
      preferencias: { filaAuto: true },
      filamentos: estado,
      criadoEm: '2026-10-31T00:00:00.000Z',
    });

    expect(backup.versao).toBe(VERSAO_BACKUP);
    expect(backup.impressoras).toHaveLength(1);
    expect(backup.preferencias).toEqual({ filaAuto: true });
    expect(backup.filamentos?.bobinas).toHaveLength(1);
    expect(backup.criadoEm).toBe('2026-10-31T00:00:00.000Z');
  });

  it('continua a gerar um backup válido sem inventário', () => {
    const backup = montarBackup({ impressoras, preferencias: {} });
    expect(backup.filamentos).toBeUndefined();
    expect(() => lerBackup(JSON.stringify(backup))).not.toThrow();
  });
});

describe('lerBackup', () => {
  it('importa um backup antigo (versão 1, sem inventário)', () => {
    const antigo = JSON.stringify({
      versao: 1,
      criadoEm: '2026-01-01T00:00:00.000Z',
      impressoras,
      preferencias: { statusIntervalMs: 5000 },
    });
    const lido = lerBackup(antigo);
    expect(lido.versao).toBe(1);
    expect(lido.impressoras[0].printerName).toBe('Centauri Carbon');
    expect(lido.filamentos).toBeUndefined();
    expect(lido.preferencias).toEqual({ statusIntervalMs: 5000 });
  });

  it('lê o inventário da versão 2', () => {
    const lido = lerBackup(
      JSON.stringify({
        versao: 2,
        impressoras,
        preferencias: {},
        filamentos: {
          bobinas: [bobina],
          garrafas: [],
          pendentes: [],
          perfis: [],
          usos: [],
        },
      })
    );
    expect(lido.filamentos?.bobinas).toHaveLength(1);
  });

  it('descarta impressoras sem nome ou sem endereço', () => {
    const lido = lerBackup(
      JSON.stringify({
        impressoras: [
          impressoras[0],
          { printerName: 'X' },
          { ipAddress: '1.2.3.4' },
        ],
      })
    );
    expect(lido.impressoras).toHaveLength(1);
  });

  it('recusa JSON inválido e ficheiros que não são backups', () => {
    expect(() => lerBackup('{nada')).toThrow();
    expect(() => lerBackup(JSON.stringify({ hello: 'world' }))).toThrow(
      /impressoras/
    );
  });
});

describe('importarFilamentos', () => {
  it('não mexe em nada quando o backup não traz inventário', () => {
    const estado = estadoVazio();
    estado.bobinas.push(bobina);
    const { estado: depois, bobinasNovas } = importarFilamentos(estado, {
      versao: 1,
      criadoEm: '2026-01-01T00:00:00.000Z',
      impressoras,
      preferencias: {},
    });
    expect(depois.bobinas).toHaveLength(1);
    expect(bobinasNovas).toBe(0);
  });

  it('acrescenta bobinas novas e conta-as', () => {
    const backup = lerBackup(
      JSON.stringify({
        versao: 2,
        impressoras,
        preferencias: {},
        filamentos: {
          bobinas: [bobina, { ...bobina, id: 'b2', nome: 'PETG' }],
          garrafas: [],
          pendentes: [],
          perfis: [],
          usos: [],
        },
      })
    );
    const { estado, bobinasNovas } = importarFilamentos(estadoVazio(), backup);
    expect(estado.bobinas).toHaveLength(2);
    expect(bobinasNovas).toBe(2);
  });

  it('um id repetido é substituído pelo do backup, sem duplicar', () => {
    const actual = estadoVazio();
    actual.bobinas.push({ ...bobina, restante: 999 });
    const backup = lerBackup(
      JSON.stringify({
        versao: 2,
        impressoras,
        preferencias: {},
        filamentos: {
          bobinas: [bobina],
          garrafas: [],
          pendentes: [],
          perfis: [],
          usos: [],
        },
      })
    );
    const { estado, bobinasNovas } = importarFilamentos(actual, backup);
    expect(bobinasNovas).toBe(0);
    expect(estado.bobinas).toHaveLength(1);
    expect(estado.bobinas[0].restante).toBe(500);
  });

  it('não perde garrafas e pendentes que já existiam', () => {
    const actual = estadoVazio();
    actual.garrafas.push({
      id: 'g1',
      printerId: 's1',
      nome: 'Resina',
      cor: '#222222',
      volumeInicial: 1000,
      preco: 30,
      restante: 800,
      criadoEm: 1,
    });
    const backup = lerBackup(
      JSON.stringify({
        versao: 2,
        impressoras,
        preferencias: {},
        filamentos: {
          bobinas: [bobina],
          garrafas: [],
          pendentes: [],
          perfis: [],
          usos: [],
        },
      })
    );
    const { estado } = importarFilamentos(actual, backup);
    expect(estado.garrafas.map(g => g.id)).toEqual(['g1']);
    expect(estado.bobinas).toHaveLength(1);
  });
});

const registo = {
  chave: 'p1|/local/peça.gcode|1000',
  printerId: 'p1',
  nome: '/local/peça.gcode',
  tamanho: 1000,
  favorito: true,
  reimpressoes: 3,
  ultimaImpressao: '2026-11-01T09:00:00.000Z',
  etiquetas: ['cliente'],
};

describe('registo de ficheiros na cópia de segurança', () => {
  it('a partir da versão 3 a cópia leva os registos', () => {
    const ficheiros = estadoFicheirosVazio();
    ficheiros.registos.push(registo);
    const backup = montarBackup({
      impressoras,
      preferencias: {},
      ficheiros,
    });
    expect(backup.versao).toBe(VERSAO_BACKUP);
    expect(backup.ficheiros?.registos).toHaveLength(1);
  });

  it('um backup da versão 2 entra sem ficheiros e sem erro', () => {
    const lido = lerBackup(
      JSON.stringify({
        versao: 2,
        impressoras,
        preferencias: {},
        filamentos: {
          bobinas: [],
          garrafas: [],
          pendentes: [],
          perfis: [],
          usos: [],
        },
      })
    );
    expect(lido.ficheiros).toBeUndefined();
    expect(() => importarFicheiros(estadoFicheirosVazio(), lido)).not.toThrow();
  });

  it('lê os registos da versão 3 e descarta lixo', () => {
    const lido = lerBackup(
      JSON.stringify({
        versao: 3,
        impressoras,
        preferencias: {},
        ficheiros: { registos: [registo, { nada: true }, null] },
      })
    );
    expect(lido.ficheiros?.registos).toHaveLength(1);
  });

  it('um backup sem a chave ficheiros não rebenta o import', () => {
    const lido = lerBackup(
      JSON.stringify({
        versao: 3,
        impressoras,
        preferencias: {},
        ficheiros: 'estragado',
      })
    );
    expect(lido.ficheiros).toBeUndefined();
  });

  it('importa sem duplicar e conta os novos', () => {
    const actual = estadoFicheirosVazio();
    actual.registos.push({ ...registo, reimpressoes: 1 });
    const backup = lerBackup(
      JSON.stringify({
        versao: 3,
        impressoras,
        preferencias: {},
        ficheiros: {
          registos: [
            registo,
            {
              ...registo,
              chave: 'p1|/local/outro.gcode|',
              nome: '/local/outro.gcode',
            },
          ],
        },
      })
    );
    const { estado, novos } = importarFicheiros(actual, backup);
    expect(novos).toBe(1);
    expect(estado.registos).toHaveLength(2);
    // O backup ganha: é um restauro.
    expect(
      estado.registos.find(r => r.chave === registo.chave)?.reimpressoes
    ).toBe(3);
  });
});

describe('identidade da impressora (versão 5)', () => {
  const saturno = {
    id: 'saturno-antigo',
    printerName: 'Saturn 3 Ultra',
    ipAddress: '192.168.1.8',
    mainboardId: 'mb-saturno',
    kind: 'resin' as const,
    firmware: 'sdcp' as const,
    sdcpId: 'sdcp-saturno',
  };
  const cosmos = {
    id: 'cosmos-antigo',
    printerName: 'Centauri COSMOS',
    ipAddress: '192.168.1.9',
    alternateIp: '100.64.0.9',
    mainboardId: 'mb-cosmos',
    kind: 'fdm' as const,
    firmware: 'moonraker' as const,
  };

  it('a ida e volta preserva id, kind, firmware e sdcpId', () => {
    const backup = montarBackup({
      impressoras: [saturno, cosmos],
      preferencias: {},
    });
    expect(backup.versao).toBe(5);
    const lido = lerBackup(JSON.stringify(backup));
    expect(lido.impressoras).toEqual([saturno, cosmos]);
  });

  it('descarta kind/firmware desconhecidos em vez de os inventar', () => {
    const lido = lerBackup(
      JSON.stringify({
        versao: 5,
        impressoras: [
          { ...saturno, kind: 'laser', firmware: 'marlin', id: 42 },
        ],
        preferencias: {},
      })
    );
    expect(lido.impressoras[0].kind).toBeUndefined();
    expect(lido.impressoras[0].firmware).toBeUndefined();
    expect(lido.impressoras[0].id).toBeUndefined();
    expect(lido.impressoras[0].sdcpId).toBe('sdcp-saturno');
  });

  it('backup antigo sem identidade continua a entrar (valores por defeito no restauro)', () => {
    const lido = lerBackup(
      JSON.stringify({ versao: 4, impressoras, preferencias: {} })
    );
    expect(lido.impressoras[0]).toEqual({
      printerName: 'Centauri Carbon',
      ipAddress: '192.168.1.7',
      mainboardId: 'abc',
    });
  });
});

describe('remapeamento de printerId no restauro', () => {
  const mapa = { p1: 'p1-novo', s1: 's1-novo' };

  it('filamentos: bobinas, garrafas, pendentes e usos seguem o mapa', () => {
    const backup = lerBackup(
      JSON.stringify({
        versao: 5,
        impressoras,
        preferencias: {},
        filamentos: {
          bobinas: [bobina],
          garrafas: [
            {
              id: 'g1',
              printerId: 's1',
              nome: 'Resina',
              cor: '#222222',
              volumeInicial: 1000,
              preco: 30,
              restante: 800,
              criadoEm: 1,
            },
          ],
          pendentes: [
            {
              id: 'pend1',
              printerId: 'p1',
              filename: 'a.gcode',
              quando: 1,
              gramas: 10,
            },
          ],
          perfis: [],
          usos: [
            {
              id: 'u1',
              jobId: 'job1',
              printerId: 'p1',
              spoolId: 'b1',
              gramas: 10,
              custo: 1,
              quando: 1,
            },
          ],
        },
      })
    );
    const { estado } = importarFilamentos(estadoVazio(), backup, mapa);
    expect(estado.bobinas[0].printerId).toBe('p1-novo');
    expect(estado.garrafas[0].printerId).toBe('s1-novo');
    expect(estado.pendentes[0].printerId).toBe('p1-novo');
    expect(estado.usos[0].printerId).toBe('p1-novo');
  });

  it('ficheiros: printerId e prefixo da chave são remapeados', () => {
    const backup = lerBackup(
      JSON.stringify({
        versao: 5,
        impressoras,
        preferencias: {},
        ficheiros: { registos: [registo] },
      })
    );
    const { estado } = importarFicheiros(estadoFicheirosVazio(), backup, mapa);
    expect(estado.registos[0].printerId).toBe('p1-novo');
    expect(estado.registos[0].chave).toBe('p1-novo|/local/peça.gcode|1000');
  });

  it('fila: itens seguem o mapa e os desconhecidos ficam como estão', () => {
    const backup = lerBackup(
      JSON.stringify({
        versao: 5,
        impressoras,
        preferencias: {},
        fila: {
          itens: [
            { id: 'f1', printerId: 'p1', name: 'a.gcode', label: 'a.gcode' },
            { id: 'f2', printerId: 'outra', name: 'b.gcode', label: 'b.gcode' },
          ],
        },
      })
    );
    const { fila, novos } = importarFila([], backup, mapa);
    expect(novos).toBe(2);
    expect(fila.map(i => i.printerId)).toEqual(['p1-novo', 'outra']);
  });

  it('sem mapa, o comportamento anterior mantém-se', () => {
    const backup = lerBackup(
      JSON.stringify({
        versao: 4,
        impressoras,
        preferencias: {},
        fila: {
          itens: [
            { id: 'f1', printerId: 'p1', name: 'a.gcode', label: 'a.gcode' },
          ],
        },
      })
    );
    const { fila } = importarFila([], backup);
    expect(fila[0].printerId).toBe('p1');
  });
});
