"use client";

import { useCallback, useEffect, useState } from "react";
import { marcarPassoDevocional, meuProgressoDevocional, type ProgressoDevocional } from "@/lib/acoes/devocional";

const CHAVE = "devocional-progresso";

/** Hoje no fuso da igreja, "AAAA-MM-DD". */
export const hojeLocal = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());

function lerLocal(): ProgressoDevocional {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? "{}");
    return { logado: false, passos: salvo.passos ?? {}, dias: salvo.dias ?? [] };
  } catch {
    return { logado: false, passos: {}, dias: [] };
  }
}

/**
 * Progresso do devocional: com conta fica salvo no banco; sem conta, no próprio navegador.
 * `pronto` = já carregou (antes disso nada aparece marcado).
 */
export function useProgressoDevocional() {
  const [p, setP] = useState<ProgressoDevocional & { pronto: boolean }>({ logado: false, passos: {}, dias: [], pronto: false });

  useEffect(() => {
    let vivo = true;
    (async () => {
      const servidor = await meuProgressoDevocional().catch(() => null);
      const final = servidor?.logado ? servidor : lerLocal();
      if (vivo) setP({ ...final, pronto: true });
    })();
    return () => {
      vivo = false;
    };
  }, []);

  const marcar = useCallback((devocionalId: string, passo: string) => {
    setP((atual) => {
      const feitos = atual.passos[devocionalId] ?? [];
      const passos = feitos.includes(passo) ? atual.passos : { ...atual.passos, [devocionalId]: [...feitos, passo] };
      const hoje = hojeLocal();
      const dias = passo === "oracao" && !atual.dias.includes(hoje) ? [...atual.dias, hoje] : atual.dias;
      const novo = { ...atual, passos, dias };
      if (!atual.logado) {
        try {
          localStorage.setItem(CHAVE, JSON.stringify({ passos, dias }));
        } catch {}
      }
      return novo;
    });
    void marcarPassoDevocional(devocionalId, passo).catch(() => null);
  }, []);

  return { ...p, marcar };
}
