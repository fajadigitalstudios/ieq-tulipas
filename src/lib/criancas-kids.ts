"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { NomeKids } from "@/components/kids/icone-kids";

/** As crianças da casa. Ficam só neste aparelho: o nome nunca vai para o banco nem para a internet. */
export type Crianca = { id: string; nome: string; icone: NomeKids };

export const MAX_CRIANCAS = 7;
export const MAX_NOME = 20;
export const ROSTOS: NomeKids[] = ["ovelha", "pomba", "peixe", "estrela", "arcoIris", "tulipa", "sorriso", "arca", "donut", "sorvete", "foguete", "dinossauro"];
/** A cor é do lugar (1 a 7), para cada criança ter a sua. */
export const COR_CRIANCA = ["bg-[#ffd9d9]", "bg-[#d6e6ff]", "bg-[#ffebad]", "bg-[#e5d8ff]", "bg-[#cdf0d8]", "bg-[#ffd9ec]", "bg-[#ffe0c2]"];
export const corDa = (c: Crianca) => COR_CRIANCA[Number(c.id) - 1];

const LISTA = "kids:criancas", ATIVA = "kids:crianca", MUDOU = "kids-criancas";

const ler = (k: string) => {
  try {
    return localStorage.getItem(k) ?? "";
  } catch {
    return "";
  }
};

function abrir(texto: string): Crianca[] {
  try {
    const l: unknown = JSON.parse(texto || "[]");
    return Array.isArray(l) ? l.filter((c) => /^[1-7]$/.test(c?.id) && typeof c.nome === "string" && ROSTOS.includes(c.icone)).slice(0, MAX_CRIANCAS) : [];
  } catch {
    return [];
  }
}

/** Guarda e avisa as telas. Devolve false quando o aparelho não deixa guardar. */
function guardar(k: string, v: string) {
  try {
    localStorage.setItem(k, v);
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(MUDOU));
  return true;
}

export const escolherCrianca = (id: string) => guardar(ATIVA, id);

/** Sem id, cria no primeiro lugar livre e já escolhe; com id, muda. */
export function salvarCrianca({ id, nome, icone }: { id?: string; nome: string; icone: NomeKids }) {
  const l = abrir(ler(LISTA)), limpo = nome.trim().replace(/\s+/g, " ").slice(0, MAX_NOME);
  const lugar = id ?? COR_CRIANCA.map((_, i) => String(i + 1)).find((n) => !l.some((c) => c.id === n));
  if (!limpo || !lugar) return false;
  const nova = { id: lugar, nome: limpo, icone };
  const ok = guardar(LISTA, JSON.stringify(id ? l.map((c) => (c.id === id ? nova : c)) : [...l, nova]));
  if (ok && !id) escolherCrianca(lugar);
  return ok;
}

/** Tira a criança e o que ela deixou guardado (pinturas e roupas). */
export function tirarCrianca(id: string) {
  const l = abrir(ler(LISTA)).filter((c) => c.id !== id);
  guardar(LISTA, JSON.stringify(l));
  try {
    for (const k of Object.keys(localStorage)) if (/^kids:(pintar|vestir)/.test(k) && (id === "1" ? !/@[2-7]$/.test(k) : k.endsWith(`@${id}`))) localStorage.removeItem(k);
  } catch {
    // aparelho sem memória: não há o que apagar
  }
  if (ler(ATIVA) === id) escolherCrianca(l[0]?.id ?? "");
}

/** Cada criança tem as suas pinturas. A primeira fica com o que já estava guardado no aparelho. */
export const chaveDaCrianca = (k: string) => {
  const id = ler(ATIVA);
  return /^[2-7]$/.test(id) ? `${k}@${id}` : k;
};

const assinar = (f: () => void) => {
  window.addEventListener(MUDOU, f);
  window.addEventListener("storage", f);
  return () => {
    window.removeEventListener(MUDOU, f);
    window.removeEventListener("storage", f);
  };
};

export function useCriancas() {
  const texto = useSyncExternalStore(assinar, () => ler(LISTA), () => ""), id = useSyncExternalStore(assinar, () => ler(ATIVA), () => "");
  const criancas = useMemo(() => abrir(texto), [texto]);
  return { criancas, ativa: criancas.find((c) => c.id === id) };
}
