"use client";

import { useEffect } from "react";
import { Icone } from "@/components/icone";

/** Abre a janela de imprimir ao entrar e deixa um botão para repetir. */
export function BotaoImprimir() {
  useEffect(() => {
    const t = setTimeout(() => window.print(), 900);
    return () => clearTimeout(t);
  }, []);
  return (
    <button type="button" onClick={() => window.print()} className="flex min-h-12 items-center gap-2 rounded-full bg-amarelo px-6 font-bold text-zinc-900">
      <Icone nome="documento" className="h-5 w-5" /> Imprimir
    </button>
  );
}
