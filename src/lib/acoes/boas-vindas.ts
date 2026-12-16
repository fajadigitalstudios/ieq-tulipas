"use server";

import { criarClienteServidor } from "@/lib/supabase/server";

/** Marca que a pessoa já viu a mensagem de boas-vindas (aparece uma vez só). */
export async function marcarBoasVindas() {
  const db = await criarClienteServidor();
  const { data } = await db.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) return;
  await db.from("perfis").update({ boas_vindas_em: new Date().toISOString() }).eq("id", id).is("boas_vindas_em", null);
}
