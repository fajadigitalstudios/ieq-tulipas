"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { limparRoteiro } from "@/lib/roteiro";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Salva o roteiro. Quem pode é decidido pelo banco. Em caso de erro a tela não muda, para não perder o que foi escrito. */
export async function salvarRoteiro(_: string, f: FormData): Promise<string> {
  const evento = String(f.get("evento") ?? "");
  const versao = String(f.get("versao") ?? "");
  let itens;
  try {
    itens = limparRoteiro(JSON.parse(String(f.get("itens") ?? "")));
  } catch {
    itens = limparRoteiro(null);
  }
  if (!itens.length) return "Escreva pelo menos uma parte do culto.";
  const db = await criarClienteServidor();
  // A versão evita que duas pessoas da equipe apaguem o trabalho uma da outra
  const { data, error } = versao
    ? await db.from("roteiros").update({ itens }).eq("evento_id", evento).eq("atualizado_em", versao).select("evento_id")
    : await db.from("roteiros").insert({ evento_id: evento, itens }).select("evento_id");
  if (error?.code === "23505" || (!error && !data?.length)) return "Outra pessoa da equipe mudou este roteiro agora. Copie o que você escreveu e abra a página de novo.";
  if (error) return "Não consegui salvar. Tente de novo.";
  revalidatePath("/painel/roteiro", "layout");
  redirect(`/painel/roteiro/${evento}?salvo=1`);
}

export async function apagarRoteiro(f: FormData) {
  const db = await criarClienteServidor();
  await db.from("roteiros").delete().eq("evento_id", String(f.get("evento") ?? ""));
  revalidatePath("/painel/roteiro", "layout");
  redirect("/painel/roteiro");
}
