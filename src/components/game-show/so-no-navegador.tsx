"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const nada = () => () => {};
/** A sala fica guardada no aparelho: só desenha no navegador. */
export function SoNoNavegador({ children }: { children: ReactNode }) {
  const ok = useSyncExternalStore(nada, () => true, () => false);
  return ok ? <>{children}</> : <p className="min-h-dvh p-10 text-center text-xl">Carregando…</p>;
}
