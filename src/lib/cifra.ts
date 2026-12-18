/** Letra com cifra em texto simples: linhas de acordes em cima das linhas de letra. */

const NOTAS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const BEMOIS: Record<string, string> = { Db: "C#", Eb: "D#", Gb: "F#", Ab: "G#", Bb: "A#", Cb: "B", Fb: "E", "E#": "F", "B#": "C" };
const ACORDE = /^[A-G][#b]?(?:m|maj|min|dim|aug|sus|add|º|°|\+|-|M|\d|\(|\)|#|b|,)*(?:\/[A-G][#b]?)?$/;

export const TONS = NOTAS;

function subirNota(nota: string, n: number) {
  const i = NOTAS.indexOf(BEMOIS[nota] ?? nota);
  return i < 0 ? nota : NOTAS[(((i + n) % 12) + 12) % 12];
}

export function mudarAcorde(acorde: string, n: number) {
  if (!n) return acorde;
  return acorde.replace(/^[A-G][#b]?|\/[A-G][#b]?$/g, (m) => (m.startsWith("/") ? `/${subirNota(m.slice(1), n)}` : subirNota(m, n)));
}

export type LinhaCifra = { tipo: "acordes" | "letra" | "parte" | "vazia"; texto: string };

/** Separa as linhas: acordes, letra e nome da parte, como [Refrão]. */
export function lerCifra(texto: string): LinhaCifra[] {
  return texto.replace(/\r/g, "").split("\n").map((l) => {
    const t = l.trim();
    if (!t) return { tipo: "vazia", texto: "" };
    if (/^\[[^\]]{2,40}\]$/.test(t) && !ACORDE.test(t.slice(1, -1))) return { tipo: "parte", texto: t.slice(1, -1) };
    if (t.split(/\s+/).every((p) => ACORDE.test(p))) return { tipo: "acordes", texto: l };
    return { tipo: "letra", texto: l };
  });
}

/** Muda o tom da linha sem tirar cada acorde de cima da sua sílaba. */
export function mudarLinha(linha: string, n: number) {
  if (!n) return linha;
  let saida = "";
  for (const m of linha.matchAll(/\S+/g)) {
    const coluna = saida ? Math.max(saida.length + 1, m.index) : m.index;
    saida = saida.padEnd(coluna) + mudarAcorde(m[0], n);
  }
  return saida;
}
