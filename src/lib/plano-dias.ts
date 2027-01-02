/** Divide os capítulos de um livro pelos dias do plano, na ordem. Sobra de dias fica vazia. */
export function dividirCapitulos(livro: string, de: number, ate: number, dias: number): string[] {
  const total = ate - de + 1;
  if (total < 1 || dias < 1) return [];
  const usados = Math.min(dias, total);
  return Array.from({ length: usados }, (_, i) => {
    const a = de + Math.floor((i * total) / usados);
    const b = de + Math.floor(((i + 1) * total) / usados) - 1;
    return `${livro} ${a}${b > a ? `-${b}` : ""}`;
  });
}
