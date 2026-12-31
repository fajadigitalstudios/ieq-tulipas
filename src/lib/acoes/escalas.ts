"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";
import { LIMITE_LINHAS, LIMITE_MATERIAIS, type Linha, type Material } from "@/lib/escalas";

export type Resposta = { erro: string } | { id: string; semConta: string[]; linhas: Linha[]; materiais: Material[] };

const arquivos = (m: unknown) => ((m ?? []) as Material[]).flatMap((x) => (x.arquivo ? [x.arquivo] : []));

/** Salva a escala inteira. O banco confere se a pessoa é líder ou vice do grupo e manda os avisos. */
export async function salvarEscala(f: FormData): Promise<Resposta> {
  const t = (n: string, max: number) => String(f.get(n) ?? "").trim().slice(0, max);
  const grupo = t("grupo", 36);
  const data = t("data", 10);
  const hora = t("hora", 5);
  const titulo = t("titulo", 120);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !titulo) return { erro: "Preencha o nome e o dia da escala." };
  if (hora && !/^\d{2}:\d{2}$/.test(hora)) return { erro: "Horário inválido." };
  let materiais: Material[];
  let itens: { funcao: string; nome: string; email: string; user_id: string | null }[];
  try {
    const lista: unknown = JSON.parse(String(f.get("linhas") ?? "[]"));
    if (!Array.isArray(lista)) throw new Error();
    const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
    itens = lista
      .slice(0, LIMITE_LINHAS)
      .map((l) => ({ funcao: texto(l?.funcao, 60), nome: texto(l?.nome, 80), email: texto(l?.email, 200), user_id: texto(l?.user_id, 36) || null }))
      .filter((l) => l.funcao || l.nome);
    const soltos: unknown = JSON.parse(String(f.get("materiais") ?? "[]"));
    if (!Array.isArray(soltos)) throw new Error();
    materiais = soltos
      .slice(0, LIMITE_MATERIAIS)
      .map((m): Material => {
        const url = texto(m?.url, 990);
        return { tipo: ["link", "arquivo"].includes(m?.tipo) ? m.tipo : "musica", titulo: texto(m?.titulo, 120), detalhe: texto(m?.detalhe, 200), url: url && !/^https?:\/\//i.test(url) ? `https://${url}` : url, arquivo: texto(m?.arquivo, 200) };
      })
      .filter((m) => m.titulo || m.url || m.detalhe || m.arquivo);
  } catch {
    return { erro: "Não consegui ler a escala. Recarregue a página." };
  }
  const semNome = itens.find((l) => l.email && !l.nome);
  if (semNome) return { erro: `Escreva também o nome de ${semNome.email}.` };

  for (const m of materiais) {
    if (m.url && !URL.canParse(m.url)) return { erro: `O link de ${m.titulo || "um item"} não está certo. Copie e cole de novo.` };
    if (m.tipo === "link" && !m.url) return { erro: `Cole o endereço do link ${m.titulo}.` };
    if (m.tipo === "musica" && !m.titulo) return { erro: "Escreva o nome da música." };
    m.titulo ||= m.tipo === "link" ? new URL(m.url!).hostname.replace(/^www\./, "") : "Arquivo";
  }

  const db = await criarClienteServidor();
  const antiga = t("id", 36);
  const { data: antes } = antiga ? await db.from("escalas").select("materiais").eq("id", antiga).maybeSingle() : { data: null };
  const { data: r, error } = await db.rpc("salvar_escala", { p_id: antiga || null, p_grupo: grupo, p_data: data, p_hora: hora || null, p_titulo: titulo, p_observacao: t("observacao", 1500) || null, p_itens: itens, p_materiais: materiais });
  if (error) return { erro: error.code === "42501" || error.code === "P0001" ? error.message : "Não consegui salvar. Tente de novo." };
  const { id, sem_conta: semConta } = r as { id: string; sem_conta: string[] };
  const { data: linhas } = await db.from("escala_itens").select("funcao, nome, user_id").eq("escala_id", id).order("ordem");
  // O arquivo tirado da escala sai também do armazenamento
  const sobra = arquivos(antes?.materiais).filter((a) => !materiais.some((m) => m.arquivo === a));
  if (sobra.length) await db.storage.from("grupos").remove(sobra);
  revalidatePath("/", "layout");
  return { id, semConta, linhas: linhas ?? [], materiais };
}

export async function apagarEscala(f: FormData) {
  const db = await criarClienteServidor();
  const grupo = String(f.get("grupo") ?? "");
  const { data } = await db.from("escalas").delete().eq("id", String(f.get("id") ?? "")).select("id, materiais");
  const sobra = arquivos(data?.[0]?.materiais);
  if (sobra.length) await db.storage.from("grupos").remove(sobra);
  revalidatePath("/", "layout");
  redirect(`/painel/escalas?grupo=${encodeURIComponent(grupo)}&${data?.length ? "apagada=1" : "erro=1"}`);
}

/** "Vou" ou "Não posso". O banco confere se a pessoa está na escala e avisa a liderança. */
export async function responderEscala(id: string, _: string | null, f: FormData): Promise<string | null> {
  const db = await criarClienteServidor();
  const { error } = await db.rpc("responder_escala", { p_escala: id, p_vai: f.get("vai") === "1" });
  if (error) return error.code === "P0001" ? error.message : "Não consegui guardar a resposta. Tente de novo.";
  revalidatePath("/", "layout");
  return null;
}

/** A pessoa abriu a escala: o alerta no alto do site some. */
export async function marcarEscalaVista(id: string) {
  const db = await criarClienteServidor();
  const { data } = await db.from("avisos").update({ lido_em: new Date().toISOString() }).eq("escala_id", id).is("lido_em", null).select("id");
  if (data?.length) revalidatePath("/", "layout");
}
