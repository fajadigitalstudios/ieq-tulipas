"use client";

import { useCallback, useRef, useState } from "react";
import { recorde } from "./catalogo";
import { ALT, LARG, TelaJogo, figura, textoHud, type Entrada } from "./canvas";

const BICHOS = ["🐑", "🐄", "🐘", "🦒", "🦁", "🐪", "🐎", "🐇", "🐓", "🐢", "🐻", "🦓"];
const PERIGOS = ["🪨", "⚡"];
type Item = { x: number; y: number; v: number; e: string; ruim: boolean; gira: number };

/** Arca de Noé: pegue os animais, fuja das pedras e raios. Fases cada vez mais rápidas. */
export default function Arca() {
  const [ativo, setAtivo] = useState(true);
  const s = useRef({ arca: LARG / 2, itens: [] as Item[], t: 0, prox: 0, pontos: 0, vidas: 3, pegos: 0, fase: 1, ultimo: "", aviso: "", avisoT: 0, chuva: [] as { x: number; y: number }[], dano: 0, fim: false });

  const quadro = useCallback((ctx: CanvasRenderingContext2D, dt: number, e: Entrada) => {
    const g = s.current;
    g.t += dt;
    const vel = 1 + (g.fase - 1) * 0.22;

    // Arca segue o dedo ou as setas
    if (e.x !== null) g.arca += (e.x - g.arca) * Math.min(1, dt * 14);
    if (e.esquerda) g.arca -= 330 * dt;
    if (e.direita) g.arca += 330 * dt;
    g.arca = Math.max(45, Math.min(LARG - 45, g.arca));

    // Novos itens
    g.prox -= dt;
    if (g.prox <= 0 && !g.fim) {
      const ruim = Math.random() < Math.min(0.45, 0.18 + g.fase * 0.04);
      g.itens.push({ x: 25 + Math.random() * (LARG - 50), y: -30, v: (110 + Math.random() * 60) * vel, e: ruim ? PERIGOS[Math.floor(Math.random() * 2)] : BICHOS[Math.floor(Math.random() * Math.min(BICHOS.length, 4 + g.fase))], ruim, gira: (Math.random() - 0.5) * 2 });
      g.prox = Math.max(0.32, 1.05 - g.fase * 0.08) * (0.7 + Math.random() * 0.6);
    }

    // Céu e chuva
    const ceu = ctx.createLinearGradient(0, 0, 0, ALT);
    ceu.addColorStop(0, g.fase > 3 ? "#1e293b" : "#334155");
    ceu.addColorStop(1, "#0e7490");
    ctx.fillStyle = ceu;
    ctx.fillRect(0, 0, LARG, ALT);
    while (g.chuva.length < 40 + g.fase * 15) g.chuva.push({ x: Math.random() * LARG, y: Math.random() * ALT });
    ctx.strokeStyle = "rgba(186,230,253,.45)";
    ctx.lineWidth = 1.5;
    for (const c of g.chuva) {
      c.y += (500 + g.fase * 60) * dt;
      c.x -= 60 * dt;
      if (c.y > ALT) {
        c.y = -10;
        c.x = Math.random() * (LARG + 60);
      }
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(c.x - 4, c.y + 12);
      ctx.stroke();
    }
    // Água subindo com a fase
    const nivel = ALT - 40 - Math.min(60, g.fase * 6) + Math.sin(g.t * 2) * 3;
    ctx.fillStyle = "#0c4a6e";
    ctx.fillRect(0, nivel + 30, LARG, ALT);

    // Itens caindo
    for (const it of g.itens) {
      it.y += it.v * dt;
      figura(ctx, it.e, it.x, it.y, 34);
      if (!g.fim && it.y > nivel - 18 && it.y < nivel + 20 && Math.abs(it.x - g.arca) < 50) {
        it.y = ALT + 100;
        if (it.ruim) {
          g.vidas--;
          g.dano = 0.4;
          g.aviso = "Ai!";
          g.avisoT = 0.8;
          if (navigator.vibrate) navigator.vibrate(120);
        } else {
          const par = it.e === g.ultimo;
          const ganho = 10 * g.fase * (par ? 2 : 1);
          g.pontos += ganho;
          g.pegos++;
          g.ultimo = par ? "" : it.e;
          g.aviso = par ? `Par! +${ganho}` : `+${ganho}`;
          g.avisoT = 0.7;
          if (g.pegos % 12 === 0) {
            g.fase++;
            g.aviso = `Fase ${g.fase}!`;
            g.avisoT = 1.4;
          }
        }
      }
    }
    g.itens = g.itens.filter((i) => i.y < ALT + 40);

    // Arca
    ctx.save();
    ctx.translate(g.arca, nivel);
    if (g.dano > 0) {
      g.dano -= dt;
      ctx.translate(Math.sin(g.t * 60) * 4, 0);
    }
    ctx.fillStyle = "#7c2d12";
    ctx.beginPath();
    ctx.moveTo(-52, 0);
    ctx.lineTo(52, 0);
    ctx.lineTo(40, 26);
    ctx.lineTo(-40, 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#a16207";
    ctx.fillRect(-28, -18, 56, 18);
    ctx.fillStyle = "#78350f";
    ctx.fillRect(-34, -22, 68, 6);
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(-18, -13, 8, 8);
    ctx.fillRect(10, -13, 8, 8);
    ctx.restore();
    if (g.ultimo) figura(ctx, g.ultimo, g.arca, nivel - 38, 18);

    // Placar
    textoHud(ctx, `${g.pontos}`, 14, 34, 26);
    textoHud(ctx, `Fase ${g.fase}`, LARG / 2, 30, 16, "center");
    textoHud(ctx, "❤".repeat(Math.max(0, g.vidas)), LARG - 14, 32, 20, "right", "#f87171");
    if (g.avisoT > 0) {
      g.avisoT -= dt;
      textoHud(ctx, g.aviso, LARG / 2, ALT / 2 - 40, 30, "center", "#fde047");
    }

    if (g.vidas <= 0 && !g.fim) {
      g.fim = true;
      setTimeout(() => {
        setAtivo(false);
        recorde.salvar("arca_de_noe", g.pontos);
      }, 600);
    }
  }, []);

  return <TelaJogo quadro={quadro} ativo={ativo} rotulo="Jogo Arca de Noé: mova a arca para pegar os animais" />;
}
