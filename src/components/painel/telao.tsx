"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { botaoForm } from "@/components/ui";

export type Tela = { alto: string; linhas: string[]; imagem?: string };

/** Letra do maior tamanho que cabe: pela quantidade de texto e pela altura de cada linha. */
function tamanho(linhas: string[]) {
  const letras = Math.max(...linhas.map((l) => l.length));
  if (linhas.length > 1) return `min(6vw, ${58 / linhas.length}vh, ${190 / letras}vw)`;
  return `min(9vw, ${66 / Math.sqrt(letras)}vw, ${118 / Math.sqrt(letras)}vh)`;
}

/** Botão que abre as telas em tela cheia, para o projetor. Troca sozinha a cada 10 segundos e busca novidades enquanto está aberta. */
export function Telao({ rotulo, telas }: { rotulo: string; telas: Tela[] }) {
  const caixa = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [n, setN] = useState(0);
  const [controles, setControles] = useState(true);
  const tela = telas[n % (telas.length || 1)];

  async function abrir() {
    // O iPhone não tem tela cheia: abre por cima da página do mesmo jeito
    await document.documentElement.requestFullscreen?.().catch(() => {});
    setN(0);
    setControles(true);
    setAberto(true);
    caixa.current?.showModal();
  }

  useEffect(() => {
    if (!aberto) return;
    const troca = setInterval(() => setN((x) => x + 1), 10_000);
    return () => clearInterval(troca);
  }, [aberto, n]);

  useEffect(() => {
    if (!aberto) return;
    const novidades = setInterval(() => router.refresh(), 20_000);
    const saiu = () => !document.fullscreenElement && caixa.current?.close();
    document.addEventListener("fullscreenchange", saiu);
    let trava: WakeLockSentinel | undefined;
    navigator.wakeLock?.request("screen").then((w) => (trava = w)).catch(() => {});
    return () => {
      clearInterval(novidades);
      document.removeEventListener("fullscreenchange", saiu);
      trava?.release();
    };
  }, [aberto, router]);

  useEffect(() => {
    if (!aberto || !controles) return;
    const some = setTimeout(() => setControles(false), 4000);
    return () => clearTimeout(some);
  }, [aberto, controles, n]);

  const andar = (passo: number) => setN((x) => (x + passo + telas.length) % telas.length);
  const botao = "min-h-12 rounded-full bg-white px-5 font-bold text-zinc-900";

  return (
    <>
      <button type="button" onClick={abrir} disabled={!telas.length} className={`${botaoForm} disabled:opacity-60`}>
        {rotulo}
      </button>
      <dialog
        ref={caixa}
        aria-label={rotulo}
        onClose={() => {
          setAberto(false);
          if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        }}
        onPointerMove={() => setControles(true)}
        onPointerDown={() => setControles(true)}
        onKeyDown={(e) => {
          setControles(true);
          if (e.key === "ArrowRight") andar(1);
          if (e.key === "ArrowLeft") andar(-1);
        }}
        className={`m-0 h-dvh max-h-none w-screen max-w-none bg-zinc-950 p-0 text-white ${controles ? "" : "cursor-none"}`}
      >
        {aberto && tela && (
          <div className="relative isolate flex h-full flex-col overflow-hidden">
            <div aria-hidden className="telao-fundo">
              {["azul", "vermelho", "roxo", "amarelo"].map((cor) => (
                <span key={cor} className={`telao-folha telao-${cor}`}>
                  <span />
                  <span />
                </span>
              ))}
            </div>
            <div aria-hidden className="grid h-[1.2vh] shrink-0 grid-cols-4">
              <span className="bg-[#d62828]" />
              <span className="bg-[#f2b705]" />
              <span className="bg-[#1d4ed8]" />
              <span className="bg-[#6d28d9]" />
            </div>
            {tela.imagem ? (
              // eslint-disable-next-line @next/next/no-img-element -- flyer inteiro, do tamanho da tela
              <img key={tela.imagem} src={tela.imagem} alt={tela.linhas.join()} className="telao-texto m-auto h-[94dvh] min-h-0 w-[96vw] object-contain" />
            ) : (
              <div key={tela.alto + tela.linhas.join()} className="telao-texto flex min-h-0 flex-1 flex-col items-center justify-center px-[6vw] text-center">
                <p className="font-bold text-[#f2b705]" style={{ fontSize: "min(4vw, 6vh)" }}>{tela.alto}</p>
                <div className="mt-[2vh] font-titulo leading-[1.1] tracking-wide [overflow-wrap:anywhere]" style={{ fontSize: tamanho(tela.linhas) }}>
                  {tela.linhas.map((l, i) => (
                    <p key={i}>{l}</p>
                  ))}
                </div>
              </div>
            )}
            <div className={`${tela.imagem ? "absolute inset-x-0 bottom-0" : ""} flex shrink-0 flex-wrap justify-center gap-2 p-4 transition-opacity focus-within:opacity-100 ${controles ? "" : "opacity-0"}`}>
              {telas.length > 1 && <button type="button" onClick={() => andar(-1)} className={botao}>Anterior</button>}
              {telas.length > 1 && <button type="button" onClick={() => andar(1)} className={botao}>Próxima</button>}
              <button type="button" onClick={() => caixa.current?.close()} className={botao}>Fechar</button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
