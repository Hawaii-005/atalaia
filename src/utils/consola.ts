/**
 * O Moonraker devolve mensagens com marcação HTML (`<span class="success--text">`),
 * que o React Native mostra em bruto. Fica só o texto.
 */
export const limparMarcacao = (mensagem: string): string =>
  mensagem
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();
