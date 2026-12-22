"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";

const texto = (f: FormData, k: string, max = 20000) => String(f.get(k) ?? "").trim().slice(0, max);

async function logado(voltar: string) {
  const supabase = await criarClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const uid = data?.claims?.sub;
  if (!uid) redirect(`/entrar?voltar=${encodeURIComponent(voltar)}`);
  return { supabase, uid };
}

export async function matricular(formData: FormData) {
  const cursoId = texto(formData, "curso_id", 64);
  const slug = texto(formData, "slug", 120);
  const base = `/estudar/trilhas/curso/${slug}`;
  const aula = texto(formData, "aula", 120);
  const destino = /^[\w-]+$/.test(aula) ? `${base}/${aula}` : `${base}?matricula=ok`;
  const { supabase, uid } = await logado(base);
  await supabase.from("matriculas").upsert({ curso_id: cursoId, user_id: uid }, { onConflict: "curso_id,user_id", ignoreDuplicates: true });
  revalidatePath(base);
  redirect(destino);
}

export async function concluirAula(formData: FormData) {
  const aulaId = texto(formData, "aula_id", 64);
  const cursoId = texto(formData, "curso_id", 64);
  const voltar = texto(formData, "voltar", 300);
  const { supabase, uid } = await logado(voltar);
  await supabase.from("progresso_aulas").upsert({ aula_id: aulaId, curso_id: cursoId, user_id: uid, concluida: true }, { onConflict: "user_id,aula_id" });
  revalidatePath(voltar);
  const proxima = texto(formData, "proxima", 300);
  redirect(proxima || voltar);
}

/** Documentos pessoais (devocional e esboço): só o dono lê. */
export async function salvarDocumento(formData: FormData) {
  const id = texto(formData, "id", 64);
  const { supabase, uid } = await logado("/estudar/meus-documentos");
  const tipo = texto(formData, "tipo", 20) === "esboco" ? "esboco" : "devocional";
  const modelo = texto(formData, "modelo", 20) || "livre";
  const pregacaoId = texto(formData, "pregacao_id", 64) || null;
  const conteudo: Json = {
    texto: texto(formData, "texto"),
    passagem: texto(formData, "passagem", 200),
    pontos: texto(formData, "pontos", 5000).split("\n").map((l) => l.trim()).filter(Boolean),
    aplicacao: texto(formData, "aplicacao", 5000),
  };
  const titulo = texto(formData, "titulo", 160) || "Sem título";

  if (id) {
    await supabase.from("documentos").update({ titulo, conteudo, modelo }).eq("id", id);
    revalidatePath(`/estudar/meus-documentos/${id}`);
    redirect(`/estudar/meus-documentos/${id}?salvo=1`);
  }
  const { data } = await supabase
    .from("documentos")
    .insert({ user_id: uid, tipo, modelo, titulo, conteudo, pregacao_id: pregacaoId })
    .select("id")
    .single();
  redirect(`/estudar/meus-documentos/${data?.id ?? ""}?salvo=1`);
}

export async function apagarDocumento(formData: FormData) {
  const id = texto(formData, "id", 64);
  const { supabase } = await logado("/estudar/meus-documentos");
  await supabase.from("documentos").delete().eq("id", id);
  redirect("/estudar/meus-documentos");
}

export async function seguirPlano(formData: FormData) {
  const planoId = texto(formData, "plano_id", 64);
  const slug = texto(formData, "slug", 120);
  const { supabase, uid } = await logado(`/estudar/planos/${slug}`);
  await supabase.from("plano_inscricoes").upsert({ plano_id: planoId, user_id: uid }, { onConflict: "user_id,plano_id", ignoreDuplicates: true });
  revalidatePath(`/estudar/planos/${slug}`);
}

export async function marcarDia(formData: FormData) {
  const planoId = texto(formData, "plano_id", 64);
  const slug = texto(formData, "slug", 120);
  const dia = Number(texto(formData, "dia", 5));
  const { supabase, uid } = await logado(`/estudar/planos/${slug}`);
  const { error } = await supabase.from("plano_progresso").insert({ plano_id: planoId, user_id: uid, dia });
  if (error) await supabase.from("plano_progresso").delete().eq("plano_id", planoId).eq("user_id", uid).eq("dia", dia);
  revalidatePath(`/estudar/planos/${slug}`);
}

export async function emitirCertificado(formData: FormData) {
  const cursoId = texto(formData, "curso_id", 64);
  const slug = texto(formData, "slug", 120);
  const { supabase } = await logado(`/estudar/trilhas/curso/${slug}/prova`);
  const { data, error } = await supabase.rpc("emitir_certificado", { p_curso: cursoId });
  if (error || !data) redirect(`/estudar/trilhas/curso/${slug}/prova?erro=${encodeURIComponent(error?.message ?? "Não foi possível emitir")}`);
  revalidatePath(`/estudar/trilhas/curso/${slug}`);
  redirect(`/certificado/${data}`);
}

export type Devocional = {
  tema: string;
  base?: string;
  introducao?: string;
  versiculos: { ref: string; texto: string; nota: string }[];
  aplicacao?: string;
  oracao?: string;
  publico?: "eu" | "outra_pessoa" | "grupo";
};

/** Salva o devocional montado com versículos e anotações (só o dono lê). */
export async function salvarDevocional(formData: FormData) {
  const id = texto(formData, "id", 64);
  const { supabase, uid } = await logado("/estudar/meus-documentos");
  let d: Devocional;
  try {
    d = JSON.parse(texto(formData, "dados", 100000)) as Devocional;
  } catch {
    redirect("/estudar/meus-documentos?erro=1");
  }
  const curto = (s: unknown, n: number) => String(s ?? "").slice(0, n);
  const conteudo: Json = {
    tema: curto(d.tema, 160),
    base: curto(d.base, 200),
    introducao: curto(d.introducao, 5000),
    versiculos: (Array.isArray(d.versiculos) ? d.versiculos : []).slice(0, 60).map((v) => ({ ref: curto(v.ref, 80), texto: curto(v.texto, 2000), nota: curto(v.nota, 5000) })),
    aplicacao: curto(d.aplicacao, 5000),
    oracao: curto(d.oracao, 3000),
    publico: ["eu", "outra_pessoa", "grupo"].includes(String(d.publico)) ? String(d.publico) : "eu",
  };
  const titulo = curto(d.tema, 160).trim() || "Meu devocional";
  if (id) {
    await supabase.from("documentos").update({ titulo, conteudo }).eq("id", id);
    revalidatePath(`/estudar/meus-documentos/${id}`);
    redirect(`/estudar/meus-documentos/${id}?salvo=1`);
  }
  const { data } = await supabase.from("documentos").insert({ user_id: uid, tipo: "devocional", modelo: "pregacao", titulo, conteudo }).select("id").single();
  redirect(`/estudar/meus-documentos/${data?.id ?? ""}?salvo=1`);
}
