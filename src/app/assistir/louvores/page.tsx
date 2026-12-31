import type { Metadata } from "next";
import Link from "@/components/link";
import { AvisoDemo } from "@/components/ui";
import { Icone } from "@/components/icone";
import { TocarPlaylist } from "@/components/clique-playlist";
import { semAcento } from "@/lib/sem-acento";
import { maisClicadas, AREAS, capaPlaylist, paraMidia, playlistsDa, resumoPlaylist, textoSobre, type Playlist } from "@/lib/playlists";

export const metadata: Metadata = { title: "Playlists de louvor e adoração", description: "Playlists de louvor e adoração para ouvir em casa, no caminho e no culto, escolhidas pela comunidade da IEQ Tulipas." };

function Capa({ p, className = "" }: { p: Playlist; className?: string }) {
  const capa = capaPlaylist(p);
  return (
    <span className={`relative block aspect-square overflow-hidden rounded-md bg-linear-to-br from-zinc-800 to-vermelho/60 shadow-[0_8px_24px_rgba(0,0,0,.5)] ${className}`}>
      {capa ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={capa} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <Icone nome="musica" className="absolute inset-0 m-auto h-12 w-12 text-amarelo" />
      )}
    </span>
  );
}

/** Cartão no estilo Spotify: capa, nome e quem fez; o botão de tocar aparece ao passar o mouse. */
function Cartao({ p }: { p: Playlist }) {
  const link = `/assistir/playlists/${p.slug}`;
  return (
    <div className="group rounded-lg p-2.5 transition hover:bg-white/10 sm:p-3">
      <div className="relative">
        <Link href={link} tabIndex={-1} aria-hidden className="block">
          <Capa p={p} />
        </Link>
        <TocarPlaylist slug={p.slug}
          lista={p.playlist_itens.map(paraMidia)}
          rotulo={`Tocar ${p.titulo}`}
          className="absolute bottom-2 right-2 flex size-12 items-center justify-center rounded-full bg-amarelo text-zinc-900 shadow-xl transition sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus:translate-y-0 sm:focus:opacity-100"
        >
          <Icone nome="play" className="ml-0.5 h-6 w-6" />
        </TocarPlaylist>
      </div>
      <Link href={link} className="mt-3 block">
        <span className="block truncate font-bold text-white">{p.titulo}</span>
        <span className="line-clamp-2 text-sm text-white/60">{p.curador ? `De ${p.curador}` : (p.descricao ?? resumoPlaylist(p))}</span>
      </Link>
    </div>
  );
}

