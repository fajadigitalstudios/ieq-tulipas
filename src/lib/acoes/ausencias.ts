"use server";

import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

const voltar = (ok: boolean) => redirect(`/perfil/escalas?ausencia=${ok ? "ok" : "erro"}#nao-posso`);

export async function marcarAusencia(f: FormData) {
  const de = String(f.get("de") ?? "");
  const ate = String(f.get("ate") ?? "") || de;
  if (![de, ate].every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)) || ate < de) voltar(false);
  const db = await criarClienteServidor();
  const { error } = await db.from("escala_ausencias").insert({ de, ate });
  // 23505: já estava marcado
  voltar(!error || error.code === "23505");
}

export async function tirarAusencia(f: FormData) {
  const db = await criarClienteServidor();
  await db.from("escala_ausencias").delete().eq("id", String(f.get("id") ?? ""));
  redirect("/perfil/escalas#nao-posso");
}
