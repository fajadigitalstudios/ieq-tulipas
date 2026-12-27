"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { igreja } from "@/config/igreja";
import { Icone } from "@/components/icone";

export type PessoaAnuario = { id: string; nome: string; cargos: string[]; frase: string | null; foto: string | null };

const POR_PAGINA = 4;

function Retrato({ p }: { p: PessoaAnuario }) {
  return (
    <li className="min-w-0 text-center last:odd:col-span-2 last:odd:mx-auto last:odd:w-[calc(50%-0.5rem)]">
      <div className="relative mx-auto aspect-[4/5] w-full max-w-44 overflow-hidden border-4 border-white bg-[#8f9aa3] shadow-[0_1px_4px_rgba(28,25,22,.35)]">
        {p.foto ? <Image src={p.foto} alt={p.nome} fill sizes="176px" className="object-cover object-top" /> : <Icone nome="usuario" className="absolute inset-x-0 bottom-0 mx-auto h-4/5 w-4/5 text-white/70" />}
      </div>
      <p className="notranslate mt-2 font-titulo text-2xl leading-none tracking-wide [overflow-wrap:anywhere]" translate="no">
        {p.nome}
      </p>
      <ul className="mt-1 text-sm leading-snug">
        {p.cargos.slice(0, 5).map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      {p.frase && <p className="mt-1 font-(family-name:--font-caveat) text-xl leading-tight text-[#8a1c1c]">“{p.frase}”</p>}
    </li>
  );
}

function Pagina({ pessoas, numero }: { pessoas: PessoaAnuario[]; numero: number }) {
  return (
    <div className="flex flex-col p-4 sm:p-7">
      <ul className="grid flex-1 grid-cols-2 content-start gap-x-4 gap-y-6">
        {pessoas.map((p) => (
          <Retrato key={p.id} p={p} />
        ))}
      </ul>
      {!pessoas.length && <p className="m-auto max-w-56 text-center font-(family-name:--font-caveat) text-2xl leading-tight">Aqui entram as fotos dos nossos líderes.</p>}
      <p className="mt-5 text-center text-xs text-zinc-600">{numero}</p>
    </div>
  );
}

/** Anuário de formatura: a capa abre ao toque e uma folha vira a cada troca de página. */
export function Anuario({ pessoas, ano }: { pessoas: PessoaAnuario[]; ano: number }) {
  const [aberto, setAberto] = useState(false);
  const [folha, setFolha] = useState(0);
  const [virando, setVirando] = useState<"frente" | "volta" | null>(null);
  const livro = useRef<HTMLDivElement>(null);
  const capa = useRef<HTMLButtonElement>(null);
  const jaAbriu = useRef(false);
  const folhas = Math.max(1, Math.ceil(pessoas.length / (POR_PAGINA * 2)));
  const daPagina = (n: number) => pessoas.slice(n * POR_PAGINA, (n + 1) * POR_PAGINA);

  // O foco acompanha: ao abrir vai para as páginas, ao fechar volta para a capa
  useEffect(() => {
    if (aberto) {
      jaAbriu.current = true;
      livro.current?.focus({ preventScroll: true });
    } else if (jaAbriu.current) capa.current?.focus({ preventScroll: true });
  }, [aberto]);

  const ir = (n: number) => {
    setVirando(n > folha ? "frente" : "volta");
    setFolha(n);
    livro.current?.scrollIntoView({ block: "start" });
  };

  return (
    <div className="anuario" data-aberto={aberto}>
      <div className="anuario-livro">
        <div ref={livro} tabIndex={-1} inert={!aberto} role="group" aria-label={`Anuário, páginas ${folha * 2 + 1} e ${folha * 2 + 2}`} className="anuario-paginas scroll-mt-24 bg-[#fbf8f0] text-zinc-900 outline-none">
          <Pagina pessoas={daPagina(folha * 2)} numero={folha * 2 + 1} />
          <Pagina pessoas={daPagina(folha * 2 + 1)} numero={folha * 2 + 2} />
          {virando && <span key={`${folha}-${virando}`} className="anuario-folha" data-lado={virando} aria-hidden />}
        </div>
        <button ref={capa} type="button" onClick={() => setAberto(true)} inert={aberto} className="anuario-capa flex flex-col items-center justify-between bg-zinc-900 px-6 py-10 text-center text-amarelo">
          <span className="faixa-quadrantes absolute inset-y-0 left-0 w-2" aria-hidden />
          <Image src={igreja.marca.simboloBranco} alt="" width={940} height={667} sizes="120px" className="h-20 w-auto" />
          <span>
            <span className="block font-titulo text-6xl leading-[0.9] tracking-wide sm:text-7xl">Nossos líderes</span>
            <span className="mt-3 block font-titulo text-4xl leading-none tracking-wide text-white">{ano}</span>
          </span>
          <span className="inline-flex min-h-12 items-center rounded-full bg-amarelo px-6 font-bold text-zinc-900">Abrir o anuário</span>
        </button>
      </div>

      {aberto && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {folhas > 1 && (
            <button type="button" disabled={!folha} onClick={() => ir(folha - 1)} className="min-h-12 rounded-full bg-suave px-5 font-bold hover:bg-linha disabled:opacity-40">
              Voltar página
            </button>
          )}
          {folhas > 1 && (
            <button type="button" disabled={folha === folhas - 1} onClick={() => ir(folha + 1)} className="min-h-12 rounded-full bg-texto px-5 font-bold text-fundo disabled:opacity-40">
              Virar página
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setAberto(false);
              setFolha(0);
              setVirando(null);
            }}
            className="min-h-12 rounded-full border-2 border-texto px-5 font-bold"
          >
            Fechar
          </button>
        </div>
      )}
    </div>
  );
}
