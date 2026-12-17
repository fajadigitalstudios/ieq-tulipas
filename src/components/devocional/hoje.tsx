"use client";

import { useState } from "react";
import Link from "next/link";
import { Icone } from "@/components/icone";
import { PASSOS } from "@/lib/devocional-passos";
import { semanaDe, sequenciaAtual, tulipa } from "@/lib/sequencia";
import { useProgressoDevocional } from "@/components/devocional/progresso";
import { TulipaCrescendo } from "@/components/devocional/tulipa";
import { LembreteDevocional } from "@/components/devocional/lembrete";
import { Capa, CartaoPensamento } from "@/components/devocional/cartao";
import type { DevocionalDia, ResumoDia } from "@/lib/devocional-dia";

type Atual = Pick<DevocionalDia, "data" | "slug" | "titulo" | "passagem" | "frase" | "frase_autor" | "pensamento" | "arte" | "plano">;
const LETRAS = ["S", "T", "Q", "Q", "S", "S", "D"];

/** Tela "Hoje": semana, sequência, os 4 passos do dia e os devocionais anteriores. */
export function HojeDevocional({ hoje, atual, anteriores }: { hoje: string; atual: Atual | null; anteriores: ResumoDia[] }) {
  const prog = useProgressoDevocional();
  const [lembrete, setLembrete] = useState(false);
  const semana = semanaDe(hoje);
  const feitosHoje = atual ? (prog.passos[atual.data] ?? []) : [];
  const seq = sequenciaAtual(prog.dias, hoje);
  const { estagio } = tulipa(prog.dias.length);
  const proximo = PASSOS.find((p) => !feitosHoje.includes(p.id))?.id ?? "frase";
  const concluidoHoje = atual ? PASSOS.every((p) => feitosHoje.includes(p.id)) : false;

  return (
    <div className="space-y-8">
      {/* Semana + sequência */}
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-suave px-4 py-2 font-semibold">
          <Icone nome="chama" className="h-5 w-5 text-vermelho" />
          {prog.pronto ? seq : "–"} {seq === 1 ? "dia" : "dias"}
        </span>
        <button type="button" onClick={() => setLembrete((v) => !v)} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-suave px-4 text-sm font-semibold">
          <Icone nome="sino" className="h-5 w-5" /> Lembrete
        </button>
      </div>
      {lembrete && (
        <div className="rounded-3xl bg-suave p-5">
          <LembreteDevocional aoTerminar={() => setLembrete(false)} />
        </div>
      )}
      <ol className="grid grid-cols-7 gap-1.5 sm:gap-3">
        {semana.map((d, i) => {
          const feito = prog.dias.includes(d);
          const eHoje = d === hoje;
          return (
            <li key={d} className="flex flex-col items-center gap-1">
              <span
                className={`grid aspect-square w-full max-w-12 place-items-center rounded-full border-2 text-sm font-bold ${
                  feito ? "border-vermelho bg-vermelho text-white" : eHoje ? "border-texto" : "border-linha text-apagado"
                }`}
              >
                {feito ? <Icone nome="chama" className="h-5 w-5" /> : LETRAS[i]}
              </span>
              <span className={`text-xs ${eHoje ? "font-bold" : "text-apagado"}`}>{Number(d.slice(8))}</span>
            </li>
          );
        })}
      </ol>

      {/* Devocional de hoje */}
      {atual ? (
        <section>
          <Capa arte={atual.plano?.arte ?? atual.arte} className="flex min-h-56 flex-col justify-end rounded-3xl p-5 sm:min-h-64 sm:p-7">
            {atual.plano && (
              <Link href={`/estudar/planos/tema/${atual.plano.slug}`} className="mb-auto self-start rounded-full bg-black/25 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-white backdrop-blur">
                {atual.plano.titulo} · dia {atual.plano.dia} de {atual.plano.total}
              </Link>
            )}
            <p className="mt-6 text-sm font-semibold uppercase tracking-widest opacity-85">Devocional de hoje</p>
            <h2 className="mt-1 font-titulo text-4xl leading-none tracking-wide drop-shadow sm:text-5xl">{atual.titulo}</h2>
            <p className="mt-2 text-sm font-semibold opacity-90">{atual.passagem}</p>
          </Capa>
          <ul className="mt-4 space-y-2.5">
            {PASSOS.map((p) => {
              const feito = feitosHoje.includes(p.id);
              return (
                <li key={p.id}>
                  <Link href={`/devocional/${atual.slug}?passo=${p.id}`} className="flex min-h-16 items-center gap-4 rounded-2xl border border-linha bg-fundo p-3 transition hover:-translate-y-0.5 hover:shadow-sm">
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${p.cor}`}>
                      <Icone nome={p.icone} className="h-6 w-6" />
                    </span>
                    <span className="flex-1 text-lg font-semibold">{p.nome}</span>
                    <span
                      className={`grid h-8 w-8 place-items-center rounded-full ${feito ? "bg-emerald-500 text-white" : "border-2 border-linha"}`}
                      aria-label={feito ? "Feito" : "A fazer"}
                    >
                      {feito && (
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="M5 12l5 5L20 7" />
                        </svg>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {concluidoHoje ? (
            <div className="mt-4 flex items-center gap-4 rounded-3xl bg-amarelo-claro p-4">
              <TulipaCrescendo estagio={estagio} className="h-24 w-24 shrink-0" />
              <p>
                <strong>Você concluiu o devocional de hoje!</strong>
                <span className="block text-sm text-apagado">Sua tulipa está em {estagio} de 10. Volte amanhã para ela crescer.</span>
              </p>
            </div>
          ) : (
            <Link href={`/devocional/${atual.slug}?passo=${proximo}`} className="mt-4 flex min-h-14 items-center justify-center rounded-full bg-texto text-lg font-semibold text-fundo">
              {feitosHoje.length ? "Continuar de onde parei" : "Começar o devocional"}
            </Link>
          )}
        </section>
      ) : (
        <p className="rounded-3xl bg-suave p-6 text-center text-apagado">O devocional de hoje ainda não foi publicado. Volte mais tarde!</p>
      )}

      {atual && (
        <section>
          <h2 className="font-titulo text-3xl tracking-wide">Pensamento do dia</h2>
          <p className="mb-3 text-sm text-apagado">Compartilhe com quem você ama.</p>
          <CartaoPensamento arte={atual.arte} versiculo={atual.frase} referencia={atual.frase_autor ?? atual.passagem} pensamento={atual.pensamento} />
        </section>
      )}

      {/* Anteriores */}
      {!!anteriores.length && (
        <section>
          <h2 className="font-titulo text-3xl tracking-wide">Dias anteriores</h2>
          <ul className="mt-3 divide-y divide-linha rounded-2xl border border-linha">
            {anteriores.map((d) => {
              const feitos = prog.passos[d.data]?.length ?? 0;
              return (
                <li key={d.data}>
                  <Link href={`/devocional/${d.slug}`} className="flex items-center gap-3 p-4 hover:bg-suave">
                    <span className="w-14 shrink-0 text-sm text-apagado">
                      {Number(d.data.slice(8))}/{d.data.slice(5, 7)}
                    </span>
                    <span className="flex-1">
                      <strong className="block">{d.titulo}</strong>
                      <span className="text-sm text-apagado">{d.passagem}</span>
                    </span>
                    <span className="text-sm font-semibold text-apagado">{feitos >= 4 ? "✓" : `${feitos}/4`}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
