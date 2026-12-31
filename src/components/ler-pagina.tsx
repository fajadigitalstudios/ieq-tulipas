"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { BotaoFacil } from "@/components/tema";
import { Icone } from "@/components/icone";
import { melhorVoz } from "@/components/biblia-falada";
import { VOZ_DO_IDIOMA, idiomaDoSite } from "@/lib/idioma-site";

const BLOCOS = "h1,h2,h3,h4,p,li,dt,dd,label,summary,a,button";

/** Textos visíveis da página, na ordem, sem repetir o que está dentro de outro bloco. */
function trechosDaPagina() {
  const vistos: Element[] = [];
  const textos: string[] = [];
  for (const el of document.querySelectorAll<HTMLElement>(BLOCOS.split(",").map((b) => `main ${b}`).join(","))) {
    // Quem tem blocos dentro é lido por eles
    if (el.closest("[data-sem-voz],[aria-hidden=true]") || !el.checkVisibility?.() || el.querySelector("h1,h2,h3,h4,p,li,dt,dd") || vistos.some((v) => v.contains(el))) continue;
    const t = el.innerText.replace(/\s+/g, " ").trim();
    if (!t) continue;
    vistos.push(el);
    textos.push(t);
  }
  return textos;
}

/** Só nos modos de leitura: barra no alto da página para ouvir o texto com a voz do próprio aparelho (grátis) e para sair do modo. */
export function LerPagina() {
  const caminho = usePathname();
  const [lendo, setLendo] = useState(false);
  const parar = () => {
    window.speechSynthesis?.cancel();
    setLendo(false);
  };
  // Trocou de página: para de falar
  const [onde, setOnde] = useState(caminho);
  if (onde !== caminho) {
    setOnde(caminho);
    setLendo(false);
  }
  useEffect(() => () => window.speechSynthesis?.cancel(), [caminho]);

  const ler = () => {
    const s = window.speechSynthesis;
    const textos = trechosDaPagina();
    if (!s || !textos.length) return;
    s.cancel();
    const lang = VOZ_DO_IDIOMA[idiomaDoSite()] ?? "pt-BR";
    const voz = melhorVoz(lang);
    textos.forEach((t, i) => {
      const f = new SpeechSynthesisUtterance(t);
      f.lang = lang;
      f.rate = 0.9;
      if (voz) f.voice = voz;
      if (i === textos.length - 1) f.onend = () => setLendo(false);
      s.speak(f);
    });
    setLendo(true);
  };

  return (
    <div data-sem-voz className="so-facil sticky top-[4.25rem] z-30 border-b border-linha bg-fundo py-2">
      <div className="mx-auto flex max-w-6xl gap-2 px-4 sm:px-5">
        <button type="button" onClick={lendo ? parar : ler} className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-full bg-texto px-4 sm:flex-none sm:px-12 font-bold leading-tight text-fundo [--icone-corte:var(--texto)]">
          <Icone nome={lendo ? "fechar" : "som"} className="h-7 w-7 shrink-0" /> {lendo ? "Parar" : "Ouvir"}
        </button>
        <BotaoFacil curto className="flex min-h-14 items-center justify-center rounded-full border-2 border-texto px-4 font-bold leading-tight" />
      </div>
    </div>
  );
}
