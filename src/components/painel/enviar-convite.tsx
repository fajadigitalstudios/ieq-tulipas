"use client";

import { useState } from "react";
import { Icone } from "@/components/icone";

/** O super admin manda o link do convite pelo WhatsApp ou copia. Nada é enviado sozinho. */
export function EnviarConvite({ nome, url }: { nome: string; url: string }) {
  const [copiado, setCopiado] = useState(false);
  const texto = `Olá, ${nome.split(" ")[0]}! Você foi convidado(a) para ser editor(a) do site da IEQ Tulipas. Abra o link, entre na sua conta e aceite. Ele vale por 7 dias e só para você: ${url}`;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <a href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-texto px-5 font-semibold text-fundo">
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
            window.prompt("Copie o link do convite:", url);
          }
        }}
      >
        {copiado ? "Link copiado" : "Copiar link"}
      </button>
    </div>
  );
}
