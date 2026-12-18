"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { enviarImagem } from "@/lib/enviar-imagem";
import { codigoPlaylistYoutube, codigoYoutube, dadosDoVideo, lerPlaylistYoutube } from "@/lib/youtube";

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
  revalidatePath("/kids/desenhos");
  revalidatePath(`/painel/conteudo/playlists/${playlistId}`);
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

/** Nome e capa de uma playlist do Spotify (sem chave de API). */
async function lerSpotify(id: string): Promise<{ titulo: string; capa: string | null } | null> {
  try {
    const r = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(`https://open.spotify.com/${id}`)}`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    const j = (await r.json()) as { title?: string; thumbnail_url?: string };
    return j.title ? { titulo: j.title, capa: j.thumbnail_url ?? null } : null;
  } catch {
    return null;
  }
}

/** Lugares onde a playlist aparece. No Kids, o ícone separa músicas de desenhos. */
const LUGARES: Record<string, { area: string; icone: string | null; cor: string | null }> = {
  louvor: { area: "louvor", icone: null, cor: null },
  "kids-musicas": { area: "kids", icone: "musica", cor: "roxo" },
  "kids-desenhos": { area: "kids", icone: "tela", cor: "azul" },
};

/** Playlist pronta a partir do link (YouTube ou Spotify) e da foto. Os vídeos entram sozinhos. */
export async function criarPlaylistDoLink(_: { erro: string } | null, f: FormData): Promise<{ erro: string } | null> {
  let destino = "";
  try {
    const db = await exigirEditor();
    const link = String(f.get("link") ?? "").trim();
    const nome = String(f.get("titulo") ?? "").trim().slice(0, 100);
    const lugar = LUGARES[String(f.get("lugar"))] ?? LUGARES.louvor;
    const foto = f.get("capa_url__arquivo");
    const fotoLink = String(f.get("capa_url") ?? "").trim();
    const lista = codigoPlaylistYoutube(link);
    const spotify = link.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(playlist|album)\/([A-Za-z0-9]{10,40})/);

    let titulo = nome;
    let capa: string | null = null;
    let itens: { titulo: string; artista: string | null; provedor: string; midia_id: string; duracao_seg: number | null }[];
    let fonte: string;
    let parcial = false;
    if (lista) {
      const lida = await lerPlaylistYoutube(lista);
      if (!lida.videos.length) return { erro: "Não consegui abrir essa playlist. Veja no YouTube se ela está como Pública ou Não listada e tente de novo." };
      titulo ||= lida.titulo ?? "";
      parcial = lida.parcial;
      itens = lida.videos.map((v) => ({ titulo: v.titulo, artista: v.canal, provedor: "youtube", midia_id: v.id, duracao_seg: v.seg }));
      fonte = `https://www.youtube.com/playlist?list=${lista}`;
    } else if (spotify) {
      if (lugar.area === "kids") return { erro: "Na Área Kids só entram playlists do YouTube." };
      const id = `${spotify[1]}/${spotify[2]}`;
      const lida = await lerSpotify(id);
      if (!lida) return { erro: "Não consegui abrir essa playlist do Spotify. Confira se ela é pública." };
      titulo ||= lida.titulo;
      capa = lida.capa;
      itens = [{ titulo: lida.titulo, artista: "Spotify", provedor: "spotify", midia_id: id, duracao_seg: null }];
      fonte = `https://open.spotify.com/${id}`;
    } else if (codigoYoutube(link)) {
      return { erro: "Esse link é de um vídeo só. Abra a playlist no YouTube, toque em Compartilhar e copie o link dela." };
    } else {
      return { erro: "Cole o link de uma playlist do YouTube ou do Spotify." };
    }
    if (!titulo) return { erro: "Escreva o nome da playlist." };
    if (foto instanceof File && foto.size > 0) capa = await enviarImagem("playlists", foto);
    else if (/^https:\/\//.test(fotoLink)) capa = fotoLink;

    const base = titulo.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "playlist";
    const { data: igual } = await db.from("playlists").select("id").eq("slug", base).maybeSingle();
    const slug = igual ? `${base}-${Date.now().toString(36).slice(-5)}` : base;
    // Nasce como rascunho e só vai ao ar com as músicas dentro
    const { data: nova, error } = await db.from("playlists").insert({ slug, titulo, capa_url: capa, area: lugar.area, icone: lugar.icone, cor: lugar.cor, fonte_url: fonte, status: "rascunho", demo: false }).select("id").single();
    if (error || !nova) return { erro: "Não deu para salvar a playlist. Tente de novo." };
    const { error: e2 } = await db.from("playlist_itens").insert(itens.map((i, ordem) => ({ ...i, playlist_id: nova.id, ordem })));
    if (e2) return { erro: "A playlist foi criada como rascunho, mas as músicas não entraram. Abra-a na lista abaixo para completar." };
    await db.from("playlists").update({ status: "publicado" }).eq("id", nova.id);
    atualizar(nova.id, slug);
    destino = `/painel/playlists?nova=${nova.id}&n=${lista ? itens.length : 0}${parcial ? "&parcial=1" : ""}`;
  } catch (e) {
    return { erro: (e as Error).message };
  }
  redirect(destino);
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

/** Conta um clique na playlist (abrir ou tocar). A mais clicada vai para o destaque. */
export async function registrarCliquePlaylist(slug: string) {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return;
  const db = await criarClienteServidor();
  await db.rpc("contar_clique_playlist", { p_slug: slug });
}
