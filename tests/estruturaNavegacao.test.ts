import {
  CASA_DOS_ECRAS,
  DESTINOS,
  VISTAS_FOLHA,
  destinoDaRota,
} from '../src/navigation/estrutura';
import { accaoMiniPlayer, podeParar } from '../src/utils/barraImpressao';

describe('estrutura de navegação (Precisão Laranja, fase 1)', () => {
  it('quatro destinos na ordem Agora/Máquinas/Biblioteca/Ajustes', () => {
    expect(DESTINOS.map(d => d.destino)).toEqual([
      'agora',
      'maquinas',
      'biblioteca',
      'ajustes',
    ]);
  });

  it('rotas internas antigas mantêm-se (deep links e partilha)', () => {
    expect(destinoDaRota('Inicio')).toBe('agora');
    expect(destinoDaRota('Impressora')).toBe('maquinas');
    expect(destinoDaRota('Biblioteca')).toBe('biblioteca');
    expect(destinoDaRota('Settings')).toBe('ajustes');
  });

  it('nenhum ecrã inventariado fica órfão', () => {
    const destinosValidos = new Set([
      'agora',
      'maquinas',
      'biblioteca',
      'ajustes',
      'transversal',
    ]);
    for (const [ecra, casa] of Object.entries(CASA_DOS_ECRAS)) {
      expect(destinosValidos.has(casa)).toBe(true);
      expect(ecra.length).toBeGreaterThan(0);
    }
    // Amostras de cada casa, incluindo fluxos que não podem perder-se.
    expect(CASA_DOS_ECRAS.Files).toBe('biblioteca');
    expect(CASA_DOS_ECRAS.Fila).toBe('biblioteca');
    expect(CASA_DOS_ECRAS.Camera).toBe('maquinas');
    expect(CASA_DOS_ECRAS.Consola).toBe('maquinas');
    expect(CASA_DOS_ECRAS.ReceberPartilha).toBe('transversal');
    expect(CASA_DOS_ECRAS['Settings.Aparencia']).toBe('ajustes');
  });

  it('folha da máquina é Painel/Câmara/Consola', () => {
    expect(VISTAS_FOLHA.map(v => v.vista)).toEqual([
      'painel',
      'camara',
      'consola',
    ]);
  });
});

describe('mini-player: acções por estado', () => {
  it('a imprimir pausa; em pausa retoma; a preparar não tem acção principal', () => {
    expect(accaoMiniPlayer('imprimindo')).toBe('pausar');
    expect(accaoMiniPlayer('pausada')).toBe('retomar');
    expect(accaoMiniPlayer('preparando')).toBeNull();
    expect(accaoMiniPlayer('pronta')).toBeNull();
  });

  it('parar só com trabalho a correr', () => {
    expect(podeParar('imprimindo')).toBe(true);
    expect(podeParar('pausada')).toBe(true);
    expect(podeParar('preparando')).toBe(true);
    expect(podeParar('pronta')).toBe(false);
    expect(podeParar('terminada')).toBe(false);
  });
});
