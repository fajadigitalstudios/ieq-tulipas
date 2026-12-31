"use client";

import Link from "@/components/link";
import { Icone } from "@/components/icone";
import { usePlayer, type Midia } from "@/components/player";
import { capaYoutube } from "@/lib/youtube";

/** No perfil: as últimas músicas curtidas, que tocam ali mesmo. */
export function MusicasPerfil({ musicas, total }: { musicas: Midia[]; total: number }) {
  const { tocarLista, atual, tocando, alternar } = usePlayer();
  return (
    <section aria-labelledby="minhas-musicas" className="flex flex-col rounded-[2.25rem] rounded-br-lg bg-roxo p-5 text-white [--icone-corte:var(--roxo)]">
      <h2 id="minhas-musicas" className="flex items-center gap-3 font-titulo text-3xl leading-none tracking-wide">
        <Icone nome="musica" className="h-8 w-8" /> Minhas músicas
      </h2>
      {musicas.length ? (
        <ul className="my-3 flex-1">
          {musicas.slice(0, 3).map((m, i) => {
            const nesta = atual?.id === m.id;
            const toca = nesta && tocando;
            return (
              <li key={m.id}>
                <button type="button" onClick={() => (nesta ? alternar() : tocarLista(musicas, i))} className="flex min-h-14 w-full items-center gap-3 text-left">
                  {/* eslint-disable-next-line @next/next/no-img-element -- capa do YouTube, já pequena */}
                  <img src={capaYoutube(m.id!)} alt="" loading="lazy" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="sr-only">{toca ? "Pausar" : "Tocar"} </span>
                    <span className="block truncate font-bold">{m.titulo}</span>
                    {m.subtitulo && <span className="block truncate text-sm">{m.subtitulo}</span>}
                  </span>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amarelo text-zinc-900">
                    <Icone nome={toca ? "pausa" : "play"} className="h-5 w-5" />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="my-4 flex-1">Toque no coração de uma música e ela fica guardada aqui.</p>
      )}
      <Link href={musicas.length ? "/perfil/musicas" : "/assistir/louvores"} className="flex min-h-12 items-center justify-center rounded-full bg-white px-5 font-bold text-zinc-900">
        {musicas.length ? (total > 3 ? `Ver as ${total} músicas` : "Abrir minha playlist") : "Escolher músicas"}
      </Link>
    </section>
  );
}
