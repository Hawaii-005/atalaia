import { temas, temaPredefinido, nomesDosTemas } from '../src/theme/tokensV6';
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

describe('Oficina Clara (conceito B)', () => {
  const p = temas.oficina;

  it('é o tema predefinido e o primeiro do selector', () => {
    expect(temaPredefinido).toBe('oficina');
    expect(TEMA_PREDEFINIDO).toBe('oficina');
    expect(ORDEM_TEMAS[0]).toBe('oficina');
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
