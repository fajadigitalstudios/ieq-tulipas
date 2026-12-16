/** Cores de marca-texto da Bíblia (nome, como aparece e a cor de fundo). */
export const CORES_BIBLIA = [
  { id: "amarelo", nome: "Amarelo", fundo: "#fde68a" },
  { id: "verde", nome: "Verde", fundo: "#bbf7d0" },
  { id: "azul", nome: "Azul", fundo: "#bae6fd" },
  { id: "rosa", nome: "Rosa", fundo: "#fbcfe8" },
  { id: "laranja", nome: "Laranja", fundo: "#fed7aa" },
  { id: "roxo", nome: "Roxo", fundo: "#ddd6fe" },
] as const;
export type CorBiblia = (typeof CORES_BIBLIA)[number]["id"];
export const ehCorBiblia = (c: string | null): c is CorBiblia => CORES_BIBLIA.some((x) => x.id === c);
