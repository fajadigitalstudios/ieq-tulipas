"use client";

import { useEffect, useState } from "react";
import { MoldeJogo, falar, som, tocarNota, comemorar } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";

const CORDAS: [string, number][] = [["#ef4444", 262], ["#facc15", 330], ["#22c55e", 392], ["#3b82f6", 523], ["#8b5cf6", 440], ["#ec4899", 587]];
const META = 8;
/** Quanto mais longa a música, mais cordas na harpa e mais rápida. */
const cordasPara = (notas: number) => (notas < 4 ? 4 : notas < 6 ? 5 : 6);
const pausaPara = (notas: number) => Math.max(430, 740 - notas * 45);

function HarpaDavi({ onReiniciar }: PropsJogo) {
  const [seq, setSeq] = useState<number[]>(() => [Math.floor(Math.random() * 4)]);
  const [pos, setPos] = useState(0);
  const [tocando, setTocando] = useState<number | null>(null);
  const [ouvindo, setOuvindo] = useState(true);
  const venceu = seq.length > META;

  function tocar(i: number) {
    tocarNota(CORDAS[i][1], 0.5, "triangle");
    setTocando(i);
    setTimeout(() => setTocando(null), 300);
  }

  // Toca a sequência para a criança ouvir.
  useEffect(() => {
    if (venceu) return;
    const pausa = pausaPara(seq.length);
    const timers = seq.map((c, k) => setTimeout(() => tocar(c), 1200 + k * pausa));
    timers.push(setTimeout(() => setOuvindo(false), 1200 + seq.length * pausa));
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
        setSeq((s) => [...s, Math.floor(Math.random() * cordasPara(s.length + 1))]);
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
      <div className="flex h-72 items-stretch justify-center gap-2 rounded-3xl sm:gap-4 bg-amber-100 p-4">
        {CORDAS.slice(0, cordasPara(seq.length)).map(([cor], i) => (
          <button
            key={i}
            type="button"
            onClick={() => apertar(i)}
            aria-label={`Corda ${i + 1}`}
            className="flex max-w-20 flex-1 justify-center rounded-full transition active:scale-95"
            style={{ backgroundColor: tocando === i ? cor : `${cor}55` }}
          >
            <span className="w-2 rounded-full" style={{ backgroundColor: cor, boxShadow: tocando === i ? `0 0 24px ${cor}` : "none" }} />
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-lg font-semibold text-zinc-600">
        Notas: {Math.min(seq.length, META)} de {META}
      </p>
    </MoldeJogo>
  );
}

export default comRodadas(HarpaDavi);
