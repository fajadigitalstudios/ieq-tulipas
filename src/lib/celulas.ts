import { criarClienteServidor } from "@/lib/supabase/server";

/** Células no ar, na ordem da semana. Com um grupo, só as daquele grupo. */
export async function celulasNoAr(doGrupo?: string) {
  const db = await criarClienteServidor();
  let q = db.from("grupos").select("id, slug, nome, proposito, dia_semana, horario, local, grupo_lideres(nome, papel)").eq("tipo", "celula").eq("status", "publicado").eq("grupo_lideres.autorizado", true).order("dia_semana").order("horario").order("nome");
  if (doGrupo) q = q.eq("celula_de", doGrupo);
  return (await q).data ?? [];
}
export type Celula = Awaited<ReturnType<typeof celulasNoAr>>[number];
