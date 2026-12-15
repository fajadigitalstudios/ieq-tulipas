"use client";

import { useState } from "react";
import { MoldeJogo, botaoKids, embaralhar, falar, som, comemorar } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";

const CORES: [string, string][] = [
  ["vermelho", "#ef4444"], ["laranja", "#f97316"], ["amarelo", "#facc15"], ["verde", "#22c55e"], ["azul", "#3b82f6"], ["roxo", "#8b5cf6"],
];

function ArcoIris({ onReiniciar }: PropsJogo) {
  const [ordem] = useState(() => embaralhar(CORES.map((_, i) => i)));
  const [botoes, setBotoes] = useState(() => embaralhar(CORES.map((_, i) => i)));
  const [feitas, setFeitas] = useState<number[]>([]);
  const [errado, setErrado] = useState<number | null>(null);
  const alvo = ordem[feitas.length];
  const venceu = feitas.length === CORES.length;

  function escolher(i: number) {
    if (venceu || feitas.includes(i)) return;
    if (i === alvo) {
      comemorar();
      setFeitas((f) => [...f, i]);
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
      instrucao={venceu ? "Deus fez o arco-íris como promessa!" : `Toque na cor ${CORES[alvo][0]}.`}
      chaveInstrucao={feitas.length}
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
      <div className="mt-4 grid grid-cols-3 gap-3">
        {botoes.map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => escolher(i)}
            aria-label={CORES[i][0]}
            disabled={feitas.includes(i)}
            className={`${botaoKids} h-24 disabled:opacity-25 ${errado === i ? "kids-tremer" : ""}`}
            style={{ backgroundColor: CORES[i][1] }}
          />
        ))}
      </div>
    </MoldeJogo>
  );
}

export default comRodadas(ArcoIris);
