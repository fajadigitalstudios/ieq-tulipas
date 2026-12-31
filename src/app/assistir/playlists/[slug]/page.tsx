import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/link";
import { AvisoDemo } from "@/components/ui";
import { FaixasPlaylist } from "@/components/faixas-playlist";
import { ContarVisitaPlaylist } from "@/components/clique-playlist";
import { Icone } from "@/components/icone";
import { AREAS, capaPlaylist, paraMidia, playlistsDa, resumoPlaylist, textoSobre, type AreaPlaylist } from "@/lib/playlists";

async function achar(slug: string) {
  return (await playlistsDa("louvor", "videos")).find((p) => p.slug === slug) ?? null;
}

export async function generateMetadata({ params }: PageProps<"/assistir/playlists/[slug]">): Promise<Metadata> {
  const p = await achar((await params).slug);
  if (!p) return { title: "Playlist" };
  const capa = capaPlaylist(p);
  return {
    title: p.titulo,
    description: p.descricao ?? undefined,
    openGraph: capa ? { images: [{ url: capa }] } : undefined,
  };
}

export default async function PaginaPlaylist({ params }: PageProps<"/assistir/playlists/[slug]">) {
  const p = await achar((await params).slug);
  if (!p) notFound();
  const capa = capaPlaylist(p);
  const cor = p.cor_fundo ?? "#7f1d1d";
  const escuro = textoSobre(cor) === "escuro";

  return (
    <div className="bg-[#121212] text-white">
      <ContarVisitaPlaylist slug={p.slug} />
      <AvisoDemo mostrar={p.demo} texto="Playlist de demonstração." />
      {/* Topo com a cor da capa, como no Spotify */}
      <header style={{ background: `linear-gradient(180deg, ${cor} 0%, color-mix(in srgb, ${cor} 80%, black) 100%)` }} className={escuro ? "text-zinc-900" : "text-white"}>
        <div className="mx-auto max-w-6xl px-5 pb-6 pt-4 sm:pb-8">
          <Link href="/assistir/louvores" className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold ${escuro ? "bg-black/10 hover:bg-black/20" : "bg-black/30 hover:bg-black/50"}`}>
            ← Playlists
          </Link>
          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-end sm:gap-7">
            <span className="relative block aspect-square w-56 shrink-0 overflow-hidden rounded-md bg-black/20 shadow-[0_8px_40px_rgba(0,0,0,.55)] sm:w-60">
              {capa ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={capa} alt={`Capa da playlist ${p.titulo}`} className="h-full w-full object-cover" />
              ) : (
                <Icone nome="musica" className="absolute inset-0 m-auto h-16 w-16 text-amarelo" />
              )}
            </span>
            <div className="w-full min-w-0">
              <p className="text-sm font-bold opacity-80">{p.curador ? "Playlist · curadoria" : `Playlist · ${AREAS[p.area as AreaPlaylist] ?? ""}`}</p>
              <h1 className="mt-1 font-titulo text-5xl leading-[0.9] tracking-wide sm:text-7xl lg:text-8xl">{p.titulo}</h1>
              {p.descricao && <p className="mt-3 max-w-2xl text-sm opacity-80 sm:text-base">{p.descricao}</p>}
              <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-sm">
                {p.curador && (
                  <>
                    <span className="flex size-6 items-center justify-center rounded-full bg-zinc-900 font-titulo text-sm text-amarelo" aria-hidden>
                      {p.curador.charAt(0)}
                    </span>
                    <strong className="mr-1">{p.curador}</strong>
                  </>
                )}
                <span className="opacity-80">{p.curador ? "· " : ""}{resumoPlaylist(p)}</span>
              </p>
            </div>
          </div>
        </div>
      </header>
      <section style={{ background: `linear-gradient(180deg, color-mix(in srgb, ${cor} 28%, #121212) 0px, #121212 260px)` }}>
        <div className="mx-auto max-w-6xl px-3 pb-12 sm:px-5">
          <FaixasPlaylist itens={p.playlist_itens.map(paraMidia)} duracoes={p.playlist_itens.map((i) => i.duracao_seg)} fonteUrl={p.fonte_url} />
          {p.slug === "mais-populares" && (
            <Link href="/assistir/pedir-musica" className="ml-2 mt-6 inline-flex min-h-12 items-center rounded-full border-2 border-white px-5 font-bold">
              Pedir uma música
            </Link>
          )}
          <p className="mt-8 px-2 text-xs text-white/40">{p.playlist_itens.some((i) => i.provedor === "spotify") ? "Toca pelo Spotify. Sem entrar na sua conta do Spotify, ele pode tocar só um trecho de cada música." : "As músicas tocam pelo YouTube no player do site: dá para minimizar e continuar navegando."}</p>
        </div>
      </section>
    </div>
  );
}
