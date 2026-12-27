"use client";

import { useEffect, useRef, useState } from "react";
import { legendasYoutube } from "@/lib/idioma-site";

export type YTPlayer = { getCurrentTime(): number; getPlayerState(): number; destroy(): void; loadVideoById(id: string): void };
type YTGlobal = { Player: new (el: HTMLElement, opts: object) => YTPlayer };
declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

// O tocador de músicas usa este arquivo em todas as páginas: a biblioteca do banco (70 KB) só baixa na aula
const banco = () => import("@/lib/supabase/client");

let carregando: Promise<YTGlobal> | null = null;
export function carregarApi(): Promise<YTGlobal> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  carregando ??= new Promise((ok) => {
    const anterior = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      anterior?.();
      ok(window.YT!);
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(s);
  });
  return carregando;
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * Vídeo do YouTube que começa de onde a pessoa parou e guarda a posição
 * a cada 10 segundos (e ao pausar ou sair da página).
 */
export function PlayerYoutube({ videoId, titulo, aulaId, inicio = 0, salvar }: { videoId: string; titulo: string; aulaId: string; inicio?: number; salvar: boolean }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [retomou] = useState(inicio > 5);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    let player: YTPlayer | null = null;
    let ultimo = inicio;
    let vivo = true;
    if (salvar) banco().catch(() => {}); // já baixada, a posição também salva ao sair da página
    const espera = setTimeout(() => setFalhou(true), 10000); // o YouTube não respondeu
    const guardar = () => {
      if (!salvar || !player) return;
      const t = Math.floor(player.getCurrentTime?.() ?? 0);
      if (Math.abs(t - ultimo) < 3) return;
      ultimo = t;
      banco()
        .then((m) => m.criarClienteNavegador().rpc("salvar_posicao", { p_aula: aulaId, p_seg: t }))
        .catch(() => {});
    };
    carregarApi().then((YT) => {
      if (!vivo || !caixa.current) return;
      const alvo = document.createElement("div");
      caixa.current.appendChild(alvo);
      player = new YT.Player(alvo, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        playerVars: { start: Math.max(0, Math.floor(inicio) - 2), rel: 0, modestbranding: 1, playsinline: 1, ...legendasYoutube() },
        events: {
          onReady: () => {
            clearTimeout(espera);
            setFalhou(false);
          },
          onError: () => setFalhou(true),
          onStateChange: (e: { data: number }) => e.data === 2 && guardar(),
        },
      });
    });
    const relogio = setInterval(guardar, 10000);
    const sair = () => guardar();
    window.addEventListener("pagehide", sair);
    return () => {
      vivo = false;
      clearTimeout(espera);
      guardar();
      clearInterval(relogio);
      window.removeEventListener("pagehide", sair);
      player?.destroy();
    };
  }, [videoId, aulaId, inicio, salvar]);

  return (
    <div>
      <div ref={caixa} title={titulo} className="aspect-video overflow-hidden rounded-2xl bg-texto [&_iframe]:h-full [&_iframe]:w-full" />
      {falhou && (
        <p role="status" className="mt-2 font-semibold">
          O vídeo não abriu aqui. Confira a internet ou abra o site no Chrome ou no Safari.
        </p>
      )}
      {retomou && <p className="mt-2 text-sm text-apagado">Continuando de onde você parou ({mmss(inicio)}).</p>}
    </div>
  );
}
