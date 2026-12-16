"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { carregarApi, type YTPlayer } from "@/components/player-youtube";
import { CATEGORIAS, MUSICAS, type Categoria, type Musica } from "./musicas";
import { Icone, type NomeIcone } from "@/components/icone";

const capa = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const tempo = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** TV de músicas no estilo YouTube Kids: categorias grandes, capas grandes e toca a próxima sozinha. */
export function TvKids({ inicial = "todas" }: { inicial?: Categoria | "todas" }) {
  const [cat, setCat] = useState<Categoria | "todas">(inicial);
  const [tocando, setTocando] = useState<Musica | null>(null);
  const lista = useMemo(() => (cat === "todas" ? MUSICAS : MUSICAS.filter((m) => m.cat === cat)), [cat]);
  const fila = useRef(lista);
  const caixa = useRef<HTMLDivElement>(null);
  const player = useRef<YTPlayer | null>(null);
  const aoAcabar = useRef<() => void>(() => {});
  useEffect(() => {
    fila.current = lista;
    aoAcabar.current = () => {
      const l = fila.current;
      const i = l.findIndex((m) => m.id === tocando?.id);
      setTocando(l[(i + 1) % l.length]);
    };
  }, [lista, tocando]);

  // Cria o player uma vez e só troca o vídeo depois
  useEffect(() => {
    if (!tocando) return;
    if (player.current) {
      player.current.loadVideoById(tocando.id);
      return;
    }
    let vivo = true;
    carregarApi().then((YT) => {
      if (!vivo || !caixa.current) return;
      const alvo = document.createElement("div");
      caixa.current.appendChild(alvo);
      player.current = new YT.Player(alvo, {
        videoId: tocando.id,
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1, fs: 1, disablekb: 0 },
        events: { onStateChange: (e: { data: number }) => e.data === 0 && aoAcabar.current() },
      });
    });
    return () => {
      vivo = false;
    };
  }, [tocando]);

  useEffect(() => () => player.current?.destroy(), []);

  const proximas = tocando ? [...lista.slice(lista.indexOf(tocando) + 1), ...lista.slice(0, Math.max(0, lista.indexOf(tocando)))].slice(0, 8) : [];

  return (
    <div>
      {/* Tela da TV */}
      <div className={tocando ? "mb-6" : "hidden"}>
        <div className="overflow-hidden rounded-[2rem] border-8 border-white/90 bg-black shadow-2xl">
          <div ref={caixa} className="aspect-video [&_iframe]:h-full [&_iframe]:w-full" />
        </div>
        {tocando && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-2xl font-bold leading-tight">{tocando.titulo}</p>
              <p className="text-sm opacity-90">Canal: {tocando.canal}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => aoAcabar.current()} className="min-h-14 rounded-full bg-white px-6 text-lg font-bold text-roxo shadow-lg active:scale-95">
                <span className="flex items-center gap-2">Próxima <Icone nome="proximo" className="h-5 w-5" /></span>
              </button>
              <button
                onClick={() => {
                  player.current?.destroy();
                  player.current = null;
                  setTocando(null);
                }}
                className="min-h-14 rounded-full bg-white/20 px-5 text-lg font-bold active:scale-95"
              >
                ✕ Fechar
              </button>
            </div>
          </div>
        )}
        {!!proximas.length && (
          <div className="mt-4">
            <p className="mb-2 font-bold">A seguir</p>
            <ul className="flex gap-3 overflow-x-auto pb-2">
              {proximas.map((m) => (
                <li key={m.id} className="w-40 shrink-0">
                  <button onClick={() => setTocando(m)} className="w-full text-left active:scale-95">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={capa(m.id)} alt="" loading="lazy" className="aspect-video w-full rounded-2xl object-cover" />
                    <span className="mt-1 line-clamp-2 text-sm font-semibold">{m.titulo}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Categorias */}
      <div className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-3 pt-1 [scrollbar-width:none]" role="tablist" aria-label="Escolha o tipo de música">
        {[{ id: "todas" as const, nome: "Todas", icone: "estrela" as NomeIcone, cor: "bg-amarelo text-texto" }, ...CATEGORIAS].map((c) => (
          <button
            key={c.id}
            role="tab"
            aria-selected={cat === c.id}
            ref={c.id === inicial && inicial !== "todas" ? (el) => el?.scrollIntoView({ inline: "center", block: "nearest" }) : undefined}
            onClick={() => setCat(c.id)}
            className={`flex shrink-0 flex-col items-center gap-1 rounded-3xl px-4 py-3 font-bold shadow-lg transition active:scale-95 ${c.cor} ${cat === c.id ? "ring-4 ring-white" : "ring-2 ring-white/50"}`}
          >
            <Icone nome={c.icone} className="h-10 w-10" />
            <span className="text-sm">{c.nome}</span>
          </button>
        ))}
      </div>

      {/* Capas */}
      <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {lista.map((m) => (
          <li key={m.id}>
            <button onClick={() => { setTocando(m); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="group w-full text-left transition active:scale-95">
              <span className="relative block overflow-hidden rounded-3xl border-4 border-white/80 shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={capa(m.id)} alt="" loading="lazy" className="aspect-video w-full object-cover transition group-hover:scale-105" />
                <span className="absolute bottom-2 right-2 rounded-lg bg-black/75 px-1.5 text-xs font-bold">{tempo(m.seg)}</span>
                {tocando?.id === m.id && <span className="absolute inset-0 grid place-items-center bg-black/50"><Icone nome="som" className="h-10 w-10" /></span>}
              </span>
              <span className="mt-2 line-clamp-2 font-bold leading-snug">{m.titulo}</span>
              <span className="block text-xs opacity-80">{m.canal}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
