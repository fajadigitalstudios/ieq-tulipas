"use client";

import { useEffect, useRef, useState } from "react";
import { Icone } from "@/components/icone";
import { juntarFuncoes, quandoEscala, textoEscala, type DadosEscala } from "@/lib/escalas";

const L = 1080;
const M = 72;

function quebrar(c: CanvasRenderingContext2D, texto: string, largura: number) {
  const linhas: string[] = [];
  let atual = "";
  for (let palavra of texto.split(/\s+/)) {
    if (!atual || c.measureText(`${atual} ${palavra}`).width <= largura) atual = atual ? `${atual} ${palavra}` : palavra;
    else {
      linhas.push(atual);
      atual = palavra;
    }
    // Palavra maior que a coluna: corta no meio
    while (c.measureText(atual).width > largura && atual.length > 1) {
      let n = atual.length - 1;
      while (n > 1 && c.measureText(atual.slice(0, n)).width > largura) n--;
      linhas.push(atual.slice(0, n));
      palavra = atual.slice(n);
      atual = palavra;
    }
  }
  return atual ? [...linhas, atual] : linhas;
}

/** Desenha a escala em forma de lista. A altura acompanha a quantidade de nomes. */
async function desenhar(tela: HTMLCanvasElement, e: DadosEscala, valeu: () => boolean) {
  const bebas = getComputedStyle(document.documentElement).getPropertyValue("--font-bebas") || "sans-serif";
  const inter = getComputedStyle(document.documentElement).getPropertyValue("--font-inter") || "sans-serif";
  const logo = new Image();
  logo.src = "/marca/logo-oficial.webp";
  await Promise.all([logo.decode().catch(() => {}), document.fonts.load(`100px ${bebas}`), document.fonts.load(`700 40px ${inter}`), document.fonts.load(`400 40px ${inter}`)]);
  if (!valeu()) return;
  const c = tela.getContext("2d");
  if (!c) return;

  const fonte = { titulo: `120px ${bebas}`, sub: `700 42px ${inter}`, texto: `400 38px ${inter}`, nome: `700 42px ${inter}` };
  const medir = (f: string, t: string, largura: number) => {
    c.font = f;
    return quebrar(c, t, largura);
  };
  const quando = quandoEscala(e.data, e.hora);
  const colunaNome = 430;
  const blocos = [
    { f: fonte.titulo, cor: "#121110", linhas: medir(fonte.titulo, `Escala: ${e.grupo}`, L - 2 * M), alt: 112 },
    { f: fonte.sub, cor: "#121110", linhas: medir(fonte.sub, e.titulo, L - 2 * M), alt: 56 },
    { f: fonte.texto, cor: "#4a4642", linhas: medir(fonte.texto, quando.charAt(0).toUpperCase() + quando.slice(1), L - 2 * M), alt: 52 },
  ];
  const itens = juntarFuncoes(e.linhas).map(([funcao, nomes]) => ({
    funcao: medir(fonte.texto, funcao, colunaNome - M - 30),
    nomes: nomes.flatMap((n) => medir(fonte.nome, n, L - M - colunaNome)),
  }));
  if (e.materiais.length) itens.push({ funcao: medir(fonte.texto, e.materiais.some((m) => m.tipo !== "musica") ? "Para ver antes" : "Músicas", colunaNome - M - 30), nomes: e.materiais.flatMap((m) => medir(fonte.nome, m.detalhe ? `${m.titulo} (${m.detalhe})` : m.titulo, L - M - colunaNome)) });
  const obs = e.observacao ? e.observacao.split("\n").flatMap((o) => medir(fonte.texto, o, L - 2 * M)) : [];
  const altItem = (i: (typeof itens)[number]) => Math.max(i.funcao.length, i.nomes.length) * 54 + 36;
  const altura = 220 + blocos.reduce((s, b) => s + b.linhas.length * b.alt, 0) + 40 + itens.reduce((s, i) => s + altItem(i), 0) + (obs.length ? obs.length * 52 + 50 : 0) + 60;

  tela.width = L;
  tela.height = altura;
  c.fillStyle = "#ffffff";
  c.fillRect(0, 0, L, altura);
  ["--vermelho", "--amarelo", "--azul", "--roxo"].forEach((cor, i) => {
    c.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(cor) || "#121110";
    c.fillRect((i * L) / 4, 0, L / 4, 20);
  });
  if (logo.naturalWidth) c.drawImage(logo, M, 64, (84 * logo.naturalWidth) / logo.naturalHeight, 84);
  c.textBaseline = "top";
  let y = 196;
  for (const b of blocos) {
    c.font = b.f;
    c.fillStyle = b.cor;
    for (const l of b.linhas) {
      c.fillText(l, M, y);
      y += b.alt;
    }
  }
  y += 40;
  for (const i of itens) {
    c.fillStyle = "#dcd8d2";
    c.fillRect(M, y, L - 2 * M, 2);
    c.fillStyle = "#4a4642";
    c.font = fonte.texto;
    i.funcao.forEach((t, k) => c.fillText(t, M, y + 24 + k * 54));
    c.fillStyle = "#121110";
    c.font = fonte.nome;
    i.nomes.forEach((t, k) => c.fillText(t, colunaNome, y + 21 + k * 54));
    y += altItem(i);
  }
  if (obs.length) {
    c.fillStyle = "#4a4642";
    c.font = fonte.texto;
    y += 30;
    for (const o of obs) {
      c.fillText(o, M, y);
      y += 52;
    }
  }
}

