"use client";

import { useSyncExternalStore, type ComponentType } from "react";
import Mahjong from "./mahjong";
import Muros from "./muros";
import Vilarejo from "./vilarejo";
import QuizRelampago from "./quiz-relampago";
import QuemDisse from "./quem-disse";
import Embaralhados from "./embaralhados";

const MAPA: Record<string, ComponentType> = {
  "mahjong-biblico": Mahjong,
  "muros-de-neemias": Muros,
  "vilarejo-de-belem": Vilarejo,
  "quiz-relampago": QuizRelampago,
  "quem-disse": QuemDisse,
  "nomes-embaralhados": Embaralhados,
};

const nada = () => () => {};

/** Os jogos sorteiam peças e perguntas: rodam só no navegador. */
export function JogoAdulto({ slug }: { slug: string }) {
  const noNavegador = useSyncExternalStore(nada, () => true, () => false);
  const Jogo = MAPA[slug];
  if (!Jogo) return null;
  if (!noNavegador) return <p className="py-20 text-center text-xl">Carregando…</p>;
  return <Jogo />;
}
