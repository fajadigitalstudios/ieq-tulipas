"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Cria o convite de editor. O banco confere se quem pede é super admin e registra no histórico. */
export async function criarConvite(f: FormData) {
  const db = await criarClienteServidor();
  const { error } = await db.rpc("criar_convite", { p_nome: String(f.get("nome") ?? "") });
  revalidatePath("/painel/pessoas");
  redirect(`/painel/pessoas?${error ? `erro=${encodeURIComponent(error.message)}` : "convite=1"}#convites`);
}

export async function cancelarConvite(f: FormData) {
  const db = await criarClienteServidor();
  const { error } = await db.rpc("cancelar_convite", { p_id: String(f.get("id") ?? "") });
  revalidatePath("/painel/pessoas");
  redirect(`/painel/pessoas?${error ? `erro=${encodeURIComponent(error.message)}` : "convite=0"}#convites`);
}

/** A pessoa convidada aceita com a própria conta. */
export async function aceitarConvite(f: FormData) {
  const token = String(f.get("token") ?? "");
  if (!/^[0-9a-f]{64}$/.test(token)) redirect("/");
  const db = await criarClienteServidor();
  const { data, error } = await db.rpc("aceitar_convite", { p_token: token });
  if (error) redirect(`/convite/${token}?erro=1`);
  if (data === "ok") {
    revalidatePath("/", "layout");
    redirect("/painel?editor=1");
  }
  redirect(`/convite/${token}${data === "ja_tem" ? "?ja=1" : ""}`);
}
