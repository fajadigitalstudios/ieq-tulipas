"use client";

import { useCallback, useEffect, useState } from "react";
import { marcarDiaPlano, meusPlanosLidos } from "@/lib/acoes/devocional";

const CHAVE = "planos-tema-lidos";

function lerLocal(): Record<string, number[]> {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) ?? "{}");
  } catch {
    return {};
  }
}

/** Dias lidos nos planos por tema: com conta, no banco; sem conta, no navegador. */
export function useProgressoPlanos() {
  const [p, setP] = useState<{ logado: boolean; lidos: Record<string, number[]>; pronto: boolean }>({ logado: false, lidos: {}, pronto: false });

  useEffect(() => {
    let vivo = true;
    (async () => {
      const s = await meusPlanosLidos().catch(() => null);
      if (vivo) setP(s?.logado ? { ...s, pronto: true } : { logado: false, lidos: lerLocal(), pronto: true });
    })();
    return () => {
      vivo = false;
    };
  }, []);

  const marcar = useCallback((slug: string, dia: number, lido: boolean) => {
    setP((atual) => {
      const dias = new Set(atual.lidos[slug] ?? []);
      if (lido) dias.add(dia);
      else dias.delete(dia);
      const lidos = { ...atual.lidos, [slug]: [...dias] };
      if (!atual.logado) {
        try {
          localStorage.setItem(CHAVE, JSON.stringify(lidos));
        } catch {}
      }
      return { ...atual, lidos };
    });
    void marcarDiaPlano(slug, dia, lido).catch(() => null);
  }, []);

  return { ...p, marcar };
}
