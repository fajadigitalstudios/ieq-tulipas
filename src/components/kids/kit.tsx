"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { FRASES } from "./narracao";
import { Icone } from "@/components/icone";

/* ---------- Voz: narração gravada (ElevenLabs), tocada em sequência ---------- */

const norm = (t: string) => t.trim().toLowerCase();
const INDICE = new Map(FRASES.map((f, i) => [norm(f), i]));
let fila: HTMLAudioElement | null = null;
let vezDaFala = 0;

/** Toca uma ou mais frases gravadas, uma depois da outra. Interrompe a fala anterior. */
export function falar(...partes: string[]) {
  if (typeof window === "undefined") return;
  pararFala();
  const minhaVez = ++vezDaFala;
  const arquivos = partes.map((p) => INDICE.get(norm(p))).filter((i): i is number => i !== undefined);
  if (process.env.NODE_ENV !== "production" && arquivos.length < partes.length) console.warn("[kids] frase sem áudio:", partes);
  const tocar = (k: number) => {
    if (k >= arquivos.length || minhaVez !== vezDaFala) return;
    const a = new Audio(`/kids/narracao/f${arquivos[k]}.mp3`);
    fila = a;
    a.onended = () => tocar(k + 1);
    a.play().catch(() => {});
  };
  tocar(0);
}

export function pararFala() {
  vezDaFala++;
  fila?.pause();
  fila = null;
}

/* ---------- Sons curtinhos feitos no próprio navegador (sem arquivos) ---------- */

let ctx: AudioContext | null = null;
function audio() {
  if (typeof window === "undefined") return null;
  ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function tocarNota(freq: number, duracao = 0.35, tipo: OscillatorType = "triangle", atraso = 0) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + atraso;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = tipo;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duracao);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + duracao + 0.05);
}

export const som = {
  acerto: () => [523, 659, 784].forEach((f, i) => tocarNota(f, 0.22, "triangle", i * 0.08)),
  erro: () => tocarNota(196, 0.3, "sine"),
  toque: () => tocarNota(880, 0.08, "sine"),
  vitoria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tocarNota(f, 0.3, "triangle", i * 0.12)),
};

/** Estouro de fogos: um "pof" de ruído filtrado. */
function estouro(atraso = 0, forca = 1) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + atraso;
  const dur = 0.6 + forca * 0.4;
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  const src = a.createBufferSource();
  src.buffer = buf;
  const filtro = a.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.value = 900 + forca * 900;
  const g = a.createGain();
  g.gain.value = 0.18 + forca * 0.22;
  src.connect(filtro).connect(g).connect(a.destination);
  src.start(t);
}

/* ---------- Fogos de artifício (desenhados num canvas por cima da tela) ---------- */

type Faisca = { x: number; y: number; vx: number; vy: number; vida: number; cor: string; tam: number };
type Foguete = { x: number; y: number; vy: number; alvoY: number; cor: string; forca: number };
const CORES_FOGOS = ["#ef4444", "#f59e0b", "#facc15", "#22c55e", "#3b82f6", "#a855f7", "#ec4899", "#ffffff"];

