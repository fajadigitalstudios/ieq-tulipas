import type { Metadata } from "next";
import Link from "next/link";
import { AvisoDemo, Container, TopoPagina, Vazio } from "@/components/ui";
import { Icone } from "@/components/icone";
import { AREAS, capaPlaylist, playlistsDa, type Playlist } from "@/lib/playlists";

export const metadata: Metadata = { title: "Playlists" };

function Cartao({ p }: { p: Playlist }) {
  const capa = capaPlaylist(p);
  return (
    <Link href={`/assistir/playlists/${p.slug}`} className="group block">
      <span className="relative block aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-900 to-vermelho/60">
        {capa ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={capa} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
        ) : (
          <Icone nome="musica" className="absolute inset-0 m-auto h-12 w-12 text-amarelo" />
        )}
        <span className="absolute bottom-2 right-2 flex h-11 w-11 items-center justify-center rounded-full bg-amarelo text-texto shadow-lg">
          <Icone nome="play" className="ml-0.5 h-5 w-5" />
        </span>
      </span>
      <span className="mt-2 block font-bold leading-tight">{p.titulo}</span>
      <span className="block text-sm text-apagado">
        {p.playlist_itens.length} {p.playlist_itens.length === 1 ? "item" : "itens"}
      </span>
    </Link>
  );
}

export default async function Playlists() {
  const playlists = await playlistsDa("louvor", "videos");
  const grupos = (["louvor", "videos"] as const).map((a) => [a, playlists.filter((p) => p.area === a)] as const).filter(([, l]) => l.length);

  return (
    <>
      <AvisoDemo mostrar={playlists.some((p) => p.demo)} texto="As músicas entram quando a igreja escolher as playlists." />
      <TopoPagina titulo="Playlists" resumo="Louvores e vídeos para ouvir enquanto navega pelo app. Minimize o player e continue usando." voltar={{ href: "/assistir", rotulo: "Assistir" }} />
      <Container className="py-6 sm:py-10">
        {!grupos.length && <Vazio>Nenhuma playlist ainda.</Vazio>}
        {grupos.map(([area, lista]) => (
          <section key={area} className="mb-10">
            <h2 className="mb-4 flex items-center gap-2 font-titulo text-3xl tracking-wide sm:text-4xl">
              <Icone nome={area === "louvor" ? "musica" : "tela"} className="h-7 w-7 text-vermelho" />
              {AREAS[area]}
            </h2>
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {lista.map((p) => (
                <li key={p.id}>
                  <Cartao p={p} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Container>
    </>
  );
}
