"use client";

import { useState, useTransition } from "react";
import { salvarDevocional, type Devocional } from "@/lib/acoes/estudo";
import { versiculosDoCapitulo } from "@/lib/acoes/biblia";
import { botaoForm, campo } from "@/components/ui";

type LivroOpcao = { slug: string; nome: string; caps: number };

const vazio: Devocional = { tema: "", base: "", introducao: "", versiculos: [], aplicacao: "", oracao: "", publico: "eu" };

const IDEIAS = ["A coragem de Davi", "O amor que não desiste", "Fé no meio da tempestade", "Perdão que liberta", "Deus é meu pastor", "Nova criatura em Cristo"];

/** Cabeçalho de cada passo, com número (vira ✓ quando o passo está feito). */
function Passo({ n, titulo, feito, id }: { n: number; titulo: string; feito?: boolean; id?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold ${feito ? "bg-emerald-600 text-white" : "bg-texto text-fundo"}`} aria-hidden>
        {feito ? "✓" : n}
      </span>
      {id ? (
        <label htmlFor={id} className="font-titulo text-3xl leading-none tracking-wide">
          {titulo}
        </label>
      ) : (
        <h2 className="font-titulo text-3xl leading-none tracking-wide">{titulo}</h2>
      )}
      <span className="sr-only">Passo {n}</span>
    </div>
  );
}

/**
 * Montador de devocional: tema → versículos escolhidos na Bíblia → anotação em cada um
 * → aplicação e oração. Salva na conta e gera PDF pela página de impressão.
 */
export function EditorDevocional({ id, inicial, livros }: { id?: string; inicial?: Partial<Devocional>; livros: LivroOpcao[] }) {
  const [d, setD] = useState<Devocional>({ ...vazio, ...inicial, versiculos: inicial?.versiculos ?? [] });
  const [livro, setLivro] = useState("salmos");
  const [cap, setCap] = useState(23);
  const [versos, setVersos] = useState<[number, string][] | null>(null);
  const [nomeLivro, setNomeLivro] = useState("");
  const [marcados, setMarcados] = useState<number[]>([]);
  const [carregando, iniciar] = useTransition();
  const atual = livros.find((l) => l.slug === livro);
  const muda = <K extends keyof Devocional>(k: K, v: Devocional[K]) => setD((s) => ({ ...s, [k]: v }));

  const abrir = () =>
    iniciar(async () => {
      const r = await versiculosDoCapitulo(livro, cap);
      setVersos(r?.versos ?? []);
      setNomeLivro(r?.livro ?? "");
      setMarcados([]);
    });

  const adicionar = () => {
    if (!versos || !marcados.length) return;
    const lista = [...marcados].sort((a, b) => a - b);
    // Agrupa versículos seguidos numa referência só (ex.: Salmos 23:1-3)
    const grupos: number[][] = [];
    for (const n of lista) {
      const g = grupos.at(-1);
      if (g && n === g.at(-1)! + 1) g.push(n);
      else grupos.push([n]);
    }
    const novos = grupos.map((g) => ({
      ref: `${nomeLivro} ${cap}:${g[0]}${g.length > 1 ? `-${g.at(-1)}` : ""}`,
      texto: g.map((n) => versos.find((v) => v[0] === n)?.[1] ?? "").join(" "),
      nota: "",
    }));
    setD((s) => ({ ...s, versiculos: [...s.versiculos, ...novos] }));
    setMarcados([]);
  };

  const mover = (i: number, dir: -1 | 1) =>
    setD((s) => {
      const v = [...s.versiculos];
      const j = i + dir;
      if (j < 0 || j >= v.length) return s;
      [v[i], v[j]] = [v[j], v[i]];
      return { ...s, versiculos: v };
    });

  return (
    <form action={salvarDevocional} className="space-y-8">
      {id && <input type="hidden" name="id" value={id} />}
      <input type="hidden" name="dados" value={JSON.stringify(d)} />

      {/* 1. Tema */}
      <section className="-mx-5 bg-suave p-5 sm:mx-0 sm:rounded-3xl sm:p-6">
        <Passo n={1} titulo="Qual é o tema?" feito={!!d.tema.trim()} id="tema" />
        <input id="tema" value={d.tema} onChange={(e) => muda("tema", e.target.value)} required maxLength={160} className={`${campo} mt-4 text-lg`} placeholder="Ex.: A coragem de Davi" />
        <p className="mt-3 text-xs font-semibold text-apagado">💡 Ideias: toque para usar</p>
        <div className="-mx-5 mt-1.5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {IDEIAS.map((t) => (
            <button key={t} type="button" onClick={() => muda("tema", t)} className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm ${d.tema === t ? "border-texto bg-texto text-fundo" : "border-linha bg-fundo"}`}>
              {t}
            </button>
          ))}
        </div>
        <fieldset className="mt-5">
          <legend className="font-semibold">Para quem é este devocional?</legend>
          <div className="mt-2 grid gap-2 sm:flex sm:flex-wrap">
            {(
              [
                ["eu", "🙋 Para mim"],
                ["outra_pessoa", "🤝 Para evangelizar alguém"],
                ["grupo", "👥 Para pregar a um grupo"],
              ] as const
            ).map(([v, r]) => (
              <label key={v} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-linha bg-fundo px-4 py-2 has-[:checked]:border-texto has-[:checked]:bg-amarelo has-[:checked]:font-semibold">
                <input type="radio" name="publico_radio" checked={d.publico === v} onChange={() => muda("publico", v)} className="sr-only" />
                {r}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="mt-4 block font-semibold">
          Introdução (opcional)
          <textarea value={d.introducao} onChange={(e) => muda("introducao", e.target.value)} rows={3} className={`${campo} mt-1`} placeholder="Como você vai abrir o assunto?" />
        </label>
      </section>

      {/* 2. Versículos */}
      <section className="rounded-3xl border border-linha p-4 sm:p-6">
        <Passo n={2} titulo="Escolha os versículos" feito={d.versiculos.length > 0} />
        <div className="mt-4 grid grid-cols-[1fr_6rem] items-end gap-2 sm:flex sm:flex-wrap">
          <label className="text-sm font-semibold sm:grow">
            Livro
            <select value={livro} onChange={(e) => { setLivro(e.target.value); setCap(1); }} className={`${campo} mt-1`}>
              {livros.map((l) => (
                <option key={l.slug} value={l.slug}>
                  {l.nome}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold sm:w-28">
            Capítulo
            <input type="number" inputMode="numeric" min={1} max={atual?.caps ?? 150} value={cap} onChange={(e) => setCap(Math.max(1, Math.min(atual?.caps ?? 150, Number(e.target.value) || 1)))} className={`${campo} mt-1`} />
          </label>
          <button type="button" onClick={abrir} className="col-span-2 min-h-12 rounded-full bg-texto px-5 font-semibold text-fundo">
            {carregando ? "Abrindo..." : "📖 Abrir capítulo"}
          </button>
        </div>

        {versos && (
          <div className="mt-4">
            <p className="mb-2 text-sm text-apagado">Toque nos versículos que você quer usar e depois em “Adicionar”.</p>
            <div className="relative overflow-hidden rounded-2xl bg-suave">
              <ol className="max-h-96 space-y-1 overflow-y-auto overscroll-contain p-2 pb-20 sm:p-3 sm:pb-20">
                {versos.map(([n, t]) => {
                  const on = marcados.includes(n);
                  return (
                    <li key={n}>
                      <button type="button" aria-pressed={on} onClick={() => setMarcados((m) => (on ? m.filter((x) => x !== n) : [...m, n]))} className={`flex w-full gap-2 rounded-xl p-2.5 text-left transition ${on ? "bg-amarelo font-semibold" : "hover:bg-fundo"}`}>
                        <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs ${on ? "border-texto bg-texto text-fundo" : "border-zinc-400 bg-fundo"}`} aria-hidden>
                          {on ? "✓" : ""}
                        </span>
                        <span>
                          <sup className="mr-1 font-bold">{n}</sup>
                          {t}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-suave via-suave to-transparent p-3 pt-8">
                <button type="button" disabled={!marcados.length} onClick={adicionar} className="min-h-12 w-full rounded-full bg-texto px-5 font-semibold text-fundo shadow-lg disabled:opacity-40">
                  {marcados.length ? `+ Adicionar ${marcados.length} ${marcados.length === 1 ? "versículo" : "versículos"}` : "Toque nos versículos acima"}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. Anotações */}
      <section>
        <Passo n={3} titulo="Anote cada versículo" feito={d.versiculos.length > 0 && d.versiculos.every((v) => v.nota.trim())} />
        {!d.versiculos.length ? (
          <p className="mt-3 rounded-2xl border border-dashed border-linha p-6 text-center text-apagado">Os versículos que você adicionar aparecem aqui, prontos para receber suas anotações.</p>
        ) : (
          <ol className="mt-3 space-y-4">
            {d.versiculos.map((v, i) => (
              <li key={`${v.ref}-${i}`} className="rounded-2xl border border-linha p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-bold">
                    {i + 1}. {v.ref}
                  </p>
                  <div className="flex shrink-0 gap-1 text-sm">
                    <button type="button" onClick={() => mover(i, -1)} aria-label="Subir" className="size-9 rounded-full border border-linha">↑</button>
                    <button type="button" onClick={() => mover(i, 1)} aria-label="Descer" className="size-9 rounded-full border border-linha">↓</button>
                    <button type="button" onClick={() => setD((s) => ({ ...s, versiculos: s.versiculos.filter((_, k) => k !== i) }))} aria-label="Remover" className="size-9 rounded-full border border-linha text-red-700">✕</button>
                  </div>
                </div>
                <blockquote className="mt-2 border-l-4 border-amarelo pl-3 italic">{v.texto}</blockquote>
                <textarea
                  value={v.nota}
                  onChange={(e) => setD((s) => ({ ...s, versiculos: s.versiculos.map((x, k) => (k === i ? { ...x, nota: e.target.value } : x)) }))}
                  rows={3}
                  className={`${campo} mt-3`}
                  placeholder="O que este versículo ensina? Como explicar? Uma história ou exemplo..."
                  aria-label={`Anotação sobre ${v.ref}`}
                />
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* 4. Fechamento */}
      <section className="-mx-5 bg-suave p-5 sm:mx-0 sm:rounded-3xl sm:p-6">
        <Passo n={4} titulo="Para fechar" feito={!!d.aplicacao?.trim() && !!d.oracao?.trim()} />
        <label className="mt-4 block font-semibold">
          Aplicação: o que fazer com isso hoje?
          <textarea value={d.aplicacao} onChange={(e) => muda("aplicacao", e.target.value)} rows={3} className={`${campo} mt-1`} />
        </label>
        <label className="mt-4 block font-semibold">
          Oração final
          <textarea value={d.oracao} onChange={(e) => muda("oracao", e.target.value)} rows={3} className={`${campo} mt-1`} placeholder="Senhor, ..." />
        </label>
      </section>

      <div className="sticky bottom-20 z-10 -mx-2 flex items-center gap-3 rounded-full border border-linha bg-fundo/95 p-2 pl-4 shadow-xl backdrop-blur md:bottom-4">
        <span className="min-w-0 flex-1 truncate text-sm text-apagado">
          {d.versiculos.length ? `📖 ${d.versiculos.length} ${d.versiculos.length === 1 ? "versículo" : "versículos"}` : "Ainda sem versículos"}
        </span>
        <button className={`${botaoForm} shrink-0`}>💾 Salvar</button>
      </div>
      <p className="text-xs text-apagado">Textos bíblicos: Bíblia Livre (BLIVRE), licença Creative Commons Atribuição 3.0 Brasil.</p>
    </form>
  );
}
