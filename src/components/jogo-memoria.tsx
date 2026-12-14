"use client";

import { useEffect, useMemo, useState } from "react";
import { criarClienteNavegador } from "@/lib/supabase/client";

const PARES = ["Davi", "Golias", "Moisés", "Noé", "Ester", "Daniel", "Rute", "Jonas"];

function embaralhar<T>(lista: T[]) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Jogo da memória bíblico. Salva a pontuação no ranking (só apelido aparece). */
export function JogoMemoria({ logado, infantil = false }: { logado: boolean; infantil?: boolean }) {
  const qtd = infantil ? 6 : 8;
  const [rodada, setRodada] = useState(0);
  const cartas = useMemo(() => embaralhar(PARES.slice(0, qtd).flatMap((n) => [n, n])), [qtd, rodada]); // eslint-disable-line react-hooks/exhaustive-deps
  const [abertas, setAbertas] = useState<number[]>([]);
  const [achadas, setAchadas] = useState<Set<string>>(new Set());
  const [jogadas, setJogadas] = useState(0);
  const [salvo, setSalvo] = useState(false);
  const fim = achadas.size === qtd;

  useEffect(() => {
    if (abertas.length !== 2) return;
    const [a, b] = abertas;
    const t = setTimeout(() => {
      if (cartas[a] === cartas[b]) setAchadas((s) => new Set(s).add(cartas[a]));
      setAbertas([]);
    }, 700);
    return () => clearTimeout(t);
  }, [abertas, cartas]);

  useEffect(() => {
    if (!fim || !logado || infantil || salvo) return;
    const pontos = Math.max(10, 200 - (jogadas - qtd) * 10);
    criarClienteNavegador().rpc("registrar_pontuacao", { p_jogo: "memoria_biblica", p_pontos: pontos, p_ranking: true }).then(() => setSalvo(true));
  }, [fim, logado, infantil, salvo, jogadas, qtd]);

  function virar(i: number) {
    if (abertas.length === 2 || abertas.includes(i) || achadas.has(cartas[i])) return;
    if (abertas.length === 1) setJogadas((n) => n + 1);
    setAbertas((s) => [...s, i]);
  }

  function reiniciar() {
    setRodada((r) => r + 1);
    setAbertas([]);
    setAchadas(new Set());
    setJogadas(0);
    setSalvo(false);
  }

  return (
    <div>
      <p className="mb-3 text-sm text-apagado" aria-live="polite">
        {fim ? `Parabéns! Você terminou em ${jogadas} jogadas.` : `Jogadas: ${jogadas}`}
      </p>
      <div className={`grid gap-2 ${infantil ? "grid-cols-3 sm:grid-cols-4" : "grid-cols-4"}`}>
        {cartas.map((nome, i) => {
          const visivel = abertas.includes(i) || achadas.has(nome);
          return (
            <button
              key={`${rodada}-${i}`}
              onClick={() => virar(i)}
              aria-label={visivel ? nome : "Carta virada"}
              className={`flex aspect-square items-center justify-center rounded-2xl text-sm font-bold transition sm:text-lg ${visivel ? "bg-fundo text-texto ring-2 ring-texto" : "bg-texto text-fundo"} ${achadas.has(nome) ? "opacity-60" : ""}`}
            >
              {visivel ? nome : "?"}
            </button>
          );
        })}
      </div>
      {fim && (
        <button onClick={reiniciar} className="mt-4 min-h-12 rounded-full bg-texto px-6 font-semibold text-fundo">
          Jogar de novo
        </button>
      )}
    </div>
  );
}
