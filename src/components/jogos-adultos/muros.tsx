"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { recorde } from "./catalogo";

const L = 10;
const A = 20;
const FORMAS: { m: number[][]; cor: string }[] = [
  { m: [[1, 1, 1, 1]], cor: "#0ea5e9" },
  { m: [[1, 1], [1, 1]], cor: "#eab308" },
  { m: [[0, 1, 0], [1, 1, 1]], cor: "#a855f7" },
  { m: [[1, 0, 0], [1, 1, 1]], cor: "#3b82f6" },
  { m: [[0, 0, 1], [1, 1, 1]], cor: "#f97316" },
  { m: [[0, 1, 1], [1, 1, 0]], cor: "#22c55e" },
  { m: [[1, 1, 0], [0, 1, 1]], cor: "#ef4444" },
];
const VERSOS = [
  "“Levantemo-nos e edifiquemos.” (Neemias 2:18)",
  "“O Deus dos céus é o que nos fará prosperar.” (Neemias 2:20)",
  "“O povo tinha ânimo para trabalhar.” (Neemias 4:6)",
  "“Lembrai-vos do Senhor, grande e temível.” (Neemias 4:14)",
  "“A alegria do Senhor é a vossa força.” (Neemias 8:10)",
  "“Acabou-se o muro... em cinquenta e dois dias.” (Neemias 6:15)",
];

type Peca = { m: number[][]; cor: string; x: number; y: number };
type Grade = (string | null)[][];

const vazia = (): Grade => Array.from({ length: A }, () => Array<string | null>(L).fill(null));
const nova = (): Peca => {
  const f = FORMAS[Math.floor(Math.random() * FORMAS.length)];
  return { m: f.m, cor: f.cor, x: Math.floor((L - f.m[0].length) / 2), y: 0 };
};
const girar = (m: number[][]) => m[0].map((_, i) => m.map((r) => r[i]).reverse());
const cabe = (g: Grade, p: Peca) => p.m.every((linha, dy) => linha.every((v, dx) => !v || (p.x + dx >= 0 && p.x + dx < L && p.y + dy < A && (p.y + dy < 0 || !g[p.y + dy][p.x + dx]))));

