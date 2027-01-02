"use client";

import { useEffect } from "react";
import { Icone } from "@/components/icone";

/** Abre a janela de imprimir ao entrar (sozinho) e deixa um botão para repetir. */
export function BotaoImprimir({ sozinho = true }: { sozinho?: boolean }) {
  useEffect(() => {
    if (!sozinho) return;
    const t = setTimeout(() => window.print(), 900);
    return () => clearTimeout(t);
  }, [sozinho]);
  return (
    <button type="button" onClick={() => window.print()} className="flex min-h-12 items-center gap-2 rounded-full bg-amarelo px-6 font-bold text-zinc-900">
      <Icone nome="documento" className="h-5 w-5" /> Imprimir
    </button>
  );
}
