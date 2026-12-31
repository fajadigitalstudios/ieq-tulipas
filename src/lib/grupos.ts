import type { NomeIcone } from "@/components/icone";

export const TIPOS_GRUPO: Record<string, string> = {
  igreja: "A igreja",
  grupo_missionario: "Grupo missionário",
  ministerio: "Ministério",
  celula: "Célula",
};

/** Seções da lista de grupos, na ordem em que aparecem. */
export const SECOES_GRUPO: [string, string][] = [
  ["igreja", "A igreja"],
  ["grupo_missionario", "Grupos missionários"],
  ["celula", "Células"],
  ["ministerio", "Ministérios"],
];

export type CorGrupo = "vermelho" | "amarelo" | "azul" | "roxo";

/** Classes prontas (o Tailwind precisa enxergar os nomes inteiros). */
export const COR_GRUPO: Record<CorGrupo, { forte: string; claro: string; texto: string }> = {
  vermelho: { forte: "bg-vermelho text-white", claro: "bg-vermelho-claro", texto: "text-vermelho" },
  amarelo: { forte: "bg-amarelo text-zinc-900", claro: "bg-amarelo-claro", texto: "text-amarelo-escuro" },
  azul: { forte: "bg-azul text-white", claro: "bg-azul-claro", texto: "text-azul" },
  roxo: { forte: "bg-roxo text-white", claro: "bg-roxo-claro", texto: "text-roxo" },
};

export const corDoGrupo = (g: { cor?: string | null }) => COR_GRUPO[(g.cor as CorGrupo) ?? "roxo"] ?? COR_GRUPO.roxo;
export const iconeDoGrupo = (g: { icone?: string | null; tipo?: string }) => (g.icone || (g.tipo === "celula" ? "casa" : "pessoas")) as NomeIcone;

export type TipoConteudo = "foto" | "instagram" | "youtube" | "material" | "devocional";

/** Endereço de incorporação de um post/reel do Instagram (sem chave de API). */
export function embedInstagram(url: string | null): string | null {
  if (!url) return null;
  const m = url.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/);
  return m ? `https://www.instagram.com/${m[1]}/${m[2]}/embed` : null;
}
