"use client";

import { useState } from "react";
import { MoldeJogo, botaoKids, embaralhar, falar, som, sortear, comemorar } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";
import { Progresso } from "./sombras";

const ITENS: [string, string][] = [["🐟", "peixes"], ["🍞", "pães"], ["🧺", "cestos"]];
const NOMES = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"];
const TOTAL = 9;

function nova(nivel: number) {
  const [min, max] = nivel < 2 ? [1, 5] : nivel < 5 ? [3, 8] : nivel < 7 ? [3, 7] : [5, 10];
  const qtd = min + Math.floor(Math.random() * (max - min + 1));
  const item = sortear(ITENS);
  // Da sexta rodada em diante vêm coisas misturadas: só vale contar o que foi pedido.
  const outros = ITENS.filter((x) => x !== item);
  const mistura = nivel < 5 ? [] : Array.from({ length: nivel < 7 ? 3 : 5 }, (_, i) => outros[i % 2]);
  let conta = 0;
  const mesa = embaralhar([...Array<[string, string]>(qtd).fill(item), ...mistura]).map((x) => ({ emoji: x[0], numero: x === item ? ++conta : 0 }));
  const erradas = embaralhar([...Array(10)].map((_, i) => i + 1).filter((x) => x !== qtd && Math.abs(x - qtd) <= 3)).slice(0, 2);
  return { item, mesa, qtd, opcoes: embaralhar([qtd, ...erradas]) };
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
          {r.mesa.map((x, i) => (
            <button key={i} type="button" onClick={() => (x.numero ? falar(NOMES[x.numero]) : som.erro())} className={`kids-aparecer ${r.mesa.length > 8 ? "text-5xl" : "text-6xl"}`} style={{ animationDelay: `${i * 80}ms` }} aria-label={x.numero ? NOMES[x.numero] : "Outra coisa"}>
              {x.emoji}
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
