"use client";

import { useState } from "react";
import { embaralhar, recorde } from "./catalogo";
import { NOMES } from "./perguntas";

const misturar = (n: string) => {
  let m = n;
  while (m === n) m = embaralhar([...n]).join("");
  return [...m].map((l, i) => ({ l, i }));
};

export default function Embaralhados() {
  const [lista] = useState(() => embaralhar(NOMES).slice(0, 8));
  const [i, setI] = useState(0);
  const [letras, setLetras] = useState(() => misturar(lista[0]));
  const [usadas, setUsadas] = useState<number[]>([]);
  const [pontos, setPontos] = useState(0);
  const [dicas, setDicas] = useState(0);
  const [novo, setNovo] = useState(false);

  if (i >= lista.length)
    return (
      <div className="rounded-3xl bg-white p-8 text-center text-zinc-900">
        <p className="font-titulo text-5xl tracking-wide">{pontos} pontos</p>
        <p>{novo && "Novo recorde!"}</p>
        <button onClick={() => location.reload()} className="mt-5 min-h-12 rounded-full bg-zinc-900 px-6 font-semibold text-white">Jogar de novo</button>
      </div>
    );

  const nome = lista[i];
  const palavra = usadas.map((k) => letras.find((x) => x.i === k)!.l).join("");
  const certo = palavra === nome;
  const errado = palavra.length === nome.length && !certo;

  const proximo = () => {
    const n = i + 1;
    const total = pontos + Math.max(20, 100 - dicas * 30);
    setPontos(total);
    setI(n);
    setDicas(0);
    setUsadas([]);
    if (n < lista.length) setLetras(misturar(lista[n]));
    else setNovo(recorde.salvar("embaralhados", total));
  };

  return (
    <div className="mx-auto max-w-xl text-center">
      <p className="text-sm font-semibold text-white/70">
        Nome {i + 1}/{lista.length} · ⭐ {pontos}
      </p>
      <div className="mt-6 flex min-h-16 flex-wrap justify-center gap-2">
        {Array.from({ length: nome.length }, (_, k) => (
          <span key={k} className={`grid size-12 place-items-center rounded-xl border-2 text-2xl font-bold ${certo ? "border-emerald-400 bg-emerald-500" : errado ? "border-red-400 bg-red-500/40" : "border-white/30 bg-white/10"}`}>
            {palavra[k] ?? ""}
          </span>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {letras.map((x) => (
          <button key={x.i} disabled={usadas.includes(x.i) || certo} onClick={() => setUsadas((u) => [...u, x.i])} className="size-14 rounded-2xl bg-amber-400 text-2xl font-bold text-zinc-900 shadow-[0_4px_0_#b45309] transition active:translate-y-1 disabled:opacity-20">
            {x.l}
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {certo ? (
          <button onClick={proximo} className="min-h-12 rounded-full bg-emerald-500 px-6 font-bold">Acertou! Próximo →</button>
        ) : (
          <>
            <button onClick={() => setUsadas((u) => u.slice(0, -1))} className="min-h-12 rounded-full bg-white/15 px-5 font-semibold">⌫ Apagar</button>
            <button onClick={() => setUsadas([])} className="min-h-12 rounded-full bg-white/15 px-5 font-semibold">Limpar</button>
            <button
              onClick={() => {
                const k = Math.min(usadas.length, nome.length - 1);
                const certas = nome.slice(0, k + 1);
                const ids: number[] = [];
                for (const l of certas) ids.push(letras.find((x) => x.l === l && !ids.includes(x.i))!.i);
                setUsadas(ids);
                setDicas((d) => d + 1);
              }}
              className="min-h-12 rounded-full bg-white/15 px-5 font-semibold"
            >
              💡 Dica
            </button>
          </>
        )}
      </div>
      <p className="mt-6 text-sm text-white/70">Toque nas letras na ordem certa para formar o nome de um personagem bíblico (sem acentos).</p>
    </div>
  );
}
