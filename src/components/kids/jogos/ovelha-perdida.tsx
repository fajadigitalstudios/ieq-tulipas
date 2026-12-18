"use client";

import { useState } from "react";
import { MoldeJogo, botaoKids, falar, som, sortear, comemorar } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";
import { Progresso } from "./sombras";

/** Tamanho do campo em cada rodada (3 = 3×3 arbustos). */
const LADOS = [3, 3, 4, 4, 5];
const TOTAL = LADOS.length;
const esconder = (n: number) => Math.floor(Math.random() * (LADOS[n] ?? 3) ** 2);
const SURPRESAS = ["🦋", "🐞", "🌼", "🐦", "🐇", "🍄"];

function OvelhaPerdida({ onReiniciar }: PropsJogo) {
  const [n, setN] = useState(0);
  const [lugar, setLugar] = useState(() => esconder(0));
  const [abertos, setAbertos] = useState<Record<number, string>>({});
  const achou = lugar in abertos;
  const lado = LADOS[n] ?? 5;

  function procurar(i: number) {
    if (achou || i in abertos) return;
    if (i === lugar) {
      setAbertos((a) => ({ ...a, [i]: "🐑" }));
      comemorar();
      falar("Bééé! Você achou a ovelhinha!");
      setTimeout(() => {
        setN((x) => x + 1);
        setAbertos({});
        setLugar(esconder(n + 1));
      }, 1800);
    } else {
      // Pegadas: a ovelhinha está num arbusto vizinho.
      const perto = Math.max(Math.abs((i % lado) - (lugar % lado)), Math.abs(Math.floor(i / lado) - Math.floor(lugar / lado))) === 1;
      setAbertos((a) => ({ ...a, [i]: perto ? "🐾" : sortear(SURPRESAS) }));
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
      <div className="grid gap-2 rounded-3xl bg-green-100 p-3 sm:gap-3" style={{ gridTemplateColumns: `repeat(${lado}, 1fr)` }}>
        {Array.from({ length: lado * lado }, (_, i) => (
          <button
            key={`${n}-${i}`}
            type="button"
            onClick={() => procurar(i)}
            aria-label={i in abertos ? "Aberto" : "Arbusto"}
            className={`${botaoKids} aspect-square bg-green-300 ${lado === 3 ? "text-6xl" : lado === 4 ? "text-4xl" : "text-3xl"} sm:text-6xl`}
          >
            <span className={i in abertos ? "kids-aparecer" : ""}>{abertos[i] ?? "🌳"}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-lg font-bold">🐾 A ovelhinha está perto!</p>
      <div className="mt-2 flex justify-center">
        <Progresso feitos={n} total={TOTAL} />
      </div>
    </MoldeJogo>
  );
}

export default comRodadas(OvelhaPerdida);
