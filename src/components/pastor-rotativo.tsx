"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Foto = { src: string; w: number; h: number };

/**
 * Fotos recortadas do pastor trocando sozinhas (com transição suave).
 * Para no passar do mouse e respeita quem pediu "menos movimento" no aparelho.
 */
export function PastorRotativo({ fotos, nome, funcao, className = "" }: { fotos: readonly Foto[]; nome: string; funcao: string; className?: string }) {
  const [atual, setAtual] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    if (pausado || fotos.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setAtual((i) => (i + 1) % fotos.length), 5000);
    return () => window.clearInterval(t);
  }, [pausado, fotos.length]);

  return (
    <div className={`relative ${className}`} onMouseEnter={() => setPausado(true)} onMouseLeave={() => setPausado(false)}>
      {/* Brilho atrás do pastor */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[15%] rounded-t-full bg-[radial-gradient(ellipse_at_center,rgba(242,183,5,0.45),transparent_68%)]" aria-hidden />

      <div className="absolute inset-0">
        {fotos.map((f, i) => (
          <Image
            key={f.src}
            src={f.src}
            alt={i === atual ? nome : ""}
            aria-hidden={i !== atual}
            width={f.w}
            height={f.h}
            priority={i === 0}
            sizes="(min-width: 768px) 460px, 90vw"
            className={`absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 object-contain object-bottom drop-shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-[opacity,transform] duration-1000 ease-out ${
              i === atual ? "opacity-100 scale-100" : "opacity-0 scale-[1.03]"
            }`}
          />
        ))}
      </div>

      {/* No celular a foto “flutua”: o corte da cintura some num degradê */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-texto to-transparent md:h-[12%]" aria-hidden />

      {/* Nome do pastor */}
      <div className="absolute bottom-4 left-0 z-10 rounded-2xl bg-texto/85 px-4 py-2.5 shadow-lg ring-1 ring-white/10 backdrop-blur sm:bottom-6">
        <p className="notranslate font-titulo text-2xl leading-none tracking-wide text-fundo sm:text-3xl" translate="no">
          {nome}
        </p>
        <p className="mt-0.5 text-xs font-semibold uppercase tracking-widest text-amarelo">{funcao}</p>
      </div>

      {/* Bolinhas para trocar a foto */}
      {fotos.length > 1 && (
        <div className="absolute bottom-5 right-0 z-10 flex gap-1.5 sm:bottom-7">
          {fotos.map((f, i) => (
            <button
              key={f.src}
              type="button"
              onClick={() => setAtual(i)}
              aria-label={`Mostrar foto ${i + 1} de ${fotos.length}`}
              aria-current={i === atual}
              className={`h-2.5 rounded-full transition-all ${i === atual ? "w-6 bg-amarelo" : "w-2.5 bg-white/40 hover:bg-white/70"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
