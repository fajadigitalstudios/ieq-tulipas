"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { Icone } from "@/components/icone";

const CHAVE_LEITURA = "biblia-ultima-leitura";
const CHAVE_LETRA = "biblia-tamanho-letra";
const TAMANHOS = [16, 18, 20, 23, 26];

const ouvir = (cb: () => void) => {
  window.addEventListener("storage", cb);
  window.addEventListener("biblia-prefs", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("biblia-prefs", cb);
  };
};
const avisar = () => window.dispatchEvent(new Event("biblia-prefs"));

/** Guarda o capítulo aberto, para o "Continuar lendo". */
export function LembrarLeitura({ href, rotulo }: { href: string; rotulo: string }) {
  useEffect(() => {
    localStorage.setItem(CHAVE_LEITURA, JSON.stringify({ href, rotulo }));
  }, [href, rotulo]);
  return null;
}

export function ContinuarLendo() {
  const salvo = useSyncExternalStore(ouvir, () => localStorage.getItem(CHAVE_LEITURA), () => null);
  if (!salvo) return null;
  let l: { href: string; rotulo: string };
  try {
    l = JSON.parse(salvo);
  } catch {
    return null;
  }
  return (
    <Link href={l.href} className="mt-5 flex items-center gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur hover:bg-white/15">
      <Icone nome="marcador" className="h-8 w-8 text-amarelo" />
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold uppercase tracking-widest text-amarelo">Continuar lendo</span>
        <span className="block text-lg font-bold">{l.rotulo}</span>
      </span>
      <span aria-hidden>→</span>
    </Link>
  );
}

/** Botões A− / A+ para o tamanho da letra do texto bíblico (fica salvo no aparelho). */
export function TamanhoLetra() {
  const i = Number(useSyncExternalStore(ouvir, () => localStorage.getItem(CHAVE_LETRA) ?? "1", () => "1"));
  useEffect(() => {
    document.documentElement.style.setProperty("--letra-biblia", `${TAMANHOS[i] ?? 18}px`);
  }, [i]);
  const mudar = (d: number) => {
    localStorage.setItem(CHAVE_LETRA, String(Math.max(0, Math.min(TAMANHOS.length - 1, i + d))));
    avisar();
  };
  return (
    <span className="flex items-center rounded-full bg-suave" role="group" aria-label="Tamanho da letra">
      <button onClick={() => mudar(-1)} disabled={i <= 0} className="h-9 w-9 rounded-full text-sm font-bold disabled:opacity-30" aria-label="Diminuir letra">
        A−
      </button>
      <button onClick={() => mudar(1)} disabled={i >= TAMANHOS.length - 1} className="h-9 w-9 rounded-full text-base font-bold disabled:opacity-30" aria-label="Aumentar letra">
        A+
      </button>
    </span>
  );
}
