/** Quebra o texto em linhas que cabem na largura, com a letra já escolhida no desenho. */
export function quebrar(c: CanvasRenderingContext2D, texto: string, largura: number) {
  const linhas: string[] = [];
  let atual = "";
  for (let palavra of texto.split(/\s+/)) {
    if (!atual || c.measureText(`${atual} ${palavra}`).width <= largura) atual = atual ? `${atual} ${palavra}` : palavra;
    else {
      linhas.push(atual);
      atual = palavra;
    }
    // Palavra maior que a coluna: corta no meio
    while (c.measureText(atual).width > largura && atual.length > 1) {
      let n = atual.length - 1;
      while (n > 1 && c.measureText(atual.slice(0, n)).width > largura) n--;
      linhas.push(atual.slice(0, n));
      palavra = atual.slice(n);
      atual = palavra;
    }
  }
  return atual ? [...linhas, atual] : linhas;
}
