"use client";

import { useEffect, useState } from "react";
import { MoldeJogo, botaoKids, embaralhar, falar, som, comemorar } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";

const ANIMAIS: [string, string][] = [["🦁", "leão"], ["🐘", "elefante"], ["🦒", "girafa"], ["🐑", "ovelha"], ["🐪", "camelo"], ["🐻", "urso"]];

function Memoria({ onReiniciar }: PropsJogo) {
  const [cartas] = useState(() => embaralhar(ANIMAIS.flatMap((a, i) => [{ id: i * 2, par: i }, { id: i * 2 + 1, par: i }])));
  const [abertas, setAbertas] = useState<number[]>([]);
  const [achados, setAchados] = useState<number[]>([]);

  useEffect(() => {
    if (abertas.length !== 2) return;
    const [a, b] = abertas.map((i) => cartas[i]);
    const t = setTimeout(() => {
      if (a.par === b.par) {
        setAchados((x) => [...x, a.par]);
        comemorar();
        falar("Achou o par!", ANIMAIS[a.par][1]);
      } else som.erro();
      setAbertas([]);
    }, 900);
    return () => clearTimeout(t);
  }, [abertas, cartas]);

  function virar(i: number) {
    if (abertas.length === 2 || abertas.includes(i) || achados.includes(cartas[i].par)) return;
    som.toque();
    falar(ANIMAIS[cartas[i].par][1]);
    setAbertas((x) => [...x, i]);
  }

  return (
    <MoldeJogo
      titulo="Memória da Arca"
      instrucao="Os animais entraram na arca de dois em dois! Vire as cartas e encontre os pares."
      venceu={achados.length === ANIMAIS.length}
      mensagemVitoria="Todos os animais estão na arca!"
      onReiniciar={onReiniciar}
    >
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {cartas.map((c, i) => {
          const visivel = abertas.includes(i) || achados.includes(c.par);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => virar(i)}
              aria-label={visivel ? ANIMAIS[c.par][1] : "Carta virada"}
              className={`${botaoKids} aspect-square text-6xl sm:text-7xl ${visivel ? (achados.includes(c.par) ? "bg-green-100" : "bg-amber-50") : "bg-azul"}`}
            >
              {visivel ? <span className="kids-aparecer">{ANIMAIS[c.par][0]}</span> : <span className="text-4xl text-white/80">⛵</span>}
            </button>
          );
        })}
      </div>
    </MoldeJogo>
  );
}

export default comRodadas(Memoria);
