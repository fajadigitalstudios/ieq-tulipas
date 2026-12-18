"use client";

import { useCallback, useRef, useState } from "react";
import { recorde } from "./catalogo";
import { ALT, LARG, TelaJogo, figura, textoHud, type Entrada } from "./canvas";

const FAIXAS = [LARG / 2 - 90, LARG / 2, LARG / 2 + 90];
type Coisa = { faixa: number; y: number; tipo: "roda" | "pedra" | "estrela" | "carro" };

/** Travessia do Mar Vermelho: três faixas, troque de faixa para desviar. */
export default function MarVermelho() {
  const [ativo, setAtivo] = useState(true);
  const s = useRef({ faixa: 1, xVis: FAIXAS[1], coisas: [] as Coisa[], dist: 0, vel: 230, prox: 0.8, estrelas: 0, t: 0, fim: false, onda: 0, aviso: "", avisoT: 0 });

  const quadro = useCallback((ctx: CanvasRenderingContext2D, dt: number, e: Entrada) => {
    const g = s.current;
    g.t += dt;
    if (!g.fim) {
      g.vel += dt * 6;
      g.dist += g.vel * dt;
    }
    if (e.deslize) g.faixa = Math.max(0, Math.min(2, g.faixa + e.deslize));
    else if (e.toque && e.x !== null && e.toque !== g.onda) {
      g.onda = e.toque;
      g.faixa = Math.max(0, Math.min(2, g.faixa + (e.x < FAIXAS[g.faixa] ? -1 : 1)));
    }
    g.xVis += (FAIXAS[g.faixa] - g.xVis) * Math.min(1, dt * 16);

    // Obstáculos: nunca fecha as três faixas
    g.prox -= dt * (g.vel / 230);
    if (g.prox <= 0 && !g.fim) {
      const livre = Math.floor(Math.random() * 3);
      const n = Math.random() < Math.min(0.5, g.vel / 900) ? 2 : 1;
      const faixas = [0, 1, 2].filter((f) => f !== livre).sort(() => Math.random() - 0.5).slice(0, n);
      for (const f of faixas) g.coisas.push({ faixa: f, y: -40, tipo: (["roda", "pedra", "carro"] as const)[Math.floor(Math.random() * 3)] });
      if (Math.random() < 0.6) g.coisas.push({ faixa: livre, y: -140, tipo: "estrela" });
      g.prox = Math.max(0.45, 1.1 - g.vel / 1200);
    }

    // Chão de areia entre muralhas de água
    ctx.fillStyle = "#d6b77a";
    ctx.fillRect(0, 0, LARG, ALT);
    ctx.fillStyle = "rgba(120,80,30,.18)";
    for (let i = 0; i < 14; i++) {
      const y = ((i * 60 + g.dist * 0.9) % (ALT + 60)) - 30;
      ctx.fillRect(60 + ((i * 53) % 220), y, 18, 4);
    }
    for (const lado of [0, 1]) {
      const x0 = lado ? LARG - 42 : 0;
      const gr = ctx.createLinearGradient(x0, 0, x0 + 42, 0);
      gr.addColorStop(lado ? 0 : 1, "#38bdf8");
      gr.addColorStop(lado ? 1 : 0, "#075985");
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.moveTo(lado ? LARG : 0, 0);
      for (let y = 0; y <= ALT; y += 20) ctx.lineTo(lado ? LARG - 42 - Math.sin(y / 30 + g.t * 3) * 6 : 42 + Math.sin(y / 30 + g.t * 3) * 6, y);
      ctx.lineTo(lado ? LARG : 0, ALT);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255,.35)";
    ctx.setLineDash([16, 18]);
    ctx.lineDashOffset = -g.dist;
    for (const x of [LARG / 2 - 45, LARG / 2 + 45]) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ALT);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const py = ALT - 90;
    for (const c of g.coisas) {
      c.y += g.vel * dt;
      const x = FAIXAS[c.faixa];
      figura(ctx, c.tipo === "roda" ? "🛞" : c.tipo === "pedra" ? "🪨" : c.tipo === "carro" ? "🐎" : "⭐", x, c.y, c.tipo === "estrela" ? 30 : 40);
      if (!g.fim && Math.abs(c.y - py) < 30 && Math.abs(x - g.xVis) < 34) {
        if (c.tipo === "estrela") {
          g.estrelas++;
          c.y = ALT + 100;
          g.aviso = "+50";
          g.avisoT = 0.5;
        } else {
          g.fim = true;
          if (navigator.vibrate) navigator.vibrate(200);
          setTimeout(() => {
            setAtivo(false);
            recorde.salvar("mar_vermelho", Math.floor(g.dist / 10) + g.estrelas * 50);
          }, 700);
        }
      }
    }
    g.coisas = g.coisas.filter((c) => c.y < ALT + 50);

    // Jogador (Moisés com o cajado)
    figura(ctx, "🧔", g.xVis, py, 40);
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(g.xVis + 18, py - 26);
    ctx.lineTo(g.xVis + 22, py + 18);
    ctx.stroke();
    if (g.fim) textoHud(ctx, "Opa!", LARG / 2, ALT / 2, 40, "center", "#fde047");

    const pts = Math.floor(g.dist / 10) + g.estrelas * 50;
    textoHud(ctx, `${pts}`, 54, 36, 26);
    textoHud(ctx, `⭐ ${g.estrelas}`, LARG - 54, 36, 18, "right");
    if (g.avisoT > 0) {
      g.avisoT -= dt;
      textoHud(ctx, g.aviso, g.xVis, py - 50, 22, "center", "#fde047");
    }
  }, []);

  return <TelaJogo quadro={quadro} ativo={ativo} rotulo="Jogo Travessia do Mar Vermelho: deslize para trocar de faixa" />;
}
