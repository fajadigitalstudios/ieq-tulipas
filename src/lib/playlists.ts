import type { Midia } from "@/components/player";
import type { NomeIcone } from "@/components/icones-desenho";
import { criarClienteServidor } from "@/lib/supabase/server";

export type AreaPlaylist = "louvor" | "videos" | "kids";
export const AREAS: Record<AreaPlaylist, string> = { louvor: "Louvor", videos: "Vídeos", kids: "Kids" };

export type ItemPlaylist = { id: string; titulo: string; artista: string | null; provedor: string; midia_id: string | null; url: string | null; duracao_seg: number | null; ordem: number };
export type Playlist = {
  id: string;
  slug: string;
  titulo: string;
  descricao: string | null;
  capa_url: string | null;
  area: string;
  cor: string | null;
  icone: string | null;
  demo: boolean;
  playlist_itens: ItemPlaylist[];
};

/** Cor de fundo dos botões do Kids (só as cores da marca). */
export const corKids: Record<string, string> = {
  vermelho: "bg-vermelho text-white",
  amarelo: "bg-amarelo text-texto",
  azul: "bg-azul text-white",
  roxo: "bg-roxo text-white",
  escuro: "bg-zinc-900 text-white",
};
export const iconeDe = (p: { icone: string | null }) => (p.icone ?? "musica") as NomeIcone;

/** Transforma uma música/vídeo do banco no formato que o player entende. */
export function paraMidia(i: ItemPlaylist): Midia {
  const provedor = i.provedor === "outro" ? "url" : (i.provedor as Midia["provedor"]);
  return { titulo: i.titulo, subtitulo: i.artista ?? undefined, provedor, id: i.midia_id, url: i.url };
}

/** Playlists publicadas de uma ou mais áreas, já com os itens em ordem. */
export async function playlistsDa(...areas: AreaPlaylist[]): Promise<Playlist[]> {
  const db = await criarClienteServidor();
  const { data } = await db
    .from("playlists")
    .select("id, slug, titulo, descricao, capa_url, area, cor, icone, demo, playlist_itens(id, titulo, artista, provedor, midia_id, url, duracao_seg, ordem)")
    .in("area", areas)
    .eq("status", "publicado")
    .order("ordem");
  return (data ?? []).map((p) => ({ ...p, playlist_itens: [...p.playlist_itens].sort((a, b) => a.ordem - b.ordem) }));
}

/** Capa da playlist: a foto escolhida ou a miniatura do primeiro vídeo. */
export function capaPlaylist(p: Playlist) {
  if (p.capa_url) return p.capa_url;
  const v = p.playlist_itens.find((i) => i.provedor === "youtube" && i.midia_id);
  return v ? `https://i.ytimg.com/vi/${v.midia_id}/hqdefault.jpg` : null;
}
