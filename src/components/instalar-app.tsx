"use client";

import Image from "next/image";
import { useState } from "react";
import { Icone } from "@/components/icone";

type PedidoInstalar = Event & { prompt(): Promise<unknown> };
let pedido: PedidoInstalar | null = null;
// O navegador avisa uma vez só, logo que a página abre: guarda para a hora do toque
if (typeof window !== "undefined") window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); pedido = e as PedidoInstalar; });

export function passosDoAparelho() {
  const a = navigator.userAgent;
  if (/Instagram|FBAN|FBAV/.test(a)) return ["Toque nos três pontinhos no alto da tela.", "Escolha abrir no navegador.", "Volte ao fim da página e toque aqui de novo."];
  if (/iPhone|iPad/.test(a) || (/Macintosh/.test(a) && navigator.maxTouchPoints > 1)) return ["Toque em Compartilhar, o quadrado com a seta para cima.", "Role a lista e escolha Adicionar à Tela de Início.", "Toque em Adicionar. O ícone aparece junto dos seus aplicativos."];
  if (/Android/.test(a)) return ["Toque nos três pontinhos do navegador.", "Escolha Instalar aplicativo ou Adicionar à tela inicial.", "Confirme. O ícone aparece junto dos seus aplicativos."];
  return ["Abra o site no celular para ter o ícone na tela.", "No computador, use o Chrome ou o Edge e clique no ícone de instalar, no fim da barra de endereço."];
}

/** Põe o site na tela do celular, como aplicativo. Some para quem já abriu pelo aplicativo. */
export function InstalarApp() {
  const [passos, setPassos] = useState<string[] | null>(null);
  const instalar = async () => {
    if (!pedido) return setPassos(passosDoAparelho());
    const p = pedido;
    pedido = null; // cada pedido só vale uma vez
    await p.prompt();
  };
  return (
    <section aria-label="Baixar o aplicativo" className="mx-auto mb-8 max-w-6xl px-5 [@media(display-mode:standalone)]:hidden">
      <div className="flex flex-col gap-4 rounded-[2.25rem] rounded-br-lg bg-zinc-900 p-5 text-white sm:flex-row sm:items-center sm:p-7">
        <div className="flex items-center gap-4 sm:flex-1">
          <Image src="/marca/icone-app-512.png" alt="" width={64} height={64} className="h-16 w-16 shrink-0 rounded-2xl" />
          <div>
            <p className="font-titulo text-3xl leading-none tracking-wide sm:text-4xl">A igreja no seu celular</p>
            <p className="mt-1 text-sm">Grátis e sem ocupar quase nada de espaço.</p>
          </div>
        </div>
        <button type="button" onClick={instalar} aria-expanded={!!passos} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-amarelo px-6 font-bold text-zinc-900 transition active:scale-95">
          <Icone nome="baixar" className="h-5 w-5" /> Baixar o aplicativo
        </button>
      </div>
      <div aria-live="polite">
        {passos && (
          <ol className="mt-3 list-decimal space-y-1.5 pl-8 pr-4 font-medium">
            {passos.map((p) => <li key={p}>{p}</li>)}
          </ol>
        )}
      </div>
    </section>
  );
}
