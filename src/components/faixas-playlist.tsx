"use client";

import { capaYoutube, usePlayer, type Midia } from "@/components/player";
import { Icone } from "@/components/icone";
import { BotaoCurtir } from "@/components/curtidas";

const mmss = (s: number | null) => (s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "");

/** Equalizador animado da música que está tocando (como nos apps de música). */
function Equalizador({ ativo }: { ativo: boolean }) {
  return (
    <span className="flex h-4 items-end gap-[2px]" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className={`w-[3px] rounded-sm bg-amarelo ${ativo ? "animate-[equalizar_.9s_ease-in-out_infinite]" : "h-1"}`} style={{ animationDelay: `${i * 0.18}s`, height: ativo ? undefined : 4 }} />
      ))}
    </span>
  );
}

/** Botões grandes (tocar, aleatório) e a lista de músicas no estilo Spotify. */
export function FaixasPlaylist({ itens, duracoes, fonteUrl }: { itens: Midia[]; duracoes: (number | null)[]; fonteUrl?: string | null }) {
  const { tocarLista, atual, tocando, alternar } = usePlayer();
  const daqui = !!atual && itens.some((m) => m.id === atual.id && m.url === atual.url);
  const tocandoDaqui = daqui && tocando;

  const embaralhar = () => {
    const l = [...itens];
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    tocarLista(l, 0);
  };

  if (!itens.length) return <p className="py-10 text-white/60">Nenhuma música nesta playlist ainda.</p>;
  return (
    <div>
      <div className="flex items-center gap-5 py-5">
        <button
          type="button"
          onClick={() => (daqui ? alternar() : tocarLista(itens, 0))}
          aria-label={tocandoDaqui ? "Pausar" : "Tocar a playlist"}
          className="flex size-14 items-center justify-center rounded-full bg-amarelo text-texto shadow-xl transition hover:scale-105 active:scale-95 sm:size-16"
        >
          <Icone nome={tocandoDaqui ? "pausa" : "play"} className={`h-7 w-7 ${tocandoDaqui ? "" : "ml-1"}`} />
        </button>
        <button type="button" onClick={embaralhar} aria-label="Tocar em ordem aleatória" title="Aleatório" className="flex size-11 items-center justify-center rounded-full text-white/70 transition hover:scale-105 hover:text-white">
          <Icone nome="aleatorio" className="h-7 w-7" />
        </button>
        {fonteUrl && (
          <a href={fonteUrl} target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-white/30 px-4 py-2 text-sm font-semibold text-white/80 hover:border-white hover:text-white">
            <Icone nome={fonteUrl.includes("spotify.com") ? "musica" : "youtube"} className="h-4 w-4" /> {fonteUrl.includes("spotify.com") ? "Abrir no Spotify" : "Abrir no YouTube"}
          </a>
        )}
      </div>

      <div className="hidden grid-cols-[2rem_1fr_4rem] gap-4 border-b border-white/10 px-4 pb-2 text-xs font-semibold uppercase tracking-widest text-white/50 sm:grid">
        <span className="text-right">#</span>
        <span>Título</span>
        <span className="text-right">
          <Icone nome="relogio" className="ml-auto h-4 w-4" />
        </span>
      </div>
      <ol className="mt-2">
        {itens.map((m, i) => {
          const ativo = daqui && atual?.id === m.id && atual?.url === m.url;
          return (
            <li key={`${i}-${m.id ?? m.url}`} className="group/linha flex items-center rounded-md hover:bg-white/10">
              <button
                type="button"
                onClick={() => (ativo ? alternar() : tocarLista(itens, i))}
                className="group grid min-w-0 flex-1 grid-cols-[1fr_auto] items-center gap-3 px-2 py-2 text-left sm:grid-cols-[2rem_1fr_4rem] sm:gap-4 sm:px-4"
              >
                <span className="hidden w-8 justify-end text-right text-sm tabular-nums text-white/60 sm:flex">
                  {ativo ? <Equalizador ativo={tocando} /> : <span className="group-hover:hidden">{i + 1}</span>}
                  {!ativo && <Icone nome="play" className="hidden h-4 w-4 text-white group-hover:block" />}
                </span>
                <span className="flex min-w-0 items-center gap-3">
                  <span className="relative size-11 shrink-0 overflow-hidden rounded bg-white/10 sm:size-10">
                    {m.provedor === "youtube" && m.id && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={capaYoutube(m.id)} alt="" loading="lazy" className="h-full w-full scale-[1.35] object-cover" />
                    )}
                    {ativo && (
                      <span className="absolute inset-0 grid place-items-center bg-black/50 sm:hidden">
                        <Equalizador ativo={tocando} />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className={`block truncate font-medium ${ativo ? "text-amarelo" : "text-white"}`}>{m.titulo}</span>
                    {m.subtitulo && <span className="block truncate text-sm text-white/60 group-hover:text-white/80">{m.subtitulo}</span>}
                  </span>
                </span>
                <span className="text-right text-sm tabular-nums text-white/60">{mmss(duracoes[i])}</span>
              </button>
              <BotaoCurtir midia={m} className="mr-1 size-10 sm:mr-2" tamanho="h-5 w-5" />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
