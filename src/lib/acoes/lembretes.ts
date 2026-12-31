"use server";

import { antesValido, horaValida, type Lembretes } from "@/lib/lembretes";
import { criarClienteServidor } from "@/lib/supabase/server";

async function eu() {
  const db = await criarClienteServidor();
  const { data } = await db.auth.getUser();
  return { db, id: data.user?.id };
}

export async function salvarLembretes(l: Lembretes): Promise<{ token: string } | { erro: string }> {
  const { db, id } = await eu();
  if (!id) return { erro: "Entre na sua conta para guardar." };
  if (!horaValida(l.devocional_hora) || !antesValido(l.cultos_minutos)) return { erro: "Horário inválido." };
  const { data, error } = await db.from("lembretes").upsert({ user_id: id, devocional: !!l.devocional, devocional_hora: l.devocional_hora, cultos: !!l.cultos, cultos_minutos: l.cultos_minutos, escalas: !!l.escalas }).select("token").single();
  return error ? { erro: "Não consegui guardar. Tente de novo." } : { token: data.token };
}

/** Com ou sem conta: sem conta, o aparelho recebe só as novidades da igreja. */
export async function ligarAparelho(endpoint: string, p256dh: string, auth: string): Promise<boolean> {
  const db = await criarClienteServidor();
  const { error } = await db.rpc("salvar_aparelho", { p_endpoint: endpoint, p_p256dh: p256dh, p_auth: auth });
  return !error;
}

export async function desligarAparelho(endpoint: string) {
  const db = await criarClienteServidor();
  const { error } = await db.rpc("tirar_aparelho", { p_endpoint: endpoint });
  if (error) throw new Error("não desligou");
}

/** Assuntos que este aparelho não quer receber. */
export async function calarNovidades(endpoint: string, calados: string[]) {
  const db = await criarClienteServidor();
  const { error } = await db.rpc("calar_novidades", { p_endpoint: endpoint, p_calados: calados });
  if (error) throw new Error("não guardou");
}

/** A parte pública da assinatura dos avisos: o celular precisa dela para aceitar. */
export async function chaveAvisos() {
  const db = await criarClienteServidor();
  const { data } = await db.from("chave_avisos").select("publica").maybeSingle();
  return data?.publica ?? null;
}
