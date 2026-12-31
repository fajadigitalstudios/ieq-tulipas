"use client";

import { useSyncExternalStore } from "react";
import { Icone } from "@/components/icone";

import { CHAVE_FACIL, CHAVE_LETRA, CHAVE_TEMA as CHAVE, TAMANHOS_LETRA } from "@/lib/tema";

function assinar(fn: () => void) {
  window.addEventListener("tema-mudou", fn);
  return () => window.removeEventListener("tema-mudou", fn);
}
const lerTema = () => document.documentElement.dataset.tema === "escuro";

/** Botão para trocar entre site claro e escuro (fica salvo no aparelho). */
export function BotaoTema({ comTexto, className = "" }: { comTexto?: boolean; className?: string }) {
  const escuro = useSyncExternalStore(assinar, lerTema, () => false);
  const trocar = () => {
    const novo = !escuro;
    if (novo) document.documentElement.dataset.tema = "escuro";
    else delete document.documentElement.dataset.tema;
    try {
      localStorage.setItem(CHAVE, novo ? "escuro" : "claro");
    } catch {}
    window.dispatchEvent(new Event("tema-mudou"));
  };
  const rotulo = escuro ? "Usar site claro" : "Usar site escuro";
  return (
    <button type="button" onClick={trocar} aria-label={comTexto ? undefined : rotulo} title={rotulo} className={className}>
      <Icone nome={escuro ? "brilho" : "lua"} className="h-5 w-5" />
      {comTexto && <span>{escuro ? "Site claro" : "Site escuro"}</span>}
    </button>
  );
}

function lerLetra() {
  const v = parseFloat(document.documentElement.style.getPropertyValue("--escala-letra"));
  return Number.isFinite(v) ? Math.round(v * 100) : 100;
}

function mudarLetra(novo: number) {
  if (novo === 100) document.documentElement.style.removeProperty("--escala-letra");
  else document.documentElement.style.setProperty("--escala-letra", String(novo / 100));
  try {
    localStorage.setItem(CHAVE_LETRA, String(novo));
  } catch {}
  window.dispatchEvent(new Event("letra-mudou"));
}

const lerFacil = () => document.documentElement.dataset.facil === "sim";

/** Liga ou desliga o modo fácil: letra grande, mais contraste, início com poucos botões e leitura em voz alta. */
export function BotaoFacil({ curto, className = "" }: { curto?: boolean; className?: string }) {
  const facil = useSyncExternalStore(assinar, lerFacil, () => false);
  const trocar = () => {
    if (facil) delete document.documentElement.dataset.facil;
    else document.documentElement.dataset.facil = "sim";
    try {
      localStorage.setItem(CHAVE_FACIL, facil ? "nao" : "sim");
    } catch {}
    mudarLetra(facil ? 100 : 140);
    window.dispatchEvent(new Event("tema-mudou"));
    if (!facil) window.scrollTo(0, 0);
  };
  return (
    <button type="button" onClick={trocar} className={className}>
      {!curto && <span className="text-2xl leading-none" aria-hidden>A+</span>}
      {curto ? "Modo normal" : facil ? "Voltar ao site normal" : "Modo fácil: letra grande e voz"}
    </button>
  );
}

/** A− / A+ : diminui ou aumenta a letra do site inteiro (fica salvo no aparelho). */
export function ControleLetra({ className = "" }: { className?: string }) {
  const atual = useSyncExternalStore(assinarLetra, lerLetra, () => 100);
  const i = Math.max(0, TAMANHOS_LETRA.indexOf(atual));
  const mudar = (passo: number) => {
    mudarLetra(TAMANHOS_LETRA[Math.min(TAMANHOS_LETRA.length - 1, Math.max(0, i + passo))]);
  };
  const botao = "grid h-11 min-w-11 place-items-center rounded-full border border-linha px-3 font-bold disabled:opacity-40";
  return (
    <div className={`flex items-center justify-between gap-2 ${className}`} role="group" aria-label="Tamanho da letra">
      <span className="font-semibold">Tamanho da letra</span>
      <span className="flex items-center gap-2">
        <button type="button" onClick={() => mudar(-1)} disabled={i === 0} className={`${botao} text-sm`} aria-label="Diminuir a letra">
          A−
        </button>
        <span className="w-12 text-center text-sm tabular-nums text-apagado">{atual}%</span>
        <button type="button" onClick={() => mudar(1)} disabled={i === TAMANHOS_LETRA.length - 1} className={`${botao} text-lg`} aria-label="Aumentar a letra">
          A+
        </button>
      </span>
    </div>
  );
}

function assinarLetra(fn: () => void) {
  window.addEventListener("letra-mudou", fn);
  return () => window.removeEventListener("letra-mudou", fn);
}
