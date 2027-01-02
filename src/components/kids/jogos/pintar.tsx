"use client";

import { porLogo } from "@/lib/logo-tela";
import { chaveDaCrianca } from "@/lib/criancas-kids";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icone } from "@/components/icone";
import { MoldeJogo, falar, fogos, som } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";
import { DESENHOS, svgDe, tracoDe, type Desenho } from "./desenhos-pintar";

type Acao = { t: "cor"; p: number; cor: string } | { t: "traco"; cor: string; tam: number; apaga?: boolean; pts: number[] } | { t: "carimbo"; e: string; x: number; y: number };
type Ferramenta = "balde" | "lapis" | "borracha" | "carimbo";

const CORES = ["#ef4444", "#f97316", "#facc15", "#84cc16", "#16a34a", "#38bdf8", "#2563eb", "#8b5cf6", "#ec4899", "#fbcfe8", "#92400e", "#f5c9a0", "#9ca3af", "#111827", "#ffffff"];
const CARIMBOS = ["⭐", "❤️", "🌈", "🌷", "🐟", "🕊️", "🐑", "☀️"];
const TAMS = [6, 14, 28];
const N = 400;

const guardado = (slug: string): Acao[] => {
  try {
    return JSON.parse(localStorage.getItem(chaveDaCrianca(`kids:pintar:${slug}`)) ?? "[]");
  } catch {
    return [];
  }
};

const imagemDe = (svg: string) =>
  new Promise<HTMLImageElement>((ok, erro) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = erro;
    im.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  });
const coresDe = (acoes: Acao[]) => {
  const c: Record<number, string> = {};
  for (const a of acoes) if (a.t === "cor") c[a.p] = a.cor;
  return c;
};

function riscar(c: CanvasRenderingContext2D, a: Acao) {
  if (a.t === "carimbo") {
    c.font = '56px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#000";
    c.fillText(a.e, a.x, a.y);
  } else if (a.t === "traco") {
    c.globalCompositeOperation = a.apaga ? "destination-out" : "source-over";
    c.strokeStyle = a.cor;
    c.lineWidth = a.tam;
    c.lineCap = c.lineJoin = "round";
    c.beginPath();
    c.moveTo(a.pts[0], a.pts[1]);
    if (a.pts.length === 2) c.lineTo(a.pts[0] + 0.1, a.pts[1]);
    for (let i = 2; i < a.pts.length; i += 2) c.lineTo(a.pts[i], a.pts[i + 1]);
    c.stroke();
    c.globalCompositeOperation = "source-over";
  }
}

