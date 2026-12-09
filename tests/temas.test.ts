import {
  temas,
  temaPredefinido,
  nomesDosTemas,
  duracaoMovimento,
} from '../src/theme/tokensV6';
import { ORDEM_TEMAS, TEMAS, TEMA_PREDEFINIDO } from '../src/theme/temas';

// tokensV6 lê Platform.select para a fonte de números; nos testes (node)
// basta o ramo Android. O jest eleva o mock acima dos imports.
jest.mock('react-native', () => ({
  Platform: { select: (opcoes: Record<string, string>) => opcoes.android },
}));

/** Luminância relativa WCAG 2.x de um hex #RRGGBB. */
const luminancia = (hex: string): number => {
  const canal = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  const n = parseInt(hex.replace('#', ''), 16);
  return (
    0.2126 * canal((n >> 16) & 255) +
    0.7152 * canal((n >> 8) & 255) +
    0.0722 * canal(n & 255)
  );
};

const contraste = (a: string, b: string): number => {
  const [maior, menor] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (maior + 0.05) / (menor + 0.05);
};

describe('Oficina Clara (conceito B, continua seleccionável)', () => {
  const p = temas.oficina;

  it('já não é o predefinido, mas continua no selector', () => {
    expect(ORDEM_TEMAS).toContain('oficina');
    expect(nomesDosTemas.oficina).toBe('Oficina Clara');
    expect(p.modo).toBe('claro');
  });

  it('mantém um tema escuro opcional', () => {
    expect(temas.ametista.modo).toBe('escuro');
    expect(ORDEM_TEMAS).toContain('ametista');
    expect(TEMAS.ametista.escuro).toBe(true);
  });

  it.each([
    ['texto sobre fundo', p.texto, p.fundo, 7],
    ['texto sobre cartão', p.texto, p.cartao, 7],
    ['texto secundário sobre fundo', p.textoSecundario, p.fundo, 4.5],
    ['texto secundário sobre cartão', p.textoSecundario, p.cartao, 4.5],
    ['primária (teal) sobre cartão', p.primaria, p.cartao, 4.5],
    ['texto sobre primária', p.textoSobrePrimaria, p.primaria, 4.5],
    ['sucesso sobre o seu fundo', p.sucesso, p.sucessoFundo, 4.5],
    ['aviso sobre o seu fundo', p.aviso, p.avisoFundo, 4.5],
    ['perigo sobre o seu fundo', p.perigo, p.perigoFundo, 4.5],
    ['texto sobre perigo', p.textoSobrePerigo, p.perigo, 4.5],
    ['bico (laranja de calor) sobre cartão', p.bico, p.cartao, 4.5],
    ['mesa sobre cartão', p.mesa, p.cartao, 4.5],
  ])('contraste AA: %s ≥ %d:1', (_nome, frente, fundo, minimo) => {
    expect(contraste(frente, fundo)).toBeGreaterThanOrEqual(minimo as number);
  });

  it('perigo é vermelho, distinto do laranja de calor/marca', () => {
    // O destrutivo nunca se confunde com o acento quente do conceito.
    expect(p.perigo).not.toBe(p.bico);
    expect(contraste(p.perigo, p.bico)).toBeGreaterThan(1.2);
  });
});

