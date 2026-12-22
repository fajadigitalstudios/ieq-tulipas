"use client";

import { useState } from "react";
import { Icone } from "@/components/icone";
import { usePlayer } from "@/components/player";

/**
 * Os acordes desenhados (onde vai cada dedo), andando junto com o vídeo: player oficial do Chordify.
 * shortcut: o Chordify libera umas 10 músicas seguidas por internet, por isso só carrega no toque; plano deles ou desenho próprio se a igreja passar disso.
 */
export function Acordes({ youtubeId, titulo }: { youtubeId: string; titulo: string }) {
  const [aberto, setAberto] = useState(false);
  const { fechar } = usePlayer();
  if (!aberto)
    return (
      <button
        type="button"
        onClick={() => {
          fechar(); // o vídeo dos acordes já tem som
          setAberto(true);
        }}
        className="mt-5 flex w-full lg:mt-4 items-center gap-4 rounded-3xl rounded-br-lg bg-azul p-5 text-left text-white transition active:scale-[0.98] [--icone-corte:var(--azul)]"
      >
        <Icone nome="violao" className="h-12 w-12" />
        <span>
          <span className="block text-xl font-bold leading-tight">Tocar com os acordes</span>
          <span className="block">Mostra onde vai cada dedo no violão, piano, ukulele ou bandolim.</span>
        </span>
      </button>
    );
  return (
    <section aria-label="Acordes" className="mt-5 lg:sticky lg:top-20 lg:mt-4">
      <iframe src={`https://chordify.net/embed/youtube:${youtubeId}`} title={`Acordes de ${titulo}`} allow="autoplay; fullscreen; encrypted-media" className="block h-[30rem] w-full rounded-3xl rounded-br-lg bg-white" />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4">
        <p className="min-w-0 flex-1 text-sm text-apagado">Se aparecer um aviso em inglês no lugar dos acordes, tente mais tarde: o Chordify libera poucas músicas seguidas.</p>
        <button type="button" onClick={() => setAberto(false)} className="min-h-11 font-semibold underline underline-offset-4">
          Fechar acordes
        </button>
      </div>
    </section>
  );
}
