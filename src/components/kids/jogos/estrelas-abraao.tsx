"use client";

import { useState } from "react";
import { MoldeJogo, falar, som } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";

const NOMES = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"];

function EstrelasAbraao({ onReiniciar }: PropsJogo) {
  const [estrelas] = useState(() => {
    const qtd = 5 + Math.floor(Math.random() * 6);
    const pts: { x: number; y: number }[] = [];
    while (pts.length < qtd) {
      const p = { x: 8 + Math.random() * 84, y: 10 + Math.random() * 70 };
      if (pts.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 16)) pts.push(p);
    }
    return pts;
  });
  const [contadas, setContadas] = useState<number[]>([]);
  const venceu = contadas.length === estrelas.length;

  function tocar(i: number) {
    if (contadas.includes(i)) return;
    const novo = [...contadas, i];
    setContadas(novo);
    som.toque();
    falar(NOMES[novo.length]);
  }

  return (
    <MoldeJogo
      titulo="Estrelas de Abraão"
      instrucao="Deus disse a Abraão: conte as estrelas do céu! Toque em cada estrela para contar."
      venceu={venceu}
      mensagemVitoria={`Você contou ${NOMES[estrelas.length]} estrelas!`}
      onReiniciar={onReiniciar}
    >
      <div className="relative h-80 overflow-hidden rounded-3xl bg-gradient-to-b from-indigo-950 to-indigo-700">
        <span className="absolute bottom-2 left-3 text-5xl" aria-hidden="true">⛺</span>
        <span className="absolute bottom-2 right-4 text-5xl" aria-hidden="true">🧔</span>
        {estrelas.map((p, i) => {
          const ordem = contadas.indexOf(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => tocar(i)}
              aria-label={ordem >= 0 ? `Estrela ${ordem + 1}` : "Estrela"}
              className="absolute flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center text-5xl transition active:scale-90"
              style={{ left: `${p.x}%`, top: `${p.y}%`, filter: ordem >= 0 ? "drop-shadow(0 0 12px #fde047)" : "grayscale(.6) brightness(.8)" }}
            >
              ⭐
              {ordem >= 0 && <span className="absolute -bottom-1 rounded-full bg-white px-2 text-base font-bold text-indigo-900">{ordem + 1}</span>}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-center font-titulo text-5xl">{contadas.length}</p>
    </MoldeJogo>
  );
}

export default comRodadas(EstrelasAbraao);
