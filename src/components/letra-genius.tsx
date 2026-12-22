"use client";

import { useEffect, useRef, useState } from "react";
import { BotaoTocar, usePlayer } from "@/components/player";
import { Icone } from "@/components/icone";
import { BotaoFavorito } from "@/components/favoritos";
import { useRolagem } from "@/lib/use-rolagem";

const TENTATIVAS = 4;
const TAMANHOS = [16, 18, 20, 23, 26, 30, 35];
const botao = "flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-linha bg-fundo px-4 font-bold disabled:opacity-40";

/**
 * O quadro oficial do Genius (o código "Embed" de cada música), numa moldura isolada do site.
 * O texto vem deles na hora: nada da letra é guardado aqui, e o crédito com o link fica no fim.
 */
const quadro = (id: number) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><base target="_blank"><style>
html,body{margin:0;background:transparent;overflow:hidden}
body{color:var(--cor,#121110);font:500 var(--tam,20px)/1.7 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;overflow-wrap:break-word}
.rg_embed{display:block!important;margin:0!important;border:0!important;background:transparent!important;color:inherit!important}
.rg_embed *{font-family:inherit!important;color:inherit!important}
.rg_embed_header{display:none!important}
.rg_embed_body,.rg_embed_body p{margin:0!important;padding:0!important;font-size:inherit!important;line-height:1.7!important}
.rg_embed_body a{pointer-events:none!important;background:none!important;padding:0!important;margin:0!important}
.rg_embed_footer{margin:2em 0 0!important;padding:0!important;font-size:14px!important;line-height:1.5!important;text-align:left!important}
.rg_embed_footer a{text-decoration:underline!important}
.rg_embed_footer a::after{content:"Letra no Genius";display:block}
.rg_embed_analytics{display:none}
</style></head><body><div id="rg_embed_link_${id}" class="rg_embed_link" data-song-id="${id}"></div>
<script>addEventListener("message",function(e){if(e.source!==parent||!e.data||!e.data.letra)return;var s=document.documentElement.style;s.setProperty("--cor",e.data.cor);s.setProperty("--tam",e.data.tam+"px")})</script>
<script src="https://genius.com/songs/${id}/embed.js"></script>
<script>(function(){var b=document.querySelector(".rg_embed_body");if(!b||b.textContent.trim().length<80){parent.postMessage({letra:"falhou"},"*");return}
parent.postMessage({letra:"ok"},"*");new ResizeObserver(function(){parent.postMessage({letra:"altura",h:Math.ceil(document.body.getBoundingClientRect().height)},"*")}).observe(document.body)})()</script></body></html>`;

export function LetraGenius({ id, titulo, artista, youtubeId }: { id: number; titulo: string; artista: string | null; youtubeId: string | null }) {
  const { rolando, setRolando, vel, setVel } = useRolagem();
  const player = usePlayer();
  const tocando = !!youtubeId && player.atual?.id === youtubeId && player.tocando;
  const [tentativa, setTentativa] = useState(1);
  const [estado, setEstado] = useState<"lendo" | "ok" | "falhou">("lendo");
  const [altura, setAltura] = useState(0);
  const [tam, setTam] = useState(2);
  const moldura = useRef<HTMLIFrameElement>(null);

  // A letra anda enquanto esta música toca
  useEffect(() => setRolando(tocando), [tocando, setRolando]);

  // O Genius às vezes não responde de primeira: tenta de novo sozinho antes de avisar
  useEffect(() => {
    if (estado !== "lendo") return;
    let espera: ReturnType<typeof setTimeout>;
    const falhou = () => {
      clearTimeout(limite);
      if (tentativa >= TENTATIVAS) setEstado("falhou");
      else espera = setTimeout(() => setTentativa((t) => t + 1), 600 * tentativa);
    };
    const limite = setTimeout(falhou, 9000);
    const ouvir = (e: MessageEvent) => {
      if (e.source !== moldura.current?.contentWindow) return;
      if (e.data?.letra === "ok") setEstado("ok");
      if (e.data?.letra === "falhou") falhou();
    };
    window.addEventListener("message", ouvir);
    return () => {
      clearTimeout(limite);
      clearTimeout(espera);
      window.removeEventListener("message", ouvir);
    };
  }, [tentativa, estado]);

  useEffect(() => {
    const ouvir = (e: MessageEvent) => {
      if (e.source === moldura.current?.contentWindow && e.data?.letra === "altura" && Number.isFinite(e.data.h)) setAltura(Math.min(Math.max(e.data.h, 0), 30000));
    };
    window.addEventListener("message", ouvir);
    return () => window.removeEventListener("message", ouvir);
  }, []);

  // Cor e tamanho seguem o site (claro, escuro, A+), sem carregar a letra de novo
  useEffect(() => {
    if (estado !== "ok") return;
    const mandar = () => {
      const escala = parseFloat(document.documentElement.style.getPropertyValue("--escala-letra")) || 1;
      moldura.current?.contentWindow?.postMessage({ letra: "estilo", cor: getComputedStyle(document.body).color, tam: Math.round(TAMANHOS[tam] * escala) }, "*");
    };
    mandar();
    window.addEventListener("tema-mudou", mandar);
    window.addEventListener("letra-mudou", mandar);
    return () => {
      window.removeEventListener("tema-mudou", mandar);
      window.removeEventListener("letra-mudou", mandar);
    };
  }, [estado, tam]);

  return (
    <>
      <div className="sticky top-16 z-10 -mx-2 mt-4 flex flex-wrap items-center gap-2 rounded-3xl bg-suave p-2">
        {youtubeId && (
          <BotaoTocar midia={{ titulo, subtitulo: artista ?? undefined, provedor: "youtube", id: youtubeId, mini: true }} rotulo={`Ouvir ${titulo}`} className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-texto px-5 font-bold text-fundo">
            <Icone nome="play" className="h-4 w-4" /> Ouvir
          </BotaoTocar>
        )}
        <button type="button" onClick={() => setTam((t) => t - 1)} disabled={tam === 0} aria-label="Letra menor" className={botao}>
          A−
        </button>
        <button type="button" onClick={() => setTam((t) => t + 1)} disabled={tam === TAMANHOS.length - 1} aria-label="Letra maior" className={`${botao} text-lg`}>
          A+
        </button>
        <BotaoFavorito titulo={titulo} className={botao} />
        <button type="button" onClick={() => setRolando(!rolando)} aria-pressed={rolando} className={botao}>
          {rolando ? "Parar de rolar" : "Rolar a letra"}
        </button>
        {rolando && (
          <label className="flex min-h-11 items-center gap-2 px-2 text-sm font-semibold">
            Velocidade
            <input type="range" min={1} max={6} value={vel} onChange={(e) => setVel(Number(e.target.value))} className="w-24 accent-[var(--azul)]" />
          </label>
        )}
      </div>
      <div className="mt-6" aria-busy={estado === "lendo"}>
        {estado === "lendo" && (
          <p role="status" className="py-10 text-center text-apagado">
            Buscando a letra…
          </p>
        )}
        {estado === "falhou" ? (
          <div role="alert" className="rounded-3xl bg-suave p-6 text-center">
            <p className="font-semibold">A letra não chegou agora.</p>
            <p className="mt-1 text-apagado">Confira a internet e tente mais uma vez.</p>
            <button
              type="button"
              onClick={() => {
                setTentativa(1);
                setEstado("lendo");
              }}
              className="mt-4 min-h-12 rounded-full bg-texto px-6 font-semibold text-fundo"
            >
              Tentar de novo
            </button>
          </div>
        ) : (
          <iframe key={tentativa} ref={moldura} srcDoc={quadro(id)} title={`Letra de ${titulo}`} sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" scrolling="no" className="block w-full [color-scheme:light]" style={{ height: estado === "ok" ? altura : 0 }} />
        )}
      </div>
    </>
  );
}
