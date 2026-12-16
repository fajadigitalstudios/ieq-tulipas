"use server";

import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";

const ID = /^[A-Za-z0-9_-]{6,20}$/;

async function conta() {
  const db = await criarClienteServidor();
  const { data } = await db.auth.getClaims();
  return { db, id: data?.claims?.sub ?? null };
}

/** Quais músicas a pessoa já curtiu (só os ids). Sem conta: logado = false. */
export async function minhasCurtidas(): Promise<{ logado: boolean; ids: string[] }> {
  const { db, id } = await conta();
  if (!id) return { logado: false, ids: [] };
  const { data } = await db.from("musicas_curtidas").select("midia_id").limit(2000);
  return { logado: true, ids: (data ?? []).map((m) => m.midia_id) };
}

/** Curte ou descurte uma música do YouTube. */
export async function alternarCurtida(m: { id: string; titulo: string; artista?: string | null }): Promise<{ ok: boolean; curtida?: boolean; erro?: string }> {
  if (!ID.test(m.id)) return { ok: false, erro: "Música inválida." };
  const { db, id } = await conta();
  if (!id) return { ok: false, erro: "Entre na sua conta para curtir músicas." };
  const { data: existe } = await db.from("musicas_curtidas").select("id").eq("provedor", "youtube").eq("midia_id", m.id).maybeSingle();
  if (existe) {
    const { error } = await db.from("musicas_curtidas").delete().eq("id", existe.id);
    if (error) return { ok: false, erro: "Não deu para tirar agora." };
    revalidatePath("/perfil/musicas");
    return { ok: true, curtida: false };
  }
  const { error } = await db.from("musicas_curtidas").insert({
    provedor: "youtube",
    midia_id: m.id,
    titulo: m.titulo.trim().slice(0, 200) || "Música",
    artista: m.artista?.trim().slice(0, 200) || null,
  });
  if (error) return { ok: false, erro: "Não deu para curtir agora." };
  revalidatePath("/perfil/musicas");
  return { ok: true, curtida: true };
}
