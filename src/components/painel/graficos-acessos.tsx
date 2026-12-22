"use client";

import Link from "@/components/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Icone, type NomeIcone } from "@/components/icone";
import { SEMANA } from "@/lib/acessos";

const num = (n: number) => n.toLocaleString("pt-BR");
const vez = (n: number) => `${num(n)} acesso${n === 1 ? "" : "s"}`;

export function Bloco({ titulo, texto, children, className = "" }: { titulo: string; texto?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-2xl border border-linha bg-fundo p-4 sm:p-5 ${className}`}>
      <h2 className="text-base font-bold leading-tight">{titulo}</h2>
      {texto && <p className="mt-0.5 text-sm text-apagado">{texto}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Atualiza os números sozinho enquanto a tela estiver aberta. */
export function AtualizarSozinho() {
  const rota = useRouter();
  useEffect(() => {
    const t = setInterval(() => document.visibilityState === "visible" && rota.refresh(), 60_000);
    return () => clearInterval(t);
  }, [rota]);
  return null;
}

/** Teto "redondo" do eixo. */
function teto(max: number) {
  if (max <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(max));
  return [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].map((x) => x * p).find((x) => x >= max)!;
}

type Coluna = { chave: string; rotulo: string; longo: string; n: number; v?: number };

/** Colunas no tempo. Passar o dedo ou o mouse mostra o número. */
export function Colunas({ dados, tabela }: { dados: Coluna[]; tabela: string }) {
  const [sel, setSel] = useState<number | null>(null);
  const topo = teto(Math.max(...dados.map((d) => d.n), 0));
  const passo = Math.ceil(dados.length / 7);
  const maior = dados.reduce((m, d, i) => (d.n > dados[m].n ? i : m), 0);
  const ativo = dados[sel ?? maior];
  return (
    <>
      <p className="mb-3 min-h-6 text-sm" aria-live="polite">
        <strong className="text-base">{num(ativo.n)}</strong> <span className="text-apagado">{ativo.n === 1 ? "acesso" : "acessos"}{ativo.v !== undefined && `, ${num(ativo.v)} ${ativo.v === 1 ? "pessoa" : "pessoas"}`} · {ativo.longo}{sel === null && ativo.n > 0 && " (o maior)"}</span>
      </p>
      <div className="flex gap-2">
        <div className="relative w-8 shrink-0 text-right text-xs tabular-nums text-apagado" aria-hidden>
          {[topo, topo / 2, 0].map((t, i) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: i * 80 }}>{num(t)}</span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative h-40" onPointerLeave={() => setSel(null)}>
            {[0, 80, 160].map((y) => (
              <span key={y} className="absolute inset-x-0 h-px bg-linha" style={{ top: y }} aria-hidden />
            ))}
            <div className="absolute inset-0 flex">
              {dados.map((d, i) => (
                <button
                  key={d.chave}
                  type="button"
                  aria-label={`${d.longo}: ${vez(d.n)}`}
                  onPointerEnter={() => setSel(i)}
                  onFocus={() => setSel(i)}
                  onBlur={() => setSel(null)}
                  onClick={() => setSel(i)}
                  className={`flex h-full min-w-0 flex-1 items-end justify-center ${dados.length > 40 ? "px-[0.5px]" : "px-px"}`}
                >
                  <span className={`block w-full max-w-6 rounded-t bg-azul transition-opacity ${sel !== null && sel !== i ? "opacity-40" : ""}`} style={{ height: d.n ? Math.max(3, (d.n / topo) * 160) : 0 }} />
                </button>
              ))}
            </div>
          </div>
          <div className="mt-2 flex text-xs text-apagado" aria-hidden>
            {dados.map((d, i) => (
              <span key={d.chave} className="relative h-4 min-w-0 flex-1">
                {i % passo === 0 && <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{d.rotulo}</span>}
              </span>
            ))}
          </div>
        </div>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold text-apagado">Ver em tabela</summary>
        <div className="mt-2 max-h-64 overflow-auto">
          <table className="w-full text-left tabular-nums">
            <thead className="text-apagado"><tr><th className="py-1 font-semibold">{tabela}</th><th className="text-right font-semibold">Acessos</th>{dados[0]?.v !== undefined && <th className="text-right font-semibold">Pessoas</th>}</tr></thead>
            <tbody>
              {dados.map((d) => (
                <tr key={d.chave} className="border-t border-linha"><td className="py-1">{d.longo}</td><td className="text-right">{num(d.n)}</td>{d.v !== undefined && <td className="text-right">{num(d.v)}</td>}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}

export type Barra = { chave: string; nome: string; n: number; icone?: NomeIcone; href?: string; ativa?: boolean; detalhe?: string };

/** Barras em ordem. Com link, um toque filtra o painel inteiro por aquele item. */
export function Barras({ dados }: { dados: Barra[] }) {
  const max = Math.max(...dados.map((d) => d.n), 1);
  const total = dados.reduce((s, d) => s + d.n, 0) || 1;
  const algumaAtiva = dados.some((d) => d.ativa);
  if (!dados.length) return <p className="text-sm text-apagado">Nada neste período.</p>;
  return (
    <ul className="space-y-1">
      {dados.map((d) => {
        const corpo = (
          <>
            {d.icone && <Icone nome={d.icone} className="h-5 w-5 shrink-0" />}
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 break-words font-semibold">{d.nome}</span>
                <span className="shrink-0 tabular-nums"><strong>{num(d.n)}</strong> <span className="text-apagado">{d.n && d.n / total < 0.005 ? "<1" : Math.round((d.n / total) * 100)}%</span></span>
              </span>
              <span className={`mt-1 block h-2.5 rounded-r bg-azul ${algumaAtiva && !d.ativa ? "opacity-40" : ""}`} style={{ width: `${Math.max(1, (d.n / max) * 100)}%` }} />
              {d.detalhe && <span className="mt-1 block text-xs text-apagado">{d.detalhe}</span>}
            </span>
          </>
        );
        const cls = `flex min-h-11 items-center gap-3 rounded-xl px-2 py-1.5 ${d.ativa ? "bg-azul-claro" : ""}`;
        return (
          <li key={d.chave}>
            {d.href ? (
              <Link href={d.href} scroll={false} aria-current={d.ativa ? "true" : undefined} className={`${cls} hover:bg-suave`}>{corpo}</Link>
            ) : (
              <div className={cls}>{corpo}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Dia da semana × hora: quanto mais forte o azul, mais acessos. */
export function MapaHoras({ dados }: { dados: { s: number; h: number; n: number }[] }) {
  const [sel, setSel] = useState<{ s: number; h: number } | null>(null);
  const valor = (s: number, h: number) => dados.find((d) => d.s === s && d.h === h)?.n ?? 0;
  const pico = dados.reduce<{ s: number; h: number; n: number } | null>((m, d) => (!m || d.n > m.n ? d : m), null);
  if (!pico) return <p className="text-sm text-apagado">Nada neste período.</p>;
  const a = sel ?? pico;
  const horas = Array.from({ length: 24 }, (_, h) => h);
  return (
    <>
      <p className="mb-3 min-h-6 text-sm" aria-live="polite">
        <strong className="text-base">{num(valor(a.s, a.h))}</strong> <span className="text-apagado">{valor(a.s, a.h) === 1 ? "acesso" : "acessos"} · {SEMANA[a.s]}, das {a.h}h às {a.h + 1}h{!sel && " (o maior)"}</span>
      </p>
      <div className="space-y-0.5" onPointerLeave={() => setSel(null)}>
        {SEMANA.map((dia, s) => (
          <div key={dia} className="flex items-center gap-2">
            <span className="w-8 shrink-0 text-xs text-apagado">{dia.slice(0, 3)}</span>
            <div className="flex min-w-0 flex-1 gap-0.5">
              {horas.map((h) => {
                const n = valor(s, h);
                return (
                  <span
                    key={h}
                    title={`${dia}, ${h}h: ${vez(n)}`}
                    onPointerEnter={() => setSel({ s, h })}
                    onClick={() => setSel({ s, h })}
                    className={`relative h-6 min-w-0 flex-1 overflow-hidden rounded-sm bg-suave ${sel?.s === s && sel.h === h ? "ring-2 ring-texto" : ""}`}
                  >
                    {n > 0 && <span className="absolute inset-0 bg-azul" style={{ opacity: 0.2 + 0.8 * (n / pico.n) }} />}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
        <div className="flex gap-2 pt-1 text-xs text-apagado" aria-hidden>
          <span className="w-8 shrink-0" />
          <div className="flex min-w-0 flex-1 justify-between">{["0h", "6h", "12h", "18h", "23h"].map((x) => <span key={x}>{x}</span>)}</div>
        </div>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold text-apagado">Ver os 10 horários mais fortes</summary>
        <ol className="mt-2 space-y-1">
          {[...dados].sort((x, y) => y.n - x.n).slice(0, 10).map((d) => (
            <li key={`${d.s}-${d.h}`} className="flex justify-between border-t border-linha py-1"><span>{SEMANA[d.s]}, {d.h}h</span><strong className="tabular-nums">{num(d.n)}</strong></li>
          ))}
        </ol>
      </details>
    </>
  );
}
