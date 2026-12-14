"use client";

import { useState } from "react";
import { IconeCompartilhar } from "@/components/icones";

/** "Compartilhar com um amigo": usa o compartilhamento do celular ou copia o link. */
export function BotaoCompartilhar({ titulo, caminho, texto }: { titulo: string; caminho: string; texto?: string }) {
  const [copiado, setCopiado] = useState(false);
  async function compartilhar() {
    const url = new URL(caminho, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, text: texto ?? titulo, url });
        return;
      } catch {
        /* cancelado */
      }
    }
    await navigator.clipboard.writeText(url);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  }
  return (
    <button type="button" onClick={compartilhar} className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-texto px-6 font-semibold hover:bg-texto hover:text-fundo">
      <IconeCompartilhar className="h-5 w-5" />
      {copiado ? "Link copiado" : "Compartilhar com um amigo"}
    </button>
  );
}
