/** Acordes maiores e menores: nome, notas e onde vai cada dedo no violão e no teclado. */

export type Acorde = { raiz: number; menor: boolean; nome: string; extenso: string };
export type Forma = { trastes: (number | null)[]; dedos: number[] };

export const TOM = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const SUSTENIDO = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const BEMOL = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const FALADO: Record<string, string> = { C: "Dó", D: "Ré", E: "Mi", F: "Fá", G: "Sol", A: "Lá", B: "Si" };
export const falar = (n: string) => FALADO[n[0]] + (n[1] === "#" ? " sustenido" : n[1] === "b" ? " bemol" : "");

/** Os seis acordes que combinam com o tom: 1, 2, 3, 4, 5 e 6. */
export function acordesDoTom(tom: number): Acorde[] {
  const nomes = [1, 3, 5, 8, 10].includes(tom) ? BEMOL : SUSTENIDO;
  return ([[0, false], [2, true], [4, true], [5, false], [7, false], [9, true]] as const).map(([d, menor]) => {
    const raiz = (tom + d) % 12;
    return { raiz, menor, nome: nomes[raiz] + (menor ? "m" : ""), extenso: `${falar(nomes[raiz])} ${menor ? "menor" : "maior"}` };
  });
}

/** Lê o tom cadastrado no louvor ("G", "F#m"); tom menor usa o maior que tem os mesmos acordes. */
export function lerTom(t: string | null) {
  const m = t?.match(/^([A-G][#b]?)(m?)$/);
  if (!m) return 0;
  const i = Math.max(SUSTENIDO.indexOf(m[1]), BEMOL.indexOf(m[1]));
  return i < 0 ? 0 : (i + (m[2] ? 3 : 0)) % 12;
}

export const SEQUENCIAS: [nome: string, passos: number[]][] = [
  ["1 · 5 · 6 · 4", [0, 4, 5, 3]],
  ["1 · 4 · 5 · 4", [0, 3, 4, 3]],
  ["6 · 4 · 1 · 5", [5, 3, 0, 4]],
  ["1 · 6 · 4 · 5", [0, 5, 3, 4]],
];

const X = null;
// Da corda mais grossa (6ª) para a mais fina (1ª). Dedo 0 = corda solta ou parada.
const ABERTOS: Record<string, Forma> = {
  C: { trastes: [X, 3, 2, 0, 1, 0], dedos: [0, 3, 2, 0, 1, 0] },
  D: { trastes: [X, X, 0, 2, 3, 2], dedos: [0, 0, 0, 1, 3, 2] },
  Dm: { trastes: [X, X, 0, 2, 3, 1], dedos: [0, 0, 0, 2, 3, 1] },
  E: { trastes: [0, 2, 2, 1, 0, 0], dedos: [0, 2, 3, 1, 0, 0] },
  Em: { trastes: [0, 2, 2, 0, 0, 0], dedos: [0, 2, 3, 0, 0, 0] },
  G: { trastes: [3, 2, 0, 0, 0, 3], dedos: [2, 1, 0, 0, 0, 3] },
  A: { trastes: [X, 0, 2, 2, 2, 0], dedos: [0, 0, 1, 2, 3, 0] },
  Am: { trastes: [X, 0, 2, 2, 1, 0], dedos: [0, 0, 2, 3, 1, 0] },
};

export function noViolao({ raiz, menor }: Acorde): Forma {
  const aberto = ABERTOS[SUSTENIDO[raiz] + (menor ? "m" : "")];
  if (aberto) return aberto;
  const e = (raiz + 8) % 12; // casa da pestana com o baixo na 6ª corda
  if (e <= 4) return menor ? { trastes: [e, e + 2, e + 2, e, e, e], dedos: [1, 3, 4, 1, 1, 1] } : { trastes: [e, e + 2, e + 2, e + 1, e, e], dedos: [1, 3, 4, 2, 1, 1] };
  const a = (raiz + 3) % 12; // casa da pestana com o baixo na 5ª corda
  return menor ? { trastes: [X, a, a + 2, a + 2, a + 1, a], dedos: [0, 1, 3, 4, 2, 1] } : { trastes: [X, a, a + 2, a + 2, a + 2, a], dedos: [0, 1, 2, 3, 4, 1] };
}

const CORDAS = [40, 45, 50, 55, 59, 64];
/** Nota de cada corda (número MIDI), ou null se a corda não toca. */
export const notasViolao = (f: Forma) => f.trastes.map((t, i) => (t === null ? null : CORDAS[i] + t));
/** Dedos 1, 3 e 5 da mão direita, a partir do dó do meio. */
export const notasTeclado = ({ raiz, menor }: Acorde) => [60 + raiz, 60 + raiz + (menor ? 3 : 4), 60 + raiz + 7];