describe('Precisão Laranja (conceito D, fase 2)', () => {
  const clara = temas.precisao;
  const noite = temas.precisaoNoite;

  it('é o tema predefinido e o primeiro do selector; noite é o escuro', () => {
    expect(temaPredefinido).toBe('precisao');
    expect(TEMA_PREDEFINIDO).toBe('precisao');
    expect(ORDEM_TEMAS[0]).toBe('precisao');
    expect(ORDEM_TEMAS[1]).toBe('precisaoNoite');
    expect(nomesDosTemas.precisao).toBe('Precisão Laranja');
    expect(clara.modo).toBe('claro');
    expect(noite.modo).toBe('escuro');
    expect(TEMAS.precisaoNoite.escuro).toBe(true);
  });

  it.each([
    ['texto sobre fundo agrupado', clara.texto, clara.fundo, 7],
    ['texto sobre cartão branco', clara.texto, clara.cartao, 7],
    ['texto secundário sobre fundo', clara.textoSecundario, clara.fundo, 4.5],
    ['texto secundário sobre cartão', clara.textoSecundario, clara.cartao, 4.5],
    ['laranja de texto sobre cartão', clara.primariaTexto, clara.cartao, 4.5],
    ['laranja de texto sobre fundo', clara.primariaTexto, clara.fundo, 4.5],
    ['texto sobre primária', clara.textoSobrePrimaria, clara.primaria, 4.5],
    ['sucesso sobre o seu fundo', clara.sucesso, clara.sucessoFundo, 4.5],
    ['aviso sobre o seu fundo', clara.aviso, clara.avisoFundo, 4.5],
    ['perigo sobre o seu fundo', clara.perigo, clara.perigoFundo, 4.5],
    ['texto sobre perigo', clara.textoSobrePerigo, clara.perigo, 4.5],
    ['bico sobre cartão', clara.bico, clara.cartao, 4.5],
    ['mesa sobre cartão', clara.mesa, clara.cartao, 4.5],
    ['texto da ilha sobre a ilha', clara.ilhaTexto, clara.ilha, 7],
    ['texto secundário da ilha', clara.ilhaTextoSecundario, clara.ilha, 4.5],
    ['laranja gráfico sobre a ilha', clara.acentoGrafico, clara.ilha, 4.5],
    ['noite: texto sobre fundo', noite.texto, noite.fundo, 7],
    ['noite: texto sobre cartão', noite.texto, noite.cartao, 7],
    [
      'noite: texto secundário sobre fundo',
      noite.textoSecundario,
      noite.fundo,
      4.5,
    ],
    [
      'noite: laranja de texto sobre fundo',
      noite.primariaTexto,
      noite.fundo,
      4.5,
    ],
    [
      'noite: texto sobre primária',
      noite.textoSobrePrimaria,
      noite.primaria,
      4.5,
    ],
    ['noite: texto da ilha', noite.ilhaTexto, noite.ilha, 7],
    ['noite: laranja gráfico na ilha', noite.acentoGrafico, noite.ilha, 4.5],
    ['noite: perigo sobre o seu fundo', noite.perigo, noite.perigoFundo, 4.5],
  ])('contraste AA: %s ≥ %d:1', (_nome, frente, fundo, minimo) => {
    expect(contraste(frente, fundo)).toBeGreaterThanOrEqual(minimo as number);
  });

  it('perigo (vermelho) distinto do laranja de marca, nos dois modos', () => {
    // Vermelho vs laranja distinguem-se pelo matiz, não pela luminância.
    const matiz = (hex: string): number => {
      const n = parseInt(hex.replace('#', ''), 16);
      const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(
        v => v / 255
      );
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      if (max === min) return 0;
      const d = max - min;
      const h =
        max === r
          ? ((g - b) / d) % 6
          : max === g
            ? (b - r) / d + 2
            : (r - g) / d + 4;
      return (((h * 60) % 360) + 360) % 360;
    };
    for (const p of [clara, noite]) {
      expect(p.perigo).not.toBe(p.acentoGrafico);
      expect(
        Math.abs(matiz(p.perigo) - matiz(p.acentoGrafico))
      ).toBeGreaterThan(15);
    }
  });

  it('as ilhas ficam escuras nos dois modos; superfícies é que mudam', () => {
    expect(luminancia(clara.ilha)).toBeLessThan(0.02);
    expect(luminancia(noite.ilha)).toBeLessThan(0.02);
    expect(luminancia(clara.fundo)).toBeGreaterThan(0.8);
    expect(luminancia(noite.fundo)).toBeLessThan(0.02);
  });

  it('movimento reduzido anula durações', () => {
    expect(duracaoMovimento(280, false)).toBe(280);
    expect(duracaoMovimento(280, true)).toBe(0);
  });
});
