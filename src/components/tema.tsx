"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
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

type Modo = "sim" | "visual" | null; // "sim" é o Modo Conforto
const lerModo = () => (document.documentElement.dataset.facil ?? null) as Modo;

function mudarModo(novo: Modo) {
  if (novo) document.documentElement.dataset.facil = novo;
  else delete document.documentElement.dataset.facil;
  try {
    localStorage.setItem(CHAVE_FACIL, novo ?? "nao");
  } catch {}
  mudarLetra(novo ? 140 : 100);
  window.dispatchEvent(new Event("tema-mudou"));
  if (novo) window.scrollTo(0, 0);
}

/** Liga ou desliga o Modo Conforto: letra grande, contraste, início com poucos botões e leitura em voz alta. */
export function BotaoFacil({ curto, className = "" }: { curto?: boolean; className?: string }) {
  const modo = useSyncExternalStore(assinar, lerModo, () => null);
  return (
    <button type="button" onClick={() => mudarModo(modo ? null : "sim")} className={className}>
      {!curto && <span className="text-2xl leading-none" aria-hidden>A+</span>}
      {modo ? "Voltar ao site normal" : "Modo Conforto: letra grande e voz"}
    </button>
  );
}

const MODOS = [
  [null, "Site normal", "Letra e cores de sempre"],
  ["sim", "Modo Conforto", "Letra grande, leitura em voz alta e poucos botões"],
  ["visual", "Modo Alto Contraste", "Cores bem fortes, letra grande e leitura em voz alta"],
] as const;

/** Site normal, Modo Conforto ou Alto Contraste. "Site normal" também devolve a letra ao tamanho de sempre. */
export function EscolherModo() {
  const modo = useSyncExternalStore(assinar, lerModo, () => null);
  return (
    <div role="group" aria-label="Modo de leitura" className="grid gap-2">
      {MODOS.map(([m, nome, texto]) => (
        <button key={nome} type="button" aria-pressed={modo === m} onClick={() => mudarModo(m)} className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-2 text-left leading-tight ${modo === m ? "border-texto bg-texto text-fundo [--icone-corte:var(--texto)]" : "border-linha"}`}>
          <span className="flex-1">
            <span className="block font-bold">{nome}</span>
            <span className="block text-sm">{texto}</span>
          </span>
          {modo === m && <Icone nome="check" className="h-6 w-6 shrink-0" />}
        </button>
      ))}
    </div>
  );
}

/** "A+" ao lado do claro/escuro: letra maior, Modo Conforto e Modo Alto Contraste. */
export function BotaoLeitura({ className = "" }: { className?: string }) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      if (!caixa.current?.contains(e.target as Node)) setAberto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAberto(false);
      botao.current?.focus();
    };
    document.addEventListener("mousedown", fora);
    window.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fora);
      window.removeEventListener("keydown", tecla);
    };
  }, [aberto]);
  return (
    <div ref={caixa} className={`letra-fixa relative shrink-0 ${className}`}>
      <button ref={botao} type="button" onClick={() => setAberto((a) => !a)} aria-expanded={aberto} aria-label="A+, tamanho da letra e modos de leitura" title="Tamanho da letra e modos de leitura" className="grid h-11 w-11 place-items-center rounded-full border border-linha text-lg font-bold sm:h-10 sm:w-10">
        A+
      </button>
      {aberto && (
        <div role="region" aria-label="Letra e leitura" className="absolute right-0 z-50 mt-2 w-72 space-y-3 rounded-2xl border border-linha bg-fundo p-3 text-texto shadow-xl">
          <ControleLetra className="flex-wrap px-1" />
          <EscolherModo />
          <BotaoTema comTexto className="flex min-h-12 w-full items-center gap-2 rounded-2xl border border-linha px-4 font-semibold" />
        </div>
      )}
    </div>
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
