import { criarClienteServidor } from "@/lib/supabase/server";

export type Louvor = { id: string; slug: string; titulo: string; artista: string | null; youtube_id: string | null; genius_id: number | null; tom: string | null; tem_cifra: boolean };

export async function louvoresPublicados(): Promise<Louvor[]> {
  const db = await criarClienteServidor();
  const [{ data }, { data: com }] = await Promise.all([
    db.from("louvores").select("id, slug, titulo, artista, youtube_id, genius_id, tom").eq("status", "publicado").order("ordem").order("titulo").limit(1000),
    db.from("louvores").select("id").eq("status", "publicado").not("cifra", "is", null),
  ]);
  const comCifra = new Set((com ?? []).map((c) => c.id));
  return (data ?? []).map((l) => ({ ...l, tem_cifra: comCifra.has(l.id) }));
}
