"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icone } from "@/components/icone";
import { ligarAvisos, temAviso } from "@/lib/avisos-aparelho";
import { lerEscolha } from "@/lib/escolha-privacidade";

const CHAVE = "convite-avisos";
const UM_MES = 30 * 86400_000;
/** Onde a pessoa está no meio de algo, ou numa página de conta. */
const FORA = /^\/(kids|painel|entrar|cadastro|convite|auth|redefinir-senha|esqueci-senha|certificado|lembretes|passeio|privacidade|termos|estudar\/(jogos|quiz|meus-documentos|trilhas\/curso))/;

function podeConvidar() {
  try {
    return temAviso() && Notification.permission === "default" && !!lerEscolha() && Date.now() - Number(localStorage.getItem(CHAVE) ?? 0) > UM_MES;
  } catch {
    return false;
  }
}

/** Convite para receber os avisos da igreja. Quem diz "agora não" só vê de novo depois de um mês. */
export function ConviteAvisos() {
  const fora = FORA.test(usePathname());
  const [aberto, setAberto] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [recado, setRecado] = useState("");

  useEffect(() => {
    if (fora) return;
    // Confere a cada pouco: o convite só vem depois da escolha dos cookies
    const t = setInterval(() => {
      if (!podeConvidar()) return;
      setAberto(true);
      clearInterval(t);
    }, 5000);
    return () => clearInterval(t);
  }, [fora]);

  if (!aberto || fora) return null;
  const fechar = () => {
    try {
      localStorage.setItem(CHAVE, String(Date.now()));
    } catch {}
    setAberto(false);
  };
  const aceitar = async () => {
    setOcupado(true);
    const erro = await ligarAvisos();
    setOcupado(false);
    if (erro) setRecado(erro);
    else fechar();
  };

  return (
    <section aria-label="Avisos da igreja" className="fixed inset-x-2 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-[44] mx-auto max-w-md animate-[surgir_.35s_ease-out] rounded-3xl rounded-br-lg border border-linha bg-fundo p-4 text-texto shadow-xl md:bottom-4">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amarelo text-zinc-900">
          <Icone nome="sino" className="h-6 w-6" />
        </span>
        <div>
          <p className="font-titulo text-3xl leading-none tracking-wide">Quer receber os avisos?</p>
          <p className="mt-1 text-sm leading-snug">O devocional do dia, as matérias do blog e os cultos novos aparecem na tela do seu celular.</p>
        </div>
      </div>
      <p role="status" className="text-sm font-semibold [&:not(:empty)]:mt-3">{recado}</p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={fechar} className="min-h-12 flex-1 rounded-full border-2 border-texto px-3 font-bold">{recado ? "Fechar" : "Agora não"}</button>
        <button type="button" onClick={aceitar} disabled={ocupado} className="min-h-12 flex-1 rounded-full bg-texto px-3 font-bold text-fundo disabled:opacity-60">{ocupado ? "Ligando..." : recado ? "Tentar de novo" : "Quero receber"}</button>
      </div>
    </section>
  );
}
