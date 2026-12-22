"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";
import { LIMITE_LINHAS, type Linha } from "@/lib/escalas";

export type Resposta = { erro: string } | { id: string; semConta: string[]; linhas: Linha[] };

/** Salva a escala inteira. O banco confere se a pessoa é líder ou vice do grupo e manda os avisos. */
export async function salvarEscala(f: FormData): Promise<Resposta> {
  const t = (n: string, max: number) => String(f.get(n) ?? "").trim().slice(0, max);
  const grupo = t("grupo", 36);
  const data = t("data", 10);
  const hora = t("hora", 5);
  const titulo = t("titulo", 120);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !titulo) return { erro: "Preencha o nome e o dia da escala." };
  if (hora && !/^\d{2}:\d{2}$/.test(hora)) return { erro: "Horário inválido." };
  let itens: { funcao: string; nome: string; email: string; user_id: string | null }[];
  try {
    const lista: unknown = JSON.parse(String(f.get("linhas") ?? "[]"));
    if (!Array.isArray(lista)) throw new Error();
    const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
    itens = lista
      .slice(0, LIMITE_LINHAS)
      .map((l) => ({ funcao: texto(l?.funcao, 60), nome: texto(l?.nome, 80), email: texto(l?.email, 200), user_id: texto(l?.user_id, 36) || null }))
      .filter((l) => l.funcao || l.nome);
  } catch {
    return { erro: "Não consegui ler a escala. Recarregue a página." };
  }
  const semNome = itens.find((l) => l.email && !l.nome);
  if (semNome) return { erro: `Escreva também o nome de ${semNome.email}.` };

  const db = await criarClienteServidor();
  const { data: r, error } = await db.rpc("salvar_escala", { p_id: t("id", 36) || null, p_grupo: grupo, p_data: data, p_hora: hora || null, p_titulo: titulo, p_observacao: t("observacao", 500) || null, p_itens: itens });
  if (error) return { erro: error.code === "42501" || error.code === "P0001" ? error.message : "Não consegui salvar. Tente de novo." };
  const { id, sem_conta: semConta } = r as { id: string; sem_conta: string[] };
  const { data: linhas } = await db.from("escala_itens").select("funcao, nome, user_id").eq("escala_id", id).order("ordem");
  revalidatePath("/", "layout");
  return { id, semConta, linhas: linhas ?? [] };
}

export async function apagarEscala(f: FormData) {
  const db = await criarClienteServidor();
  const grupo = String(f.get("grupo") ?? "");
  const { data } = await db.from("escalas").delete().eq("id", String(f.get("id") ?? "")).select("id");
  revalidatePath("/", "layout");
  redirect(`/painel/escalas?grupo=${encodeURIComponent(grupo)}&${data?.length ? "apagada=1" : "erro=1"}`);
}
