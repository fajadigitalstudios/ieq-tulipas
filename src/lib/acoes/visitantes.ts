"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Cartão do visitante. Não pede conta; o banco confere os dados e o limite do dia. */
export async function deixarCartao(f: FormData) {
  const t = (n: string) => String(f.get(n) ?? "").trim();
  // Campo escondido que só robô preenche: finge que deu certo
  if (t("site")) redirect("/visitante?ok=1");
  const telefone = t("telefone").replace(/\D/g, "");
  if (t("nome").length < 2 || t("nome").length > 80 || !/^\d{10,13}$/.test(telefone) || f.get("aceito") !== "on") redirect("/visitante?erro=dados");
  const db = await criarClienteServidor();
  const { error } = await db.rpc("deixar_cartao", { p_nome: t("nome"), p_telefone: telefone, p_quer: t("quer"), p_telao: f.get("telao") === "on" });
  redirect(`/visitante?${error ? "erro=envio" : "ok=1"}`);
}

export async function marcarVisitante(f: FormData) {
  const db = await criarClienteServidor();
  await db.from("visitantes").update({ atendido: f.get("atendido") === "1" }).eq("id", String(f.get("id")));
  revalidatePath("/painel/visitantes");
}

export async function apagarVisitante(f: FormData) {
  const db = await criarClienteServidor();
  await db.from("visitantes").delete().eq("id", String(f.get("id")));
  revalidatePath("/painel/visitantes");
}
