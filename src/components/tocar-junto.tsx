"use client";

import { useEffect, useState } from "react";
import { Acordes } from "@/components/acordes";
import { Icone } from "@/components/icone";
import { LetraGenius } from "@/components/letra-genius";
import { usePlayer } from "@/components/player";
import { useRolagem } from "@/lib/use-rolagem";

/** Letra e acordes na mesma tela: enquanto a música toca, os acordes deslizam no alto e a letra rola embaixo. */
export function TocarJunto({ id, titulo, artista, youtubeId, tom }: { id: number; titulo: string; artista: string | null; youtubeId: string | null; tom: string | null }) {
  const [aberto, setAberto] = useState(false);
  const rolagem = useRolagem();
  const { setRolando } = rolagem;
  const player = usePlayer();
  const esta = !!youtubeId && player.atual?.id === youtubeId;
  const tocando = aberto && esta && player.tocando;
  useEffect(() => setRolando(tocando), [tocando, setRolando]);

  const alternar = () => {
    if (esta) return player.alternar();
    player.tocar({ titulo, subtitulo: artista ?? undefined, provedor: "youtube", id: youtubeId, mini: true });
  };
  return (
    <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-10">
      <div className={`mt-5 lg:sticky lg:top-20 lg:mt-4 ${tocando ? "sticky top-16 z-20" : ""}`}>
        {aberto ? (
          <Acordes tom={tom} musica={youtubeId ? { tocando, alternar } : undefined} />
        ) : (
          <button type="button" onClick={() => setAberto(true)} className="flex w-full items-center gap-4 rounded-3xl rounded-br-lg bg-azul p-5 text-left text-white transition active:scale-[0.98] [--icone-corte:var(--azul)]">
            <Icone nome="violao" className="h-12 w-12" />
            <span>
              <span className="block text-xl font-bold leading-tight">Tocar com os acordes</span>
              <span className="block">Mostra onde vai cada dedo no violão e no teclado, e a letra rola sozinha.</span>
            </span>
          </button>
        )}
      </div>
      <div className="min-w-0">
        <LetraGenius id={id} titulo={titulo} artista={artista} youtubeId={youtubeId} rolagem={rolagem} fixa={!tocando} />
      </div>
    </div>
  );
}