/** "fase" = estourinho rápido; "final" = show grande com vários foguetes. */
export function fogos(tipo: "fase" | "final") {
  if (typeof window === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const cv = document.createElement("canvas");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:60";
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth;
  const H = window.innerHeight;
  cv.width = W * dpr;
  cv.height = H * dpr;
  document.body.appendChild(cv);
  const c = cv.getContext("2d")!;
  c.scale(dpr, dpr);

  const faiscas: Faisca[] = [];
  const foguetes: Foguete[] = [];
  const final = tipo === "final";

  const explodir = (x: number, y: number, cor: string, forca: number) => {
    const n = Math.round(40 + forca * 50);
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + Math.random() * 0.2;
      const vel = (2 + Math.random() * 3) * (0.8 + forca * 0.6);
      faiscas.push({ x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, vida: 1, cor: Math.random() < 0.25 ? "#fff" : cor, tam: 2 + forca * 1.5 });
    }
  };
  const lancar = (atrasoMs: number, forca: number) =>
    setTimeout(() => {
      foguetes.push({ x: W * (0.15 + Math.random() * 0.7), y: H, vy: -(9 + Math.random() * 4) * (H / 800), alvoY: H * (0.15 + Math.random() * 0.3), cor: sortear(CORES_FOGOS), forca });
    }, atrasoMs);

  if (final) {
    for (let i = 0; i < 16; i++) lancar(i * 200 + Math.random() * 120, 1.5);
    setTimeout(() => [0, 1, 2, 3, 4].forEach((k) => lancar(k * 60, 2)), 3400); // grande final
  } else {
    for (let i = 0; i < 2; i++) {
      const x = W * (0.3 + i * 0.4);
      const y = H * 0.35;
      setTimeout(() => {
        explodir(x, y, sortear(CORES_FOGOS), 0.4);
        estouro(0, 0.2);
      }, i * 180);
    }
  }

  const fim = performance.now() + (final ? 6500 : 1800);
  const quadro = () => {
    c.clearRect(0, 0, W, H);
    for (let i = foguetes.length - 1; i >= 0; i--) {
      const f = foguetes[i];
      f.y += f.vy;
      c.fillStyle = "#fde68a";
      c.beginPath();
      c.arc(f.x, f.y, 3, 0, Math.PI * 2);
      c.fill();
      if (f.y <= f.alvoY) {
        explodir(f.x, f.y, f.cor, f.forca);
        estouro(0, f.forca);
        foguetes.splice(i, 1);
      }
    }
    for (let i = faiscas.length - 1; i >= 0; i--) {
      const p = faiscas[i];
      p.vx *= 0.98;
      p.vy = p.vy * 0.98 + 0.06;
      p.x += p.vx;
      p.y += p.vy;
      p.vida -= final ? 0.012 : 0.022;
      if (p.vida <= 0) {
        faiscas.splice(i, 1);
        continue;
      }
      c.globalAlpha = p.vida;
      c.fillStyle = p.cor;
      c.beginPath();
      c.arc(p.x, p.y, p.tam * p.vida + 0.5, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    if (performance.now() < fim || faiscas.length || foguetes.length) requestAnimationFrame(quadro);
    else cv.remove();
  };
  requestAnimationFrame(quadro);
}

/** Acertou / passou de fase: som + fogos contidos. */
export function comemorar() {
  som.acerto();
  fogos("fase");
}

/* ---------- Utilidades ---------- */

export function embaralhar<T>(lista: T[]) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const sortear = <T,>(lista: T[]) => lista[Math.floor(Math.random() * lista.length)];

/* ---------- Moldura de todos os jogos ---------- */

type Molde = {
  titulo: string;
  instrucao: string;
  /** Muda a cada nova instrução falada (ex.: a cor pedida). */
  chaveInstrucao?: string | number;
  venceu: boolean;
  mensagemVitoria?: string;
  onReiniciar: () => void;
  children: ReactNode;
};

export function MoldeJogo({ titulo, instrucao, chaveInstrucao, venceu, mensagemVitoria = "Muito bem!", onReiniciar, children }: Molde) {
  const falouVitoria = useRef(false);

  // Fala a instrução quando o jogo abre ou quando ela muda.
  useEffect(() => {
    const t = setTimeout(() => falar(instrucao), 400);
    return () => clearTimeout(t);
  }, [instrucao, chaveInstrucao]);

  useEffect(() => {
    if (venceu && !falouVitoria.current) {
      falouVitoria.current = true;
      som.vitoria();
      fogos("final");
      setTimeout(() => falar(mensagemVitoria), 700);
    }
    if (!venceu) falouVitoria.current = false;
  }, [venceu, mensagemVitoria]);

  useEffect(() => () => pararFala(), []);

  const botao = "flex h-14 min-w-14 items-center justify-center gap-2 rounded-full bg-white/20 px-4 text-lg font-bold text-white hover:bg-white/30";

  return (
    <div className="mx-auto max-w-3xl px-4">
      <div className="flex items-center justify-between gap-2 py-3">
        <Link href="/kids/jogos" className={botao} aria-label="Voltar para os jogos">
          ← <span className="hidden sm:inline">Jogos</span>
        </Link>
        <h1 className="text-center font-titulo text-3xl leading-none tracking-wide sm:text-5xl">{titulo}</h1>
        <span className="flex gap-2">
          <button type="button" onClick={() => falar(instrucao)} className={botao} aria-label="Ouvir instrução">
            <Icone nome="som" className="h-6 w-6" />
          </button>
          <button type="button" onClick={onReiniciar} className={botao} aria-label="Jogar de novo">
            <Icone nome="recomecar" className="h-6 w-6" />
          </button>
        </span>
      </div>
      <p className="mb-4 rounded-3xl bg-white/15 px-4 py-3 text-center text-xl font-semibold">{instrucao}</p>
      <div className="relative rounded-[2rem] bg-white p-4 text-texto shadow-2xl sm:p-6">
        {children}
        {venceu && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-[2rem] bg-white/95 p-6 text-center">
            <div className="kids-pular text-amarelo-escuro" aria-hidden="true"><Icone nome="estrela" className="h-24 w-24 fill-amarelo" /></div>
            <p className="mt-2 font-titulo text-5xl tracking-wide">{mensagemVitoria}</p>
            <button type="button" onClick={onReiniciar} className="mt-6 h-16 rounded-full bg-azul px-8 text-2xl font-bold text-white shadow-lg">
              Jogar de novo
            </button>
            <Link href="/kids/jogos" className="mt-3 text-lg font-semibold text-apagado underline">
              Escolher outro jogo
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

/** Botão grande e redondo, bom para dedinhos. */
export const botaoKids =
  "flex select-none items-center justify-center rounded-3xl border-4 border-transparent shadow-md transition active:scale-95 focus-visible:border-azul focus-visible:outline-none";
