import type { NomeIcone } from "@/components/icones-desenho";

/** Os 4 passos do devocional, na ordem. */
export const PASSOS = [
  { id: "frase", nome: "Frase do dia", cor: "bg-amarelo text-zinc-900", icone: "aspas" },
  { id: "passagem", nome: "Passagem", cor: "bg-azul text-white", icone: "biblia" },
  { id: "devocional", nome: "Devocional", cor: "bg-vermelho text-white", icone: "coracao" },
  { id: "oracao", nome: "Oração", cor: "bg-roxo text-white", icone: "pomba" },
] as const satisfies readonly { id: string; nome: string; cor: string; icone: NomeIcone }[];
export type Passo = (typeof PASSOS)[number]["id"];
export const ehPasso = (p: unknown): p is Passo => PASSOS.some((x) => x.id === p);

