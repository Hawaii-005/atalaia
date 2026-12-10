import { limparMarcacao } from '../src/utils/consola';

describe('limparMarcacao (gcode_store do Moonraker)', () => {
  it('remove o span de cor do Moonraker', () => {
    expect(
      limparMarcacao('<span class="success--text">CANVAS Ready</span>')
    ).toBe('CANVAS Ready');
  });

  it('remove tags aninhadas e decodifica entidades', () => {
    expect(limparMarcacao('a <b>b</b> &lt;c&gt; &amp; d')).toBe('a b <c> & d');
  });

  it('deixa o texto simples intacto', () => {
    expect(limparMarcacao('echo: Idle timeout reached')).toBe(
      'echo: Idle timeout reached'
    );
  });
});
