"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { IconeFechar } from "@/components/icones";

export type Midia = { titulo: string; subtitulo?: string; provedor: "youtube" | "spotify" | "url"; id?: string | null; url?: string | null };

type Ctx = { atual: Midia | null; tocar: (m: Midia) => void; fechar: () => void };
const PlayerCtx = createContext<Ctx>({ atual: null, tocar: () => {}, fechar: () => {} });
export const usePlayer = () => useContext(PlayerCtx);

/** Player global: continua tocando enquanto a pessoa navega. */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const [atual, setAtual] = useState<Midia | null>(null);
  return (
    <PlayerCtx.Provider value={{ atual, tocar: setAtual, fechar: () => setAtual(null) }}>
      {children}
      <MiniPlayer />
    </PlayerCtx.Provider>
  );
}

function srcEmbed(m: Midia) {
  if (m.provedor === "youtube" && m.id) return `https://www.youtube-nocookie.com/embed/${m.id}?autoplay=1&rel=0`;
  if (m.provedor === "spotify" && m.id) return `https://open.spotify.com/embed/${m.id}`;
  return m.url ?? null;
}

function MiniPlayer() {
  const { atual, fechar } = usePlayer();
  if (!atual) return null;
  const src = srcEmbed(atual);
  return (
    <div role="region" aria-label="Mini player" className="fixed inset-x-3 bottom-20 z-50 overflow-hidden rounded-2xl bg-texto text-fundo shadow-2xl md:bottom-4 md:left-auto md:right-4 md:w-96">
      {src && atual.provedor !== "url" && (
        <iframe src={src} title={atual.titulo} allow="autoplay; encrypted-media; picture-in-picture" className="aspect-video w-full" />
      )}
      {src && atual.provedor === "url" && <audio src={src} controls autoPlay className="w-full" />}
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{atual.titulo}</p>
          {atual.subtitulo && <p className="truncate text-xs text-zinc-400">{atual.subtitulo}</p>}
        </div>
        <button onClick={fechar} aria-label="Fechar player" className="rounded-full p-2 hover:bg-zinc-800">
          <IconeFechar className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

/** Botão que manda uma mídia para o player global. */
export function BotaoTocar({ midia, children, className = "" }: { midia: Midia; children: ReactNode; className?: string }) {
  const { tocar } = usePlayer();
  return (
    <button type="button" onClick={() => tocar(midia)} className={className}>
      {children}
    </button>
  );
}
