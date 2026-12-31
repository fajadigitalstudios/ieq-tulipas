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

/** Quem vai falar com a pessoa e o próximo passo. */
export async function acompanharVisitante(f: FormData) {
  const db = await criarClienteServidor();
  const { error } = await db.from("visitantes").update({ responsavel: String(f.get("responsavel") ?? "").trim() || null, proximo: String(f.get("proximo") ?? "").trim() || null }).eq("id", String(f.get("id")));
  redirect(`/painel/visitantes?${error ? "erro=1" : "ok=1"}`);
}

/** A equipe anota quem contou no culto, com a autorização da pessoa. */
export async function anotarPessoa(f: FormData) {
  const nome = String(f.get("nome") ?? "").trim();
  const telefone = String(f.get("telefone") ?? "").replace(/\D/g, "");
  if (nome.length < 2 || !/^\d{10,13}$/.test(telefone) || f.get("aceito") !== "on") redirect("/painel/visitantes?erro=1");
  const db = await criarClienteServidor();
  const { error } = await db.from("visitantes").insert({ nome, telefone, quer: String(f.get("quer") ?? "") });
  redirect(`/painel/visitantes?${error ? "erro=1" : "ok=1"}`);
}

export async function apagarVisitante(f: FormData) {
  const db = await criarClienteServidor();
  await db.from("visitantes").delete().eq("id", String(f.get("id")));
  revalidatePath("/painel/visitantes");
}
