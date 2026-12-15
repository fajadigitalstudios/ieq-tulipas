"use client";

import { useState } from "react";
import { MoldeJogo, botaoKids, falar, som, sortear, comemorar } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";
import { Progresso } from "./sombras";

const TOTAL = 3;
const SURPRESAS = ["🦋", "🐞", "🌼", "🐦", "🐇", "🍄"];

function OvelhaPerdida({ onReiniciar }: PropsJogo) {
  const [n, setN] = useState(0);
  const [lugar, setLugar] = useState(() => Math.floor(Math.random() * 9));
  const [abertos, setAbertos] = useState<Record<number, string>>({});
  const achou = lugar in abertos;

  function procurar(i: number) {
    if (achou || i in abertos) return;
    if (i === lugar) {
      setAbertos((a) => ({ ...a, [i]: "🐑" }));
      comemorar();
      falar("Bééé! Você achou a ovelhinha!");
      setTimeout(() => {
        setN((x) => x + 1);
        setAbertos({});
        setLugar(Math.floor(Math.random() * 9));
      }, 1800);
    } else {
      setAbertos((a) => ({ ...a, [i]: sortear(SURPRESAS) }));
      som.toque();
    }
  }

  return (
    <MoldeJogo
      titulo="A Ovelha Perdida"
      instrucao="O bom pastor procura a ovelha perdida. Toque nos arbustos para encontrar a ovelhinha!"
      chaveInstrucao={n}
      venceu={n >= TOTAL}
      mensagemVitoria="Jesus cuida de cada um de nós!"
      onReiniciar={onReiniciar}
    >
      <div className="grid grid-cols-3 gap-3 rounded-3xl bg-green-100 p-3">
        {Array.from({ length: 9 }, (_, i) => (
          <button
            key={`${n}-${i}`}
            type="button"
            onClick={() => procurar(i)}
            aria-label={i in abertos ? "Aberto" : "Arbusto"}
            className={`${botaoKids} aspect-square bg-green-300 text-6xl sm:text-7xl`}
          >
            <span className={i in abertos ? "kids-aparecer" : ""}>{abertos[i] ?? "🌳"}</span>
          </button>
        ))}
      </div>
      <div className="mt-4 flex justify-center">
        <Progresso feitos={n} total={TOTAL} />
      </div>
    </MoldeJogo>
  );
}

export default comRodadas(OvelhaPerdida);
