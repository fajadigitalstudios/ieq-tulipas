"use client";

import Image, { type ImageLoader } from "next/image";
import { Icone } from "@/components/icone";
import { useEffect, useRef, useState } from "react";

type Foto = { id: string; url: string; largura: number | null; altura: number | null; legenda: string | null; player?: string };

/** O próprio Google entrega a foto do Drive no tamanho pedido. */
const doDrive: ImageLoader = ({ src, width }) => src.replace(/=w\d+$/, `=w${width}`);
const carregador = (url: string) => (url.startsWith("https://lh3.googleusercontent.com/") ? doDrive : undefined);

/**
 * Grade de fotos leve: miniaturas pequenas (carregam só quando aparecem na tela)
 * e a foto grande só quando a pessoa toca. Deslize ou use as setas para passar.
 */
export function VisorFotos({ fotos, titulo }: { fotos: Foto[]; titulo: string }) {
  const [aberta, setAberta] = useState<number | null>(null);
  const caixa = useRef<HTMLDialogElement>(null);
  const toque = useRef<number | null>(null);

  const ir = (d: number) => setAberta((i) => (i == null ? i : (i + d + fotos.length) % fotos.length));

  useEffect(() => {
    const dlg = caixa.current;
    if (!dlg) return;
    if (aberta != null && !dlg.open) dlg.showModal();
    if (aberta == null && dlg.open) dlg.close();
  }, [aberta]);

  useEffect(() => {
    if (aberta == null) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setAberta((i) => (i == null ? i : (i + 1) % fotos.length));
      if (e.key === "ArrowLeft") setAberta((i) => (i == null ? i : (i - 1 + fotos.length) % fotos.length));
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [aberta, fotos.length]);

  const atual = aberta != null ? fotos[aberta] : null;
  const vizinha = aberta != null && fotos.length > 1 ? fotos[(aberta + 1) % fotos.length] : null;

  return (
    <>
      <ul className="grid grid-cols-3 gap-1 sm:grid-cols-4 sm:gap-2 lg:grid-cols-5">
        {fotos.map((f, i) => (
          <li key={f.id}>
            <button type="button" onClick={() => setAberta(i)} className="relative block aspect-square w-full overflow-hidden bg-suave sm:rounded-xl" aria-label={`Abrir ${f.player ? "vídeo" : "foto"} ${i + 1} de ${fotos.length}`}>
              <Image loader={carregador(f.url)} src={f.url} alt={f.legenda ?? ""} fill sizes="(max-width: 640px) 33vw, (max-width: 1024px) 25vw, 230px" className="object-cover transition hover:scale-105" priority={i < 6} />
              {f.player && <Icone nome="play" className="absolute right-1.5 top-1.5 h-7 w-7 rounded-full bg-black/70 p-1 text-white" />}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={caixa}
        onClose={() => setAberta(null)}
        aria-label={titulo}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-black p-0 text-white backdrop:bg-black"
        onTouchStart={(e) => (toque.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (toque.current == null) return;
          const dx = e.changedTouches[0].clientX - toque.current;
          if (Math.abs(dx) > 50) ir(dx < 0 ? 1 : -1);
          toque.current = null;
        }}
      >
        {atual && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between p-3">
              <span className="text-sm text-white/70">
                {aberta! + 1} de {fotos.length}
              </span>
              <button type="button" onClick={() => setAberta(null)} aria-label="Fechar" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-xl">
                ✕
              </button>
            </div>
            <div className="relative flex-1">
              {atual.player ? <iframe key={atual.id} src={atual.player} title={titulo} allow="autoplay; fullscreen" className="absolute inset-0 h-full w-full" /> : <Image key={atual.id} loader={carregador(atual.url)} src={atual.url} alt={atual.legenda ?? ""} fill sizes="100vw" quality={80} className="object-contain" />}
              {/* Já busca a próxima, para passar sem espera */}
              {vizinha && !vizinha.player && <Image loader={carregador(vizinha.url)} src={vizinha.url} alt="" fill sizes="100vw" quality={80} className="pointer-events-none invisible object-contain" aria-hidden />}
              {fotos.length > 1 && (
                <>
                  <button type="button" onClick={() => ir(-1)} aria-label="Foto anterior" className={`absolute left-2 top-1/2 ${atual.player ? "flex" : "hidden"} h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-2xl sm:flex`}>
                    ‹
                  </button>
                  <button type="button" onClick={() => ir(1)} aria-label="Próxima foto" className={`absolute right-2 top-1/2 ${atual.player ? "flex" : "hidden"} h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-2xl sm:flex`}>
                    ›
                  </button>
                </>
              )}
            </div>
            <p className="min-h-12 p-3 text-center text-sm text-white/80">{atual.legenda ?? (fotos.length > 1 ? "Deslize para o lado para ver as outras" : "")}</p>
          </div>
        )}
      </dialog>
    </>
  );
}
