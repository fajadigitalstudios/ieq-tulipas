"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { marcarBoasVindas } from "@/lib/acoes/boas-vindas";
import { SeloComunidade } from "@/components/selo-comunidade";

export function JanelaBoasVindas({ nome }: { nome: string }) {
  const [aberta, setAberta] = useState(true);
  const botao = useRef<HTMLButtonElement>(null);

  const fechar = () => {
    setAberta(false);
    void marcarBoasVindas();
  };

  useEffect(() => {
    botao.current?.focus();
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  if (!aberta) return null;
  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/60 p-3 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="bv-titulo" onClick={fechar}>
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-fundo text-texto shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="relative h-40 bg-texto sm:h-48">
          <Image src="/pastor/casal-pastoral.webp" alt="Pr. Markinhos e Pra. Milena" fill sizes="448px" className="object-cover object-top opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-t from-texto via-texto/30 to-transparent" />
          <SeloComunidade tamanho={78} className="absolute right-4 top-4 text-amarelo drop-shadow" />
          <p className="absolute bottom-3 left-5 text-xs font-bold uppercase tracking-[0.25em] text-amarelo">Bem-vindo à família</p>
        </div>
        <div className="faixa-quadrantes h-1.5" />
        <div className="p-6">
          <h2 id="bv-titulo" className="font-titulo text-4xl leading-none tracking-wide">
            {nome ? `${nome}, é uma honra` : "É uma honra"} ter você na nossa família!
          </h2>
          <p className="mt-3 leading-relaxed">
            Obrigado por fazer parte da <strong>IEQ Tulipas</strong>. Aqui é uma comunidade, uma igreja feliz, gente que caminha junto, ora junto e cresce junto.
          </p>
          <p className="mt-2 font-semibold">Vamos pra cima, sempre! Conte com a gente.</p>
          <p className="mt-1 text-sm text-apagado">Com carinho, Pr. Markinhos e Pra. Milena</p>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <button ref={botao} type="button" onClick={fechar} className="min-h-12 rounded-full bg-amarelo px-5 font-semibold text-texto sm:col-span-2">
              Amém, vamos juntos!
            </button>
            <Link href="/sou-novo" onClick={fechar} className="flex min-h-11 items-center justify-center rounded-full border border-linha px-4 text-sm font-semibold">
              Sou novo aqui
            </Link>
            <Link href="/igreja/grupos" onClick={fechar} className="flex min-h-11 items-center justify-center rounded-full border border-linha px-4 text-sm font-semibold">
              Conhecer os grupos
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
