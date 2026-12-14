"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

type Acao = Database["public"]["Enums"]["status_moderacao"];
const ACOES: Acao[] = ["aprovado", "devolvido", "rejeitado", "retirado", "arquivado"];

/** Aprovar, devolver ou rejeitar. O banco confere o papel de moderador e registra no histórico. */
export async function moderar(formData: FormData) {
  const entidade = String(formData.get("entidade") ?? "");
  const id = String(formData.get("id") ?? "");
  const acao = String(formData.get("acao") ?? "") as Acao;
  const nota = String(formData.get("nota") ?? "").slice(0, 500) || undefined;
  if (!["oracoes", "testemunhos"].includes(entidade) || !ACOES.includes(acao)) redirect("/painel/moderacao?erro=1");
  const supabase = await criarClienteServidor();
  const { error } = await supabase.rpc("moderar", { p_entidade: entidade, p_id: id, p_acao: acao, p_nota: nota });
  revalidatePath("/painel/moderacao");
  redirect(`/painel/moderacao?${error ? "erro=1" : "ok=1"}`);
}
