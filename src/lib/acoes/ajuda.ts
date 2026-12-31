"use server";

import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

const t = (f: FormData, n: string) => String(f.get(n) ?? "").trim();
const telefone = (f: FormData) => t(f, "telefone").replace(/\D/g, "");
const TELEFONE = /^\d{10,13}$/;

// Quem pode mexer em cada coisa é decidido pelo banco.
export async function pedirAjuda(f: FormData) {
  if (t(f, "texto").length < 5 || t(f, "texto").length > 300 || !TELEFONE.test(telefone(f)) || f.get("aceito") !== "on") redirect("/ajuda?erro=dados#pedir");
  const db = await criarClienteServidor();
  const { error } = await db.rpc("pedir_ajuda", { p_tipo: t(f, "tipo"), p_texto: t(f, "texto"), p_telefone: telefone(f) });
  redirect(error ? `/ajuda?erro=${error.message.includes("limite_do_dia") ? "limite" : "envio"}#pedir` : "/ajuda?ok=pedido");
}

export async function oferecerAjuda(f: FormData) {
  if (!TELEFONE.test(telefone(f)) || f.get("aceito") !== "on") redirect("/ajuda?erro=dados");
  const db = await criarClienteServidor();
  const { error } = await db.rpc("oferecer_ajuda", { p_id: t(f, "id"), p_telefone: telefone(f) });
  redirect(error ? "/ajuda?erro=envio" : "/ajuda?ok=oferta");
}

export async function apagarMinhaAjuda(f: FormData) {
  const db = await criarClienteServidor();
  await db.from("ajudas").delete().eq("id", t(f, "id"));
  redirect("/ajuda");
}

export async function cuidarDaAjuda(f: FormData) {
  const db = await criarClienteServidor();
  const texto = t(f, "texto");
  const { error } = await db.from("ajudas").update({ situacao: t(f, "situacao"), ...(texto ? { texto } : {}) }).eq("id", t(f, "id"));
  redirect(`/painel/ajuda${error ? "?erro=1" : ""}`);
}

export async function apagarAjuda(f: FormData) {
  const db = await criarClienteServidor();
  const { error } = await db.from("ajudas").delete().eq("id", t(f, "id"));
  redirect(`/painel/ajuda${error ? "?erro=1" : ""}`);
}
