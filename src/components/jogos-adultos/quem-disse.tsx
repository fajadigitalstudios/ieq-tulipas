"use client";

import { useState } from "react";
import { embaralhar, recorde } from "./catalogo";
import { FRASES, PERSONAGENS } from "./perguntas";

export default function QuemDisse() {
  const [rodadas] = useState(() =>
    embaralhar(FRASES)
      .slice(0, 10)
      .map(([frase, quem, ref]) => ({ frase, quem, ref, ops: embaralhar([quem, ...embaralhar(PERSONAGENS.filter((p) => p !== quem)).slice(0, 3)]) })),
  );
  const [i, setI] = useState(0);
  const [escolha, setEscolha] = useState<string | null>(null);
  const [acertos, setAcertos] = useState(0);
  const [novo, setNovo] = useState(false);

  if (i >= rodadas.length)
    return (
      <div className="rounded-3xl bg-white p-8 text-center text-zinc-900">
        <p className="font-titulo text-5xl tracking-wide">
          {acertos} de {rodadas.length}
        </p>
        <p className="mt-1">{acertos >= 8 ? "Você conhece bem os personagens!" : "Continue lendo a Palavra!"} {novo && "· novo recorde!"}</p>
        <button onClick={() => location.reload()} className="mt-5 min-h-12 rounded-full bg-zinc-900 px-6 font-semibold text-white">Jogar de novo</button>
      </div>
    );

  const r = rodadas[i];
  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-sm font-semibold text-white/70">
        Frase {i + 1}/{rodadas.length} · {acertos} certas
      </p>
      <blockquote className="mt-4 rounded-3xl bg-white/10 p-6 font-serif text-2xl italic leading-relaxed">“{r.frase}”</blockquote>
      <p className="mt-5 font-semibold">Quem disse?</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {r.ops.map((o) => {
          const cor = !escolha ? "bg-white/10 hover:bg-white/20" : o === r.quem ? "bg-emerald-500" : o === escolha ? "bg-red-500" : "bg-white/5 opacity-60";
          return (
            <button
              key={o}
              onClick={() => {
                if (escolha) return;
                setEscolha(o);
                if (o === r.quem) setAcertos((a) => a + 1);
              }}
              className={`min-h-16 rounded-2xl p-3 text-lg font-bold transition active:scale-95 ${cor}`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {escolha && (
        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-white/80">{r.ref}</p>
          <button
            onClick={() => {
              const n = i + 1;
              setI(n);
              setEscolha(null);
              if (n >= rodadas.length) setNovo(recorde.salvar("quem_disse", acertos));
            }}
            className="min-h-12 rounded-full bg-amber-400 px-6 font-bold text-zinc-900"
          >
            Próxima →
          </button>
        </div>
      )}
    </div>
  );
}
