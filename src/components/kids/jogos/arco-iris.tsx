"use client";

import { useState } from "react";
import { MoldeJogo, botaoKids, embaralhar, falar, som, comemorar } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";
import { Fase } from "./sombras";

const CORES: [string, string][] = [
  ["vermelho", "#ef4444"], ["laranja", "#f97316"], ["amarelo", "#facc15"], ["verde", "#22c55e"], ["azul", "#3b82f6"], ["roxo", "#8b5cf6"],
];
/** Cores que não são do arco-íris: entram nas fases 2 e 3 para confundir. */
const OUTRAS: [string, string][] = [["rosa", "#f9a8d4"], ["marrom", "#78350f"], ["preto", "#18181b"], ["cinza", "#a1a1aa"], ["bege", "#e7d8bf"], ["verde-escuro", "#134e4a"]];
const TODAS = [...CORES, ...OUTRAS];
const FASES = [6, 9, 12];
const numeros = (n: number) => embaralhar(Array.from({ length: n }, (_, i) => i));

function ArcoIris({ onReiniciar }: PropsJogo) {
  const [fase, setFase] = useState(0);
  const [ordem, setOrdem] = useState(() => numeros(CORES.length));
  const [botoes, setBotoes] = useState(() => numeros(FASES[0]));
  const [feitas, setFeitas] = useState<number[]>([]);
  const [errado, setErrado] = useState<number | null>(null);
  const alvo = ordem[feitas.length];
  const completo = feitas.length === CORES.length;
  const venceu = completo && fase === FASES.length - 1;

  function escolher(i: number) {
    if (completo || feitas.includes(i)) return;
    if (i === alvo) {
      comemorar();
      setFeitas([...feitas, i]);
      if (feitas.length + 1 === CORES.length && fase < FASES.length - 1)
        setTimeout(() => {
          setFase(fase + 1);
          setOrdem(numeros(CORES.length));
          setBotoes(numeros(FASES[fase + 1]));
          setFeitas([]);
        }, 2600);
      setBotoes((b) => embaralhar(b));
    } else {
      som.erro();
      setErrado(i);
      falar("Essa não!", `Toque na cor ${CORES[alvo][0]}.`);
      setTimeout(() => setErrado(null), 700);
    }
  }

  return (
    <MoldeJogo
      titulo="Cores do Arco-íris"
      instrucao={completo ? "Deus fez o arco-íris como promessa!" : `Toque na cor ${CORES[alvo][0]}.`}
      chaveInstrucao={`${fase}-${feitas.length}`}
      venceu={venceu}
      mensagemVitoria="Que arco-íris lindo!"
      onReiniciar={onReiniciar}
    >
      <svg viewBox="0 0 300 160" className="mx-auto h-40 w-full max-w-md" aria-hidden="true">
        {CORES.map(([, cor], i) => (
          <path
            key={i}
            d={`M ${30 + i * 14} 150 A ${120 - i * 14} ${120 - i * 14} 0 0 1 ${270 - i * 14} 150`}
            fill="none"
            stroke={feitas.includes(i) ? cor : "#e5e7eb"}
            strokeWidth="13"
            strokeLinecap="round"
            style={{ transition: "stroke .4s" }}
          />
        ))}
        <text x="150" y="150" textAnchor="middle" fontSize="34">☁️</text>
      </svg>
      <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
        {botoes.map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => escolher(i)}
            aria-label={TODAS[i][0]}
            disabled={feitas.includes(i)}
            className={`${botaoKids} ${botoes.length > 9 ? "h-20" : "h-24"} disabled:opacity-25 ${errado === i ? "kids-tremer" : ""}`}
            style={{ backgroundColor: TODAS[i][1] }}
          />
        ))}
      </div>
      <Fase atual={fase} total={FASES.length} />
    </MoldeJogo>
  );
}

export default comRodadas(ArcoIris);
