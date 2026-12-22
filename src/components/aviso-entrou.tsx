"use client";

import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icone } from "@/components/icone";

type Tipo = "entrou" | "saiu" | null;

/** Depois de entrar ou sair: um aviso por alguns segundos, e a pessoa segue navegando no site. */
export function AvisoEntrou() {
  const caminho = usePathname();
  const [tipo, setTipo] = useState<Tipo>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    const novo: Tipo = url.searchParams.get("saiu") === "1" ? "saiu" : url.searchParams.get("entrou") === "1" ? "entrou" : null;
    if (!novo) return;
    const mostrar = setTimeout(() => {
      setTipo(novo);
      // tira o "?entrou=1" / "?saiu=1" do endereço, sem recarregar
      url.searchParams.delete("entrou");
      url.searchParams.delete("saiu");
      window.history.replaceState(window.history.state, "", url);
    }, 0);
    const esconder = setTimeout(() => setTipo(null), 7000);
    return () => {
      clearTimeout(mostrar);
      clearTimeout(esconder);
    };
  }, [caminho]);

  if (!tipo) return null;
  return (
    <div role="status" className="fixed inset-x-3 bottom-24 z-[900] mx-auto max-w-md animate-[surgir_.35s_ease-out] rounded-2xl bg-texto p-4 text-fundo shadow-2xl md:bottom-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amarelo text-zinc-900">
          <Icone nome={tipo === "saiu" ? "ola" : "coracao"} className="h-5 w-5" />
        </span>
        <div className="flex-1">
          {tipo === "saiu" ? (
            <>
              <p className="font-semibold">Você saiu da sua conta. Até logo!</p>
              <p className="mt-0.5 text-sm text-zinc-300">
                Para voltar, é só tocar em{" "}
                <Link href="/entrar" className="font-semibold text-amarelo underline underline-offset-2">Entrar</Link>.
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold">Que bom ter você aqui! Obrigado por acessar.</p>
              <p className="mt-0.5 text-sm text-zinc-300">
                Continue navegando à vontade. Suas coisas ficam em{" "}
                <Link href="/perfil" className="font-semibold text-amarelo underline underline-offset-2">Perfil</Link>.
              </p>
            </>
          )}
        </div>
        <button type="button" onClick={() => setTipo(null)} aria-label="Fechar aviso" className="-m-1 rounded-full p-1 text-zinc-400 hover:text-fundo">
          <Icone nome="fechar" className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
