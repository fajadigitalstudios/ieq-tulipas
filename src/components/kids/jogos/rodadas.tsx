"use client";

import { useState, useSyncExternalStore, type ComponentType } from "react";

export type PropsJogo = { onReiniciar: () => void };

const nada = () => () => {};

/** Recria o jogo do zero a cada "Jogar de novo". Só roda no navegador (os jogos sorteiam posições). */
export function comRodadas(Jogo: ComponentType<PropsJogo>) {
  return function ComRodadas() {
    const [rodada, setRodada] = useState(0);
    const noNavegador = useSyncExternalStore(nada, () => true, () => false);
    if (!noNavegador) return <p className="py-20 text-center text-2xl font-bold">Carregando... 🎈</p>;
    return <Jogo key={rodada} onReiniciar={() => setRodada((r) => r + 1)} />;
  };
}
