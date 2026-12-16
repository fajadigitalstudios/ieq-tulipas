"use client";

import Link from "next/link";
import { useState } from "react";
import { Icone, type NomeIcone } from "@/components/icone";

export type CartaoGrupo = { slug: string; nome: string; proposito: string | null; classe: string; icone: NomeIcone };
type Aba = { id: string; titulo: string; texto: string; icone: NomeIcone; cor: string; grupos: CartaoGrupo[] };

/** Dois botões (Grupos missionários / Ministérios); os cartões só aparecem ao tocar. */
export function GruposAbas({ abas }: { abas: Aba[] }) {
  const [aberta, setAberta] = useState<string | null>(null);
  return (
    <div className="space-y-3">
      {abas.map((a) => {
        const ativa = a.id === aberta;
        return (
          <div key={a.id}>
            <button
              type="button"
              onClick={() => setAberta(ativa ? null : a.id)}
              aria-expanded={ativa}
              aria-controls={`grupos-${a.id}`}
              className={`flex w-full items-center gap-4 rounded-2xl p-4 text-left transition sm:p-5 ${ativa ? `${a.cor} shadow-lg` : "border border-linha hover:border-texto"}`}
            >
              <span className={`flex size-12 shrink-0 items-center justify-center rounded-full ${ativa ? "bg-white/20" : a.cor}`}>
                <Icone nome={a.icone} className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-titulo text-3xl leading-none tracking-wide">{a.titulo}</span>
                <span className={`block text-sm ${ativa ? "opacity-85" : "text-apagado"}`}>
                  {a.grupos.length} {a.texto}
                </span>
              </span>
              <span className={`text-2xl transition ${ativa ? "rotate-90" : ""}`} aria-hidden>
                ›
              </span>
            </button>
            {ativa && (
              <ul id={`grupos-${a.id}`} className="mt-3 grid animate-[surgir_.3s_ease-out] grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {a.grupos.map((g) => (
                  <li key={g.slug}>
                    <Link href={`/igreja/grupos/${g.slug}`} className={`flex h-full flex-col rounded-2xl p-4 transition hover:-translate-y-1 ${g.classe}`}>
                      <Icone nome={g.icone} className="h-8 w-8" />
                      <span className="mt-2 font-bold leading-tight">{g.nome}</span>
                      {g.proposito && <span className="mt-1 line-clamp-2 text-xs opacity-80">{g.proposito}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
