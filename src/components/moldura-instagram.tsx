"use client";

import { useState, useSyncExternalStore } from "react";
import { EVENTO_PRIVACIDADE, lerEscolha } from "@/lib/escolha-privacidade";

function assinar(fn: () => void) {
  window.addEventListener(EVENTO_PRIVACIDADE, fn);
  return () => window.removeEventListener(EVENTO_PRIVACIDADE, fn);
}

/** O Instagram grava cookie próprio: só carrega para quem aceitou no aviso ou pediu para ver. */
export function MolduraInstagram({ src, titulo, className, scrolling }: { src: string; titulo: string; className: string; scrolling?: "no" }) {
  const escolha = useSyncExternalStore(assinar, lerEscolha, () => "");
  const [pediu, setPediu] = useState(false);
  if (escolha === "sim" || pediu) return <iframe src={src} title={titulo} loading="lazy" scrolling={scrolling} className={className} />;
  return (
    <div className={`${className} flex! flex-col items-center justify-center gap-4 bg-zinc-100 p-6 text-center text-zinc-900`}>
      <p className="max-w-xs">Os posts vêm do Instagram, que usa cookies próprios.</p>
      <button type="button" onClick={() => setPediu(true)} className="min-h-12 rounded-full bg-zinc-900 px-6 font-semibold text-white">
        Ver os posts
      </button>
    </div>
  );
}
