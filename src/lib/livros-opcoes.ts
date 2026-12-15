import { LIVROS, totalCapitulos } from "@/lib/biblia";

/** Lista leve de livros para os seletores do navegador. */
export const livrosOpcoes = () => LIVROS.map((l) => ({ slug: l.slug, nome: l.nome, caps: totalCapitulos(l) }));
