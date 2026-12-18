"use client";

import { useState } from "react";
import { Icone } from "@/components/icone";

/** Manda um link pelo WhatsApp ou copia. Nada é enviado sozinho. */
export function EnviarLink({ url, texto }: { url: string; texto: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <a href={`https://wa.me/?text=${encodeURIComponent(`${texto} ${url}`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-texto px-5 font-semibold text-fundo">
        <Icone nome="celular" className="h-5 w-5" /> Enviar pelo WhatsApp
      </a>
      <button
        type="button"
        className="min-h-11 rounded-full border-2 border-texto px-5 font-semibold"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopiado(true);
            setTimeout(() => setCopiado(false), 2500);
          } catch {
            window.prompt("Copie o link:", url);
          }
        }}
      >
        {copiado ? "Link copiado" : "Copiar link"}
      </button>
    </div>
  );
}