function Prateleira({ titulo, lista }: { titulo: string; lista: Playlist[] }) {
  if (!lista.length) return null;
  return (
    <section className="mt-8">
      <h2 className="px-2 text-xl font-bold text-white sm:text-2xl">{titulo}</h2>
      <ul className="-mx-3 mt-2 flex snap-x gap-1 overflow-x-auto px-1 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
        {lista.map((p) => (
          <li key={p.id} className="w-40 shrink-0 snap-start sm:w-auto">
            <Cartao p={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Com poucas playlists o filtro só atrapalha: ele aparece a partir daqui. */
const MINIMO_FILTRO = 6;
const TIPOS: [string, string][] = [["", "Todas"], ["curadoria", "Curadoria da comunidade"], ["louvor", "Louvor"]];

export default async function Playlists({ searchParams }: PageProps<"/assistir/louvores">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const tipo = typeof sp.tipo === "string" ? sp.tipo : "";
  const filtrando = !!(q || tipo);
  const geral = maisClicadas((await playlistsDa("louvor")).filter((p) => p.playlist_itens.length));
  const palavras = semAcento(q).split(/\s+/).filter(Boolean);
  const todas = geral.filter((p) => {
    // Procura no nome da playlist, em quem fez e também nas músicas e cantores
    const texto = semAcento([p.titulo, p.descricao, p.curador, ...p.playlist_itens.flatMap((i) => [i.titulo, i.artista])].filter(Boolean).join(" "));
    return palavras.every((x) => texto.includes(x)) && (!tipo || (tipo === "curadoria") === !!p.curador);
  });
  const destaque = filtrando ? null : (todas[0] ?? null);
  const curadoria = todas.filter((p) => p.curador);
  const outras = todas.filter((p) => !p.curador);
  const cor = destaque?.cor_fundo ?? "#7f1d1d";
  const escuro = textoSobre(cor) === "escuro";

  return (
    <div className="min-h-screen bg-[#121212] pb-12 text-white">
      <AvisoDemo mostrar={todas.some((p) => p.demo)} texto="Algumas playlists são de demonstração." />
      <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-5">
        <Link href="/assistir" className="text-sm font-semibold text-white/60 hover:text-white">
          ← Assistir
        </Link>
        <h1 className="mt-2 font-titulo text-5xl tracking-wide sm:text-6xl">Playlists de louvores</h1>
        <p className="text-white/60">Louvor escolhido a dedo pela nossa comunidade. Toque, minimize e continue navegando.</p>
        <Link href="/assistir/pedir-musica" className="mt-4 inline-flex min-h-12 items-center rounded-full border-2 border-white px-5 font-bold">
          Pedir uma música para a playlist
        </Link>

        {(geral.length >= MINIMO_FILTRO || filtrando) && (
          <form action="/assistir/louvores" className="mt-5 flex flex-wrap items-end gap-3">
            <label className="min-w-0 flex-1 basis-56 text-sm font-semibold">
              Buscar
              <input name="q" type="search" defaultValue={q} placeholder="Playlist, música ou cantor" className="mt-1 block min-h-12 w-full rounded-full border border-white/40 bg-white/10 px-5 text-base font-normal text-white placeholder:text-white/70" />
            </label>
            <label className="text-sm font-semibold">
              Tipo
              <select name="tipo" defaultValue={tipo} className="mt-1 block min-h-12 rounded-full border border-white/40 bg-[#2a2a2a] px-4 text-base font-normal text-white">
                {TIPOS.map(([v, r]) => (
                  <option key={v} value={v}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <button className="min-h-12 rounded-full bg-amarelo px-6 font-bold text-zinc-900">Filtrar</button>
            {filtrando && (
              <Link href="/assistir/louvores" className="flex min-h-12 items-center text-sm font-semibold underline underline-offset-4">
                Limpar
              </Link>
            )}
          </form>
        )}

        {destaque && (
          <div className={`relative mt-6 overflow-hidden rounded-xl ${escuro ? "text-zinc-900" : "text-white"}`} style={{ background: `linear-gradient(135deg, ${cor} 0%, color-mix(in srgb, ${cor} 55%, #121212) 100%)` }}>
            <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:gap-8 sm:p-8">
              <Link tabIndex={-1} aria-hidden href={`/assistir/playlists/${destaque.slug}`} className="mx-auto block w-48 shrink-0 sm:mx-0 sm:w-56">
                <Capa p={destaque} />
              </Link>
              <div className="min-w-0">
                <p className="text-sm font-bold opacity-80">Mais ouvida · curadoria</p>
                <Link href={`/assistir/playlists/${destaque.slug}`} className="mt-1 block font-titulo text-5xl leading-[0.9] tracking-wide hover:underline sm:text-7xl">
                  {destaque.titulo}
                </Link>
                {destaque.descricao && <p className="mt-2 max-w-xl text-sm opacity-80 sm:text-base">{destaque.descricao}</p>}
                <p className="mt-1 text-sm font-semibold">{[destaque.curador && `De ${destaque.curador}`, resumoPlaylist(destaque)].filter(Boolean).join(" · ")}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <TocarPlaylist slug={destaque.slug} lista={destaque.playlist_itens.map(paraMidia)} rotulo={`Tocar ${destaque.titulo}`} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-zinc-900 px-6 font-bold text-amarelo shadow-xl transition hover:scale-105 active:scale-95">
                    <Icone nome="play" className="h-5 w-5" /> Tocar
                  </TocarPlaylist>
                  <Link href={`/assistir/playlists/${destaque.slug}`} className={`inline-flex min-h-12 items-center rounded-full border-2 px-5 font-semibold ${escuro ? "border-texto/40 hover:border-texto" : "border-white/40 hover:border-white"}`}>
                    Ver músicas
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        <Prateleira titulo="Curadoria da comunidade" lista={curadoria} />
        {(["louvor", "videos"] as const).map((a) => (
          <Prateleira key={a} titulo={AREAS[a]} lista={outras.filter((p) => p.area === a)} />
        ))}
        {!todas.length && <p className="mt-10 text-white/60">{filtrando ? "Nenhuma playlist com esse filtro." : "Nenhuma playlist ainda."}</p>}
      </div>
    </div>
  );
}
