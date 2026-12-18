"use client";

import { useState } from "react";
import { Icone } from "@/components/icone";
import { TEMAS, TEMAS_MEUS, type Pergunta } from "./perguntas";

const campo = "mt-1 min-h-12 w-full rounded-xl bg-white px-3 text-base text-zinc-900 placeholder:text-zinc-500";

/** Escrever uma pergunta: primeiro o tema, que traz ideias de como começar. */
export function FormPergunta({ inicial, aoSalvar, aoFechar }: { inicial?: Pergunta; aoSalvar: (p: Pergunta) => void; aoFechar: () => void }) {
  const [tema, setTema] = useState(inicial?.tema ?? "");
  const [p, setP] = useState(inicial?.p ?? "");
  const [ops, setOps] = useState<string[]>([0, 1, 2, 3].map((k) => inicial?.ops[k] ?? ""));
  const [ref, setRef] = useState(inicial?.ref ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const escolhido = [...TEMAS, ...TEMAS_MEUS].find((t) => t.id === tema);
  const trocar = (k: number, v: string) => setOps((o) => o.map((x, i) => (i === k ? v : x)));

  function salvar() {
    const limpas = ops.map((o) => o.trim());
    const cheias = limpas.filter(Boolean);
    if (p.trim().length < 5) return setErro("Escreva a pergunta.");
    if (!limpas[0]) return setErro("Escreva a resposta certa.");
    if (cheias.length < 2) return setErro("Escreva pelo menos uma resposta errada.");
    if (new Set(cheias.map((o) => o.toLowerCase())).size < cheias.length) return setErro("Há duas respostas iguais. Mude uma delas.");
    aoSalvar({ id: inicial?.id ?? `minha-${Date.now()}`, tema, p: p.trim(), ops: cheias, ref: ref.trim(), minha: true });
  }

  return (
    <div className="rounded-3xl bg-white/10 p-4 ring-1 ring-white/25 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-titulo text-3xl tracking-wide">{inicial ? "Mudar a pergunta" : "Nova pergunta"}</h3>
        <button type="button" onClick={aoFechar} aria-label="Fechar" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/15">
          <Icone nome="fechar" className="h-5 w-5" />
        </button>
      </div>

      <fieldset className="mt-3">
        <legend className="font-semibold">Sobre qual tema?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {[...TEMAS, ...TEMAS_MEUS].map((t) => (
            <button key={t.id} type="button" aria-pressed={tema === t.id} onClick={() => setTema(t.id)} className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ${tema === t.id ? "bg-amarelo text-zinc-900" : "bg-white/15"}`}>
              <Icone nome={t.icone} className="h-4 w-4" /> {t.nome}
            </button>
          ))}
        </div>
      </fieldset>

      {escolhido && (
        <div className="mt-5 space-y-4">
          {!p && (
            <div>
              <p className="text-sm text-white/80">Toque numa ideia para começar, ou escreva do seu jeito:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {escolhido.ideias.map((i) => (
                  <button key={i} type="button" onClick={() => setP(i.replace(/…$/, " "))} className="min-h-11 rounded-xl bg-white/10 px-3 py-2 text-left text-sm ring-1 ring-white/25">
                    {i}
                  </button>
                ))}
              </div>
            </div>
          )}
          <label className="block font-semibold">
            Pergunta
            <textarea value={p} onChange={(e) => setP(e.target.value)} maxLength={200} rows={2} className={`${campo} py-2`} />
          </label>
          <label className="block font-semibold">
            Resposta certa
            <input value={ops[0]} onChange={(e) => trocar(0, e.target.value)} maxLength={80} className={`${campo} ring-4 ring-emerald-500`} />
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            {[1, 2, 3].map((k) => (
              <label key={k} className="block font-semibold">
                Errada {k} {k > 1 && <span className="font-normal text-white/70">(opcional)</span>}
                <input value={ops[k]} onChange={(e) => trocar(k, e.target.value)} maxLength={80} className={campo} />
              </label>
            ))}
          </div>
          <label className="block font-semibold">
            Onde está na Bíblia <span className="font-normal text-white/70">(opcional, aparece com a resposta)</span>
            <input value={ref} onChange={(e) => setRef(e.target.value)} maxLength={100} placeholder="Ex.: João 3:16" className={campo} />
          </label>
          <p className="text-sm text-white/70">Na hora do jogo, as respostas aparecem embaralhadas.</p>
          {erro && <p role="alert" className="rounded-xl bg-red-700 p-3 text-sm font-semibold">{erro}</p>}
          <button type="button" onClick={salvar} className="min-h-14 w-full rounded-full bg-amarelo text-lg font-black text-zinc-900">
            {inicial ? "Salvar a mudança" : "Colocar no jogo"}
          </button>
        </div>
      )}
    </div>
  );
}
