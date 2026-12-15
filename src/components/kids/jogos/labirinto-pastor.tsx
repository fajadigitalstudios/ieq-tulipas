"use client";

import { useCallback, useEffect, useState } from "react";
import { MoldeJogo, falar, som, comemorar } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";

/** # parede · . caminho · O ovelha · C curral */
const MAPAS = [
  ["O..##", "##.##", "##...", "####.", "####C"],
  ["O.#..", "#.#.#", "#...#", "###.#", "C...#"],
  ["O...#", "###.#", "C#..#", ".##.#", "....#"],
];

function acharPos(mapa: string[], ch: string) {
  for (let y = 0; y < mapa.length; y++) {
    const x = mapa[y].indexOf(ch);
    if (x >= 0) return { x, y };
  }
  return { x: 0, y: 0 };
}

function Labirinto({ onReiniciar }: PropsJogo) {
  const [nivel, setNivel] = useState(0);
  const mapa = MAPAS[Math.min(nivel, MAPAS.length - 1)];
  const [pos, setPos] = useState(() => acharPos(MAPAS[0], "O"));
  const [caminho, setCaminho] = useState<string[]>([]);
  const chegada = acharPos(mapa, "C");
  const venceu = nivel >= MAPAS.length;

  const mover = useCallback(
    (dx: number, dy: number) => {
      if (venceu) return;
      const x = pos.x + dx;
      const y = pos.y + dy;
      if (y < 0 || y >= mapa.length || x < 0 || x >= mapa[0].length || mapa[y][x] === "#") {
        som.erro();
        return;
      }
      som.toque();
      setCaminho((c) => [...c, `${pos.x},${pos.y}`]);
      setPos({ x, y });
      if (x === chegada.x && y === chegada.y) {
        comemorar();
        falar("A ovelhinha chegou em casa!");
        setTimeout(() => {
          const prox = nivel + 1;
          setNivel(prox);
          if (prox < MAPAS.length) setPos(acharPos(MAPAS[prox], "O"));
          setCaminho([]);
        }, 1500);
      }
    },
    [pos, mapa, chegada.x, chegada.y, nivel, venceu],
  );

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const d: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
      if (d[e.key]) {
        e.preventDefault();
        mover(...d[e.key]);
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [mover]);

  function tocarCasa(x: number, y: number) {
    if (Math.abs(x - pos.x) + Math.abs(y - pos.y) === 1) mover(x - pos.x, y - pos.y);
  }

  const seta = "flex h-16 w-16 items-center justify-center rounded-2xl bg-azul text-3xl text-white shadow-md active:scale-95";

  return (
    <MoldeJogo
      titulo="Caminho para Casa"
      instrucao="Ajude a ovelhinha a voltar para o curral! Toque nas setas ou no caminho ao lado dela."
      chaveInstrucao={nivel}
      venceu={venceu}
      mensagemVitoria="O Senhor é o meu pastor!"
      onReiniciar={onReiniciar}
    >
      {!venceu && (
        <>
          <div className="mx-auto grid max-w-sm gap-1.5" style={{ gridTemplateColumns: `repeat(${mapa[0].length}, 1fr)` }}>
            {mapa.flatMap((linha, y) =>
              [...linha].map((ch, x) => {
                const aqui = pos.x === x && pos.y === y;
                const pegada = caminho.includes(`${x},${y}`);
                return (
                  <button
                    key={`${x},${y}`}
                    type="button"
                    onClick={() => tocarCasa(x, y)}
                    aria-label={ch === "#" ? "Pedra" : aqui ? "Ovelha" : ch === "C" ? "Curral" : "Caminho"}
                    className={`flex aspect-square items-center justify-center rounded-xl text-4xl ${ch === "#" ? "bg-stone-400" : pegada ? "bg-amber-200" : "bg-green-200"}`}
                  >
                    {aqui ? "🐑" : ch === "C" ? "🏡" : ch === "#" ? "🪨" : pegada ? "·" : ""}
                  </button>
                );
              }),
            )}
          </div>
          <div className="mt-4 grid justify-center gap-2" style={{ gridTemplateColumns: "repeat(3, 4rem)" }}>
            <span />
            <button type="button" className={seta} onClick={() => mover(0, -1)} aria-label="Cima">⬆️</button>
            <span />
            <button type="button" className={seta} onClick={() => mover(-1, 0)} aria-label="Esquerda">⬅️</button>
            <button type="button" className={seta} onClick={() => mover(0, 1)} aria-label="Baixo">⬇️</button>
            <button type="button" className={seta} onClick={() => mover(1, 0)} aria-label="Direita">➡️</button>
          </div>
          <p className="mt-3 text-center font-semibold text-apagado">Caminho {nivel + 1} de {MAPAS.length}</p>
        </>
      )}
    </MoldeJogo>
  );
}

export default comRodadas(Labirinto);
