"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { usePathname } from "next/navigation";
import { carregarApi } from "@/components/player-youtube";
import { Icone } from "@/components/icone";
import { BotaoCurtir } from "@/components/curtidas";
import { legendasYoutube } from "@/lib/idioma-site";

export type Midia = {
  titulo: string;
  subtitulo?: string;
  provedor: "youtube" | "spotify" | "url" | "arquivo";
  id?: string | null;
  url?: string | null;
  capa?: string | null;
  /** Abre pequeno, no rodapé (louvor: o que importa é o som). */
  mini?: boolean;
};

type Ctx = {
  atual: Midia | null;
  fila: Midia[];
  indice: number;
  tocando: boolean;
  tocar: (m: Midia) => void;
  tocarLista: (lista: Midia[], inicio?: number) => void;
  irPara: (i: number) => void;
  proxima: () => void;
  anterior: () => void;
  alternar: () => void;
  fechar: () => void;
};
const PlayerCtx = createContext<Ctx | null>(null);
export const usePlayer = () => {
  const c = useContext(PlayerCtx);
  if (!c) throw new Error("usePlayer precisa do PlayerProvider");
  return c;
};

type YT = { playVideo(): void; pauseVideo(): void; loadVideoById(id: string): void; destroy(): void };

export const capaYoutube = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const capaDe = (m: Midia) => m.capa ?? (m.provedor === "youtube" && m.id ? capaYoutube(m.id) : null);
const ehAudio = (m: Midia | null) => !!m && (m.provedor === "arquivo" || m.provedor === "url");

/**
 * Player do site inteiro: toca uma fila (playlist), passa para a próxima sozinho
 * e pode ficar minimizado embaixo enquanto a pessoa navega por outras telas.
 */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const [fila, setFila] = useState<Midia[]>([]);
  const [indice, setIndice] = useState(0);
  const [tocando, setTocando] = useState(false);
  const atual = fila[indice] ?? null;

  const yt = useRef<YT | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  const irPara = useCallback((i: number) => setIndice(i), []);
  const proxima = useCallback(() => setIndice((i) => (fila.length ? (i + 1) % fila.length : 0)), [fila.length]);
  const anterior = useCallback(() => setIndice((i) => (fila.length ? (i - 1 + fila.length) % fila.length : 0)), [fila.length]);
  const tocarLista = useCallback((lista: Midia[], inicio = 0) => {
    setFila(lista);
    setIndice(inicio);
  }, []);
  const tocar = useCallback((m: Midia) => tocarLista([m], 0), [tocarLista]);
  const fechar = useCallback(() => {
    yt.current?.destroy();
    yt.current = null;
    setFila([]);
    setIndice(0);
    setTocando(false);
  }, []);
  const alternar = useCallback(() => {
    if (ehAudio(atual)) {
      const a = audio.current;
      if (a) void (a.paused ? a.play() : a.pause());
    } else if (yt.current) {
      if (tocando) yt.current.pauseVideo();
      else yt.current.playVideo();
    }
  }, [atual, tocando]);

  const valor = useMemo(
    () => ({ atual, fila, indice, tocando, tocar, tocarLista, irPara, proxima, anterior, alternar, fechar }),
    [atual, fila, indice, tocando, tocar, tocarLista, irPara, proxima, anterior, alternar, fechar],
  );

  return (
    <PlayerCtx.Provider value={valor}>
      {children}
      {atual && <Tocador yt={yt} audio={audio} aoTocar={setTocando} />}
    </PlayerCtx.Provider>
  );
}

