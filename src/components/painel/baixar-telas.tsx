"use client";

import { useState } from "react";
import type { Tela } from "@/components/painel/telao";
import { quebrar } from "@/lib/quebrar-linhas";

const L = 1920;
const A = 1080;
const arquivoDe = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "tela";

async function abrirImagem(src: string) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = src;
  await img.decode();
  return img;
}

/** A tela do telão como imagem comum: a arte vira JPG e o texto vira PNG de 1920 × 1080, que qualquer programa de projeção abre. */
async function gerar(tela: Tela, nome: string): Promise<File> {
  const canvas = document.createElement("canvas");
  const c = canvas.getContext("2d")!;
  const fundo = await abrirImagem(tela.imagem ?? "/telao/fundo.jpg");
  canvas.width = tela.imagem ? fundo.naturalWidth : L;
  canvas.height = tela.imagem ? fundo.naturalHeight : A;
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.drawImage(fundo, 0, 0, canvas.width, canvas.height);
  if (!tela.imagem) {
    const raiz = getComputedStyle(document.documentElement);
    const bebas = raiz.getPropertyValue("--font-bebas") || "sans-serif";
    const inter = raiz.getPropertyValue("--font-inter") || "sans-serif";
    await Promise.all([document.fonts.load(`100px ${bebas}`), document.fonts.load(`700 64px ${inter}`)]);
    const largura = L * 0.86;
    let tamanho = 200;
    let linhas: string[];
    do {
      tamanho -= 6;
      c.font = `${tamanho}px ${bebas}`;
      linhas = tela.linhas.flatMap((l) => quebrar(c, l, largura));
    } while (tamanho > 40 && (linhas.length * tamanho * 1.1 > 740 || (tela.linhas.length > 1 && linhas.length > tela.linhas.length)));
    const alto = 64;
    let y = (A - alto - 30 - linhas.length * tamanho * 1.1) / 2;
    c.textAlign = "center";
    c.textBaseline = "top";
    c.fillStyle = "#f2b705";
    c.font = `700 ${alto}px ${inter}`;
    c.fillText(tela.alto, L / 2, y);
    y += alto + 30;
    c.fillStyle = "#ffffff";
    c.font = `${tamanho}px ${bebas}`;
    for (const l of linhas) {
      c.fillText(l, L / 2, y);
      y += tamanho * 1.1;
    }
  }
  const [tipo, ext] = tela.imagem ? ["image/jpeg", "jpg"] : ["image/png", "png"];
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, tipo, 0.95));
  if (!blob) throw new Error("sem imagem");
  return new File([blob], `${arquivoDe(nome)}.${ext}`, { type: tipo });
}

/** Baixa ou manda as telas prontas para o Holyrics (ou outro programa de projeção). */
export function BaixarTelas({ telas, nome }: { telas: Tela[]; nome: string }) {
  const [recado, setRecado] = useState("");

  async function entregar(mandar: boolean) {
    setRecado("Preparando…");
    try {
      const files = await Promise.all(telas.map((t, i) => gerar(t, telas.length > 1 ? `${nome} ${i + 1}` : nome)));
      if (mandar && navigator.canShare?.({ files })) {
        try {
          await navigator.share({ files });
          return setRecado("");
        } catch (e) {
          if ((e as Error).name === "AbortError") return setRecado("");
        }
      }
      for (const f of files) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(f);
        link.download = f.name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
        // O navegador perde downloads disparados no mesmo instante
        await new Promise((ok) => setTimeout(ok, 250));
      }
      setRecado(`${files.length > 1 ? `${files.length} imagens baixadas.` : "Imagem baixada."}${mandar ? " Agora é só anexar na conversa do WhatsApp." : ""}`);
    } catch {
      setRecado("Não consegui criar a imagem. Tente de novo.");
    }
  }

  if (!telas.length) return null;
  const botao = "min-h-12 rounded-full border-2 border-texto px-5 font-bold";
  const oque = <span className="sr-only"> {nome}</span>;
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => entregar(false)} className={botao}>Baixar{oque}</button>
        <button type="button" onClick={() => entregar(true)} className={botao}>Mandar no WhatsApp{oque}</button>
      </div>
      <p role="status" className={recado ? "mt-2 text-sm" : ""}>{recado}</p>
    </div>
  );
}
