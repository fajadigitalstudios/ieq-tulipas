"use client";

import Link from "@/components/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Container } from "@/components/ui";
import { Icone } from "@/components/icone";
import { usePlayer } from "@/components/player";
import { capaYoutube } from "@/lib/youtube";
import { carregarApi } from "@/components/player-youtube";
import { ESTILOS_KARAOKE, type MusicaKaraoke } from "@/lib/karaoke";

type Placar = { pontos: number; cantou: number; total: number };
const ZERO: Placar = { pontos: 0, cantou: 0, total: 0 };
const elogio = (combo: number) => (combo >= 60 ? "Glória!" : combo >= 35 ? "Arrasou!" : combo >= 18 ? "Muito bom!" : combo >= 6 ? "Isso!" : "");

/** Bonequinho de luz que dança no palco. */
function Dancarino({ atraso = 0, className = "" }: { atraso?: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 160" aria-hidden className={`karaoke-danca ${className}`} style={{ animationDelay: `${atraso}ms` }} fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="50" cy="24" r="12" fill="currentColor" stroke="none" />
      <path d="M50 48v40" strokeWidth="20" />
      <path className="karaoke-braco-e" d="M44 50 24 36l-8-22" />
      <path className="karaoke-braco-d" d="m56 50 20 14 10-18" />
      <path className="karaoke-perna-e" d="M46 92 32 118l4 30" />
      <path className="karaoke-perna-d" d="m54 92 16 24-4 32" />
    </svg>
  );
}

