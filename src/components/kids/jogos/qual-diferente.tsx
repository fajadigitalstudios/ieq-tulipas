"use client";

import { useState } from "react";
import { MoldeJogo, botaoKids, embaralhar, falar, som, comemorar } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";
import { Progresso } from "./sombras";

const GRUPOS: [string, string][] = [["🐑", "🐐"], ["🐟", "🐠"], ["🍎", "🍐"], ["⭐", "🌙"], ["🕊️", "🐦"], ["🍞", "🥐"], ["🐪", "🐫"], ["🌳", "🌴"], ["🦁", "🐯"]];
const TOTAL = 6;

function nova(n: number) {
  const [igual, dif] = embaralhar(embaralhar(GRUPOS)[0]);
  const qtd = n < 2 ? 4 : n < 4 ? 6 : 9;
  const pos = Math.floor(Math.random() * qtd);
  return { itens: Array.from({ length: qtd }, (_, i) => (i === pos ? dif : igual)), pos };
}

function QualDiferente({ onReiniciar }: PropsJogo) {
  const [n, setN] = useState(0);
  const [r, setR] = useState(() => nova(0));
  const [errado, setErrado] = useState<number | null>(null);

  function escolher(i: number) {
    if (i === r.pos) {
      comemorar();
      setTimeout(() => {
        setN((x) => x + 1);
        setR(nova(n + 1));
      }, 700);
    } else {
      som.erro();
      setErrado(i);
      falar("Esse é igual aos outros. Procure o diferente!");
      setTimeout(() => setErrado(null), 700);
    }
  }

  return (
    <MoldeJogo titulo="Qual é o Diferente?" instrucao="Todos são iguais, menos um! Toque no que é diferente." chaveInstrucao={n} venceu={n >= TOTAL} mensagemVitoria="Que olhos espertos!" onReiniciar={onReiniciar}>
      <div className={`grid gap-3 ${r.itens.length === 4 ? "grid-cols-2" : "grid-cols-3"}`} key={n}>
        {r.itens.map((e, i) => (
          <button key={i} type="button" onClick={() => escolher(i)} className={`${botaoKids} kids-aparecer aspect-square bg-amber-50 text-6xl sm:text-7xl ${errado === i ? "kids-tremer" : ""}`}>
            {e}
          </button>
        ))}
      </div>
      <div className="mt-4 flex justify-center">
        <Progresso feitos={n} total={TOTAL} />
      </div>
    </MoldeJogo>
  );
}

export default comRodadas(QualDiferente);
