"use client";

import { useEffect, useMemo, useState } from "react";
import { Icone, type NomeIcone } from "@/components/icone";
import { embaralhar, recorde } from "./catalogo";

const PERSONAGENS: [string, NomeIcone, string][] = [
  ["Davi", "harpa", "bg-amber-500"],
  ["Noé", "arca", "bg-sky-600"],
  ["Daniel", "leao", "bg-orange-600"],
  ["Jonas", "peixe", "bg-teal-600"],
  ["Ester", "coroa", "bg-fuchsia-600"],
  ["Elias", "chama", "bg-red-600"],
  ["Moisés", "livro", "bg-stone-600"],
  ["Rute", "folha", "bg-lime-600"],
  ["Abraão", "estrela", "bg-yellow-500"],
  ["Pedro", "chave", "bg-blue-600"],
  ["Maria", "coracao", "bg-rose-500"],
  ["Paulo", "envelope", "bg-indigo-600"],
  ["Gideão", "vela", "bg-amber-700"],
  ["Salomão", "igreja", "bg-violet-600"],
  ["Sansão", "maos", "bg-emerald-700"],
];
const FASES = [
  { pares: 6, seg: 60, cols: "grid-cols-4" },
  { pares: 8, seg: 75, cols: "grid-cols-4" },
  { pares: 10, seg: 90, cols: "grid-cols-4 sm:grid-cols-5" },
  { pares: 12, seg: 105, cols: "grid-cols-4 sm:grid-cols-6" },
  { pares: 15, seg: 125, cols: "grid-cols-5 sm:grid-cols-6" },
];

/** Memória bíblica: 5 fases com mais cartas e tempo contado. */
export default function Memoria() {
  const [fase, setFase] = useState(0);
  const [rodada, setRodada] = useState(0);
  const f = FASES[fase];
  const cartas = useMemo(() => embaralhar(embaralhar(PERSONAGENS).slice(0, f.pares).flatMap((p) => [p, p])), [fase, rodada]); // eslint-disable-line react-hooks/exhaustive-deps
  const [abertas, setAbertas] = useState<number[]>([]);
  const [achadas, setAchadas] = useState<Set<string>>(new Set());
  const [espiar, setEspiar] = useState(true);
  const [resta, setResta] = useState(f.seg);
  const [pontos, setPontos] = useState(0);
  const [combo, setCombo] = useState(0);
  const [erros, setErros] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [acabou, setAcabou] = useState(false);
  const venceuFase = achadas.size === f.pares;

  // Mostra todas as cartas por um instante no começo da fase
  useEffect(() => {
    const t = setTimeout(() => setEspiar(false), 1200 + fase * 300);
    return () => clearTimeout(t);
  }, [fase, rodada]);

  useEffect(() => {
    if (espiar || venceuFase || acabou) return;
    if (resta <= 0) {
      const t = setTimeout(() => {
        setAcabou(true);
        recorde.salvar("memoria_biblica", pontos);
      }, 0);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setResta((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [resta, espiar, venceuFase, acabou, pontos]);

  useEffect(() => {
    if (abertas.length !== 2) return;
    const [a, b] = abertas;
    const t = setTimeout(
      () => {
        if (cartas[a][0] === cartas[b][0]) {
          setAchadas((s) => new Set(s).add(cartas[a][0]));
          setCombo((c) => c + 1);
          setPontos((p) => p + 100 + combo * 25);
          if (combo >= 1) setMsg(`Sequência x${combo + 1}!`);
        } else {
          setCombo(0);
          setErros((e) => e + 1);
        }
        setAbertas([]);
      },
      cartas[a][0] === cartas[b][0] ? 250 : 750,
    );
    return () => clearTimeout(t);
  }, [abertas, cartas, combo]);

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 900);
    return () => clearTimeout(t);
  }, [msg]);

  // Terminou a fase: bônus pelo tempo que sobrou
  useEffect(() => {
    if (!venceuFase) return;
    const bonus = resta * 10 * (fase + 1);
    const t = setTimeout(() => {
      setPontos((p) => p + bonus);
      if (fase === FASES.length - 1) {
        setAcabou(true);
        recorde.salvar("memoria_biblica", pontos + bonus);
      }
    }, 0);
    return () => clearTimeout(t);
  }, [venceuFase]); // eslint-disable-line react-hooks/exhaustive-deps

  const proxima = () => {
    const n = fase + 1;
    setFase(n);
    setRodada((r) => r + 1);
    setAbertas([]);
    setAchadas(new Set());
    setEspiar(true);
    setResta(FASES[n].seg);
    setCombo(0);
  };

  const virar = (i: number) => {
    if (espiar || abertas.length === 2 || abertas.includes(i) || achadas.has(cartas[i][0]) || acabou) return;
    setAbertas((s) => [...s, i]);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 grid grid-cols-4 gap-2 text-center text-xs font-bold sm:text-sm">
        <div className="rounded-xl bg-black/25 p-2">Fase<br /><span className="text-lg">{fase + 1}/5</span></div>
        <div className={`rounded-xl p-2 ${resta <= 10 ? "animate-pulse bg-red-600" : "bg-black/25"}`}>Tempo<br /><span className="text-lg tabular-nums">{resta}s</span></div>
        <div className="rounded-xl bg-black/25 p-2">Erros<br /><span className="text-lg">{erros}</span></div>
        <div className="rounded-xl bg-amarelo p-2 text-zinc-900">Pontos<br /><span className="text-lg tabular-nums">{pontos}</span></div>
      </div>
      {espiar && <p className="mb-2 text-center font-bold text-amarelo">Memorize!</p>}
      {msg && <p className="pointer-events-none fixed inset-x-0 top-1/3 z-40 text-center font-titulo text-5xl tracking-wide text-amarelo drop-shadow-lg">{msg}</p>}

      <div className={`grid gap-2 ${f.cols}`} style={{ perspective: "800px" }}>
        {cartas.map(([nome, icone, cor], i) => {
          const visivel = espiar || abertas.includes(i) || achadas.has(nome);
          return (
            <button
              key={`${rodada}-${i}`}
              onClick={() => virar(i)}
              aria-label={visivel ? nome : "Carta virada"}
              className="relative aspect-[3/4] transition-transform duration-300 [transform-style:preserve-3d]"
              style={{ transform: visivel ? "rotateY(180deg)" : "none" }}
            >
              <span className="absolute inset-0 grid place-items-center rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-950 ring-2 ring-white/20 [backface-visibility:hidden]">
                <Icone nome="cruz" className="h-7 w-7 text-amarelo/70" />
              </span>
              <span className={`absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-xl ${cor} p-1 text-white ring-2 ring-white [backface-visibility:hidden] [transform:rotateY(180deg)] ${achadas.has(nome) ? "opacity-60" : ""}`}>
                <Icone nome={icone} className="h-7 w-7 sm:h-9 sm:w-9" />
                <span className="text-[11px] font-black leading-tight sm:text-sm">{nome}</span>
              </span>
            </button>
          );
        })}
      </div>

      {venceuFase && !acabou && (
        <div className="mt-4 rounded-3xl bg-white p-5 text-center text-zinc-900">
          <p className="font-titulo text-4xl tracking-wide">Fase {fase + 1} completa!</p>
          <p>Bônus de tempo: +{resta * 10 * (fase + 1)}</p>
          <button onClick={proxima} className="mt-3 min-h-12 rounded-full bg-zinc-900 px-6 font-bold text-white">
            Ir para a fase {fase + 2}
          </button>
        </div>
      )}
    </div>
  );
}
