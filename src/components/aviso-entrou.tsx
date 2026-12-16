"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Icone } from "@/components/icone";

/** Depois de entrar: "Que bom ter você aqui!" por alguns segundos, e a pessoa segue navegando no site. */
export function AvisoEntrou() {
  const params = useSearchParams();
  const entrou = params.get("entrou") === "1";
  const [fechado, setFechado] = useState(false);

  useEffect(() => {
    if (!entrou) return;
    // tira o "?entrou=1" do endereço, sem recarregar
    const url = new URL(window.location.href);
    url.searchParams.delete("entrou");
    window.history.replaceState(window.history.state, "", url);
    const t = setTimeout(() => setFechado(true), 7000);
    return () => clearTimeout(t);
  }, [entrou]);

  if (!entrou || fechado) return null;
  return (
    <div role="status" className="fixed inset-x-3 bottom-24 z-[900] mx-auto max-w-md animate-[surgir_.35s_ease-out] rounded-2xl bg-texto p-4 text-fundo shadow-2xl md:bottom-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amarelo text-texto">
          <Icone nome="coracao" className="h-5 w-5" />
        </span>
        <div className="flex-1">
          <p className="font-semibold">Que bom ter você aqui! Obrigado por acessar.</p>
          <p className="mt-0.5 text-sm text-zinc-300">
            Continue navegando à vontade. Suas coisas ficam em{" "}
            <Link href="/perfil" className="font-semibold text-amarelo underline underline-offset-2">Perfil</Link>.
          </p>
        </div>
        <button type="button" onClick={() => setFechado(true)} aria-label="Fechar aviso" className="-m-1 rounded-full p-1 text-zinc-400 hover:text-fundo">
          <Icone nome="fechar" className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
