"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

type Papel = Database["public"]["Enums"]["papel"];
const PAPEIS: Papel[] = ["admin", "editor", "moderador", "instrutor", "lider"];

/** Dar ou tirar um papel. O banco confere se quem pede é admin e registra no histórico. */
export async function alterarPapel(f: FormData) {
  const alvo = String(f.get("alvo"));
  const papel = String(f.get("papel")) as Papel;
  const conceder = f.get("conceder") === "1";
  const busca = String(f.get("q") ?? "");
  if (!PAPEIS.includes(papel)) redirect("/painel/pessoas");
  const supabase = await criarClienteServidor();
  const { error } = await supabase.rpc("definir_papel", { p_alvo: alvo, p_papel: papel, p_conceder: conceder });
  revalidatePath("/painel/pessoas");
  redirect(`/painel/pessoas?q=${encodeURIComponent(busca)}&${error ? `erro=${encodeURIComponent(error.message)}` : "ok=1"}`);
}

export async function marcarInteresseAtendido(f: FormData) {
  const id = String(f.get("id"));
  const supabase = await criarClienteServidor();
  await supabase.from("grupo_interesses").update({ atendido: f.get("atendido") === "1" }).eq("id", id);
  revalidatePath("/painel/interessados");
}
