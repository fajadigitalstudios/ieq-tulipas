"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { aceitouContagem } from "@/lib/escolha-privacidade";

const codigo = () => Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8);

/** Código aleatório guardado no aparelho: serve para não contar a mesma pessoa duas vezes. */
function guardado(onde: Storage, chave: string): [string, boolean] {
  const tem = onde.getItem(chave);
  if (tem) return [tem, false];
  const novo = codigo();
  onde.setItem(chave, novo);
  return [novo, true];
}

function aparelho() {
  const ua = navigator.userAgent;
  if (/iPad|Tablet|Silk|Kindle|PlayBook/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return "tablet";
  return /Mobi|Android|iPhone|iPod/i.test(ua) ? "celular" : "computador";
}

/** Só o site de verdade conta: computador de desenvolvimento, prévias da Vercel e robôs ficam de fora. */
function conta() {
  const h = location.hostname;
  if (process.env.NODE_ENV !== "production" || h === "localhost" || /^[\d.]+$/.test(h)) return false;
  if (h.endsWith(".vercel.app") && h !== "ieq-tulipas.vercel.app") return false;
  return !navigator.webdriver && !/bot|crawl|spider|lighthouse|headless|preview/i.test(navigator.userAgent);
}

/** Conta a página vista, sem nome, conta ou e-mail. Os números aparecem em Painel → Acessos do site. */
export function ContadorAcessos() {
  const caminho = usePathname();
  useEffect(() => {
    // Convite fica de fora: o endereço dele é pessoal
    if (!conta() || caminho.startsWith("/painel") || caminho.startsWith("/convite")) return;
    // Espera um pouco: o título da página nova chega depois, e quem só passou correndo não conta
    const t = setTimeout(() => {
      let visitante: string | null = null;
      let sessao: string | null = null;
      let origem: string | null = null;
      const kids = caminho.startsWith("/kids");
      const naoRastrear = navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
      try {
        // Sem o aceite, conta só a página: nenhum código fica no aparelho
        if (!kids && aceitouContagem()) {
          const [s, nova] = guardado(sessionStorage, "acesso-visita");
          sessao = s;
          if (!naoRastrear) visitante = guardado(localStorage, "acesso-aparelho")[0];
          if (nova) {
            const de = document.referrer ? new URL(document.referrer).hostname : "";
            origem = de && de !== location.hostname ? de : "direto";
          }
        }
      } catch {
        // Navegação privada sem armazenamento: conta só a página
      }
      const traduzido = /googtrans=\/pt\/(?!pt)/.test(document.cookie);
      fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/registrar_acesso`, {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json", apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! },
        body: JSON.stringify({
          p_caminho: caminho,
          p_titulo: traduzido || document.title.startsWith("IEQ Tulipas —") ? null : document.title.split(" · ")[0],
          p_visitante: visitante,
          p_sessao: sessao,
          p_aparelho: aparelho(),
          p_origem: origem,
        }),
      }).catch(() => {});
    }, 1500);
    return () => clearTimeout(t);
  }, [caminho]);
  return null;
}
