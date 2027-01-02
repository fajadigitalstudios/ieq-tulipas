"use client";

import { useEffect, useState } from "react";
import { salvarDiasPlano } from "@/lib/acoes/planos";
import { dividirCapitulos } from "@/lib/plano-dias";
import { EscolherPassagem, type LivroOpcao } from "@/components/painel/escolher-passagem";
import { botaoForm, campo } from "@/components/ui";

export type DiaPlano = { leituras: string[]; reflexao: string };

/** Todas as leituras do plano numa tela só: escolher na Bíblia dia a dia ou dividir um livro de uma vez. */
export function DiasPlano({ planoId, inicial, livros }: { planoId: string; inicial: DiaPlano[]; livros: LivroOpcao[] }) {
  const [dias, setDias] = useState(inicial);
  const [aberto, setAberto] = useState<number | null>(null);
  const [mudou, setMudou] = useState(false);
  const [livro, setLivro] = useState(livros[0]);
  const [de, setDe] = useState(1);
  const [ate, setAte] = useState(livros[0].caps);

  const muda = (i: number, d: Partial<DiaPlano>) => {
    setDias((l) => l.map((x, k) => (k === i ? { ...x, ...d } : x)));
    setMudou(true);
  };
  useEffect(() => {
    if (!mudou) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", avisar);
    return () => removeEventListener("beforeunload", avisar);
  }, [mudou]);

  const prontos = dias.filter((d) => d.leituras.length).length;
  const dividir = () => {
    if (prontos && !confirm("Isso troca as leituras que já estão nos dias. Continuar?")) return;
    const partes = dividirCapitulos(livro.nome, de, ate, dias.length);
    setDias((l) => l.map((d, i) => ({ ...d, leituras: partes[i] ? [partes[i]] : [] })));
    setMudou(true);
  };
  const caps = Array.from({ length: livro.caps }, (_, i) => i + 1);

  return (
    <section className="mt-8">
      <h2 className="font-titulo text-3xl leading-none tracking-wide">Leituras de cada dia</h2>
      <p className="mt-1 text-apagado">
        {prontos} de {dias.length} dias prontos
      </p>

      <div className="mt-4 rounded-3xl bg-amarelo-claro p-4 sm:p-5">
        <h3 className="font-bold">Jeito rápido: dividir um livro pelos dias</h3>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:items-end">
          <label className="col-span-2 text-sm font-semibold">
            Livro
            <select
              value={livro.slug}
              onChange={(e) => {
                const l = livros.find((x) => x.slug === e.target.value)!;
                setLivro(l);
                setDe(1);
                setAte(l.caps);
              }}
              className={`${campo} mt-1`}
            >
              {livros.map((l) => (
                <option key={l.slug} value={l.slug}>
                  {l.nome}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Do capítulo
            <select value={de} onChange={(e) => { const n = Number(e.target.value); setDe(n); setAte((a) => Math.max(a, n)); }} className={`${campo} mt-1`}>
              {caps.map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Até o capítulo
            <select value={ate} onChange={(e) => setAte(Number(e.target.value))} className={`${campo} mt-1`}>
              {caps.filter((n) => n >= de).map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
        </div>
        <button type="button" onClick={dividir} className="mt-3 min-h-12 w-full rounded-full bg-texto px-6 font-semibold text-fundo sm:w-auto">
          Preencher os {dias.length} dias
        </button>
      </div>

      <h3 className="mt-6 font-bold">Ou escolha dia por dia</h3>
      <ol className="mt-2 divide-y divide-linha rounded-2xl border border-linha">
        {dias.map((d, i) => (
          <li key={i} className="p-3">
            <button type="button" aria-expanded={aberto === i} onClick={() => setAberto(aberto === i ? null : i)} className="flex min-h-11 w-full items-center gap-3 text-left">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-bold ${d.leituras.length ? "bg-amarelo text-zinc-900" : "bg-suave"}`}>
                <span className="sr-only">Dia </span>
                {i + 1}
              </span>
              <span className={`min-w-0 flex-1 ${d.leituras.length ? "font-semibold" : "text-apagado"}`}>{d.leituras.join(", ") || "Toque para escolher"}</span>
              <span aria-hidden className={`text-xl transition ${aberto === i ? "rotate-90" : ""}`}>›</span>
            </button>
            {aberto === i && (
              <div className="mt-3 space-y-3">
                {!!d.leituras.length && (
                  <ul className="flex flex-wrap gap-2">
                    {d.leituras.map((l, k) => (
                      <li key={k}>
                        <button type="button" aria-label={`Tirar ${l}`} onClick={() => muda(i, { leituras: d.leituras.filter((_, n) => n !== k) })} className="min-h-11 rounded-full border border-linha px-4 text-sm font-semibold">
                          {l} ✕
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <EscolherPassagem livros={livros} aoEscolher={(r) => { if (!d.leituras.includes(r)) muda(i, { leituras: [...d.leituras, r] }); }} />
                <label className="block text-sm font-semibold">
                  Mensagem do dia (opcional)
                  <textarea value={d.reflexao} onChange={(e) => muda(i, { reflexao: e.target.value })} rows={3} maxLength={3000} className={`${campo} mt-1 font-normal`} />
                </label>
                {i + 1 < dias.length && (
                  <button type="button" onClick={() => setAberto(i + 1)} className="min-h-12 rounded-full border border-texto px-5 font-semibold">
                    Ir para o dia {i + 2}
                  </button>
                )}
              </div>
            )}
          </li>
        ))}
      </ol>

      {/* Com um dia aberto, o botão não fica preso na tela: cobriria os versículos */}
      <form action={salvarDiasPlano} onSubmit={() => setMudou(false)} className={`mt-4 flex items-center gap-3 rounded-2xl bg-fundo/95 py-3 ${aberto === null ? "sticky bottom-20 z-10 backdrop-blur md:bottom-4" : ""}`}>
        <input type="hidden" name="plano" value={planoId} />
        <input type="hidden" name="dias" value={JSON.stringify(dias)} />
        <button className={`${botaoForm} flex-1 sm:flex-none`}>Salvar as leituras</button>
        {mudou && <span className="text-sm font-semibold">Falta salvar</span>}
      </form>
    </section>
  );
}
