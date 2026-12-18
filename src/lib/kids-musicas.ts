import type { CategoriaKids } from "@/components/kids/tv-kids";
import { corKids, iconeDe, paraMidia, playlistsDa } from "@/lib/playlists";

/**
 * As playlists da Área Kids (cuidadas no painel), no formato das telas do Kids.
 * Playlist com o desenho "TV" vai para Desenhos; as outras, para Músicas.
 */
export async function categoriasKids(): Promise<{ musicas: CategoriaKids[]; desenhos: CategoriaKids[] }> {
  const pls = await playlistsDa("kids");
  const ver = (lista: typeof pls) => lista.map((p) => ({
    slug: p.slug,
    nome: p.titulo,
    icone: iconeDe(p),
    cor: corKids[p.cor ?? ""] ?? corKids.roxo,
    itens: p.playlist_itens.map((i) => ({ ...paraMidia(i), seg: i.duracao_seg })),
  }));
  return { musicas: ver(pls.filter((p) => p.icone !== "tela")), desenhos: ver(pls.filter((p) => p.icone === "tela")) };
}
