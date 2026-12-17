"use client";

import { useSyncExternalStore } from "react";
import { Icone } from "@/components/icone";

import { CHAVE_TEMA as CHAVE } from "@/lib/tema";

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
