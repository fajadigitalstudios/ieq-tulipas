"use client";

import { useEffect, type ReactNode } from "react";
import { usePlayer, type Midia } from "@/components/player";
import { registrarCliquePlaylist } from "@/lib/acoes/playlists";

function contar(slug: string) {
  try {
    const chave = `playlist-clique-${slug}`;
    const hoje = new Date().toISOString().slice(0, 10);
    if (localStorage.getItem(chave) === hoje) return;
    localStorage.setItem(chave, hoje);
  } catch {
    // sem localStorage: conta mesmo assim
  }
  void registrarCliquePlaylist(slug);
}

/** Na página da playlist: conta a visita. */
export function ContarVisitaPlaylist({ slug }: { slug: string }) {
  useEffect(() => contar(slug), [slug]);
  return null;
}

/** Botão de tocar uma playlist que também conta o clique. */
export function TocarPlaylist({ slug, lista, rotulo, className, children }: { slug: string; lista: Midia[]; rotulo?: string; className?: string; children: ReactNode }) {
  const { tocarLista } = usePlayer();
  return (
    <button type="button" aria-label={rotulo} className={className} onClick={() => { contar(slug); tocarLista(lista, 0); }}>
      {children}
    </button>
  );
}
