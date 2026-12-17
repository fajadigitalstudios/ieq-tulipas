import { criarClienteServidor } from "@/lib/supabase/server";

export type Marcados = Record<number, { nota: string | null; cor: string | null }>;

/** Versículos que a pessoa marcou (cor, salvo, nota) num capítulo. Vazio para quem não entrou. */
export async function marcadosDoCapitulo(usfm: string, capitulo: number): Promise<{ logado: boolean; marcados: Marcados }> {
  const supabase = await criarClienteServidor();
  const { data: claims } = await supabase.auth.getClaims();
  const logado = Boolean(claims?.claims?.sub);
  const marcados: Marcados = {};
  if (logado) {
    const { data: favs } = await supabase.from("biblia_favoritos").select("referencia, nota, cor").like("referencia", `${usfm}.${capitulo}.%`);
    for (const f of favs ?? []) {
      const n = Number(f.referencia.split(".")[2]);
      if (n) marcados[n] = { nota: marcados[n]?.nota ?? f.nota, cor: marcados[n]?.cor ?? f.cor };
    }
  }
  return { logado, marcados };
}
