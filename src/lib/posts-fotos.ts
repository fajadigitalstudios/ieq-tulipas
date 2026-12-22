import type { AlbumFeed, FotoFeed } from "@/lib/fotos";

export type PostFotos = { album: AlbumFeed; inicio: number; fotos: FotoFeed[]; dia: string | null };

/** Dia do envio no horário do Brasil (AAAA-MM-DD). */
const diaDe = (envio: string | null | undefined) => (envio ? new Date(envio).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }) : null);

/** Cada dia de envio de um álbum vira posts de até 10 fotos; os últimos envios vêm primeiro. */
export function postsDasFotos(albuns: AlbumFeed[]): PostFotos[] {
  return albuns
    .flatMap((album) => {
      const posts: PostFotos[] = [];
      album.fotos.forEach((f, n) => {
        const dia = diaDe(f.envio) ?? album.data;
        const ultimo = posts.at(-1);
        if (ultimo && ultimo.dia === dia && ultimo.fotos.length < 10) ultimo.fotos.push(f);
        else posts.push({ album, inicio: n, fotos: [f], dia });
      });
      return posts.length || !album.video ? posts : [{ album, inicio: 0, fotos: [], dia: album.data }];
    })
    .sort((a, b) => (b.dia ?? "").localeCompare(a.dia ?? ""));
}
