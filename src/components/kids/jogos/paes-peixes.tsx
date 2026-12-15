"use client";

import { useState } from "react";
import { MoldeJogo, botaoKids, embaralhar, falar, som, sortear, comemorar } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";
import { Progresso } from "./sombras";

const ITENS: [string, string][] = [["🐟", "peixes"], ["🍞", "pães"], ["🧺", "cestos"]];
const NOMES = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"];
const TOTAL = 5;

function nova(nivel: number) {
  const max = nivel < 2 ? 5 : 8;
  const qtd = 1 + Math.floor(Math.random() * max);
  const erradas = embaralhar([...Array(10)].map((_, i) => i + 1).filter((x) => x !== qtd && Math.abs(x - qtd) <= 3)).slice(0, 2);
  return { item: sortear(ITENS), qtd, opcoes: embaralhar([qtd, ...erradas]) };
}

function PaesPeixes({ onReiniciar }: PropsJogo) {
  const [n, setN] = useState(0);
  const [r, setR] = useState(() => nova(0));
  const [errado, setErrado] = useState<number | null>(null);

  function escolher(x: number) {
    if (x === r.qtd) {
      comemorar();
      falar("Isso!", NOMES[x], r.item[1]);
      setTimeout(() => {
        setN((v) => v + 1);
        setR(nova(n + 1));
      }, 1400);
    } else {
      som.erro();
      setErrado(x);
      falar("Vamos contar de novo, com o dedinho!");
      setTimeout(() => setErrado(null), 700);
    }
  }

  return (
    <MoldeJogo
      titulo="Pães e Peixes"
      instrucao={`Jesus alimentou uma multidão! Quantos ${r.item[1]} você vê?`}
      chaveInstrucao={n}
      venceu={n >= TOTAL}
      mensagemVitoria="Você sabe contar!"
      onReiniciar={onReiniciar}
    >
      <div className="flex flex-col items-center gap-6">
        <div className="flex min-h-40 w-full flex-wrap items-center justify-center gap-3 rounded-3xl bg-sky-50 p-4" key={n}>
          {Array.from({ length: r.qtd }, (_, i) => (
            <button key={i} type="button" onClick={() => falar(NOMES[i + 1])} className="kids-aparecer text-6xl" style={{ animationDelay: `${i * 80}ms` }} aria-label={NOMES[i + 1]}>
              {r.item[0]}
            </button>
          ))}
        </div>
        <div className="grid w-full grid-cols-3 gap-3">
          {r.opcoes.map((x) => (
            <button key={x} type="button" onClick={() => escolher(x)} className={`${botaoKids} h-24 bg-amarelo font-titulo text-6xl ${errado === x ? "kids-tremer" : ""}`}>
              {x}
            </button>
          ))}
        </div>
        <Progresso feitos={n} total={TOTAL} />
      </div>
    </MoldeJogo>
  );
}

export default comRodadas(PaesPeixes);
