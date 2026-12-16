import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { AvisoDemo, Container } from "@/components/ui";
import { ListaTocavel } from "@/components/lista-tocavel";
import { Icone } from "@/components/icone";
import { AREAS, capaPlaylist, paraMidia, playlistsDa, type AreaPlaylist } from "@/lib/playlists";

async function achar(slug: string) {
  return (await playlistsDa("louvor", "videos")).find((p) => p.slug === slug) ?? null;
}

export async function generateMetadata({ params }: PageProps<"/assistir/playlists/[slug]">): Promise<Metadata> {
  const p = await achar((await params).slug);
  return { title: p?.titulo ?? "Playlist" };
}

export default async function PaginaPlaylist({ params }: PageProps<"/assistir/playlists/[slug]">) {
  const p = await achar((await params).slug);
  if (!p) notFound();
  const capa = capaPlaylist(p);

  return (
    <>
      <AvisoDemo mostrar={p.demo} texto="Playlist de demonstração." />
      <header className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-vermelho/40 text-white">
        <Container className="flex flex-col gap-5 py-8 sm:flex-row sm:items-end sm:py-12">
          <span className="relative block aspect-square w-40 shrink-0 overflow-hidden rounded-2xl bg-white/10 shadow-2xl sm:w-52">
            {capa ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={capa} alt="" className="h-full w-full object-cover" />
            ) : (
              <Icone nome="musica" className="absolute inset-0 m-auto h-14 w-14 text-amarelo" />
            )}
          </span>
          <div>
            <Link href="/assistir/louvores" className="text-sm text-white/70 hover:text-white">
              ← Playlists
            </Link>
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.25em] text-amarelo">{AREAS[p.area as AreaPlaylist] ?? "Playlist"}</p>
            <h1 className="mt-1 font-titulo text-5xl leading-none tracking-wide sm:text-6xl">{p.titulo}</h1>
            {p.descricao && <p className="mt-2 max-w-xl text-white/80">{p.descricao}</p>}
            <p className="mt-1 text-sm text-white/60">{p.playlist_itens.length} itens</p>
          </div>
        </Container>
      </header>
      <Container className="py-6 sm:py-8">
        <ListaTocavel itens={p.playlist_itens.map(paraMidia)} duracoes={p.playlist_itens.map((i) => i.duracao_seg)} />
      </Container>
    </>
  );
}