export function Karaoke({ musicas }: { musicas: MusicaKaraoke[] }) {
  const [estilo, setEstilo] = useState<string | null>(null);
  const [palco, setPalco] = useState<number | null>(null);
  const { fechar } = usePlayer();
  const estilos = ESTILOS_KARAOKE.filter((e) => musicas.some((m) => m.estilo === e.id));
  const e = estilos.find((x) => x.id === estilo);
  const lista = musicas.filter((m) => m.estilo === estilo);
  const sair = useCallback(() => setPalco(null), []);

  return (
    <div className="min-h-dvh bg-zinc-950 pb-20 text-white">
      {e && palco !== null && lista[palco] && (
        <Palco key={lista[palco].id} musica={lista[palco]} seguinte={lista.length > 1 ? lista[(palco + 1) % lista.length] : null} luz={e.luz} estilo={e.nome} sair={sair} proxima={() => setPalco((palco + 1) % lista.length)} />
      )}
      <Container className="py-6 sm:py-10">
        {e ? (
          <button type="button" onClick={() => setEstilo(null)} className="min-h-11 text-sm font-semibold text-white/80 underline underline-offset-4">
            ← Outros estilos
          </button>
        ) : (
          <Link href="/estudar/jogos" className="inline-flex min-h-11 items-center text-sm font-semibold text-white/80 underline underline-offset-4">
            ← Todos os jogos
          </Link>
        )}
        <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-8xl">{e ? e.nome : "Karaokê gospel"}</h1>
        <p className="mt-2 max-w-xl text-white/80">{e ? "Escolha a música e suba no palco." : "Escolha o estilo, chame a turma e cante com a letra na tela."}</p>
        {e ? (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {lista.map((m, i) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => {
                    fechar();
                    setPalco(i);
                  }}
                  className={`flex w-full items-center gap-3 rounded-2xl bg-linear-to-r ${e.cor} p-2 pr-4 text-left transition hover:-translate-y-0.5`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- miniatura pequena, direto do YouTube */}
                  <img src={capaYoutube(m.youtube_id)} alt="" loading="lazy" className="aspect-video w-28 shrink-0 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold leading-tight">{m.titulo}</span>
                    <span className="block truncate text-sm text-white/80">{m.artista}</span>
                  </span>
                  <Icone nome="play" className="h-7 w-7 shrink-0" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {estilos.map((x, i) => (
              <li key={x.id}>
                <button
                  type="button"
                  onClick={() => {
                    setEstilo(x.id);
                    window.scrollTo({ top: 0, behavior: "instant" });
                  }}
                  className={`relative flex h-44 w-full flex-col justify-between overflow-hidden rounded-3xl bg-linear-to-br ${x.cor} p-4 text-left transition hover:-translate-y-1 sm:h-52`}
                >
                  <Dancarino atraso={i * -170} className="absolute -bottom-3 right-1 h-36 text-white/35 sm:h-44" />
                  <Icone nome={x.icone} className="h-8 w-8" />
                  <span className="relative">
                    <span className="block font-titulo text-3xl leading-none tracking-wide">{x.nome}</span>
                    <span className="text-sm text-white/85">{musicas.filter((m) => m.estilo === x.id).length} músicas</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </div>
  );
}

type YT = { destroy(): void };

/** Tela cheia: contagem, vídeo com a letra, luzes, dançarinos e pontos de quem liga o microfone. */
function Palco({ musica, seguinte, luz, estilo, sair, proxima }: { musica: MusicaKaraoke; seguinte: MusicaKaraoke | null; luz: [string, string]; estilo: string; sair: () => void; proxima: () => void }) {
  const [conta, setConta] = useState(3);
  const [fim, setFim] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [mic, setMic] = useState<"desligado" | "ligado" | "negado">("desligado");
  const [placar, setPlacar] = useState<Placar>(ZERO);
  const [combo, setCombo] = useState(0);
  const [nivel, setNivel] = useState(0);
  const caixa = useRef<HTMLDivElement>(null);
  const tocando = useRef(false);
  const som = useRef<{ ctx: AudioContext; fluxo: MediaStream; relogio: ReturnType<typeof setInterval> } | null>(null);
  const fechado = useRef(false);

  useEffect(() => {
    if (conta <= 0) return;
    const t = setTimeout(() => setConta((c) => c - 1), 900);
    return () => clearTimeout(t);
  }, [conta]);

  // O vídeo só nasce depois da contagem
  const pronto = conta <= 0;
  useEffect(() => {
    if (!pronto) return;
    let player: YT | null = null;
    let vivo = true;
    carregarApi().then((API) => {
      if (!vivo || !caixa.current) return;
      const alvo = document.createElement("div");
      caixa.current.appendChild(alvo);
      player = new API.Player(alvo, {
        videoId: musica.youtube_id,
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1 },
        events: {
          onStateChange: (ev: { data: number }) => {
            tocando.current = ev.data === 1;
            if (ev.data === 0) setFim(true);
          },
          onError: () => setFalhou(true),
        },
      });
    });
    return () => {
      vivo = false;
      tocando.current = false;
      player?.destroy();
    };
  }, [pronto, musica.youtube_id]);

  const desligarMic = useCallback(() => {
    const s = som.current;
    som.current = null;
    if (!s) return;
    clearInterval(s.relogio);
    s.fluxo.getTracks().forEach((t) => t.stop());
    void s.ctx.close();
  }, []);

  useEffect(() => {
    fechado.current = false;
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const tecla = (ev: KeyboardEvent) => ev.key === "Escape" && sair();
    window.addEventListener("keydown", tecla);
    return () => {
      fechado.current = true;
      document.body.style.overflow = antes;
      window.removeEventListener("keydown", tecla);
      desligarMic();
    };
  }, [sair, desligarMic]);

  // O som é medido aqui no aparelho: não é gravado nem enviado
  async function ligarMic() {
    if (som.current) {
      desligarMic();
      setMic("desligado");
      setNivel(0);
      return;
    }
    try {
      const fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (fechado.current || som.current) {
        fluxo.getTracks().forEach((t) => t.stop());
        return;
      }
      const ctx = new AudioContext();
      const analise = ctx.createAnalyser();
      analise.fftSize = 1024;
      ctx.createMediaStreamSource(fluxo).connect(analise);
      const buf = new Float32Array(analise.fftSize);
      let seguidas = 0;
      const relogio = setInterval(() => {
        analise.getFloatTimeDomainData(buf);
        let soma = 0;
        for (const v of buf) soma += v * v;
        const forca = Math.min(1, Math.sqrt(soma / buf.length) * 6);
        setNivel(forca);
        if (!tocando.current) return;
        const canta = forca > 0.12;
        seguidas = canta ? seguidas + 1 : Math.max(0, seguidas - 3);
        const ganho = canta ? 10 + Math.min(20, Math.floor(seguidas / 5)) : 0;
        setCombo(seguidas);
        setPlacar((p) => ({ pontos: p.pontos + ganho, cantou: p.cantou + (canta ? 1 : 0), total: p.total + 1 }));
      }, 150);
      som.current = { ctx, fluxo, relogio };
      setMic("ligado");
    } catch {
      setMic("negado");
    }
  }

  const parte = placar.total ? placar.cantou / placar.total : 0;
  const estrelas = parte > 0.4 ? 5 : parte > 0.3 ? 4 : parte > 0.2 ? 3 : parte > 0.08 ? 2 : 1;
  const comPontos = placar.total > 0;
  const botao = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 font-bold";

  return (
    <div role="dialog" aria-modal="true" aria-label={`Karaokê: ${musica.titulo}`} className="fixed inset-0 z-[90] flex flex-col overflow-hidden bg-black text-white" style={{ "--luz1": luz[0], "--luz2": luz[1] } as CSSProperties}>
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="karaoke-feixe left-[8%]" />
        <span className="karaoke-feixe karaoke-feixe-2 left-[36%]" />
        <span className="karaoke-feixe karaoke-feixe-3 left-[64%]" />
        <span className="karaoke-feixe karaoke-feixe-2 left-[92%]" />
        <span className="karaoke-piso" />
      </div>

      <div className="relative flex items-center gap-3 p-3">
        <button type="button" onClick={sair} aria-label="Sair do palco" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/15">
          <Icone nome="fechar" className="h-6 w-6" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-titulo text-2xl leading-none tracking-wide sm:text-4xl">{musica.titulo}</p>
          <p className="truncate text-sm text-white/75">{[musica.artista, estilo].filter(Boolean).join(" · ")}</p>
        </div>
        {mic === "ligado" && <p className="shrink-0 font-titulo text-3xl tabular-nums tracking-wide text-amarelo sm:text-5xl">{placar.pontos.toLocaleString("pt-BR")}</p>}
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center gap-4 px-2 sm:px-6">
        <div className="hidden shrink-0 items-end gap-1 text-(--luz1) lg:flex">
          <Dancarino className="h-56" />
        </div>
        <div className="w-full max-w-[min(64rem,calc((100dvh-15rem)*16/9))]">
          {fim ? (
            <div className="grid place-items-center rounded-3xl bg-black/60 px-4 py-10 text-center ring-2 ring-(--luz1)">
              <p className="font-titulo text-5xl leading-none tracking-wide sm:text-7xl">{!comPontos || estrelas < 3 ? "Que louvor!" : estrelas === 5 ? "Glória!" : "Arrasou!"}</p>
              {comPontos && (
                <>
                  <p className="mt-4 flex gap-1" role="img" aria-label={`${estrelas} de 5 estrelas`}>
                    {[1, 2, 3, 4, 5].map((k) => (
                      <Icone key={k} nome="estrela" className={`h-9 w-9 ${k <= estrelas ? "text-amarelo" : "text-white/20"}`} />
                    ))}
                  </p>
                  <p className="mt-3 text-xl font-bold">{placar.pontos.toLocaleString("pt-BR")} pontos</p>
                </>
              )}
            </div>
          ) : (
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-black shadow-[0_0_60px_-10px_var(--luz1)] ring-2 ring-(--luz1)">
              <div ref={caixa} className="absolute inset-0 [&_iframe]:h-full [&_iframe]:w-full" />
              {!pronto && (
                <p key={conta} className="absolute inset-0 grid animate-[surgir_.3s] place-items-center font-titulo text-9xl text-(--luz2)">
                  {conta}
                </p>
              )}
              {falhou && (
                <p role="alert" className="absolute inset-0 grid place-items-center bg-black p-6 text-center font-semibold">
                  Este vídeo não abriu aqui. Toque em Próxima.
                </p>
              )}
            </div>
          )}
        </div>
        <div className="hidden shrink-0 items-end gap-1 text-(--luz2) lg:flex">
          <Dancarino atraso={-450} className="h-56" />
        </div>
      </div>

      <div aria-hidden className="relative flex h-24 items-end justify-center gap-4 lg:hidden">
        {[0, 1, 2, 3].map((k) => (
          <Dancarino key={k} atraso={k * -190} className={`h-24 ${k % 2 ? "text-(--luz2)" : "text-(--luz1)"}`} />
        ))}
      </div>

      <div className="relative p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        {mic === "ligado" && !fim && (
          <div className="mx-auto mb-2 flex max-w-xl items-center gap-3">
            <span className="h-3 flex-1 overflow-hidden rounded-full bg-white/15">
              <span className="block h-full origin-left rounded-full bg-(--luz1) transition-transform duration-150" style={{ transform: `scaleX(${nivel})` }} />
            </span>
            <span className="w-28 text-right font-titulo text-2xl leading-none tracking-wide">{elogio(combo)}</span>
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-2">
          {!fim && (
            <button type="button" onClick={ligarMic} aria-pressed={mic === "ligado"} className={`${botao} ${mic === "ligado" ? "bg-white text-black" : "bg-amarelo text-zinc-900"}`}>
              <Icone nome="som" className="h-5 w-5" /> {mic === "ligado" ? "Desligar microfone" : "Valer pontos"}
            </button>
          )}
          {seguinte && (
            <button type="button" onClick={proxima} className={`${botao} max-w-full bg-white/15`}>
              <Icone nome="proximo" className="h-5 w-5 shrink-0" /> <span className="truncate">Próxima: {seguinte.titulo}</span>
            </button>
          )}
        </div>
        <p className="mx-auto mt-2 max-w-xl text-center text-xs text-white/65">
          {mic === "negado" ? "O microfone não foi liberado. Dá para cantar assim mesmo, só não conta pontos." : "Os pontos usam o microfone para medir o quanto você canta, não a afinação. Nada é gravado nem enviado."}
        </p>
      </div>
    </div>
  );
}
