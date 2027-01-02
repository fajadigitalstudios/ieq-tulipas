"use client";

import { useEffect, useState, useTransition } from "react";
import { versiculosDoCapitulo } from "@/lib/acoes/biblia";
import { campo } from "@/components/ui";

export type LivroOpcao = { slug: string; nome: string; caps: number };

/** Abre a Bíblia ali mesmo: livro → capítulo → toque no primeiro e no último versículo. */
export function EscolherPassagem({ livros, aoEscolher }: { livros: LivroOpcao[]; aoEscolher: (ref: string) => void }) {
  const [livro, setLivro] = useState(livros[0]);
  const [cap, setCap] = useState<number | null>(null);
  const [versos, setVersos] = useState<[number, string][]>([]);
  const [trecho, setTrecho] = useState<[number, number] | null>(null);
  const [carregando, iniciar] = useTransition();

  useEffect(() => {
    if (!cap) return;
    let vale = true;
    iniciar(async () => {
      const r = await versiculosDoCapitulo(livro.slug, cap);
      if (vale) setVersos(r?.versos ?? []);
    });
    return () => {
      vale = false;
    };
  }, [livro, cap]);

  const abrir = (n: number | null) => {
    setVersos([]);
    setTrecho(null);
    setCap(n);
  };
  const tocar = (n: number) => setTrecho((t) => (t && t[0] === t[1] && n > t[0] ? [t[0], n] : t && t[0] === t[1] && n === t[0] ? null : [n, n]));
  const ref = cap ? `${livro.nome} ${cap}${trecho ? `:${trecho[0]}${trecho[1] > trecho[0] ? `-${trecho[1]}` : ""}` : ""}` : "";

  return (
    <div className="rounded-2xl border-2 border-texto p-3">
      <label className="block text-sm font-semibold">
        1. Livro
        <select
          value={livro.slug}
          onChange={(e) => {
            setLivro(livros.find((l) => l.slug === e.target.value)!);
            abrir(null);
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
      {!cap ? (
        <>
          <p className="mt-3 text-sm font-semibold">2. Capítulo</p>
          <div className="mt-1 grid max-h-64 grid-cols-6 gap-1.5 overflow-y-auto rounded-2xl bg-suave p-2 sm:grid-cols-10">
            {Array.from({ length: livro.caps }, (_, i) => i + 1).map((n) => (
              <button key={n} type="button" aria-label={`Capítulo ${n}`} onClick={() => abrir(n)} className="aspect-square rounded-xl bg-fundo font-bold hover:bg-amarelo-claro">
                {n}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">3. Toque no primeiro versículo e depois no último</p>
            <button type="button" onClick={() => abrir(null)} className="min-h-11 shrink-0 rounded-full border border-linha px-4 text-sm font-semibold">
              Outro capítulo
            </button>
          </div>
          {carregando && <p className="p-3 text-sm text-apagado">Abrindo...</p>}
          {!carregando && !versos.length && <p className="p-3 text-sm text-apagado">O texto não abriu. Dá para usar o capítulo inteiro ou escrever a passagem.</p>}
          <ol className="mt-2 max-h-80 space-y-1 overflow-y-auto overscroll-contain rounded-2xl bg-suave p-2">
            {versos.map(([n, t]) => {
              const on = !!trecho && n >= trecho[0] && n <= trecho[1];
              return (
                <li key={n}>
                  <button type="button" aria-pressed={on} onClick={() => tocar(n)} className={`w-full rounded-xl p-2.5 text-left ${on ? "bg-amarelo font-semibold text-zinc-900" : "hover:bg-fundo"}`}>
                    <strong className="mr-1.5">{n}</strong>
                    {t}
                  </button>
                </li>
              );
            })}
          </ol>
          <button type="button" onClick={() => aoEscolher(ref)} className="mt-3 min-h-12 w-full rounded-full bg-texto px-5 font-semibold text-fundo">
            Usar {ref}
            {!trecho && " inteiro"}
          </button>
        </>
      )}
    </div>
  );
}

/** Campo de passagem do painel: dá para escolher na Bíblia ou escrever. */
export function CampoPassagem({ nome, rotulo, valor, ajuda, obrigatorio, livros }: { nome: string; rotulo: string; valor: string; ajuda?: string; obrigatorio?: boolean; livros: LivroOpcao[] }) {
  const [v, setV] = useState(valor);
  const [aberto, setAberto] = useState(false);
  return (
    <div>
      <label htmlFor={`campo-${nome}`} className="mb-1 block text-sm font-semibold">
        {rotulo}
        {obrigatorio && <span className="text-red-700"> *</span>}
      </label>
      <div className="flex flex-wrap gap-2">
        <input id={`campo-${nome}`} name={nome} value={v} onChange={(e) => setV(e.target.value)} required={obrigatorio} placeholder="Ex.: Salmos 23:1-6" className={`${campo} min-w-0 flex-1 basis-44`} />
        <button type="button" aria-expanded={aberto} onClick={() => setAberto((a) => !a)} className="min-h-12 flex-auto rounded-full bg-amarelo px-5 font-semibold text-zinc-900 sm:flex-none">
          {aberto ? "Fechar a Bíblia" : "Escolher na Bíblia"}
        </button>
      </div>
      {ajuda && <span className="mt-1 block text-xs text-apagado">{ajuda}</span>}
      {aberto && (
        <div className="mt-2">
          <EscolherPassagem
            livros={livros}
            aoEscolher={(r) => {
              setV(r);
              setAberto(false);
            }}
          />
        </div>
      )}
    </div>
  );
}
