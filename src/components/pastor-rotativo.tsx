"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Foto = { src: string; w: number; h: number };

/**
 * Fotos recortadas do pastor trocando sozinhas (com transição suave).
 * Troca a cada 30 segundos; para enquanto o mouse está em cima.
 */
export function PastorRotativo({ fotos, nome, funcao, className = "" }: { fotos: readonly Foto[]; nome: string; funcao: string; className?: string }) {
  const [atual, setAtual] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    if (pausado || fotos.length < 2) return;
    const t = window.setInterval(() => setAtual((i) => (i + 1) % fotos.length), 30000);
    return () => window.clearInterval(t);
  }, [pausado, fotos.length]);

  return (
    <div className={`relative ${className}`} onMouseEnter={() => setPausado(true)} onMouseLeave={() => setPausado(false)}>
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
            className={`absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 object-contain object-bottom transition-[opacity,transform] duration-1000 ease-out ${
              i === atual ? "opacity-100 scale-100" : "opacity-0 scale-[1.03]"
            }`}
          />
        ))}
      </div>

      {/* Nome do pastor */}
      <div className="absolute bottom-0 left-0 z-10 bg-texto px-4 py-3">
        <p className="notranslate font-titulo text-2xl leading-none tracking-wide text-fundo sm:text-3xl" translate="no">
          {nome}
        </p>
        <p className="mt-0.5 text-sm font-semibold text-amarelo">{funcao}</p>
      </div>

      {/* Bolinhas para trocar a foto */}
      {fotos.length > 1 && (
        <div className="absolute bottom-5 right-5 z-10 flex gap-1.5">
          {fotos.map((f, i) => (
            <button
              key={f.src}
              type="button"
              onClick={() => setAtual(i)}
              aria-label={`Mostrar foto ${i + 1} de ${fotos.length}`}
              aria-current={i === atual}
              className={`h-2.5 rounded-full transition-all ${i === atual ? "w-6 bg-white" : "w-2.5 bg-white/50 hover:bg-white/80"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
