"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Icone } from "@/components/icone";
import { EVENTO_PRIVACIDADE, guardarEscolha, lerEscolha } from "@/lib/escolha-privacidade";

function assinar(fn: () => void) {
  window.addEventListener(EVENTO_PRIVACIDADE, fn);
  return () => window.removeEventListener(EVENTO_PRIVACIDADE, fn);
}

/** Faixa pequena no pé da tela: aparece uma vez; depois da escolha, não volta. */
export function AvisoPrivacidade() {
  const escolha = useSyncExternalStore(assinar, lerEscolha, () => "nao");
  if (escolha) return null;
  return (
    <section aria-label="Aviso de privacidade" className="fixed inset-x-2 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-[45] mx-auto max-w-3xl rounded-2xl border border-linha bg-fundo p-3 text-texto shadow-xl md:bottom-3 md:flex md:items-center md:gap-4">
      <p className="text-sm leading-snug md:flex-1">
        Usamos cookies e a memória do seu aparelho para o site funcionar, contar as visitas sem o seu nome e mostrar os posts do Instagram.{" "}
        <Link href="/privacidade" className="font-semibold underline underline-offset-2">
          Ler tudo
        </Link>
      </p>
      <div className="mt-2 flex items-center gap-2 md:mt-0">
        <button type="button" onClick={() => guardarEscolha("nao")} className="min-h-11 flex-1 whitespace-nowrap rounded-full border-2 border-texto px-4 text-sm font-semibold">
          Só o necessário
        </button>
        <button type="button" onClick={() => guardarEscolha("sim")} className="flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-texto px-5 text-sm font-semibold text-fundo">
          <Icone nome="check" className="h-4 w-4" /> Aceito
        </button>
      </div>
    </section>
  );
}

/** No rodapé: abre o aviso de novo para mudar a escolha. */
export function BotaoCookies() {
  return (
    <button type="button" onClick={() => guardarEscolha("")} className="inline-flex min-h-10 items-center underline underline-offset-2">
      Cookies
    </button>
  );
}