const botao = "flex min-h-12 items-center justify-center gap-2 rounded-full px-5 font-bold transition active:scale-[0.98]";

/** Imagem e texto da escala, prontos para mandar no WhatsApp. */
export function EnviarEscala({ escala, link }: { escala: DadosEscala; link: string }) {
  const tela = useRef<HTMLCanvasElement>(null);
  const [recado, setRecado] = useState("");
  const texto = textoEscala(escala, link);

  useEffect(() => {
    let vivo = true;
    if (tela.current) void desenhar(tela.current, escala, () => vivo);
    return () => {
      vivo = false;
    };
  }, [escala]);

  const enviarImagem = () =>
    tela.current?.toBlob(async (blob) => {
      if (!blob) return setRecado("Não consegui criar a imagem. Use o texto.");
      const arquivo = new File([blob], `escala-${escala.data}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [arquivo] })) {
        try {
          return await navigator.share({ files: [arquivo] });
        } catch (e) {
          if ((e as Error).name === "AbortError") return;
        }
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = arquivo.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
      setRecado("Imagem salva no aparelho. Agora é só anexar no WhatsApp.");
    }, "image/png");
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setRecado("Texto copiado.");
    } catch {
      setRecado("Não consegui copiar. Use o botão de texto no WhatsApp.");
    }
  };

  return (
    <section aria-labelledby="enviar" className="mt-10">
      <h2 id="enviar" className="font-titulo text-4xl leading-none tracking-wide">
        Enviar para o grupo
      </h2>
      <p className="mt-1 text-apagado">Vai o que está salvo: pessoas, músicas, links e orientações. Mudou algo? Salve antes.</p>
      <div className="mt-4 grid gap-5 sm:grid-cols-[minmax(0,20rem)_1fr] sm:items-start">
        <canvas ref={tela} role="img" aria-label={texto.replaceAll("*", "")} className="block w-full rounded-xl border border-linha bg-white" />
        <div className="grid gap-2">
          <button type="button" onClick={enviarImagem} className={`${botao} bg-texto text-fundo`}>
            <Icone nome="imagem" className="h-5 w-5" /> Enviar imagem
          </button>
          <a href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener noreferrer" className={`${botao} bg-suave hover:bg-linha`}>
            Mandar tudo no WhatsApp
          </a>
          <button type="button" onClick={copiar} className={`${botao} bg-suave hover:bg-linha`}>
            Copiar texto
          </button>
          <p role="status" className="min-h-6 text-sm">
            {recado}
          </p>
        </div>
      </div>
    </section>
  );
}
