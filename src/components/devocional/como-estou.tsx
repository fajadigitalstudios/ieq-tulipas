"use client";

import { useState } from "react";
import Link from "@/components/link";
import { AREAS, SENTIMENTOS } from "@/conteudo/sentimentos";
import { Selo } from "@/components/icone";

/** Duas perguntas: o que você sente e em que área da vida. Depois abre o devocional certo. */
export function ComoEstou({ deHoje }: { deHoje: Record<string, string> }) {
  const [sentimento, setSentimento] = useState<string | null>(null);
  const [area, setArea] = useState<string | null>(null);
  const escolhido = SENTIMENTOS.find((s) => s.slug === sentimento);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">1. Como você está se sentindo?</h2>
        <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {SENTIMENTOS.map((s) => (
            <li key={s.slug}>
              <button
                type="button"
                aria-pressed={sentimento === s.slug}
                onClick={() => setSentimento(s.slug)}
                className={`flex min-h-16 w-full flex-col items-start gap-2 rounded-2xl border-2 px-3 py-3 text-left font-semibold leading-tight transition min-[420px]:flex-row min-[420px]:items-center min-[420px]:gap-3 ${
                  sentimento === s.slug ? "border-texto bg-amarelo text-zinc-900" : "border-transparent bg-suave hover:bg-linha"
                }`}
              >
                <Selo nome={s.icone} tom={s.tom} tamanho="sm" />
                <span className="min-w-0">{s.nome}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {escolhido && (
        <section>
          <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">2. Em que área da vida?</h2>
          <p className="text-apagado">Opcional. Entra na sua oração.</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {AREAS.map((a) => (
              <li key={a.slug}>
                <button
                  type="button"
                  aria-pressed={area === a.slug}
                  onClick={() => setArea((x) => (x === a.slug ? null : a.slug))}
                  className={`min-h-11 rounded-full border-2 px-4 font-semibold ${area === a.slug ? "border-texto bg-texto text-fundo" : "border-transparent bg-suave"}`}
                >
                  {a.nome}
                </button>
              </li>
            ))}
          </ul>
          <Link
            href={`/devocional/como-estou/${escolhido.slug}${area ? `?area=${area}` : ""}`}
            className="mt-8 flex min-h-14 items-center justify-center rounded-full bg-texto text-lg font-semibold text-fundo"
          >
            Abrir meu devocional
          </Link>
          <p className="mt-3 text-center text-sm text-apagado">
            Para você hoje: “{escolhido.titulo}” · {deHoje[escolhido.slug]}
          </p>
        </section>
      )}
    </div>
  );
}
