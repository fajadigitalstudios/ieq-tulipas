"use client";

import { useState, useTransition } from "react";
import { salvarDevocional, type Devocional } from "@/lib/acoes/estudo";
import { versiculosDoCapitulo } from "@/lib/acoes/biblia";
import { botaoForm, campo } from "@/components/ui";

type LivroOpcao = { slug: string; nome: string; caps: number };

const vazio: Devocional = { tema: "", base: "", introducao: "", versiculos: [], aplicacao: "", oracao: "", publico: "eu" };

const IDEIAS = ["A coragem de Davi", "O amor que não desiste", "Fé no meio da tempestade", "Perdão que liberta", "Deus é meu pastor", "Nova criatura em Cristo"];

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
      <section className="rounded-3xl bg-suave p-6">
        <p className="text-sm font-bold uppercase tracking-widest text-apagado">Passo 1</p>
        <label className="mt-1 block font-titulo text-3xl tracking-wide" htmlFor="tema">
          Qual é o tema?
        </label>
        <input id="tema" value={d.tema} onChange={(e) => muda("tema", e.target.value)} required maxLength={160} className={`${campo} mt-3 text-lg`} placeholder="Ex.: A coragem de Davi" />
        <div className="mt-3 flex flex-wrap gap-2">
          {IDEIAS.map((t) => (
            <button key={t} type="button" onClick={() => muda("tema", t)} className="rounded-full border border-linha bg-fundo px-3 py-1 text-sm">
              {t}
            </button>
          ))}
        </div>
        <fieldset className="mt-4">
          <legend className="font-semibold">Para quem é este devocional?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(
              [
                ["eu", "🙋 Para mim"],
                ["outra_pessoa", "🤝 Para evangelizar alguém"],
                ["grupo", "👥 Para pregar a um grupo"],
              ] as const
            ).map(([v, r]) => (
              <label key={v} className="flex cursor-pointer items-center gap-2 rounded-full border border-linha bg-fundo px-4 py-2 has-[:checked]:border-texto has-[:checked]:font-semibold">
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
      <section className="rounded-3xl border border-linha p-6">
        <p className="text-sm font-bold uppercase tracking-widest text-apagado">Passo 2</p>
        <h2 className="font-titulo text-3xl tracking-wide">Escolha os versículos</h2>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="grow text-sm font-semibold">
            Livro
            <select value={livro} onChange={(e) => { setLivro(e.target.value); setCap(1); }} className={`${campo} mt-1`}>
              {livros.map((l) => (
                <option key={l.slug} value={l.slug}>
                  {l.nome}
                </option>
              ))}
            </select>
          </label>
          <label className="w-28 text-sm font-semibold">
            Capítulo
            <input type="number" min={1} max={atual?.caps ?? 150} value={cap} onChange={(e) => setCap(Math.max(1, Math.min(atual?.caps ?? 150, Number(e.target.value) || 1)))} className={`${campo} mt-1`} />
          </label>
          <button type="button" onClick={abrir} className="min-h-12 rounded-full bg-texto px-5 font-semibold text-fundo">
            {carregando ? "Abrindo..." : "Abrir capítulo"}
          </button>
        </div>

        {versos && (
          <div className="mt-4">
            <p className="mb-2 text-sm text-apagado">Toque nos versículos que você quer usar e depois em “Adicionar”.</p>
            <ol className="max-h-80 space-y-1 overflow-y-auto rounded-2xl bg-suave p-3">
              {versos.map(([n, t]) => {
                const on = marcados.includes(n);
                return (
                  <li key={n}>
                    <button type="button" onClick={() => setMarcados((m) => (on ? m.filter((x) => x !== n) : [...m, n]))} className={`w-full rounded-xl p-2 text-left transition ${on ? "bg-amarelo/60 font-semibold" : "hover:bg-fundo"}`}>
                      <sup className="mr-1 font-bold">{n}</sup>
                      {t}
                    </button>
                  </li>
                );
              })}
            </ol>
            <button type="button" disabled={!marcados.length} onClick={adicionar} className="mt-3 min-h-12 rounded-full bg-texto px-5 font-semibold text-fundo disabled:opacity-40">
              + Adicionar {marcados.length || ""} {marcados.length === 1 ? "versículo" : "versículos"}
            </button>
          </div>
        )}
      </section>

      {/* 3. Anotações */}
      <section>
        <p className="text-sm font-bold uppercase tracking-widest text-apagado">Passo 3</p>
        <h2 className="font-titulo text-3xl tracking-wide">Anote sobre cada versículo</h2>
        {!d.versiculos.length ? (
          <p className="mt-3 rounded-2xl border border-dashed border-linha p-6 text-center text-apagado">Os versículos que você adicionar aparecem aqui, prontos para receber suas anotações.</p>
        ) : (
          <ol className="mt-3 space-y-4">
            {d.versiculos.map((v, i) => (
              <li key={`${v.ref}-${i}`} className="rounded-2xl border border-linha p-5">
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
      <section className="rounded-3xl bg-suave p-6">
        <p className="text-sm font-bold uppercase tracking-widest text-apagado">Passo 4</p>
        <label className="mt-1 block font-semibold">
          Aplicação: o que fazer com isso hoje?
          <textarea value={d.aplicacao} onChange={(e) => muda("aplicacao", e.target.value)} rows={3} className={`${campo} mt-1`} />
        </label>
        <label className="mt-4 block font-semibold">
          Oração final
          <textarea value={d.oracao} onChange={(e) => muda("oracao", e.target.value)} rows={3} className={`${campo} mt-1`} placeholder="Senhor, ..." />
        </label>
      </section>

      <div className="sticky bottom-4 z-10 flex justify-end">
        <button className={`${botaoForm} shadow-xl`}>💾 Salvar devocional</button>
      </div>
      <p className="text-xs text-apagado">Textos bíblicos: Bíblia Livre (BLIVRE), licença Creative Commons Atribuição 3.0 Brasil.</p>
    </form>
  );
}
