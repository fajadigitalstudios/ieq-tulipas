"use client";

import { useCallback, useRef, useState } from "react";
import { recorde } from "./catalogo";
import { ALT, LARG, TelaJogo, figura, textoHud, type Entrada } from "./canvas";

type Coral = { x: number; vao: number; passou: boolean; bolha: boolean };
const LARG_CORAL = 58;

/** Jonas e o Grande Peixe: toque para nadar e passe entre os corais. */
export default function Jonas() {
  const [ativo, setAtivo] = useState(true);
  const s = useRef({ y: ALT / 2, vy: 0, corais: [] as Coral[], prox: 0, pontos: 0, t: 0, toques: 0, comecou: false, fim: false, salvo: false, bolhas: [] as { x: number; y: number; r: number }[] });

  const quadro = useCallback((ctx: CanvasRenderingContext2D, dt: number, e: Entrada) => {
    const g = s.current;
    g.t += dt;
    if (e.toque !== g.toques) {
      g.toques = e.toque;
      if (!g.fim) {
        g.comecou = true;
        g.vy = -300;
      }
    }
    const nivel = Math.min(8, Math.floor(g.pontos / 8));
    const vel = 140 + nivel * 14;
    const vao = Math.max(132, 190 - nivel * 7);
    if (g.comecou) {
      g.vy += 900 * dt;
      g.y += g.vy * dt;
    } else g.y = ALT / 2 + Math.sin(g.t * 3) * 10;

    if (g.comecou && !g.fim) {
      g.prox -= dt;
      if (g.prox <= 0) {
        g.corais.push({ x: LARG + 10, vao: 110 + Math.random() * (ALT - 220 - vao), passou: false, bolha: Math.random() < 0.35 });
        g.prox = Math.max(1.15, 1.7 - nivel * 0.06);
      }
    }

    // Fundo do mar
    const mar = ctx.createLinearGradient(0, 0, 0, ALT);
    mar.addColorStop(0, "#0891b2");
    mar.addColorStop(1, "#083344");
    ctx.fillStyle = mar;
    ctx.fillRect(0, 0, LARG, ALT);
    while (g.bolhas.length < 18) g.bolhas.push({ x: Math.random() * LARG, y: ALT + Math.random() * ALT, r: 2 + Math.random() * 4 });
    ctx.fillStyle = "rgba(255,255,255,.25)";
    for (const b of g.bolhas) {
      b.y -= (30 + b.r * 10) * dt;
      if (b.y < -10) b.y = ALT + 10;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = "#a16207";
    ctx.fillRect(0, ALT - 18, LARG, 18);

    const px = 90;
    for (const c of g.corais) {
      if (!g.fim) c.x -= vel * dt;
      for (const [y0, y1] of [
        [0, c.vao],
        [c.vao + vao, ALT - 18],
      ]) {
        const gr = ctx.createLinearGradient(c.x, 0, c.x + LARG_CORAL, 0);
        gr.addColorStop(0, "#fb7185");
        gr.addColorStop(1, "#be123c");
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.roundRect(c.x, y0, LARG_CORAL, y1 - y0, 14);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.18)";
        for (let y = y0 + 10; y < y1 - 6; y += 22) ctx.fillRect(c.x + 10, y, 8, 8);
      }
      if (c.bolha) {
        const by = c.vao + vao / 2;
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(c.x + LARG_CORAL / 2, by, 10, 0, 7);
        ctx.fill();
        if (Math.abs(c.x + LARG_CORAL / 2 - px) < 22 && Math.abs(by - g.y) < 24) {
          c.bolha = false;
          g.pontos += 5;
        }
      }
      if (!c.passou && c.x + LARG_CORAL < px - 16) {
        c.passou = true;
        g.pontos++;
      }
      const bate = px + 16 > c.x && px - 16 < c.x + LARG_CORAL && (g.y - 14 < c.vao || g.y + 14 > c.vao + vao);
      if (bate && !g.fim) g.fim = true;
    }
    g.corais = g.corais.filter((c) => c.x > -LARG_CORAL - 10);
    if (g.y > ALT - 32 || g.y < 10) g.fim = g.fim || g.comecou;

    ctx.save();
    ctx.translate(px, g.y);
    ctx.rotate(Math.max(-0.5, Math.min(0.9, g.vy / 600)));
    ctx.scale(-1, 1);
    figura(ctx, "🐋", 0, 0, 40);
    ctx.restore();

    textoHud(ctx, `${g.pontos}`, LARG / 2, 54, 40, "center");
    if (!g.comecou) textoHud(ctx, "Toque para nadar", LARG / 2, ALT / 2 + 70, 20, "center", "#fde047");
    if (g.fim && ativo) {
      textoHud(ctx, "Glub!", LARG / 2, ALT / 2, 40, "center", "#fde047");
      if (g.y < ALT - 32) g.y += 200 * dt;
      if (!g.salvo) {
        g.salvo = true;
        setTimeout(() => {
          setAtivo(false);
          recorde.salvar("jonas", g.pontos);
        }, 800);
      }
    }
  }, [ativo]);

  return <TelaJogo quadro={quadro} ativo={ativo} rotulo="Jogo Jonas e o grande peixe: toque para nadar" />;
}
