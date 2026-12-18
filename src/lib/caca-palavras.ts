/** Caça-palavras fixo para cada aula: a mesma semente gera sempre a mesma folha. */
export function cacaPalavras(palavras: string[], semente: string, lado = 10): string[][] {
  let s = [...semente].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const sorte = (n: number) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return Math.floor((s / 2 ** 32) * n);
  };
  const ordem = [...palavras].sort((a, b) => b.length - a.length);
  for (let tentativa = 0; tentativa < 200; tentativa++) {
    const g: string[][] = Array.from({ length: lado }, () => Array<string>(lado).fill(""));
    const coube = ordem.every((p) => {
      for (let t = 0; t < 80; t++) {
        const [dx, dy] = [[1, 0], [0, 1], [1, 1]][sorte(3)];
        const x = sorte(lado - dx * (p.length - 1));
        const y = sorte(lado - dy * (p.length - 1));
        if (![...p].every((l, i) => ["", l].includes(g[y + dy * i][x + dx * i]))) continue;
        [...p].forEach((l, i) => (g[y + dy * i][x + dx * i] = l));
        return true;
      }
      return false;
    });
    if (coube) return g.map((linha) => linha.map((l) => l || "ABCDEFGHIJLMNOPRSTUV"[sorte(20)]));
  }
  throw new Error(`Caça-palavras não coube: ${semente}`);
}
