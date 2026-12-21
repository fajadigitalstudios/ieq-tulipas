"use server";

import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";
import { ehCorBiblia } from "@/lib/biblia-cores";
import { marcadosDoCapitulo, type Marcados } from "@/lib/biblia-marcados";

/** Referência no padrão USFM: "JHN.3.16". */
const REF = /^[1-3A-Z]{3}\.\d{1,3}\.\d{1,3}$/;

export type EstadoVersiculo = { ok: true; favorito: boolean; nota: string | null; cor?: string | null } | { ok: false; erro: string };

async function usuario() {
  const supabase = await criarClienteServidor();
  const { data } = await supabase.auth.getClaims();
  return { supabase, id: data?.claims?.sub ?? null };
}

/** Marca ou desmarca um versículo como favorito (vale para todas as versões). */
export async function alternarFavorito(referencia: string, versao: string): Promise<EstadoVersiculo> {
  if (!REF.test(referencia)) return { ok: false, erro: "Versículo inválido." };
  const { supabase, id } = await usuario();
  if (!id) return { ok: false, erro: "Entre na sua conta para salvar favoritos." };

  const { data: existentes } = await supabase.from("biblia_favoritos").select("id").eq("referencia", referencia);
  if (existentes?.length) {
    const { error } = await supabase.from("biblia_favoritos").delete().eq("referencia", referencia);
    if (error) return { ok: false, erro: "Não foi possível remover agora." };
    revalidatePath("/estudar/biblia/favoritos");
    return { ok: true, favorito: false, nota: null };
  }
  const { error } = await supabase.from("biblia_favoritos").insert({ referencia, versao: versao.slice(0, 12) });
  if (error) return { ok: false, erro: "Não foi possível salvar agora." };
  revalidatePath("/estudar/biblia/favoritos");
  return { ok: true, favorito: true, nota: null };
}

/** Salva a anotação de um versículo (e marca como favorito). Nota vazia apaga a anotação. */
export async function salvarNota(referencia: string, versao: string, nota: string): Promise<EstadoVersiculo> {
  if (!REF.test(referencia)) return { ok: false, erro: "Versículo inválido." };
  const { supabase, id } = await usuario();
  if (!id) return { ok: false, erro: "Entre na sua conta para anotar." };
  const texto = nota.trim().slice(0, 2000) || null;

  const { data: existentes } = await supabase.from("biblia_favoritos").select("id").eq("referencia", referencia).order("criado_em");
  const atual = existentes?.[0];
  const { error } = atual
    ? await supabase.from("biblia_favoritos").update({ nota: texto }).eq("id", atual.id)
    : await supabase.from("biblia_favoritos").insert({ referencia, versao: versao.slice(0, 12), nota: texto });
  if (error) return { ok: false, erro: "Não foi possível salvar a anotação agora." };
  revalidatePath("/estudar/biblia/favoritos");
  return { ok: true, favorito: true, nota: texto };
}

/** Pinta o versículo com uma cor (e deixa salvo). Sem cor: tira a marcação, mas mantém anotação. */
export async function marcarCor(referencia: string, versao: string, cor: string | null): Promise<EstadoVersiculo> {
  if (!REF.test(referencia)) return { ok: false, erro: "Versículo inválido." };
  if (cor !== null && !ehCorBiblia(cor)) return { ok: false, erro: "Cor inválida." };
  const { supabase, id } = await usuario();
  if (!id) return { ok: false, erro: "Entre na sua conta para marcar versículos." };

  const { data: existentes } = await supabase.from("biblia_favoritos").select("id, nota").eq("referencia", referencia).order("criado_em");
  const atual = existentes?.[0];
  // Tirar a cor de um versículo sem anotação desmarca de vez (não fica o amarelinho de "salvo")
  if (cor === null && atual && !atual.nota) {
    const { error } = await supabase.from("biblia_favoritos").delete().eq("referencia", referencia);
    if (error) return { ok: false, erro: "Não foi possível desmarcar agora." };
    revalidatePath("/estudar/biblia/favoritos");
    return { ok: true, favorito: false, nota: null, cor: null };
  }
  if (cor === null && !atual) return { ok: true, favorito: false, nota: null, cor: null };
  const { error } = atual
    ? await supabase.from("biblia_favoritos").update({ cor }).eq("referencia", referencia)
    : await supabase.from("biblia_favoritos").insert({ referencia, versao: versao.slice(0, 12), cor });
  if (error) return { ok: false, erro: "Não foi possível marcar agora." };
  revalidatePath("/estudar/biblia/favoritos");
  return { ok: true, favorito: true, nota: atual?.nota ?? null, cor };
}

/** Desmarca tudo de um versículo: cor, salvo e anotação. */
export async function desmarcarVersiculo(referencia: string): Promise<{ ok: boolean; erro?: string }> {
  if (!REF.test(referencia)) return { ok: false, erro: "Versículo inválido." };
  const { supabase, id } = await usuario();
  if (!id) return { ok: false, erro: "Entre na sua conta." };
  const { error } = await supabase.from("biblia_favoritos").delete().eq("referencia", referencia);
  if (error) return { ok: false, erro: "Não foi possível desmarcar agora." };
  revalidatePath("/estudar/biblia/favoritos");
  return { ok: true };
}

/** Desmarca todos os versículos de um capítulo (só os da própria pessoa: a tabela tem RLS por usuário). */
export async function desmarcarCapitulo(usfm: string, capitulo: number): Promise<{ ok: boolean; erro?: string }> {
  if (!/^[1-3A-Z]{3}$/.test(usfm) || !Number.isInteger(capitulo) || capitulo < 1 || capitulo > 150) return { ok: false, erro: "Capítulo inválido." };
  const { supabase, id } = await usuario();
  if (!id) return { ok: false, erro: "Entre na sua conta." };
  const { error } = await supabase.from("biblia_favoritos").delete().eq("user_id", id).like("referencia", `${usfm}.${capitulo}.%`);
  if (error) return { ok: false, erro: "Não foi possível desmarcar agora." };
  revalidatePath("/estudar/biblia/favoritos");
  return { ok: true };
}

/** Marcações da própria pessoa num capítulo, para a Bíblia rápida (que abre sem sair da página). */
export async function lerMarcados(usfm: string, capitulo: number): Promise<{ logado: boolean; marcados: Marcados }> {
  if (!/^[1-3A-Z]{3}$/.test(usfm) || !Number.isInteger(capitulo)) return { logado: false, marcados: {} };
  return marcadosDoCapitulo(usfm, capitulo);
}

/** Remove um favorito pela página "Meus favoritos". */
export async function removerFavorito(formData: FormData) {
  const referencia = String(formData.get("referencia") ?? "");
  if (!REF.test(referencia)) return;
  const { supabase, id } = await usuario();
  if (!id) return;
  await supabase.from("biblia_favoritos").delete().eq("referencia", referencia);
  revalidatePath("/estudar/biblia/favoritos");
}

/** Versículos de um capítulo (Bíblia Livre) para o montador de devocional. */
export async function versiculosDoCapitulo(slug: string, capitulo: number): Promise<{ livro: string; versos: [number, string][] } | null> {
  const { livroPorSlug, lerCapitulo } = await import("@/lib/biblia");
  const livro = livroPorSlug(String(slug).slice(0, 40));
  if (!livro) return null;
  const versos = await lerCapitulo(livro, Number(capitulo));
  return versos ? { livro: livro.nome, versos } : null;
}
