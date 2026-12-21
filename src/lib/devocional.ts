import { chaveDia } from "@/lib/tempo";
import { lerCapitulo, totalCapitulos } from "@/lib/biblia";
import { lerReferencia } from "@/lib/referencia";

export { PASSOS, ehPasso, type Passo } from "@/lib/devocional-passos";

/** Data de hoje no fuso da igreja, "AAAA-MM-DD". */
export const hojeIgreja = () => chaveDia(new Date());

export type Versiculo = [number, string];
export type Trecho = { titulo: string; livroSlug: string; usfm: string; capitulo: number; total: number; versiculos: Versiculo[]; inicio: number | null; fim: number | null };

/** Texto de uma referência ("Marcos 4:35-41"). `completo` traz o capítulo inteiro (com os versículos marcados). */
export async function lerTrecho(ref: string, completo = false): Promise<Trecho | null> {
  const r = lerReferencia(ref);
  if (!r) return null;
  const total = totalCapitulos(r.livro);
  if (r.capitulo < 1 || r.capitulo > total) return null;
  const cap = await lerCapitulo(r.livro, r.capitulo);
  if (!cap) return null;
  const versiculos = completo || r.inicio == null ? cap : cap.filter(([n]) => n >= r.inicio! && n <= (r.fim ?? r.inicio!));
  const faixa = r.inicio == null ? "" : `:${r.inicio}${r.fim && r.fim !== r.inicio ? `-${r.fim}` : ""}`;
  return {
    titulo: `${r.livro.nome} ${r.capitulo}${faixa}`,
    livroSlug: r.livro.slug,
    usfm: r.livro.usfm,
    capitulo: r.capitulo,
    total,
    versiculos: versiculos.length ? versiculos : cap,
    inicio: r.inicio,
    fim: r.fim,
  };
}
