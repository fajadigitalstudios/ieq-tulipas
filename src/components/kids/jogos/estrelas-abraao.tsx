"use client";

import { useState } from "react";
import { MoldeJogo, comemorar, falar, som } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";
import { Fase } from "./sombras";

const NOMES = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"];
/** Cada noite tem mais estrelas; nas duas últimas, só vale na ordem dos números. */
const NOITES = [{ qtd: 5 }, { qtd: 7 }, { qtd: 8, ordem: true }, { qtd: 10, ordem: true }];
function ceu(qtd: number) {
  const pts: { x: number; y: number }[] = [];
  for (let t = 0; pts.length < qtd; t++) {
    const p = { x: 10 + Math.random() * 80, y: 11 + Math.random() * 66 };
    if (pts.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > (t < 400 ? 19 : 14))) pts.push(p);
  }
  return pts;
}

function EstrelasAbraao({ onReiniciar }: PropsJogo) {
  const [noite, setNoite] = useState(0);
  const [estrelas, setEstrelas] = useState(() => ceu(NOITES[0].qtd));
  const { ordem: emOrdem } = NOITES[noite];
  const ultima = noite === NOITES.length - 1;
  const [contadas, setContadas] = useState<number[]>([]);
  const venceu = ultima && contadas.length === estrelas.length;

  function tocar(i: number) {
    if (contadas.includes(i)) return;
    if (emOrdem && i !== contadas.length) return som.erro();
    const novo = [...contadas, i];
    setContadas(novo);
    som.toque();
    falar(NOMES[novo.length]);
    if (novo.length < estrelas.length || ultima) return;
    setTimeout(() => {
      comemorar();
      falar(`Você contou ${NOMES[novo.length]} estrelas!`);
    }, 900);
    setTimeout(() => {
      setNoite(noite + 1);
      setEstrelas(ceu(NOITES[noite + 1].qtd));
      setContadas([]);
    }, 3400);
  }

  return (
    <MoldeJogo
      titulo="Estrelas de Abraão"
      instrucao={emOrdem ? "Toque nas estrelas na ordem dos números." : "Deus disse a Abraão: conte as estrelas do céu! Toque em cada estrela para contar."}
      chaveInstrucao={emOrdem ? 1 : 0}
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
              key={`${noite}-${i}`}
              type="button"
              onClick={() => tocar(i)}
              aria-label={emOrdem ? `Estrela ${i + 1}` : ordem >= 0 ? `Estrela ${ordem + 1}` : "Estrela"}
              className="absolute flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center text-5xl transition active:scale-90"
              style={{ left: `${p.x}%`, top: `${p.y}%`, filter: ordem >= 0 ? "drop-shadow(0 0 12px #fde047)" : "grayscale(.6) brightness(.8)" }}
            >
              ⭐
              {(ordem >= 0 || emOrdem) && <span className={`absolute -bottom-1 rounded-full px-2 text-base font-bold text-indigo-900 ${ordem >= 0 ? "bg-amarelo" : "bg-white"}`}>{emOrdem ? i + 1 : ordem + 1}</span>}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-center font-titulo text-5xl">{contadas.length}</p>
      <Fase atual={noite} total={NOITES.length} />
    </MoldeJogo>
  );
}

export default comRodadas(EstrelasAbraao);
