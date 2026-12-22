"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { salvarDevocional, type Devocional } from "@/lib/acoes/estudo";
import { versiculosDoCapitulo } from "@/lib/acoes/biblia";
import { botaoForm, campo } from "@/components/ui";

type LivroOpcao = { slug: string; nome: string; caps: number };

const vazio: Devocional = { tema: "", base: "", introducao: "", versiculos: [], aplicacao: "", oracao: "", publico: "eu" };

/** Cabeçalho de cada passo, com número (vira ✓ quando o passo está feito). */
function Passo({ n, titulo, feito, id }: { n: number; titulo: string; feito?: boolean; id?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold ${feito ? "bg-amarelo text-zinc-900" : "bg-texto text-fundo"}`} aria-hidden>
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
 * Montador de devocional: perguntas simples → Bíblia sempre aberta (tocar no versículo já adiciona)
 * → anotação em cada um → aplicação e oração. Salva na conta e gera PDF pela página de impressão.
 */
export function EditorDevocional({
  id,
  inicial,
  livros,
  sugeridos,
}: {
  id?: string;
  inicial?: Partial<Devocional>;
  livros: LivroOpcao[];
  /** Versículos recomendados para o tema escolhido (tocar adiciona). */
  sugeridos?: { ref: string; texto: string }[];
}) {
  const [d, setD] = useState<Devocional>({ ...vazio, ...inicial, versiculos: inicial?.versiculos ?? [] });
  const [livro, setLivro] = useState("salmos");
  const [cap, setCap] = useState(23);
  const [versos, setVersos] = useState<[number, string][] | null>(null);
  const [nomeLivro, setNomeLivro] = useState("");
  const [grade, setGrade] = useState(false);
  const [carregando, iniciar] = useTransition();
  const atual = livros.find((l) => l.slug === livro);
  const muda = <K extends keyof Devocional>(k: K, v: Devocional[K]) => setD((s) => ({ ...s, [k]: v }));

  const carregar = useCallback((slug: string, n: number) => {
    setLivro(slug);
    setCap(n);
    setGrade(false);
    iniciar(async () => {
      const r = await versiculosDoCapitulo(slug, n);
      setVersos(r?.versos ?? []);
      setNomeLivro(r?.livro ?? "");
    });
  }, []);

  // A Bíblia já abre num capítulo, sem precisar apertar nada
  const abriu = useRef(false);
  useEffect(() => {
    if (abriu.current) return;
    abriu.current = true;
    iniciar(async () => {
      const r = await versiculosDoCapitulo("salmos", 23);
      setVersos(r?.versos ?? []);
      setNomeLivro(r?.livro ?? "");
    });
  }, []);

  const prefixo = `${nomeLivro} ${cap}:`;
  /** Versículos deste capítulo que já estão no devocional. */
  const usados = new Set<number>();
  for (const v of d.versiculos) {
    if (!v.ref.startsWith(prefixo)) continue;
    const [a, b] = v.ref.slice(prefixo.length).split("-").map(Number);
    for (let n = a; n <= (b || a); n++) usados.add(n);
  }

  /** Tocar no versículo: adiciona na hora (junta com o anterior se for seguido); tocar de novo tira. */
  const tocar = (n: number, texto: string) =>
    setD((s) => {
      const lista = [...s.versiculos];
      const i = lista.findIndex((v) => {
        if (!v.ref.startsWith(prefixo)) return false;
        const [a, b] = v.ref.slice(prefixo.length).split("-").map(Number);
        return n >= a && n <= (b || a);
      });
      if (i >= 0) {
        // Tira só o versículo tocado (se era um trecho, sobra o resto)
        const [a, b] = lista[i].ref.slice(prefixo.length).split("-").map(Number);
        const fim = b || a;
        const resto = [];
        for (let k = a; k <= fim; k++) if (k !== n) resto.push(k);
        const blocos: number[][] = [];
        for (const k of resto) {
          const g = blocos.at(-1);
          if (g && k === g.at(-1)! + 1) g.push(k);
          else blocos.push([k]);
        }
        const novos = blocos.map((g, j) => ({
          ref: `${prefixo}${g[0]}${g.length > 1 ? `-${g.at(-1)}` : ""}`,
          texto: g.map((k) => versos?.find((v) => v[0] === k)?.[1] ?? "").join(" "),
          nota: j === 0 ? lista[i].nota : "",
        }));
        lista.splice(i, 1, ...novos);
        return { ...s, versiculos: lista };
      }
      const ultimo = lista.at(-1);
      if (ultimo?.ref.startsWith(prefixo)) {
        const [a, b] = ultimo.ref.slice(prefixo.length).split("-").map(Number);
        if (n === (b || a) + 1) {
          lista[lista.length - 1] = { ...ultimo, ref: `${prefixo}${a}-${n}`, texto: `${ultimo.texto} ${texto}` };
          return { ...s, versiculos: lista };
        }
      }
      return { ...s, versiculos: [...lista, { ref: `${prefixo}${n}`, texto, nota: "" }] };
    });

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

      {/* 1. Perguntas */}
      <section className="-mx-5 bg-suave p-5 sm:mx-0 sm:rounded-3xl sm:p-6">
        <Passo n={1} titulo="O que você quer dizer?" feito={!!d.tema.trim()} id="tema" />
        <p className="mt-2 text-sm text-apagado">Escreva com suas palavras, numa frase. Esse vai ser o título.</p>
        <input id="tema" value={d.tema} onChange={(e) => muda("tema", e.target.value)} required maxLength={160} className={`${campo} mt-3 text-lg`} placeholder="Ex.: Deus cuida de mim mesmo quando tenho medo" />
        <fieldset className="mt-5">
          <legend className="font-semibold">Para quem é este devocional?</legend>
          <div className="mt-2 grid gap-2 sm:flex sm:flex-wrap">
            {(
              [
                ["eu", "Para mim"],
                ["outra_pessoa", "Para evangelizar alguém"],
                ["grupo", "Para pregar a um grupo"],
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
          Por que esse assunto está no seu coração? (opcional)
          <textarea value={d.introducao} onChange={(e) => muda("introducao", e.target.value)} rows={3} className={`${campo} mt-1`} placeholder="Conte o que aconteceu ou o que você sentiu. Isso vira a introdução." />
        </label>
      </section>

      {/* 2. Versículos: Bíblia sempre aberta */}
      <section className="rounded-3xl border border-linha p-4 sm:p-6">
        <Passo n={2} titulo="Escolha os versículos" feito={d.versiculos.length > 0} />
        <p className="mt-2 text-sm text-apagado">Toque no versículo e ele já entra no seu devocional. Tocou errado? Toque de novo para tirar.</p>
        {!!sugeridos?.length && (
          <div className="mt-4 rounded-2xl bg-amarelo-claro p-3">
            <p className="text-sm font-bold">Versículos recomendados para o seu tema</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {sugeridos.map((s) => {
                const ja = d.versiculos.some((v) => v.ref === s.ref);
                return (
                  <li key={s.ref}>
                    <button
                      type="button"
                      aria-pressed={ja}
                      onClick={() => setD((x) => (ja ? { ...x, versiculos: x.versiculos.filter((v) => v.ref !== s.ref) } : { ...x, versiculos: [...x.versiculos, { ref: s.ref, texto: s.texto, nota: "" }] }))}
                      className={`min-h-9 rounded-full border px-3 text-sm font-semibold ${ja ? "border-texto bg-texto text-fundo" : "border-linha bg-fundo"}`}
                    >
                      {ja ? "✓ " : "+ "}
                      {s.ref}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <div className="mt-4 grid grid-cols-[1fr_auto] items-end gap-2">
          <label className="text-sm font-semibold">
            Livro
            <select value={livro} onChange={(e) => carregar(e.target.value, 1)} className={`${campo} mt-1`}>
              {livros.map((l) => (
                <option key={l.slug} value={l.slug}>
                  {l.nome}
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={() => setGrade((g) => !g)} aria-expanded={grade} className="min-h-12 rounded-xl border border-linha bg-fundo px-4 font-semibold">
            Capítulo {cap} ▾
          </button>
        </div>
        {grade && (
          <div className="mt-2 grid max-h-64 grid-cols-6 gap-1.5 overflow-y-auto rounded-2xl bg-suave p-2 sm:grid-cols-10" role="listbox" aria-label="Capítulos">
            {Array.from({ length: atual?.caps ?? 1 }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                role="option"
                aria-selected={n === cap}
                onClick={() => carregar(livro, n)}
                className={`aspect-square rounded-xl text-sm font-bold ${n === cap ? "bg-texto text-fundo" : "bg-fundo hover:bg-amarelo-claro"}`}
              >
                {n}
              </button>
            ))}
          </div>
        )}

        <div className="relative mt-3 overflow-hidden rounded-2xl bg-suave">
          <p className="border-b border-linha px-4 py-2 text-sm font-bold">
            {nomeLivro || atual?.nome} {cap}
            {carregando && <span className="ml-2 font-normal text-apagado">abrindo...</span>}
          </p>
          <ol className={`max-h-[28rem] space-y-1 overflow-y-auto overscroll-contain p-2 sm:p-3 ${carregando ? "opacity-50" : ""}`}>
            {versos?.map(([n, t]) => {
              const on = usados.has(n);
              return (
                <li key={n}>
                  <button type="button" aria-pressed={on} onClick={() => tocar(n, t)} className={`flex w-full gap-2 rounded-xl p-2.5 text-left transition ${on ? "bg-amarelo font-semibold" : "hover:bg-fundo"}`}>
                    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs ${on ? "border-texto bg-texto text-fundo" : "border-zinc-400 bg-fundo"}`} aria-hidden>
                      {on ? "✓" : "+"}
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
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" disabled={cap <= 1} onClick={() => carregar(livro, cap - 1)} className="min-h-11 rounded-full border border-linha font-semibold disabled:opacity-40">
            ← Capítulo {cap - 1 || ""}
          </button>
          <button type="button" disabled={cap >= (atual?.caps ?? 1)} onClick={() => carregar(livro, cap + 1)} className="min-h-11 rounded-full border border-linha font-semibold disabled:opacity-40">
            Capítulo {cap + 1} →
          </button>
        </div>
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
                    <button type="button" onClick={() => setD((s) => ({ ...s, versiculos: s.versiculos.filter((_, k) => k !== i) }))} aria-label="Remover" className="size-9 rounded-full border border-linha text-vermelho">✕</button>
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
          {d.versiculos.length ? `${d.versiculos.length} ${d.versiculos.length === 1 ? "versículo" : "versículos"}` : "Ainda sem versículos"}
        </span>
        <button className={`${botaoForm} shrink-0`}>Salvar</button>
      </div>
      <p className="text-xs text-apagado">Textos bíblicos: Bíblia Livre (BLIVRE), licença Creative Commons Atribuição 3.0 Brasil.</p>
    </form>
  );
}
