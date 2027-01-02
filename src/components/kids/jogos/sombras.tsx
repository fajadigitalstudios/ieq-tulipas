"use client";

import { useState } from "react";
import { MoldeJogo, botaoKids, embaralhar, falar, som, comemorar } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";

const COISAS: [string, string][] = [
  ["🐑", "a ovelha"], ["🐟", "o peixe"], ["🦁", "o leão"], ["🕊️", "a pomba"], ["🐪", "o camelo"], ["⛵", "o barco"],
  ["🍇", "as uvas"], ["🐋", "a baleia"], ["🌟", "a estrela"], ["🍞", "o pão"], ["🐍", "a cobra"], ["🌈", "o arco-íris"],
];
/** Quantas sombras para escolher em cada rodada. */
const OPCOES = [3, 3, 3, 4, 4, 4, 6, 6, 6];
const TOTAL = OPCOES.length;
const DE: Record<string, string> = { a: "da", o: "do", as: "das", os: "dos" };
const comArtigo = (t: string) => { const [art, ...resto] = t.split(" "); return `${DE[art] ?? "de"} ${resto.join(" ")}`; };

function rodada(n: number, antes?: string) {
  const [alvo, ...outros] = embaralhar(COISAS.filter((c) => c[0] !== antes));
  return { alvo, opcoes: embaralhar([alvo, ...outros.slice(0, (OPCOES[n] ?? 3) - 1)]) };
}

function Sombras({ onReiniciar }: PropsJogo) {
  const [n, setN] = useState(0);
  const [r, setR] = useState(() => rodada(0));
  const [errado, setErrado] = useState<string | null>(null);

  function escolher(emoji: string) {
    if (emoji === r.alvo[0]) {
      comemorar();
      setTimeout(() => {
        setN((x) => x + 1);
        setR(rodada(n + 1, r.alvo[0]));
      }, 700);
    } else {
      som.erro();
      setErrado(emoji);
      falar("Quase! Tente outra sombra.");
      setTimeout(() => setErrado(null), 700);
    }
  }

  return (
    <MoldeJogo
      titulo="Qual é a sombra?"
      instrucao={`Encontre a sombra ${comArtigo(r.alvo[1])}.`}
      chaveInstrucao={n}
      venceu={n >= TOTAL}
      onReiniciar={onReiniciar}
    >
      <div className="flex flex-col items-center gap-6">
        <div className="flex h-36 w-36 items-center justify-center rounded-full bg-amber-50 text-8xl kids-aparecer" key={r.alvo[0] + n}>
          {r.alvo[0]}
        </div>
        <div className={`grid w-full gap-3 ${r.opcoes.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}>
          {r.opcoes.map(([emoji]) => (
            <button
              key={emoji}
              type="button"
              onClick={() => escolher(emoji)}
              aria-label="Sombra"
              className={`${botaoKids} aspect-square bg-sky-100 text-7xl ${errado === emoji ? "kids-tremer" : ""}`}
            >
              <span style={{ filter: "brightness(0)", opacity: 0.75 }}>{emoji}</span>
            </button>
          ))}
        </div>
        <Progresso feitos={n} total={TOTAL} />
      </div>
    </MoldeJogo>
  );
}

export function Progresso({ feitos, total }: { feitos: number; total: number }) {
  return (
    <div className={`flex flex-wrap justify-center ${total > 6 ? "gap-1 text-2xl" : "gap-2 text-3xl"}`} aria-label={`${feitos} de ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`${i < feitos ? "" : "opacity-20 grayscale"}`}>⭐</span>
      ))}
    </div>
  );
}

export const Fase = ({ atual, total }: { atual: number; total: number }) => (
  <p className="mt-4 text-center text-lg font-bold text-zinc-600">
    Fase {atual + 1} de {total}
  </p>
);

export default comRodadas(Sombras);
