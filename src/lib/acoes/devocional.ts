"use server";

import { criarClienteServidor } from "@/lib/supabase/server";
import { ehPasso } from "@/lib/devocional-passos";
import { chaveDia } from "@/lib/tempo";

export type ProgressoDevocional = {
  logado: boolean;
  /** Passos feitos em cada devocional (id → passos). */
  passos: Record<string, string[]>;
  /** Dias em que a pessoa concluiu o devocional (fez a oração). */
  dias: string[];
};

async function conta() {
  const db = await criarClienteServidor();
  const { data } = await db.auth.getClaims();
  return { db, id: data?.claims?.sub ?? null };
}

/** Progresso de quem está logado. Sem conta, o navegador guarda o progresso. */
export async function meuProgressoDevocional(): Promise<ProgressoDevocional> {
  const { db, id } = await conta();
  if (!id) return { logado: false, passos: {}, dias: [] };
  const { data } = await db.from("devocional_progresso").select("devocional_id, passo, dia").order("dia", { ascending: false }).limit(2000);
  const passos: Record<string, string[]> = {};
  const dias = new Set<string>();
  for (const r of data ?? []) {
    (passos[r.devocional_id] ??= []).push(r.passo);
    if (r.passo === "oracao") dias.add(r.dia);
  }
  return { logado: true, passos, dias: [...dias] };
}

/** Marca um passo como feito hoje. Repetir não duplica. */
export async function marcarPassoDevocional(devocionalId: string, passo: string): Promise<{ ok: boolean }> {
  if (!ehPasso(passo) || !/^[0-9a-f-]{36}$/i.test(devocionalId)) return { ok: false };
  const { db, id } = await conta();
  if (!id) return { ok: false };
  const { error } = await db
    .from("devocional_progresso")
    .upsert({ devocional_id: devocionalId, passo, dia: chaveDia(new Date()) }, { onConflict: "user_id,devocional_id,passo", ignoreDuplicates: true });
  return { ok: !error };
}
