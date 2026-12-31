"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { TIPOS_CONVERSA } from "@/lib/conversas";

const ehId = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

/** A pessoa abre uma conversa privada com a igreja. */
export async function abrirConversa(formData: FormData) {
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/contato/mensagens/nova");
  const tipo = String(formData.get("tipo") ?? "");
  const assunto = String(formData.get("assunto") ?? "").trim().slice(0, 150);
  const texto = String(formData.get("texto") ?? "").trim().slice(0, 4000);
  const grupo = String(formData.get("grupo") ?? "");
  const volta = `/contato/mensagens/nova?tipo=${encodeURIComponent(tipo)}${ehId(grupo) ? `&grupo=${grupo}` : ""}`;
  if (!TIPOS_CONVERSA[tipo] || !assunto || !texto) redirect(`${volta}&erro=${encodeURIComponent("Escreva o assunto e a mensagem.")}`);

  if (tipo === "lider" && !ehId(grupo)) redirect(`${volta}&erro=${encodeURIComponent("Escolha o grupo ou a célula.")}`);

  const db = await criarClienteServidor();
  const { data, error } = await db.from("conversas").insert({ tipo, assunto, grupo_id: tipo === "lider" ? grupo : null }).select("id").single();
  if (error || !data) redirect(`${volta}&erro=${encodeURIComponent(error?.message.includes("Muitas") ? error.message : "Não foi possível enviar agora. Tente de novo.")}`);
  await db.from("conversa_mensagens").insert({ conversa_id: data.id, texto, autor: u.id, da_igreja: false });
  revalidatePath("/contato/mensagens");
  revalidatePath("/painel");
  redirect(`/contato/mensagens/${data.id}?ok=1`);
}

/** Resposta numa conversa: da pessoa (no site) ou da igreja (no painel). */
export async function responderConversa(formData: FormData) {
  const u = await usuarioAtual();
  const id = String(formData.get("conversa") ?? "");
  const daIgreja = formData.get("da_igreja") === "1";
  const base = daIgreja ? "/painel/mensagens" : "/contato/mensagens";
  if (!u) redirect(`/entrar?voltar=${base}/${id}`);
  if (!ehId(id)) redirect(base);
  const texto = String(formData.get("texto") ?? "").trim().slice(0, 4000);
  if (!texto) redirect(`${base}/${id}`);

  const db = await criarClienteServidor();
  const { error } = await db.from("conversa_mensagens").insert({ conversa_id: id, texto, autor: u.id, da_igreja: daIgreja });
  if (error) redirect(`${base}/${id}?erro=${encodeURIComponent("Não foi possível enviar.")}`);
  revalidatePath(`${base}/${id}`);
  revalidatePath(base);
  revalidatePath("/painel");
  redirect(`${base}/${id}`);
}

/** A igreja encerra ou reabre uma conversa. */
export async function mudarEstadoConversa(formData: FormData) {
  const u = await usuarioAtual();
  if (!u) redirect("/entrar");
  const id = String(formData.get("conversa") ?? "");
  const estado = formData.get("estado") === "encerrada" ? "encerrada" : "aberta";
  if (!ehId(id)) redirect("/painel/mensagens");
  const db = await criarClienteServidor();
  await db.from("conversas").update({ status: estado }).eq("id", id);
  revalidatePath(`/painel/mensagens/${id}`);
  revalidatePath("/painel/mensagens");
  redirect(`/painel/mensagens/${id}`);
}
