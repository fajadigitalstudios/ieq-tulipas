"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BotaoTocar } from "@/components/player";
import { Icone } from "@/components/icone";
import { Container } from "@/components/ui";
import { lerCifra, mudarAcorde, mudarLinha, TONS } from "@/lib/cifra";

const botao = "grid h-11 min-w-11 place-items-center rounded-full border border-linha bg-fundo px-3 text-sm font-bold";
const base = (t: string | null) => (t ? TONS.indexOf(mudarAcorde(t.replace(/m$/, ""), 12)) : -1);

/** Letra com cifra para ler enquanto toca: muda o tom, o tamanho da letra e rola sozinha. */
export function VisorCifra({ titulo, artista, youtubeId, tomOriginal, tomPedido, cifra, credito }: { titulo: string; artista: string | null; youtubeId: string | null; tomOriginal: string | null; tomPedido: string | null; cifra: string; credito: string | null }) {
  const inicial = base(tomOriginal) >= 0 && base(tomPedido) >= 0 ? (base(tomPedido) - base(tomOriginal) + 12) % 12 : 0;
  const [n, setN] = useState(inicial);
  const [letra, setLetra] = useState(16);
  const [rolando, setRolando] = useState(false);
  const [vel, setVel] = useState(2);
  const linhas = useMemo(() => lerCifra(cifra), [cifra]);

  // Rola a página devagar e segura a tela acesa enquanto toca
  useEffect(() => {
    if (!rolando) return;
    let trava: { release(): Promise<void> } | null = null;
    let vivo = true;
    navigator.wakeLock
      ?.request("screen")
      .then((t) => {
        if (vivo) trava = t;
        else void t.release();
      })
      .catch(() => {});
    let resto = 0;
    const relogio = setInterval(() => {
      resto += vel * 0.35;
      const px = Math.floor(resto);
      if (!px) return;
      resto -= px;
      window.scrollBy({ top: px, behavior: "instant" });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) setRolando(false);
    }, 40);
    return () => {
      vivo = false;
      clearInterval(relogio);
      trava?.release().catch(() => {});
    };
  }, [rolando, vel]);

  return (
    <Container className="max-w-3xl py-6">
      <Link href="/assistir/cifras" className="text-sm font-semibold underline underline-offset-4">
        ← Letras dos louvores
      </Link>
      <h1 className="mt-2 font-titulo text-4xl leading-none tracking-wide sm:text-6xl">{titulo}</h1>
      <p className="mt-1 text-apagado">{artista}</p>
      <div className="sticky top-16 z-20 -mx-2 mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-suave p-2">
        <button type="button" onClick={() => setN((v) => (v + 11) % 12)} aria-label="Baixar meio tom" className={botao}>
          −
        </button>
        <span className="min-w-16 text-center text-sm font-bold">{tomOriginal ? `Tom ${mudarAcorde(tomOriginal, n)}` : `Tom ${n > 6 ? n - 12 : `+${n}`}`}</span>
        <button type="button" onClick={() => setN((v) => (v + 1) % 12)} aria-label="Subir meio tom" className={botao}>
          +
        </button>
        <button type="button" onClick={() => setLetra((v) => Math.max(12, v - 2))} aria-label="Letra menor" className={botao}>
          A−
        </button>
        <button type="button" onClick={() => setLetra((v) => Math.min(30, v + 2))} aria-label="Letra maior" className={botao}>
          A+
        </button>
        <button type="button" onClick={() => setRolando((v) => !v)} aria-pressed={rolando} className={`${botao.replace("grid", "flex items-center gap-2").replace(rolando ? "bg-fundo" : "", rolando ? "bg-texto text-fundo" : "")}`}>
          <Icone nome={rolando ? "pausa" : "play"} className="h-4 w-4" /> {rolando ? "Parar" : "Rolar"}
        </button>
        {rolando && (
          <label className="flex items-center gap-2 text-sm">
            Velocidade
            <input type="range" min={1} max={6} value={vel} onChange={(e) => setVel(Number(e.target.value))} className="w-24 accent-black" />
          </label>
        )}
        {youtubeId && (
          <BotaoTocar midia={{ titulo, subtitulo: artista ?? undefined, provedor: "youtube", id: youtubeId }} className={botao.replace("grid", "flex items-center gap-2")}>
            <Icone nome="som" className="h-4 w-4" /> Ouvir
          </BotaoTocar>
        )}
      </div>
      <div translate="no" className="notranslate mt-5 overflow-x-auto pb-24 font-mono leading-relaxed" style={{ fontSize: letra }}>
        {linhas.map((l, i) =>
          l.tipo === "vazia" ? (
            <div key={i} className="h-[1em]" />
          ) : l.tipo === "parte" ? (
            <p key={i} className="mt-2 font-sans text-sm font-bold uppercase tracking-widest text-apagado">
              {l.texto}
            </p>
          ) : (
            <pre key={i} className={`font-mono ${l.tipo === "acordes" ? "font-bold text-vermelho" : ""}`}>
              {l.tipo === "acordes" ? mudarLinha(l.texto, n) : l.texto}
            </pre>
          ),
        )}
      </div>
      {credito && <p className="text-xs text-apagado">{credito}</p>}
    </Container>
  );
}
