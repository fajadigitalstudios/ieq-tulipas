"use server";

import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Marca todos os avisos da pessoa como lidos. */
export async function marcarAvisosLidos() {
  const db = await criarClienteServidor();
  const { data } = await db.auth.getUser();
  if (!data.user) return;
  await db.from("avisos").update({ lido_em: new Date().toISOString() }).eq("user_id", data.user.id).is("lido_em", null);
  revalidatePath("/", "layout");
}
