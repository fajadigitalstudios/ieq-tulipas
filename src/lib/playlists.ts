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
  curador: string | null;
  cor_fundo: string | null;
  fonte_url: string | null;
  destaque: boolean;
  cliques: number;
  demo: boolean;
  playlist_itens: ItemPlaylist[];
};

/** Cor de fundo dos botões do Kids (só as cores da marca). */
export const corKids: Record<string, string> = {
  vermelho: "bg-vermelho text-white",
  amarelo: "bg-amarelo text-zinc-900",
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
    .select("id, slug, titulo, descricao, capa_url, area, cor, icone, curador, cor_fundo, fonte_url, destaque, cliques, demo, playlist_itens(id, titulo, artista, provedor, midia_id, url, duracao_seg, ordem)")
    .in("area", areas)
    .eq("status", "publicado")
    .order("ordem");
  return (data ?? []).map((p) => ({ ...p, playlist_itens: [...p.playlist_itens].sort((a, b) => a.ordem - b.ordem) }));
}

/** Capa da playlist: a foto escolhida ou a miniatura do primeiro vídeo. */
export function capaPlaylist(p: Playlist) {
  if (p.capa_url) return p.capa_url;
  const v = p.playlist_itens.find((i) => i.provedor === "youtube" && i.midia_id);
  return v ? `https://i.ytimg.com/vi/${v.midia_id}/mqdefault.jpg` : null;
}

/** "56 músicas, cerca de 6 h 42 min" */
export function resumoPlaylist(p: Playlist) {
  const n = p.playlist_itens.length;
  if (n === 1 && p.playlist_itens[0].provedor === "spotify") return "Playlist do Spotify";
  const seg = p.playlist_itens.reduce((a, i) => a + (i.duracao_seg ?? 0), 0);
  const h = Math.floor(seg / 3600);
  const m = Math.round((seg % 3600) / 60);
  const tempo = seg ? `, cerca de ${h ? `${h} h ` : ""}${m} min` : "";
  return `${n} ${n === 1 ? "música" : "músicas"}${tempo}`;
}

/** Texto escuro ou claro sobre a cor da playlist (para ler bem em fundo amarelo, por exemplo). */
export function textoSobre(hex: string | null) {
  const c = /^#([0-9a-f]{6})$/i.exec(hex ?? "")?.[1];
  if (!c) return "claro";
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? "escuro" : "claro";
}

/** Mais clicadas primeiro; empate: a marcada como destaque, depois a ordem do painel. */
export function maisClicadas(lista: Playlist[]) {
  return [...lista].sort((a, b) => b.cliques - a.cliques || Number(b.destaque) - Number(a.destaque));
}
