"use server";

import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Endereço da casa: o banco só aceita do líder da célula ou de quem edita o site. Vazio apaga. */
export async function salvarEndereco(f: FormData) {
  const grupo = String(f.get("grupo") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(grupo)) redirect("/painel/grupos");
  const endereco = String(f.get("endereco") ?? "").trim().slice(0, 300);
  const db = await criarClienteServidor();
  const { error } = endereco ? await db.from("grupo_enderecos").upsert({ grupo_id: grupo, endereco }) : await db.from("grupo_enderecos").delete().eq("grupo_id", grupo);
  redirect(`/painel/grupos/${grupo}?endereco=${error ? "erro" : "ok"}#endereco`);
}
