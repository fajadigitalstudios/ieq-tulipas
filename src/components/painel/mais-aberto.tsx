"use client";

import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { contagem } from "@/components/mais-usados";
import { Icone } from "@/components/icone";
import { CORES_TOPO, FOLHA } from "@/components/ui";
import type { Atalho } from "@/components/painel/inicio";

const chave = (pessoa: string) => `painel-mais-aberto:${pessoa}`;
const ler = (pessoa: string) => {
  try {
    return localStorage.getItem(chave(pessoa)) ?? "{}";
  } catch {
    return "{}";
  }
};

/** Conta, só neste aparelho, quais telas do painel a pessoa mais abre. */
export function MarcarPainel({ pessoa }: { pessoa: string }) {
  const caminho = usePathname();
  useEffect(() => {
    try {
      const c = contagem(ler(pessoa));
      c[caminho] = (Number(c[caminho]) || 0) + 1;
      localStorage.setItem(chave(pessoa), JSON.stringify(c));
    } catch {}
  }, [caminho, pessoa]);
  return null;
}

/** Último destaque do painel: a tela que a pessoa mais abre e que ainda não está nos destaques. */
export function MaisAberto({ pessoa, atalhos }: { pessoa: string; atalhos: Atalho[] }) {
  const c = contagem(useSyncExternalStore(() => () => {}, () => ler(pessoa), () => "{}"));
  const a = atalhos.reduce((m, x) => ((c[x.href] ?? 0) > (c[m.href] ?? 0) ? x : m), atalhos[0]);
  return (
    <Link href={a.href} className={`${FOLHA} ${CORES_TOPO.vermelho} flex h-full flex-col justify-between gap-5 p-4 transition active:scale-[0.98] sm:min-h-44 sm:p-5`}>
      <Icone nome={a.icone} className="h-10 w-10 sm:h-12 sm:w-12" />
      <span>
        <span className="block text-balance font-titulo text-[1.7rem] leading-[0.95] tracking-wide sm:text-3xl">{a.titulo}</span>
        <span className="mt-1.5 block text-sm font-medium leading-snug">{c[a.href] ? "O que você mais abre" : "Aqui fica o que você mais abrir"}</span>
      </span>
    </Link>
  );
}
