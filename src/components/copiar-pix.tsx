"use client";

import { useState } from "react";
import { Icone } from "@/components/icone";

/** Copia a chave Pix para colar no aplicativo do banco. */
export function CopiarPix({ chave }: { chave: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <button
      type="button"
      className="mt-4 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-texto px-6 text-lg font-bold text-fundo"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(chave);
          setCopiado(true);
          setTimeout(() => setCopiado(false), 2500);
        } catch {
          window.prompt("Copie a chave Pix:", chave);
        }
      }}
    >
      {copiado && <Icone nome="check" className="h-6 w-6" />}
      <span aria-live="polite">{copiado ? "Chave copiada" : "Copiar chave Pix"}</span>
    </button>
  );
}
