"use client";

import Link from "@/components/link";
import { useEffect } from "react";

export type ModoBiblia = "visual" | "tradicional";

const OPCOES: [ModoBiblia, string, string][] = [
  ["visual", "Visual", "Livros por grupos, em cores"],
  ["tradicional", "Tradicional", "Gênesis, Êxodo… em ordem"],
];

/** Escolha de como ver os livros. A escolha fica guardada neste aparelho. */
export function EscolhaModoBiblia({ atual }: { atual: ModoBiblia }) {
  // Guarda o modo que está na tela para a próxima visita.
  useEffect(() => {
    document.cookie = `biblia_modo=${atual}; path=/; max-age=31536000; samesite=lax`;
  }, [atual]);
  return (
    <div role="radiogroup" aria-label="Como ver os livros" className="grid grid-cols-2 gap-1 rounded-2xl bg-suave p-1">
      {OPCOES.map(([v, rotulo, dica]) => (
        <Link
          key={v}
          href={`/estudar/biblia?modo=${v}`}
          scroll={false}
          role="radio"
          aria-checked={atual === v}
          className={`rounded-xl px-3 py-2 text-center transition ${atual === v ? "bg-fundo shadow-sm" : "text-apagado hover:text-texto"}`}
        >
          <span className="block font-bold">{rotulo}</span>
          <span className="block text-xs">{dica}</span>
        </Link>
      ))}
    </div>
  );
}
