"use client";

import { useEffect, useState } from "react";
import { MoldeJogo, falar, som, tocarNota, comemorar } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";

const CORDAS: [string, number][] = [["#ef4444", 262], ["#facc15", 330], ["#22c55e", 392], ["#3b82f6", 523]];
const META = 5;

function HarpaDavi({ onReiniciar }: PropsJogo) {
  const [seq, setSeq] = useState<number[]>(() => [Math.floor(Math.random() * 4)]);
  const [pos, setPos] = useState(0);
  const [tocando, setTocando] = useState<number | null>(null);
  const [ouvindo, setOuvindo] = useState(true);
  const venceu = seq.length > META;

  function tocar(i: number) {
    tocarNota(CORDAS[i][1], 0.5, "triangle");
    setTocando(i);
    setTimeout(() => setTocando(null), 350);
  }

  // Toca a sequência para a criança ouvir.
  useEffect(() => {
    if (venceu) return;
    const timers = seq.map((c, k) => setTimeout(() => tocar(c), 1200 + k * 700));
    timers.push(setTimeout(() => setOuvindo(false), 1200 + seq.length * 700));
    return () => timers.forEach(clearTimeout);
  }, [seq, venceu]);

  function apertar(i: number) {
    if (ouvindo || venceu) return;
    tocar(i);
    if (i !== seq[pos]) {
      som.erro();
      falar("Vamos ouvir de novo!");
      setPos(0);
      setOuvindo(true);
      setSeq((s) => [...s]); // repete a mesma música
      return;
    }
    if (pos + 1 === seq.length) {
      setPos(0);
      setOuvindo(true);
      setTimeout(() => {
        comemorar();
        setSeq((s) => [...s, Math.floor(Math.random() * 4)]);
      }, 500);
    } else setPos(pos + 1);
  }

  return (
    <MoldeJogo
      titulo="A Harpa de Davi"
      instrucao="Davi tocava harpa para Deus. Escute a música e toque as cordas na mesma ordem!"
      venceu={venceu}
      mensagemVitoria="Que música bonita para Deus!"
      onReiniciar={onReiniciar}
    >
      <p className="mb-3 text-center text-xl font-bold">{ouvindo ? "👂 Escute..." : "👆 Agora é sua vez!"}</p>
      <div className="flex h-72 items-stretch justify-center gap-4 rounded-3xl bg-amber-100 p-4">
        {CORDAS.map(([cor], i) => (
          <button
            key={i}
            type="button"
            onClick={() => apertar(i)}
            aria-label={`Corda ${i + 1}`}
            className="flex w-16 justify-center rounded-full transition active:scale-95 sm:w-20"
            style={{ backgroundColor: tocando === i ? cor : `${cor}55` }}
          >
            <span className="w-2 rounded-full" style={{ backgroundColor: cor, boxShadow: tocando === i ? `0 0 24px ${cor}` : "none" }} />
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-lg font-semibold text-apagado">
        Notas: {Math.min(seq.length, META)} de {META}
      </p>
    </MoldeJogo>
  );
}

export default comRodadas(HarpaDavi);
