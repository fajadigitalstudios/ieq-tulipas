"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Icone } from "@/components/icone";
import { ListaRanking, SalvarNoRanking, useRanking } from "@/components/jogos/ranking";

/**
 * Tela de cada jogo: antes de jogar mostra como jogar e o ranking (top 10);
 * no fim, pede o nome e salva no ranking.
 */
export function MolduraJogo({ chave, comoJogar, children }: { chave: string; comoJogar: string[]; children: ReactNode }) {
  const [fase, setFase] = useState<"inicio" | "jogando">("inicio");
  const [rodada, setRodada] = useState(0);
  const [pontos, setPontos] = useState<number | null>(null);
  const [meuNome, setMeuNome] = useState<string | null>(null);
  const { lista, carregar } = useRanking(chave);

  useEffect(() => {
    const fim = (e: Event) => setPontos((e as CustomEvent<{ pontos: number }>).detail.pontos);
    window.addEventListener("jogo:fim", fim);
    return () => window.removeEventListener("jogo:fim", fim);
  }, []);

  const jogar = () => {
    setPontos(null);
    setRodada((r) => r + 1);
    setFase("jogando");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (fase === "inicio")
    return (
      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <section className="rounded-3xl bg-white/10 p-5 backdrop-blur sm:p-6">
          <h2 className="font-titulo text-3xl tracking-wide">Como jogar</h2>
          <ol className="mt-3 space-y-2">
            {comoJogar.map((t, i) => (
              <li key={i} className="flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/20 text-sm font-black">{i + 1}</span>
                <span className="pt-0.5 text-white/90">{t}</span>
              </li>
            ))}
          </ol>
          <button onClick={jogar} className="mt-6 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-amarelo text-xl font-black text-zinc-900 shadow-lg transition active:scale-95">
            <Icone nome="play" className="h-6 w-6" /> Jogar
          </button>
        </section>
        <section className="rounded-3xl bg-black/25 p-5 sm:p-6">
          <h2 className="mb-3 flex items-center gap-2 font-titulo text-3xl tracking-wide">
            <Icone nome="trofeu" className="h-6 w-6 text-amarelo" /> Ranking
          </h2>
          <ListaRanking lista={lista} />
        </section>
      </div>
    );

  return (
    <div>
      <div key={rodada}>{children}</div>
      {pontos !== null && (
        <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-label="Fim de jogo">
          <div className="w-full max-w-md space-y-3 py-4">
            <SalvarNoRanking
              jogo={chave}
              pontos={pontos}
              aoSalvar={(n) => {
                setMeuNome(n);
                carregar();
              }}
              deNovo={jogar}
            />
            <div className="rounded-3xl bg-zinc-900 p-4 text-white">
              <p className="mb-2 font-titulo text-2xl tracking-wide">Top 10</p>
              <ListaRanking lista={lista} destaque={meuNome} />
            </div>
            <button onClick={() => setFase("inicio")} className="w-full py-2 text-sm font-semibold text-white/80 underline underline-offset-4">
              Voltar ao início do jogo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
