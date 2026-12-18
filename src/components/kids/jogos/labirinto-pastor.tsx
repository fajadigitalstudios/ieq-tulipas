"use client";

import { useCallback, useEffect, useState } from "react";
import { MoldeJogo, embaralhar, falar, som, comemorar } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";
import { Fase } from "./sombras";

/** Tamanho e estrelas de cada fase. O caminho é sorteado: nunca é o mesmo. */
const FASES = [{ t: 5, e: 0 }, { t: 5, e: 1 }, { t: 7, e: 0 }, { t: 7, e: 1 }, { t: 7, e: 2 }, { t: 9, e: 1 }, { t: 9, e: 2 }, { t: 9, e: 3 }];
type Mapa = { livre: Set<string>; t: number; chegada: string; estrelas: string[] };
const INICIO = { x: 0, y: 0 };
const VOLTAS = [[0, 2], [0, -2], [2, 0], [-2, 0]];

/** Cava o labirinto a partir da ovelha; o curral fica no canto mais longe e as estrelas, nos becos. */
function criar(fase: number): Mapa {
  const { t, e } = FASES[fase];
  const livre = new Set(["0,0"]);
  const dist: Record<string, number> = { "0,0": 0 };
  const becos: string[] = [];
  const cavar = (x: number, y: number) => {
    let saidas = 0;
    for (const [dx, dy] of embaralhar(VOLTAS)) {
      const [a, b] = [x + dx, y + dy];
      const casa = `${a},${b}`;
      if (a < 0 || b < 0 || a >= t || b >= t || livre.has(casa)) continue;
      saidas++;
      livre.add(`${x + dx / 2},${y + dy / 2}`).add(casa);
      dist[casa] = dist[`${x},${y}`] + 1;
      cavar(a, b);
    }
    if (!saidas) becos.push(`${x},${y}`);
  };
  cavar(0, 0);
  becos.sort((a, b) => dist[b] - dist[a]);
  const [chegada, ...resto] = becos;
  const casas = embaralhar(Object.keys(dist).filter((c) => c !== "0,0" && !becos.includes(c)));
  return { livre, t, chegada, estrelas: [...resto, ...casas].slice(0, e) };
}

function Labirinto({ onReiniciar }: PropsJogo) {
  const [nivel, setNivel] = useState(0);
  const [mapa, setMapa] = useState(() => criar(0));
  const [pos, setPos] = useState(INICIO);
  const [caminho, setCaminho] = useState<string[]>([]);
  const venceu = nivel >= FASES.length;
  const pegou = (c: string) => caminho.includes(c) || c === `${pos.x},${pos.y}`;
  const faltam = mapa.estrelas.filter((c) => !pegou(c)).length;
  const aberto = faltam === 0;

  const mover = useCallback(
    (dx: number, dy: number) => {
      if (venceu || `${pos.x},${pos.y}` === mapa.chegada) return;
      const x = pos.x + dx;
      const y = pos.y + dy;
      const casa = `${x},${y}`;
      if (!mapa.livre.has(casa) || (casa === mapa.chegada && !aberto)) {
        som.erro();
        return;
      }
      if (mapa.estrelas.includes(casa) && !caminho.includes(casa)) som.acerto();
      else som.toque();
      setCaminho((c) => [...c, `${pos.x},${pos.y}`]);
      setPos({ x, y });
      if (casa === mapa.chegada) {
        comemorar();
        falar("A ovelhinha chegou em casa!");
        setTimeout(() => {
          const prox = nivel + 1;
          setNivel(prox);
          if (prox < FASES.length) setMapa(criar(prox));
          setPos(INICIO);
          setCaminho([]);
        }, 1500);
      }
    },
    [pos, mapa, caminho, aberto, nivel, venceu],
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
          <div className={`mx-auto grid max-w-sm ${mapa.t > 7 ? "gap-0.5" : "gap-1"}`} style={{ gridTemplateColumns: `repeat(${mapa.t}, 1fr)` }}>
            {Array.from({ length: mapa.t * mapa.t }, (_, i) => {
              const [x, y] = [i % mapa.t, Math.floor(i / mapa.t)];
              const casa = `${x},${y}`;
              const livre = mapa.livre.has(casa);
              const aqui = pos.x === x && pos.y === y;
              const fim = casa === mapa.chegada;
              const estrela = mapa.estrelas.includes(casa) && !pegou(casa);
              return (
                <button
                  key={casa}
                  type="button"
                  onClick={() => tocarCasa(x, y)}
                  aria-label={aqui ? "Ovelha" : fim ? "Curral" : estrela ? "Estrela" : livre ? "Caminho" : "Pedra"}
                  className={`flex aspect-square items-center justify-center rounded-lg leading-none ${mapa.t > 7 ? "text-2xl" : mapa.t > 5 ? "text-3xl" : "text-4xl"} ${!livre ? "bg-stone-400" : caminho.includes(casa) ? "bg-amber-200" : "bg-green-200"}`}
                >
                  {aqui ? "🐑" : fim ? (aberto ? "🏡" : "🔒") : estrela ? "⭐" : livre ? "" : "🪨"}
                </button>
              );
            })}
          </div>
          {mapa.estrelas.length > 0 && <p className="mt-2 text-center text-lg font-bold">{aberto ? "O curral abriu! 🏡" : `Pegue ${faltam > 1 ? "as estrelas" : "a estrela"} para abrir o curral ⭐`}</p>}
          <div className="mt-4 grid justify-center gap-2" style={{ gridTemplateColumns: "repeat(3, 4rem)" }}>
            <span />
            <button type="button" className={seta} onClick={() => mover(0, -1)} aria-label="Cima">⬆️</button>
            <span />
            <button type="button" className={seta} onClick={() => mover(-1, 0)} aria-label="Esquerda">⬅️</button>
            <button type="button" className={seta} onClick={() => mover(0, 1)} aria-label="Baixo">⬇️</button>
            <button type="button" className={seta} onClick={() => mover(1, 0)} aria-label="Direita">➡️</button>
          </div>
          <Fase atual={nivel} total={FASES.length} />
        </>
      )}
    </MoldeJogo>
  );
}

export default comRodadas(Labirinto);
