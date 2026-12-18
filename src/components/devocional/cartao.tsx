"use client";

import { useState } from "react";
import { Icone } from "@/components/icone";
import { tintaArte, urlArte } from "@/lib/artes";

/** Capa ilustrada (paisagem) com o conteúdo por cima. */
export function Capa({ arte, className = "", children }: { arte: number; className?: string; children?: React.ReactNode }) {
  const claro = tintaArte(arte) === "claro";
  return (
    <div className={`relative isolate overflow-hidden ${claro ? "text-white" : "text-zinc-900"} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={urlArte(arte)} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <div className={`absolute inset-0 -z-10 ${claro ? "bg-gradient-to-t from-black/55 via-black/10 to-black/20" : "bg-gradient-to-t from-white/60 via-white/10 to-white/30"}`} />
      {children}
    </div>
  );
}

function quebrar(ctx: CanvasRenderingContext2D, texto: string, largura: number) {
  const linhas: string[] = [];
  let linha = "";
  for (const palavra of texto.split(/\s+/)) {
    const teste = linha ? `${linha} ${palavra}` : palavra;
    if (ctx.measureText(teste).width > largura && linha) {
      linhas.push(linha);
      linha = palavra;
    } else linha = teste;
  }
  if (linha) linhas.push(linha);
  return linhas;
}

function carregarImagem(src: string) {
  return new Promise<HTMLImageElement>((ok, erro) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = erro;
    img.src = src;
  });
}

/** Fotos reais (Unsplash, uso livre) em 1080×1350, uma por dia, em rodízio. */
export const TOTAL_FOTOS_DIA = 54;
export function fotoDoDia(data: string) {
  const dias = Math.floor(Date.parse(`${data}T12:00:00Z`) / 86400000);
  return `/fotos-dia/${String(((dias * 23) % TOTAL_FOTOS_DIA + TOTAL_FOTOS_DIA) % TOTAL_FOTOS_DIA).padStart(2, "0")}.jpg`;
}

/** Desenha o cartão 1080×1350 (formato de post) e devolve um PNG. */
async function gerarPng(foto: string, versiculo: string, referencia: string, pensamento: string | null) {
  const L = 1080;
  const A = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = L;
  canvas.height = A;
  const ctx = canvas.getContext("2d")!;
  const img = await carregarImagem(foto);
  // A foto já é 4:5, igual ao cartão
  ctx.drawImage(img, 0, 0, L, A);
  const claro = true;
  const grad = ctx.createLinearGradient(0, 0, 0, A);
  grad.addColorStop(0, "rgba(0,0,0,0.55)");
  grad.addColorStop(0.5, "rgba(0,0,0,0.3)");
  grad.addColorStop(1, "rgba(0,0,0,0.75)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, L, A);

  const tinta = claro ? "#ffffff" : "#18181b";
  const titulo = getComputedStyle(document.querySelector(".font-titulo") ?? document.body).fontFamily;
  const corpo = getComputedStyle(document.body).fontFamily;
  await document.fonts?.ready;
  ctx.fillStyle = tinta;
  ctx.textAlign = "center";
  ctx.shadowColor = claro ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.4)";
  ctx.shadowBlur = 12;

  // Versículo: diminui a letra até caber
  let tam = 92;
  let linhas: string[] = [];
  do {
    ctx.font = `${tam}px ${titulo}`;
    linhas = quebrar(ctx, `“${versiculo}”`, L - 160);
    tam -= 4;
  } while (linhas.length * tam * 1.15 > 640 && tam > 40);
  const alturaLinha = (tam + 4) * 1.15;
  let y = 230;
  for (const l of linhas) {
    ctx.fillText(l, L / 2, y);
    y += alturaLinha;
  }
  ctx.font = `600 42px ${corpo}`;
  ctx.fillText(referencia, L / 2, y + 30);

  if (pensamento) {
    ctx.font = `500 44px ${corpo}`;
    const lp = quebrar(ctx, pensamento, L - 180);
    let yp = A - 250 - (lp.length - 1) * 58;
    for (const l of lp) {
      ctx.fillText(l, L / 2, yp);
      yp += 58;
    }
  }
  ctx.font = `700 34px ${corpo}`;
  ctx.globalAlpha = 0.85;
  ctx.fillText("IEQ Tulipas · Devocional do dia", L / 2, A - 80);

  return new Promise<Blob>((ok) => canvas.toBlob((b) => ok(b!), "image/png"));
}

/** Cartão "Pensamento do dia": versículo + o que ele quer dizer, sobre uma paisagem. Dá para compartilhar como imagem. */
export function CartaoPensamento({ data, versiculo, referencia, pensamento }: { data: string; versiculo: string; referencia: string; pensamento: string | null }) {
  const foto = fotoDoDia(data);
  const [estado, setEstado] = useState<"" | "gerando" | "baixado">("");

  async function compartilhar() {
    setEstado("gerando");
    try {
      const png = await gerarPng(foto, versiculo, referencia, pensamento);
      const arquivo = new File([png], "pensamento-do-dia.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [arquivo] })) {
        await navigator.share({ files: [arquivo], title: "Pensamento do dia", text: `${versiculo} (${referencia})` });
        setEstado("");
      } else {
        const url = URL.createObjectURL(png);
        const a = document.createElement("a");
        a.href = url;
        a.download = "pensamento-do-dia.png";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        setEstado("baixado");
      }
    } catch {
      setEstado("");
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <div className="relative isolate flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-3xl p-6 text-center text-white shadow-xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={foto} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/30 to-black/75" />
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] opacity-85">Pensamento do dia</p>
        <div>
          <p className="font-titulo text-[1.9rem] leading-[1.1] tracking-wide drop-shadow-lg">“{versiculo}”</p>
          <p className="mt-2 text-base font-semibold opacity-95">{referencia}</p>
        </div>
        <div>
          {pensamento && <p className="text-lg font-medium leading-snug drop-shadow-lg">{pensamento}</p>}
          <p className="mt-3 text-[11px] font-bold uppercase tracking-widest opacity-80">IEQ Tulipas · Devocional do dia</p>
        </div>
      </div>
      <button
        type="button"
        onClick={compartilhar}
        disabled={estado === "gerando"}
        className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-texto font-semibold text-fundo disabled:opacity-60"
      >
        <Icone nome="compartilhar" className="h-5 w-5" />
        {estado === "gerando" ? "Preparando a imagem..." : estado === "baixado" ? "Imagem salva! Compartilhe de novo" : "Compartilhar imagem"}
      </button>
    </div>
  );
}
