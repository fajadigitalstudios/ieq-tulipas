import type { CategoriaKids } from "@/components/kids/tv-kids";
import { corKids, iconeDe, paraMidia, playlistsDa } from "@/lib/playlists";

/** As playlists da Área Kids (cuidadas no painel), no formato das telas do Kids. */
export async function categoriasKids(): Promise<CategoriaKids[]> {
  const pls = await playlistsDa("kids");
  return pls.map((p) => ({
    slug: p.slug,
    nome: p.titulo,
    icone: iconeDe(p),
    cor: corKids[p.cor ?? ""] ?? corKids.roxo,
    itens: p.playlist_itens.map((i) => ({ ...paraMidia(i), seg: i.duracao_seg })),
  }));
}
