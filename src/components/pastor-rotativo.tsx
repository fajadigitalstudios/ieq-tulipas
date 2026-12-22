"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { igreja } from "@/config/igreja";

type Foto = { src: string; w: number; h: number };

/**
 * Fotos recortadas do pastor trocando sozinhas (com transição suave).
 * Troca a cada 30 segundos; para enquanto o mouse está em cima.
 */
export function PastorRotativo({ fotos, nome, funcao, className = "" }: { fotos: readonly Foto[]; nome: string; funcao: string; className?: string }) {
  const [atual, setAtual] = useState(0);
  const [pausado, setPausado] = useState(false);
  // As outras fotos só baixam depois: a página abre com uma
  const [todas, setTodas] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setTodas(true), 20000);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (pausado || fotos.length < 2) return;
    const t = window.setInterval(() => setAtual((i) => (i + 1) % fotos.length), 30000);
    return () => window.clearInterval(t);
  }, [pausado, fotos.length]);

  return (
    <div className={`relative ${className}`} onMouseEnter={() => setPausado(true)} onMouseLeave={() => setPausado(false)}>
      {/* Logotipo oficial em marca d'água: símbolo de um lado do pastor, coração #PrMks do outro */}
      <Image src={igreja.marca.oficial} alt="" width={1000} height={383} sizes="(min-width: 768px) 760px, 45vw" className="logo-topo absolute left-1/2 top-[14%] w-[108%] max-w-none -translate-x-1/2 opacity-[0.13] md:top-[19%] md:w-[122%]" />
      <div className="absolute inset-0">
        {fotos.map((f, i) => (i === 0 || todas) && (
          <Image
            key={f.src}
            src={f.src}
            alt={i === atual ? nome : ""}
            aria-hidden={i !== atual}
            width={f.w}
            height={f.h}
            priority={i === 0}
            sizes={`(min-width: 768px) ${Math.round((576 * f.w) / f.h)}px, (min-width: 640px) ${Math.round((508 * f.w) / f.h)}px, ${Math.round((396 * f.w) / f.h)}px`}
            className={`absolute left-1/2 top-0 h-[122%] w-auto md:bottom-0 md:top-auto md:h-full max-w-none -translate-x-1/2 object-contain object-bottom drop-shadow-[0_8px_18px_rgba(40,30,20,0.28)] transition-[opacity,transform] duration-1000 ease-out ${
              i === atual ? "opacity-100 scale-100" : "opacity-0 scale-[1.03]"
            }`}
          />
        ))}
      </div>

      {/* Nome do pastor */}
      <div className="absolute bottom-4 left-0 z-10 rounded-[1.4rem] rounded-bl-md bg-amarelo px-4 py-2.5">
        <p className="notranslate font-titulo text-2xl leading-none tracking-wide text-zinc-900 sm:text-3xl" translate="no">
          {nome}
        </p>
        <p className="mt-0.5 text-sm font-semibold text-zinc-900">{funcao}</p>
      </div>

      {/* Bolinhas para trocar a foto */}
      {fotos.length > 1 && (
        <div className="absolute bottom-6 right-0 z-10 flex gap-1.5">
          {fotos.map((f, i) => (
            <button
              key={f.src}
              type="button"
              onClick={() => {
                setTodas(true);
                setAtual(i);
              }}
              aria-label={`Mostrar foto ${i + 1} de ${fotos.length}`}
              aria-current={i === atual}
              className={`h-2.5 rounded-full transition-all ${i === atual ? "w-6 bg-texto" : "w-2.5 bg-texto/40 hover:bg-texto"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
