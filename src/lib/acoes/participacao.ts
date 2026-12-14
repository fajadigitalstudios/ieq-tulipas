"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";

const texto = (f: FormData, k: string, max = 2000) => String(f.get(k) ?? "").trim().slice(0, max);

async function exigirLogin(voltar: string) {
  const supabase = await criarClienteServidor();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect(`/entrar?voltar=${encodeURIComponent(voltar)}`);
  return supabase;
}

/** "Quero participar" de um grupo. */
export async function demonstrarInteresse(formData: FormData) {
  const grupoId = texto(formData, "grupo_id", 64);
  const slug = texto(formData, "slug", 120);
  const supabase = await exigirLogin(`/igreja/grupos/${slug}`);
  const { error } = await supabase.from("grupo_interesses").insert({
    grupo_id: grupoId,
    mensagem: texto(formData, "mensagem", 1000) || null,
    contato: texto(formData, "contato", 200) || null,
  });
  redirect(`/igreja/grupos/${slug}?${error ? "erro=1" : "ok=1"}#participar`);
}

/** Inscrição em evento ou turma: a função do banco garante a última vaga e a lista de espera. */
export async function inscrever(formData: FormData) {
  const eventoId = texto(formData, "evento_id", 64) || null;
  const turmaId = texto(formData, "turma_id", 64) || null;
  const voltar = texto(formData, "voltar", 300) || "/agenda";
  const chave = texto(formData, "chave", 80) || crypto.randomUUID();
  const supabase = await exigirLogin(voltar);
  const { data, error } = await supabase.rpc("inscrever", { p_evento: eventoId as string, p_turma: turmaId as string, p_chave: chave });
  revalidatePath(voltar);
  const status = error ? "erro" : (data as { status?: string } | null)?.status ?? "confirmada";
  redirect(`${voltar}?inscricao=${status}`);
}

export async function cancelarInscricao(formData: FormData) {
  const id = texto(formData, "id", 64);
  const voltar = texto(formData, "voltar", 300) || "/perfil";
  const supabase = await exigirLogin(voltar);
  await supabase.rpc("cancelar_inscricao", { p_id: id });
  revalidatePath(voltar);
  redirect(`${voltar}?inscricao=cancelada`);
}

/** Pedido de oração: vai para a moderação. */
export async function enviarOracao(formData: FormData) {
  const supabase = await exigirLogin("/oracoes");
  const conteudo = texto(formData, "texto", 2000);
  if (conteudo.length < 5) redirect("/oracoes?erro=curto#enviar");
  const { error } = await supabase.from("oracoes").insert({
    texto: conteudo,
    anonimo: formData.get("anonimo") === "on",
    visibilidade: formData.get("publico") === "on" ? "publicacao" : "equipe",
  });
  redirect(`/oracoes?${error ? "erro=1" : "ok=1"}#enviar`);
}

export async function marcarOramos(formData: FormData) {
  const id = texto(formData, "id", 64);
  const supabase = await exigirLogin("/oracoes");
  const { data } = await supabase.auth.getClaims();
  const uid = data!.claims.sub;
  const { error } = await supabase.from("oracao_oramos").insert({ oracao_id: id, user_id: uid });
  if (error) await supabase.from("oracao_oramos").delete().eq("oracao_id", id).eq("user_id", uid);
  revalidatePath("/oracoes");
}

export async function enviarTestemunho(formData: FormData) {
  const supabase = await exigirLogin("/testemunhos");
  const conteudo = texto(formData, "texto", 5000);
  if (conteudo.length < 20) redirect("/testemunhos?erro=curto#enviar");
  const { error } = await supabase.from("testemunhos").insert({
    titulo: texto(formData, "titulo", 120) || null,
    texto: conteudo,
    anonimo: formData.get("anonimo") === "on",
  });
  redirect(`/testemunhos?${error ? "erro=1" : "ok=1"}#enviar`);
}