function Tocador({ yt, audio, aoTocar }: { yt: RefObject<YT | null>; audio: RefObject<HTMLAudioElement | null>; aoTocar: (b: boolean) => void }) {
  const { atual, fila, indice, tocando, proxima, anterior, alternar, fechar, irPara } = usePlayer();
  const [mini, setMini] = useState(!!atual?.mini);
  const [midiaAntes, setMidiaAntes] = useState(atual);
  const [falhou, setFalhou] = useState(false);
  if (atual !== midiaAntes) {
    setMidiaAntes(atual);
    setFalhou(false);
    if (atual?.mini) setMini(true);
  }
  const caixa = useRef<HTMLDivElement>(null);
  // Outras telas (ex.: a Bíblia rápida) pedem para o player encolher sem parar o som
  useEffect(() => {
    const encolher = () => setMini(true);
    window.addEventListener("player:minimizar", encolher);
    return () => window.removeEventListener("player:minimizar", encolher);
  }, []);
  const noKids = usePathname().startsWith("/kids");

  // No Kids o vídeo abre em tela cheia. O botão voltar do aparelho fecha o vídeo em vez de sair da tela.
  useEffect(() => {
    if (!noKids) return;
    if (!window.history.state?.videoKids) window.history.pushState({ videoKids: true }, "");
    window.addEventListener("popstate", fechar);
    return () => window.removeEventListener("popstate", fechar);
  }, [noKids, fechar]);

  // Guarda as funções mais novas para os avisos do YouTube e do celular
  const controles = useRef({ alternar, proxima, anterior });
  useEffect(() => {
    controles.current = { alternar, proxima, anterior };
  }, [alternar, proxima, anterior]);

  const videoId = atual?.provedor === "youtube" ? atual.id : null;

  // YouTube: cria o player uma vez e depois só troca o vídeo (ele não reinicia ao minimizar ou mudar de tela)
  useEffect(() => {
    if (!videoId) {
      yt.current?.pauseVideo();
      return;
    }
    if (yt.current) {
      yt.current.loadVideoById(videoId);
      return;
    }
    let vivo = true;
    const espera = setTimeout(() => setFalhou(true), 10000); // o YouTube não respondeu (rede ou navegador que bloqueia)
    carregarApi().then((API) => {
      if (!vivo || !caixa.current || yt.current) return;
      const alvo = document.createElement("div");
      caixa.current.appendChild(alvo);
      yt.current = new API.Player(alvo, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1, ...legendasYoutube() },
        events: {
          onReady: (e: { target: YT }) => {
            clearTimeout(espera);
            setFalhou(false);
            e.target.playVideo(); // o autoplay sozinho não começa no tamanho pequeno
          },
          onError: () => setFalhou(true),
          onStateChange: (e: { data: number }) => {
            if (e.data === 1) aoTocar(true);
            if (e.data === 2) aoTocar(false);
            if (e.data === 0) {
              aoTocar(false);
              controles.current.proxima();
            }
          },
        },
      }) as unknown as YT;
    });
    return () => {
      vivo = false;
      clearTimeout(espera);
    };
  }, [videoId, yt, aoTocar]);

  // Nome, capa e botões na tela bloqueada / central de notificações do celular
  useEffect(() => {
    if (!atual || !("mediaSession" in navigator)) return;
    const capa = capaDe(atual);
    navigator.mediaSession.metadata = new MediaMetadata({
      title: atual.titulo,
      artist: atual.subtitulo ?? "IEQ Tulipas",
      album: "IEQ Tulipas",
      artwork: capa ? [{ src: capa, sizes: "480x360", type: "image/jpeg" }] : [],
    });
    const acoes: [MediaSessionAction, () => void][] = [
      ["play", () => controles.current.alternar()],
      ["pause", () => controles.current.alternar()],
      ["nexttrack", () => controles.current.proxima()],
      ["previoustrack", () => controles.current.anterior()],
    ];
    for (const [a, f] of acoes) {
      try {
        navigator.mediaSession.setActionHandler(a, f);
      } catch {
        // aparelho sem esse botão
      }
    }
  }, [atual]);

  if (!atual) return null;
  const audioSrc = ehAudio(atual) ? atual.url : null;
  const spotify = atual.provedor === "spotify" && atual.id ? `https://open.spotify.com/embed/${atual.id}` : null;
  const capa = capaDe(atual);
  const temFila = fila.length > 1;
  const seguintes = temFila ? Array.from({ length: Math.min(4, fila.length - 1) }, (_, k) => (indice + 1 + k) % fila.length) : [];
  const base = noKids ? "bottom-3" : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-4";
  const botao = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10 active:scale-95";

  const botaoKids = "grid h-16 w-16 shrink-0 place-items-center rounded-full shadow-lg active:scale-90";

  return (
    <div
      role="region"
      aria-label="Player"
      className={noKids ? "fixed inset-0 z-50 overflow-y-auto bg-zinc-950 text-white" : `fixed inset-x-2 z-50 overflow-hidden rounded-2xl bg-texto text-fundo shadow-2xl ring-1 ring-white/10 md:left-auto md:right-4 md:w-[26rem] ${base}`}
    >
      {noKids && (
        <div className="flex items-center gap-3 p-2">
          <button onClick={() => window.history.back()} aria-label="Voltar" className={`${botaoKids} bg-amarelo text-zinc-900`}>
            <Icone nome="seta" className="h-9 w-9 rotate-180" />
          </button>
          <p className="line-clamp-2 min-w-0 flex-1 text-lg font-bold leading-tight">{atual.titulo}</p>
          {temFila && (
            <button onClick={proxima} aria-label="Próximo" className={`${botaoKids} bg-azul`}>
              <Icone nome="proximo" className="h-8 w-8" />
            </button>
          )}
        </div>
      )}
      {falhou && (
        <p role="status" className="px-4 pt-3 text-sm font-semibold">
          O som não abriu aqui. Confira a internet ou abra o site no Chrome ou no Safari.
        </p>
      )}
      <div className={mini ? "flex items-center gap-2 p-2" : ""}>
        {/* A caixa do vídeo é sempre a mesma: só muda de tamanho, para a música não recomeçar */}
        <div className={`${noKids ? "mx-auto w-full max-w-[calc((100vh-6rem)*16/9)]" : mini ? "w-24 shrink-0 rounded-lg" : "w-full"} relative aspect-video overflow-hidden bg-black ${videoId || spotify ? "" : "hidden"}`}>
          <div ref={caixa} className={`absolute inset-0 [&_iframe]:h-full [&_iframe]:w-full ${videoId ? "" : "hidden"}`} />
          {spotify && <iframe src={spotify} title={atual.titulo} allow="autoplay; encrypted-media" className="absolute inset-0 h-full w-full" />}
        </div>
        {audioSrc && (
          <audio ref={audio} src={audioSrc} autoPlay onPlay={() => aoTocar(true)} onPause={() => aoTocar(false)} onEnded={() => controles.current.proxima()} className="hidden" />
        )}

        <div className={`min-w-0 flex-1 items-center gap-1 ${noKids ? "hidden" : "flex"} ${mini ? "" : "px-3 pt-3"}`}>
          {audioSrc && capa && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={capa} alt="" className="mr-2 h-12 w-12 shrink-0 rounded-lg object-cover" />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{atual.titulo}</p>
            <p className="truncate text-xs text-zinc-400">
              {atual.subtitulo}
              {temFila && `${atual.subtitulo ? " · " : ""}${indice + 1} de ${fila.length}`}
            </p>
          </div>
          <BotaoCurtir midia={atual} className="size-10" />
          {mini ? (
            <>
              {!spotify && (
                <button onClick={alternar} aria-label={tocando ? "Pausar" : "Tocar"} className={botao}>
                  <Icone nome={tocando ? "pausa" : "play"} className="h-5 w-5" />
                </button>
              )}
              {temFila && (
                <button onClick={proxima} aria-label="Próxima" className={botao}>
                  <Icone nome="proximo" className="h-5 w-5" />
                </button>
              )}
              <button onClick={() => setMini(false)} aria-label="Abrir o player" className={botao}>
                <Icone nome="seta" className="h-5 w-5 -rotate-90" />
              </button>
            </>
          ) : (
            <button onClick={() => setMini(true)} aria-label="Minimizar o player" className={botao}>
              <Icone nome="seta" className="h-5 w-5 rotate-90" />
            </button>
          )}
          <button onClick={fechar} aria-label="Fechar o player" className={botao}>
            <Icone nome="fechar" className="h-5 w-5" />
          </button>
        </div>
      </div>

      {(!mini || noKids) && (
        <>
          {!spotify && !noKids && (
            <div className="flex items-center justify-center gap-4 px-3 pb-2 pt-1">
              {temFila && (
                <button onClick={anterior} aria-label="Anterior" className={botao}>
                  <Icone nome="proximo" className="h-5 w-5 rotate-180" />
                </button>
              )}
              <button onClick={alternar} aria-label={tocando ? "Pausar" : "Tocar"} className="flex h-12 w-12 items-center justify-center rounded-full bg-amarelo text-zinc-900 active:scale-95">
                <Icone nome={tocando ? "pausa" : "play"} className="h-6 w-6" />
              </button>
              {temFila && (
                <button onClick={proxima} aria-label="Próxima" className={botao}>
                  <Icone nome="proximo" className="h-5 w-5" />
                </button>
              )}
            </div>
          )}
          {noKids && temFila && (
            <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-3 p-3 sm:grid-cols-4">
              {seguintes.map((i) => (
                <li key={i}>
                  <button onClick={() => irPara(i)} className="w-full text-left text-sm font-bold leading-tight active:scale-95">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={capaDe(fila[i]) ?? ""} alt="" className="mb-1 aspect-video w-full rounded-2xl object-cover" />
                    {fila[i].titulo}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!noKids && !!seguintes.length && (
            <div className="border-t border-white/10 px-3 py-2">
              <p className="text-sm font-bold text-zinc-400">A seguir</p>
              <ul className="mt-1">
                {seguintes.map((i) => {
                  const m = fila[i];
                  const c = capaDe(m);
                  return (
                    <li key={i}>
                      <button onClick={() => irPara(i)} className="flex w-full items-center gap-2 rounded-lg py-1.5 text-left hover:bg-white/5">
                        {c ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={c} alt="" loading="lazy" className="h-9 w-16 shrink-0 rounded object-cover" />
                        ) : (
                          <span className="h-9 w-16 shrink-0 rounded bg-white/10" />
                        )}
                        <span className="min-w-0 flex-1 truncate text-sm">{m.titulo}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** Botão que manda uma mídia (ou uma playlist inteira, começando num item) para o player do site. */
export function BotaoTocar({
  midia,
  lista,
  inicio = 0,
  children,
  className = "",
  rotulo,
}: {
  midia?: Midia;
  lista?: Midia[];
  inicio?: number;
  children: ReactNode;
  className?: string;
  rotulo?: string;
}) {
  const { tocar, tocarLista } = usePlayer();
  return (
    <button type="button" aria-label={rotulo} onClick={() => (lista ? tocarLista(lista, inicio) : midia && tocar(midia))} className={className}>
      {children}
    </button>
  );
}
