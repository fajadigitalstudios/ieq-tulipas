"use client";

import { useSyncExternalStore } from "react";

export type Novidade = { id: number; tipo: string; titulo: string; texto: string; link: string; criado_em: string };

/** Assuntos do sininho (a mesma lista do banco). */
export const ASSUNTOS = {
  site: ["Novidades do site", "O que mudou e o que dá para fazer"],
  evento: ["Agenda", "Cada evento novo da igreja"],
  culto: ["Cultos em vídeo", "Cada culto novo para assistir"],
  blog: ["Blog", "Cada matéria nova"],
  devocional: ["Devocional do dia", "A palavra de cada manhã"],
} as const;

type Sino = { calados: string[]; vistoEm: number; versaoNova: boolean };
const CHAVE = "sininho";
const VAZIO: Sino = { calados: [], vistoEm: 0, versaoNova: false };
let guardado: Sino | null = null;
const ouvintes = new Set<() => void>();

/** Fica no aparelho: vale com ou sem conta. */
export function lerSino(): Sino {
  if (guardado) return guardado;
  try {
    guardado = { ...VAZIO, ...JSON.parse(localStorage.getItem(CHAVE) ?? "{}"), versaoNova: false };
  } catch {
    guardado = VAZIO;
  }
  return guardado!;
}

export function mudarSino(parte: Partial<Sino>) {
  guardado = { ...lerSino(), ...parte };
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ calados: guardado.calados, vistoEm: guardado.vistoEm }));
  } catch {}
  ouvintes.forEach((f) => f());
}
export const avisarVersaoNova = () => mudarSino({ versaoNova: true });

const ouvir = (f: () => void) => {
  ouvintes.add(f);
  return () => void ouvintes.delete(f);
};
/** null no servidor e na primeira pintura. */
export const useSino = () => useSyncExternalStore(ouvir, lerSino, () => null);

/** Quem nunca abriu o sininho vê como novo só o da última semana. */
export const ehNova = (n: Novidade, vistoEm: number) => Date.parse(n.criado_em) > (vistoEm || Date.now() - 7 * 86_400_000);
