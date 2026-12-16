"use server";

import { revalidatePath } from "next/cache";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";

async function exigirEditor() {
  const u = await usuarioAtual();
  if (!u?.eEditor) throw new Error("Sua conta não pode mexer nas playlists.");
  return criarClienteServidor();
}

function atualizar(playlistId: string, slug?: string | null) {
  revalidatePath("/assistir/louvores");
  if (slug) revalidatePath(`/assistir/playlists/${slug}`);
  revalidatePath("/kids");
  revalidatePath("/kids/musicas");
  revalidatePath(`/painel/conteudo/playlists/${playlistId}`);
}

/** Acha o código do vídeo em qualquer formato de link do YouTube (ou o código puro). */
function codigoYoutube(texto: string): string | null {
  const t = texto.trim();
  if (/^[\w-]{11}$/.test(t)) return t;
  try {
    const u = new URL(t.startsWith("http") ? t : `https://${t}`);
    if (!/(^|\.)youtube\.com$|(^|\.)youtube-nocookie\.com$|^youtu\.be$/.test(u.hostname)) return null;
    if (u.hostname === "youtu.be") return u.pathname.slice(1, 12) || null;
    const v = u.searchParams.get("v");
    if (v) return v.slice(0, 11);
    const m = u.pathname.match(/\/(?:shorts|embed|live|v)\/([\w-]{11})/);
    return m?.[1] ?? null;
  } catch {
    return null;
  }
}

/** Nome e canal do vídeo direto do YouTube (sem chave de API). */
async function dadosDoVideo(id: string): Promise<{ titulo: string; canal: string | null } | null> {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    const j = (await r.json()) as { title?: string; author_name?: string };
    return j.title ? { titulo: j.title, canal: j.author_name ?? null } : null;
  } catch {
    return null;
  }
}

export type ResultadoLinks = { ok: number; erros: string[] } | null;

/** Recebe vários links (um por linha) e coloca no fim da playlist. */
export async function adicionarLinks(_: ResultadoLinks, formData: FormData): Promise<ResultadoLinks> {
  try {
    const db = await exigirEditor();
    const playlistId = String(formData.get("playlist_id") ?? "");
    const { data: pl } = await db.from("playlists").select("id, slug").eq("id", playlistId).maybeSingle();
    if (!pl) return { ok: 0, erros: ["Playlist não encontrada."] };

    const linhas = String(formData.get("links") ?? "")
      .split(/[\n\s,]+/)
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 50);
    if (!linhas.length) return { ok: 0, erros: ["Cole pelo menos um link."] };

    const { data: atuais } = await db.from("playlist_itens").select("midia_id, ordem").eq("playlist_id", pl.id);
    const ja = new Set((atuais ?? []).map((i) => i.midia_id));
    let ordem = Math.max(-1, ...(atuais ?? []).map((i) => i.ordem)) + 1;
    const erros: string[] = [];
    let ok = 0;

    for (const linha of linhas) {
      const id = codigoYoutube(linha);
      if (!id) {
        erros.push(`Não parece um link de vídeo do YouTube: ${linha.slice(0, 60)}`);
        continue;
      }
      if (ja.has(id)) {
        erros.push(`Já estava na playlist: ${linha.slice(0, 60)}`);
        continue;
      }
      const info = await dadosDoVideo(id);
      if (!info) {
        erros.push(`Vídeo não encontrado ou não pode ser incorporado: ${linha.slice(0, 60)}`);
        continue;
      }
      const { error } = await db.from("playlist_itens").insert({ playlist_id: pl.id, titulo: info.titulo, artista: info.canal, provedor: "youtube", midia_id: id, ordem: ordem++ });
      if (error) {
        erros.push(error.message);
        continue;
      }
      ja.add(id);
      ok++;
    }
    atualizar(pl.id, pl.slug);
    return { ok, erros };
  } catch (e) {
    return { ok: 0, erros: [(e as Error).message] };
  }
}

/** Sobe ou desce um item uma posição. */
export async function moverItem(formData: FormData) {
  const db = await exigirEditor();
  const id = String(formData.get("id") ?? "");
  const dir = formData.get("dir") === "cima" ? -1 : 1;
  const { data: item } = await db.from("playlist_itens").select("id, playlist_id, playlists(slug)").eq("id", id).maybeSingle();
  if (!item) return;
  const { data: todos } = await db.from("playlist_itens").select("id, ordem").eq("playlist_id", item.playlist_id).order("ordem").order("id");
  const lista = todos ?? [];
  const i = lista.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= lista.length) return;
  [lista[i], lista[j]] = [lista[j], lista[i]];
  // Regrava a ordem só dos itens que mudaram de lugar (0, 1, 2…)
  await Promise.all(lista.map((x, k) => (x.ordem !== k ? db.from("playlist_itens").update({ ordem: k }).eq("id", x.id) : null)));
  atualizar(item.playlist_id, item.playlists?.slug);
}

/** Tira um item da playlist. */
export async function tirarItem(formData: FormData) {
  const db = await exigirEditor();
  const id = String(formData.get("id") ?? "");
  const { data: item } = await db.from("playlist_itens").select("id, playlist_id, playlists(slug)").eq("id", id).maybeSingle();
  if (!item) return;
  await db.from("playlist_itens").delete().eq("id", item.id);
  atualizar(item.playlist_id, item.playlists?.slug);
}
