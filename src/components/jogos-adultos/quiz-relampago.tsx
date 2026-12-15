"use client";

import { useEffect, useState } from "react";
import { embaralhar, recorde } from "./catalogo";
import { PERGUNTAS } from "./perguntas";

const TEMPO = 15;

export default function QuizRelampago() {
  const [lista] = useState(() => embaralhar(PERGUNTAS).slice(0, 10));
  const [i, setI] = useState(0);
  const [resta, setResta] = useState(TEMPO);
  const [escolha, setEscolha] = useState<number | null>(null);
  const [pontos, setPontos] = useState(0);
  const [seq, setSeq] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [novo, setNovo] = useState(false);
  const fim = i >= lista.length;
  const [perg, ops, certa, ref] = lista[Math.min(i, lista.length - 1)];

  useEffect(() => {
    if (fim || escolha !== null) return;
    if (resta <= 0) {
      const t = setTimeout(() => {
        setEscolha(-1);
        setSeq(0);
      }, 0);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setResta((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [resta, escolha, fim]);

  const responder = (k: number) => {
    if (escolha !== null) return;
    setEscolha(k);
    if (k === certa) {
      const s = seq + 1;
      setSeq(s);
      setAcertos((a) => a + 1);
      setPontos((p) => p + 100 + resta * 10 + (s >= 3 ? 50 : 0));
    } else setSeq(0);
  };

  const seguir = () => {
    const n = i + 1;
    setI(n);
    setEscolha(null);
    setResta(TEMPO);
    if (n >= lista.length) setNovo(recorde.salvar("quiz_relampago", pontos));
  };

  if (fim)
    return (
      <div className="rounded-3xl bg-white p-8 text-center text-zinc-900">
        <p className="text-6xl">{acertos >= 8 ? "🏆" : acertos >= 5 ? "👏" : "📖"}</p>
        <p className="mt-2 font-titulo text-5xl tracking-wide">{pontos} pontos</p>
        <p className="mt-1">
          {acertos} de {lista.length} certas {novo && "· novo recorde!"}
        </p>
        <button onClick={() => location.reload()} className="mt-5 min-h-12 rounded-full bg-zinc-900 px-6 font-semibold text-white">Jogar de novo</button>
      </div>
    );

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex items-center justify-between text-sm font-semibold">
        <span>
          Pergunta {i + 1}/{lista.length}
        </span>
        <span>{seq >= 3 && "🔥 sequência! · "}⭐ {pontos}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-white/15">
        <div className={`h-full transition-all duration-1000 ease-linear ${resta <= 5 ? "bg-red-500" : "bg-amber-400"}`} style={{ width: `${(resta / TEMPO) * 100}%` }} />
      </div>
      <p className="mt-6 font-titulo text-4xl leading-tight tracking-wide">{perg}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {ops.map((o, k) => {
          const cor = escolha === null ? "bg-white/10 hover:bg-white/20" : k === certa ? "bg-emerald-500" : k === escolha ? "bg-red-500" : "bg-white/5 opacity-60";
          return (
            <button key={k} onClick={() => responder(k)} className={`min-h-16 rounded-2xl p-4 text-left text-lg font-semibold transition active:scale-95 ${cor}`}>
              {["A", "B", "C", "D"][k]}. {o}
            </button>
          );
        })}
      </div>
      {escolha !== null && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p>
            {escolha === certa ? "✅ Certo!" : escolha === -1 ? "⏰ Tempo esgotado!" : "❌ Não foi dessa vez."} {ref && <span className="text-white/70">({ref})</span>}
          </p>
          <button onClick={seguir} className="min-h-12 rounded-full bg-amber-400 px-6 font-bold text-zinc-900">
            {i + 1 < lista.length ? "Próxima →" : "Ver resultado"}
          </button>
        </div>
      )}
    </div>
  );
}
