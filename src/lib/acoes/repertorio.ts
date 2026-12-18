"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

type Item = { id: string; tom?: string; obs?: string };

/** Cria ou atualiza o repertório. O banco confere se a pessoa é do louvor ou edita o site. */
export async function salvarRepertorio(_: { erro: string } | null, f: FormData): Promise<{ erro: string } | null> {
  const titulo = String(f.get("titulo") ?? "").trim().slice(0, 80);
  const data = String(f.get("data") ?? "");
  const id = String(f.get("id") ?? "");
  let itens: Item[] = [];
  try {
    const bruto = JSON.parse(String(f.get("itens") ?? "[]")) as Item[];
    itens = bruto
      .filter((i) => /^[0-9a-f-]{36}$/.test(i?.id))
      .slice(0, 30)
      .map((i) => ({ id: i.id, tom: /^[A-G][#b]?m?$/.test(i.tom ?? "") ? i.tom : "", obs: String(i.obs ?? "").slice(0, 200) }));
  } catch {
    return { erro: "Não deu para ler a lista. Tente de novo." };
  }
  if (!titulo) return { erro: "Escreva um nome, como “Culto de domingo”." };
  if (!itens.length) return { erro: "Escolha pelo menos um louvor." };
  const dados = { titulo, data: /^\d{4}-\d{2}-\d{2}$/.test(data) ? data : null, itens };
  const db = await criarClienteServidor();
  const { data: salvo, error } = id ? await db.from("repertorios").update(dados).eq("id", id).select("id").maybeSingle() : await db.from("repertorios").insert(dados).select("id").maybeSingle();
  if (error || !salvo) return { erro: "Não deu para salvar. Confira se a sua conta é do ministério de louvor." };
  revalidatePath("/painel/repertorio");
  redirect(`/painel/repertorio?salvo=${salvo.id}`);
}
