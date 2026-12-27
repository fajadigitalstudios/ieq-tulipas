"use client";

import { useState, type ReactNode } from "react";

type Pergunta = { id: string; enunciado: string; opcoes: string[] };
type Resultado = { pergunta_id: string; acertou: boolean; correta: number; explicacao: string | null; referencia: string | null };

export function Quiz({ quizId, perguntas, depois, minimo }: { quizId: string; perguntas: Pergunta[]; depois?: ReactNode; minimo?: number }) {
  const [respostas, setRespostas] = useState<Record<string, number>>({});
  const [resultado, setResultado] = useState<Record<string, Resultado> | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function corrigir() {
    setEnviando(true);
    setErro(null);
    const { data, error } = await import("@/lib/supabase/client")
      .then((m) => m.criarClienteNavegador().rpc("corrigir_quiz", { p_quiz: quizId, p_respostas: respostas }))
      .catch(() => ({ data: null, error: true })); // sem internet na hora de baixar
    setEnviando(false);
    if (error) return setErro("Não foi possível corrigir agora. Tente de novo.");
    setResultado(Object.fromEntries((data ?? []).map((r) => [r.pergunta_id, r as Resultado])));
  }

  const acertos = resultado ? Object.values(resultado).filter((r) => r.acertou).length : 0;

  return (
    <div className="space-y-8">
      {resultado && (
        <p role="status" className="rounded-2xl bg-texto p-6 text-center font-titulo text-4xl tracking-wide text-fundo">
          {acertos} de {perguntas.length} acertos
        </p>
      )}
      {resultado && depois && (minimo === undefined || (acertos / perguntas.length) * 100 >= minimo) && depois}
      {resultado && minimo !== undefined && (acertos / perguntas.length) * 100 < minimo && (
        <p className="rounded-2xl bg-suave p-4 text-center">Faltou pouco! Você precisa de {minimo}% de acertos. Reveja as aulas e tente de novo.</p>
      )}
      {perguntas.map((p, i) => {
        const r = resultado?.[p.id];
        return (
          <fieldset key={p.id} className="rounded-2xl border border-linha p-5">
            <legend className="px-1 font-bold">
              {i + 1}. {p.enunciado}
            </legend>
            <div className="mt-3 space-y-2">
              {p.opcoes.map((o, j) => {
                const marcada = respostas[p.id] === j;
                const certa = r && r.correta === j;
                const errada = r && marcada && !r.acertou;
                return (
                  <label key={j} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${certa ? "border-green-600 bg-green-50" : errada ? "border-red-600 bg-red-50" : marcada ? "border-texto" : "border-linha"}`}>
                    <input type="radio" name={p.id} checked={marcada} disabled={!!resultado} onChange={() => setRespostas((s) => ({ ...s, [p.id]: j }))} />
                    {o}
                  </label>
                );
              })}
            </div>
            {r && (r.explicacao || r.referencia) && (
              <p className="mt-3 text-sm text-apagado">
                {r.explicacao} {r.referencia && <strong>({r.referencia})</strong>}
              </p>
            )}
          </fieldset>
        );
      })}
      {erro && <p role="alert" className="text-red-700">{erro}</p>}
      {!resultado ? (
        <button onClick={corrigir} disabled={enviando || Object.keys(respostas).length < perguntas.length} className="min-h-12 w-full rounded-full bg-texto px-6 font-semibold text-fundo disabled:opacity-40">
          {enviando ? "Corrigindo..." : "Ver resultado"}
        </button>
      ) : (
        <button onClick={() => { setResultado(null); setRespostas({}); }} className="min-h-12 w-full rounded-full border-2 border-texto px-6 font-semibold">
          Jogar de novo
        </button>
      )}
    </div>
  );
}