export default function Muros() {
  const [grade, setGrade] = useState<Grade>(vazia);
  const [peca, setPeca] = useState<Peca>(nova);
  const [prox, setProx] = useState<Peca>(nova);
  const [pontos, setPontos] = useState(0);
  const [linhas, setLinhas] = useState(0);
  const [verso, setVerso] = useState<string | null>(null);
  const [estado, setEstado] = useState<"jogando" | "pausa" | "fim">("jogando");
  const [novoRecorde, setNovoRecorde] = useState(false);
  const nivel = Math.floor(linhas / 8) + 1;
  const toque = useRef<{ x: number; y: number } | null>(null);

  const fixar = useCallback(
    (p: Peca) => {
      const g = grade.map((r) => [...r]);
      p.m.forEach((linha, dy) => linha.forEach((v, dx) => v && p.y + dy >= 0 && (g[p.y + dy][p.x + dx] = p.cor)));
      const restantes = g.filter((r) => r.some((c) => !c));
      const feitas = A - restantes.length;
      const nG = [...Array.from({ length: feitas }, () => Array<string | null>(L).fill(null)), ...restantes];
      setGrade(nG);
      if (feitas) {
        setPontos((s) => s + [0, 100, 300, 500, 800][feitas] * nivel);
        const t = linhas + feitas;
        setLinhas(t);
        if (Math.floor(t / 5) > Math.floor(linhas / 5)) setVerso(VERSOS[Math.floor(t / 5 - 1) % VERSOS.length]);
      }
      const seguinte = { ...prox, x: Math.floor((L - prox.m[0].length) / 2), y: 0 };
      if (!cabe(nG, seguinte)) {
        setEstado("fim");
        setNovoRecorde(recorde.salvar("muros", pontos));
        return;
      }
      setPeca(seguinte);
      setProx(nova());
    },
    [grade, prox, nivel, pontos, linhas],
  );

  const mover = useCallback(
    (dx: number, dy: number, rot = false) => {
      if (estado !== "jogando") return;
      const t = { ...peca, x: peca.x + dx, y: peca.y + dy, m: rot ? girar(peca.m) : peca.m };
      if (cabe(grade, t)) return setPeca(t);
      if (rot) {
        for (const k of [-1, 1, -2, 2]) {
          const c = { ...t, x: t.x + k };
          if (cabe(grade, c)) return setPeca(c);
        }
      }
      if (dy > 0) fixar(peca);
    },
    [peca, grade, estado, fixar],
  );

  const derrubar = () => {
    if (estado !== "jogando") return;
    let t = peca;
    while (cabe(grade, { ...t, y: t.y + 1 })) t = { ...t, y: t.y + 1 };
    setPontos((s) => s + (t.y - peca.y) * 2);
    fixar(t);
  };

  useEffect(() => {
    if (estado !== "jogando") return;
    const id = setInterval(() => mover(0, 1), Math.max(110, 750 - (nivel - 1) * 70));
    return () => clearInterval(id);
  }, [mover, estado, nivel]);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const k: Record<string, () => void> = { ArrowLeft: () => mover(-1, 0), ArrowRight: () => mover(1, 0), ArrowDown: () => mover(0, 1), ArrowUp: () => mover(0, 0, true), " ": derrubar, p: () => setEstado((s) => (s === "jogando" ? "pausa" : s === "pausa" ? "jogando" : s)) };
      if (k[e.key]) {
        e.preventDefault();
        k[e.key]();
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });

  const fantasma = (() => {
    let t = peca;
    while (cabe(grade, { ...t, y: t.y + 1 })) t = { ...t, y: t.y + 1 };
    return t;
  })();
  const celula = (x: number, y: number) => {
    const em = (p: Peca) => p.m[y - p.y]?.[x - p.x];
    if (em(peca)) return { cor: peca.cor, f: false };
    if (grade[y][x]) return { cor: grade[y][x]!, f: false };
    if (em(fantasma)) return { cor: peca.cor, f: true };
    return null;
  };

  const btn = "min-h-14 rounded-2xl bg-white/15 text-2xl font-bold active:scale-95 active:bg-white/30";
  return (
    <div className="mx-auto max-w-md">
      <div className="mb-3 flex items-center justify-between text-sm font-semibold">
        <span>🏆 {pontos}</span>
        <span>🧱 {linhas} fileiras · nível {nivel}</span>
        <button onClick={() => setEstado((s) => (s === "jogando" ? "pausa" : s === "pausa" ? "jogando" : s))} className="rounded-full bg-white/15 px-3 py-1">
          {estado === "pausa" ? "▶" : "⏸"}
        </button>
      </div>
      <div className="flex gap-3">
        <div
          className="relative grid grow touch-none gap-px rounded-xl border-4 border-amber-200/40 bg-stone-900 p-1"
          style={{ gridTemplateColumns: `repeat(${L}, 1fr)` }}
          onTouchStart={(e) => (toque.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
          onTouchEnd={(e) => {
            const t = toque.current;
            if (!t) return;
            const dx = e.changedTouches[0].clientX - t.x;
            const dy = e.changedTouches[0].clientY - t.y;
            if (Math.abs(dx) < 15 && Math.abs(dy) < 15) mover(0, 0, true);
            else if (Math.abs(dx) > Math.abs(dy)) mover(dx > 0 ? 1 : -1, 0);
            else if (dy > 40) derrubar();
          }}
        >
          {Array.from({ length: A }, (_, y) =>
            Array.from({ length: L }, (_, x) => {
              const c = celula(x, y);
              return <div key={`${x}-${y}`} className="aspect-square rounded-[3px]" style={c ? (c.f ? { outline: `2px dashed ${c.cor}`, outlineOffset: -3, opacity: 0.5 } : { background: c.cor, boxShadow: "inset -3px -3px 0 rgba(0,0,0,.3), inset 2px 2px 0 rgba(255,255,255,.35)" }) : { background: "rgba(255,255,255,.04)" }} />;
            }),
          )}
          {estado !== "jogando" && (
            <div className="absolute inset-0 grid place-items-center rounded-lg bg-black/70 p-4 text-center">
              <div>
                <p className="font-titulo text-4xl tracking-wide">{estado === "pausa" ? "Pausa" : "Fim de obra!"}</p>
                {estado === "fim" && (
                  <p className="mt-1">
                    {pontos} pontos {novoRecorde && "· novo recorde!"}
                  </p>
                )}
                <button onClick={() => (estado === "pausa" ? setEstado("jogando") : location.reload())} className="mt-4 min-h-12 rounded-full bg-amber-400 px-6 font-bold text-zinc-900">
                  {estado === "pausa" ? "Continuar" : "Jogar de novo"}
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="w-20 shrink-0 text-center text-xs">
          <p className="mb-1 font-semibold">Próxima</p>
          <div className="grid justify-center gap-px rounded-lg bg-white/10 p-2" style={{ gridTemplateColumns: `repeat(${prox.m[0].length}, 14px)` }}>
            {prox.m.flatMap((r, y) => r.map((v, x) => <div key={`${x}-${y}`} className="size-3.5 rounded-sm" style={{ background: v ? prox.cor : "transparent" }} />))}
          </div>
          <p className="mt-3 text-white/60">Recorde<br />{recorde.ler("muros")}</p>
        </div>
      </div>
      {verso && <p className="mt-3 rounded-2xl bg-amber-400/20 p-3 text-center text-sm italic text-amber-100">{verso}</p>}
      <div className="mt-3 grid grid-cols-4 gap-2" aria-label="Controles">
        <button onClick={() => mover(-1, 0)} className={btn} aria-label="Esquerda">←</button>
        <button onClick={() => mover(0, 0, true)} className={btn} aria-label="Girar">⟳</button>
        <button onClick={() => mover(1, 0)} className={btn} aria-label="Direita">→</button>
        <button onClick={derrubar} className={btn} aria-label="Derrubar">⤓</button>
      </div>
      <p className="mt-3 text-sm text-white/70">Complete fileiras para reconstruir o muro. Teclado: setas, ↑ gira, espaço derruba, P pausa. No celular: toque para girar e deslize para mover.</p>
    </div>
  );
}