function Mesa({ desenho, voltar }: { desenho: Desenho; voltar: () => void }) {
  const livre = desenho.slug === "livre";
  const [acoes, setAcoes] = useState<Acao[]>(() => guardado(desenho.slug));
  const [ferramenta, setFerramenta] = useState<Ferramenta>(livre ? "lapis" : "balde");
  const [cor, setCor] = useState(CORES[0]);
  const [tam, setTam] = useState(TAMS[1]);
  const [carimbo, setCarimbo] = useState(CARIMBOS[0]);
  const tinta = useRef<HTMLCanvasElement>(null);
  const contorno = useRef<HTMLCanvasElement>(null);
  const atual = useRef<Extract<Acao, { t: "traco" }> | null>(null);
  const cores = useMemo(() => coresDe(acoes), [acoes]);

  // Contorno preto numa camada por cima da tinta, para o desenho não sumir.
  useEffect(() => {
    let vivo = true;
    void imagemDe(svgDe(desenho, {})).then((im) => {
      const c = contorno.current?.getContext("2d");
      if (!vivo || !c) return;
      c.drawImage(im, 0, 0, 800, 800);
      const px = c.getImageData(0, 0, 800, 800);
      for (let i = 0; i < px.data.length; i += 4) {
        px.data[i + 3] = 255 - px.data[i];
        px.data[i] = px.data[i + 1] = px.data[i + 2] = 17;
      }
      c.putImageData(px, 0, 0);
    });
    return () => {
      vivo = false;
    };
  }, [desenho]);

  useEffect(() => {
    const c = tinta.current!.getContext("2d")!;
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.clearRect(0, 0, N, N);
    acoes.forEach((a) => riscar(c, a));
    try {
      localStorage.setItem(chaveDaCrianca(`kids:pintar:${desenho.slug}`), JSON.stringify(acoes));
    } catch {
      // aparelho sem espaço: o desenho continua na tela
    }
  }, [acoes, desenho.slug]);

  const ponto = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * N), Math.round(((e.clientY - r.top) / r.height) * N)];
  };
  function comecar(e: React.PointerEvent) {
    const [x, y] = ponto(e);
    if (ferramenta === "carimbo") {
      som.toque();
      return setAcoes((a) => [...a, { t: "carimbo", e: carimbo, x, y }]);
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    atual.current = { t: "traco", cor, tam: ferramenta === "borracha" ? tam * 1.6 : tam, apaga: ferramenta === "borracha", pts: [x, y] };
    riscar(tinta.current!.getContext("2d")!, atual.current);
  }
  function continuar(e: React.PointerEvent) {
    const a = atual.current;
    if (!a) return;
    const [x, y] = ponto(e);
    const n = a.pts.length;
    if (Math.hypot(a.pts[n - 2] - x, a.pts[n - 1] - y) < 2) return;
    riscar(tinta.current!.getContext("2d")!, { ...a, pts: [a.pts[n - 2], a.pts[n - 1], x, y] });
    a.pts.push(x, y);
  }
  function terminar() {
    const a = atual.current;
    atual.current = null;
    if (a) setAcoes((l) => [...l, a]);
  }
  function pronto() {
    som.vitoria();
    fogos("final");
    falar("Que desenho lindo!");
  }
  async function guardar() {
    const c = document.createElement("canvas");
    c.width = 800;
    c.height = 920;
    const x = c.getContext("2d")!;
    x.drawImage(await imagemDe(svgDe(desenho, cores)), 0, 0, 800, 800);
    x.drawImage(tinta.current!, 0, 0);
    x.drawImage(contorno.current!, 0, 0);
    await porLogo(c, 800);
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `meu-desenho-${desenho.slug}.png`;
    a.click();
  }

  const botao = (on: boolean) => `flex min-h-14 flex-1 flex-col items-center justify-center rounded-2xl text-xs font-bold transition active:scale-95 ${on ? "bg-roxo text-white" : "bg-stone-100 text-zinc-800"}`;
  const limpar = () => setAcoes([]);

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <button onClick={voltar} className="min-h-12 shrink-0 rounded-full bg-amarelo px-5 font-bold text-zinc-900">
          Outro
        </button>
        <span className="truncate text-center text-lg font-bold">{desenho.nome}</span>
        <button onClick={pronto} className="flex min-h-12 items-center gap-1 rounded-full bg-emerald-600 px-4 font-bold text-white">
          <Icone nome="check" className="h-5 w-5" /> Pronto
        </button>
      </div>

      <div className="relative mx-auto aspect-square w-full max-w-lg touch-none select-none overflow-hidden rounded-3xl border-4 border-zinc-900 bg-white">
        <svg viewBox={`0 0 ${N} ${N}`} className="absolute inset-0 h-full w-full" strokeLinejoin="round">
          {desenho.partes.map((p, i) => (
            <path
              key={i}
              d={p.d}
              transform={p.t}
              fill={cores[i] ?? "#fff"}
              stroke="#111"
              strokeWidth={livre ? 0 : tracoDe(p)}
              className="cursor-pointer"
              onPointerDown={() => {
                if (ferramenta !== "balde") return;
                som.toque();
                setAcoes((a) => [...a, { t: "cor", p: i, cor }]);
              }}
            />
          ))}
        </svg>
        <canvas
          ref={tinta}
          width={800}
          height={800}
          aria-label="Folha de desenho"
          onPointerDown={comecar}
          onPointerMove={continuar}
          onPointerUp={terminar}
          onPointerCancel={terminar}
          className={`absolute inset-0 h-full w-full ${ferramenta === "balde" ? "pointer-events-none" : "cursor-crosshair"}`}
        />
        <canvas ref={contorno} width={800} height={800} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />
      </div>

      <div className="mt-3 flex gap-2">
        <button onClick={() => setFerramenta("balde")} className={botao(ferramenta === "balde")} aria-pressed={ferramenta === "balde"}>
          <span className="text-2xl" aria-hidden>🪣</span>Pintar
        </button>
        <button onClick={() => setFerramenta("lapis")} className={botao(ferramenta === "lapis")} aria-pressed={ferramenta === "lapis"}>
          <span className="text-2xl" aria-hidden>🖍️</span>Lápis
        </button>
        <button onClick={() => setFerramenta("carimbo")} className={botao(ferramenta === "carimbo")} aria-pressed={ferramenta === "carimbo"}>
          <span className="text-2xl" aria-hidden>⭐</span>Carimbo
        </button>
        <button onClick={() => setFerramenta("borracha")} className={botao(ferramenta === "borracha")} aria-pressed={ferramenta === "borracha"}>
          <span className="text-2xl" aria-hidden>🧽</span>Borracha
        </button>
      </div>

      {ferramenta === "carimbo" ? (
        <div className="mt-3 grid grid-cols-8 gap-1">
          {CARIMBOS.map((e) => (
            <button key={e} onClick={() => setCarimbo(e)} aria-label={`Carimbo ${e}`} className={`aspect-square rounded-xl text-2xl sm:text-4xl ${carimbo === e ? "bg-amarelo ring-4 ring-zinc-900" : "bg-stone-100"}`}>
              {e}
            </button>
          ))}
        </div>
      ) : (
        <>
          {ferramenta !== "balde" && (
            <div className="mt-3 flex justify-center gap-3">
              {TAMS.map((t) => (
                <button key={t} onClick={() => setTam(t)} aria-label={`Tamanho ${t}`} className={`grid h-14 w-14 place-items-center rounded-full ${tam === t ? "bg-amarelo" : "bg-stone-100"}`}>
                  <span className="rounded-full bg-zinc-900" style={{ width: t, height: t }} />
                </button>
              ))}
            </div>
          )}
          {ferramenta !== "borracha" && (
            <div className="mx-auto mt-3 grid max-w-lg grid-cols-5 gap-2 sm:grid-cols-8">
              {CORES.map((c) => (
                <button key={c} onClick={() => setCor(c)} aria-label={`Cor ${c}`} aria-pressed={cor === c} className={`h-12 rounded-2xl border-2 border-zinc-300 transition ${cor === c ? "scale-105 ring-4 ring-zinc-900" : ""}`} style={{ backgroundColor: c }} />
              ))}
            </div>
          )}
        </>
      )}

      <div className="mt-4 flex justify-center gap-2 text-sm font-bold text-zinc-800">
        <button disabled={!acoes.length} onClick={() => setAcoes((a) => a.slice(0, -1))} className="min-h-12 rounded-full bg-stone-100 px-4 disabled:opacity-40">
          Desfazer
        </button>
        <button disabled={!acoes.length} onClick={limpar} className="min-h-12 rounded-full bg-stone-100 px-4 disabled:opacity-40">
          Limpar
        </button>
        <button onClick={() => void guardar()} className="flex min-h-12 items-center gap-1 rounded-full bg-azul px-4 text-white">
          <Icone nome="baixar" className="h-5 w-5" /> Guardar
        </button>
      </div>
    </div>
  );
}

function Pintar({ onReiniciar }: PropsJogo) {
  const [slug, setSlug] = useState<string | null>(null);
  const desenho = DESENHOS.find((d) => d.slug === slug);
  return (
    <MoldeJogo titulo="Pintar e Desenhar" instrucao="Escolha uma cor e pinte o desenho!" venceu={false} onReiniciar={onReiniciar}>
      {desenho ? (
        <Mesa key={desenho.slug} desenho={desenho} voltar={() => setSlug(null)} />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {DESENHOS.map((d) => (
            <li key={d.slug}>
              <button onClick={() => setSlug(d.slug)} className="w-full rounded-3xl border-4 border-stone-200 bg-white p-2 text-center font-bold text-zinc-900 transition active:scale-95">
                <span className="relative block aspect-square overflow-hidden rounded-2xl">
                  {d.slug === "livre" ? <span className="grid h-full place-items-center bg-stone-50 text-6xl">🖍️</span> : <span className="block h-full w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svgDe(d, coresDe(guardado(d.slug))) }} />}
                </span>
                <span className="mt-1 block text-sm leading-tight sm:text-base">{d.nome}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </MoldeJogo>
  );
}

export default comRodadas(Pintar);
