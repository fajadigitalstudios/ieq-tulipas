"use server";

import { criarClienteServidor } from "@/lib/supabase/server";
import { ehPasso } from "@/lib/devocional-passos";
import { chaveDia } from "@/lib/tempo";

export type ProgressoDevocional = {
  logado: boolean;
  /** Passos feitos em cada devocional, pela data dele ("AAAA-MM-DD" → passos). */
  passos: Record<string, string[]>;
  /** Dias em que a pessoa concluiu o devocional (fez a oração). */
  dias: string[];
};

const DATA = /^\d{4}-\d{2}-\d{2}$/;

async function conta() {
  const db = await criarClienteServidor();
  const { data } = await db.auth.getClaims();
  return { db, id: data?.claims?.sub ?? null };
}

/** Progresso de quem está logado. Sem conta, o navegador guarda o progresso. */
export async function meuProgressoDevocional(): Promise<ProgressoDevocional> {
  const { db, id } = await conta();
  if (!id) return { logado: false, passos: {}, dias: [] };
  const { data } = await db.from("devocional_feito").select("data, passo, dia").order("dia", { ascending: false }).limit(3000);
  const passos: Record<string, string[]> = {};
  const dias = new Set<string>();
  for (const r of data ?? []) {
    (passos[r.data] ??= []).push(r.passo);
    if (r.passo === "oracao") dias.add(r.dia);
  }
  return { logado: true, passos, dias: [...dias] };
}

/** Marca um passo do devocional de uma data como feito hoje. Repetir não duplica. */
export async function marcarPassoDevocional(data: string, passo: string): Promise<{ ok: boolean }> {
  if (!ehPasso(passo) || !DATA.test(data)) return { ok: false };
  const { db, id } = await conta();
  if (!id) return { ok: false };
  const { error } = await db
    .from("devocional_feito")
    .upsert({ data, passo, dia: chaveDia(new Date()) }, { onConflict: "user_id,data,passo", ignoreDuplicates: true });
  return { ok: !error };
}

const SLUG = /^(b:)?[a-z0-9-]{1,80}$/;

/** Dias lidos de cada plano por tema (slug → dias). */
export async function meusPlanosLidos(): Promise<{ logado: boolean; lidos: Record<string, number[]> }> {
  const { db, id } = await conta();
  if (!id) return { logado: false, lidos: {} };
  const { data } = await db.from("plano_tema_lido").select("plano_slug, dia").limit(5000);
  const lidos: Record<string, number[]> = {};
  for (const r of data ?? []) (lidos[r.plano_slug] ??= []).push(r.dia);
  return { logado: true, lidos };
}

/** Marca (ou desmarca) um dia de um plano por tema como lido. */
export async function marcarDiaPlano(slug: string, dia: number, lido: boolean): Promise<{ ok: boolean }> {
  if (!SLUG.test(slug) || !Number.isInteger(dia) || dia < 1 || dia > 366) return { ok: false };
  const { db, id } = await conta();
  if (!id) return { ok: false };
  const { error } = lido
    ? await db.from("plano_tema_lido").upsert({ plano_slug: slug, dia }, { onConflict: "user_id,plano_slug,dia", ignoreDuplicates: true })
    : await db.from("plano_tema_lido").delete().eq("plano_slug", slug).eq("dia", dia);
  return { ok: !error };
}
