"use server";

import { revalidatePath } from "next/cache";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Mostra ou esconde um grupo (ou a trilha dele). Só editor/admin. */
export async function alternarVisivel(formData: FormData) {
  const u = await usuarioAtual();
  if (!u?.eEditor) throw new Error("Sua conta não pode mudar isso.");
  const tabela = String(formData.get("tabela")) === "trilhas" ? "trilhas" : "grupos";
  const id = String(formData.get("id") ?? "");
  const mostrar = formData.get("mostrar") === "1";
  const db = await criarClienteServidor();
  await db.from(tabela).update({ status: mostrar ? "publicado" : "rascunho" }).eq("id", id);
  revalidatePath("/igreja/grupos", "layout");
  revalidatePath("/estudar/trilhas", "layout");
  revalidatePath("/painel/grupos");
  revalidatePath("/painel/professores");
}
