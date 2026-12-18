"use client";

import { useEffect, useRef } from "react";

export const LARG = 360;
export const ALT = 560;

export type Entrada = { x: number | null; esquerda: boolean; direita: boolean; toque: number; deslize: -1 | 0 | 1 };

/**
 * Tela de jogo em canvas (360×560 lógicos, ajusta ao tamanho do celular).
 * Chama `quadro(ctx, dt, entrada)` a cada quadro; para quando `ativo` for falso.
 */
export function TelaJogo({ quadro, ativo, rotulo }: { quadro: (ctx: CanvasRenderingContext2D, dt: number, e: Entrada) => void; ativo: boolean; rotulo: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const entrada = useRef<Entrada>({ x: null, esquerda: false, direita: false, toque: 0, deslize: 0 });
  const fn = useRef(quadro);
  useEffect(() => {
    fn.current = quadro;
  }, [quadro]);

  useEffect(() => {
    const c = ref.current!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = LARG * dpr;
    c.height = ALT * dpr;
    const ctx = c.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const e = entrada.current;
    const pos = (ev: PointerEvent) => {
      const r = c.getBoundingClientRect();
      return { x: ((ev.clientX - r.left) / r.width) * LARG, y: ((ev.clientY - r.top) / r.height) * ALT };
    };
    const down = (ev: PointerEvent) => {
      ev.preventDefault();
      const p = pos(ev);
      e.x = p.x;
      e.toque++;
    };
    const move = (ev: PointerEvent) => {
      if (ev.pointerType === "mouse" && ev.buttons === 0) return void (e.x = pos(ev).x);
      e.x = pos(ev).x;
    };
    const tecla = (ev: KeyboardEvent, dn: boolean) => {
      if (["ArrowLeft", "a"].includes(ev.key)) {
        e.esquerda = dn;
        if (dn) e.deslize = -1;
      } else if (["ArrowRight", "d"].includes(ev.key)) {
        e.direita = dn;
        if (dn) e.deslize = 1;
      } else if ([" ", "ArrowUp", "w"].includes(ev.key) && dn) e.toque++;
      else return;
      ev.preventDefault();
      e.x = null;
    };
    const kd = (ev: KeyboardEvent) => !ev.repeat && tecla(ev, true);
    const ku = (ev: KeyboardEvent) => tecla(ev, false);
    c.addEventListener("pointerdown", down);
    c.addEventListener("pointermove", move);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      c.removeEventListener("pointerdown", down);
      c.removeEventListener("pointermove", move);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, []);

  useEffect(() => {
    if (!ativo) return;
    const ctx = ref.current!.getContext("2d")!;
    let ultimo = performance.now();
    let id = 0;
    const laco = (t: number) => {
      const dt = Math.min(0.05, (t - ultimo) / 1000);
      ultimo = t;
      fn.current(ctx, dt, entrada.current);
      entrada.current.deslize = 0;
      id = requestAnimationFrame(laco);
    };
    id = requestAnimationFrame(laco);
    return () => cancelAnimationFrame(id);
  }, [ativo]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={rotulo}
      tabIndex={0}
      className="mx-auto block aspect-[360/560] w-full max-w-[420px] touch-none select-none rounded-3xl shadow-2xl ring-4 ring-black/30 outline-none"
    />
  );
}

/** Texto com contorno, para o placar por cima do jogo. */
export function textoHud(ctx: CanvasRenderingContext2D, t: string, x: number, y: number, tam = 20, alinhar: CanvasTextAlign = "left", cor = "#fff") {
  ctx.font = `900 ${tam}px system-ui, sans-serif`;
  ctx.textAlign = alinhar;
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(0,0,0,.55)";
  ctx.strokeText(t, x, y);
  ctx.fillStyle = cor;
  ctx.fillText(t, x, y);
}

/** Desenha um emoji como "sprite" (figura do jogo). */
export function figura(ctx: CanvasRenderingContext2D, e: string, x: number, y: number, tam: number) {
  ctx.font = `${tam}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(e, x, y);
  ctx.textBaseline = "alphabetic";
}
