"use client";

import Form from "next/form";
import { usePathname } from "next/navigation";
import { Icone } from "@/components/icone";
import { BotaoLeitura } from "@/components/tema";

/** Busca do site inteiro, logo abaixo do topo. */
export function CampoBusca() {
  const caminho = usePathname();
  if (caminho.startsWith("/painel") || caminho === "/buscar") return null;
  return (
    <div className="relative z-[35] border-b border-linha bg-fundo">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2 min-[400px]:px-4 sm:px-5">
        <Form action="/buscar" role="search" className="flex min-w-0 flex-1 items-center gap-2">
          <CaixaBusca />
        </Form>
        {/* No celular o topo não tem espaço: o A+ fica aqui */}
        <BotaoLeitura className="sm:hidden" />
      </div>
    </div>
  );
}

export function CaixaBusca({ valor = "" }: { valor?: string }) {
  return (
    <>
      <label className="min-w-0 flex-1">
        <span className="sr-only">O que você procura?</span>
        <input name="q" type="search" enterKeyHint="search" required minLength={2} maxLength={80} defaultValue={valor} placeholder="O que você procura?" className="h-11 w-full rounded-full border border-linha bg-suave px-5 text-base outline-none focus:border-texto" />
      </label>
      <button aria-label="Buscar" className="grid h-11 w-14 shrink-0 place-items-center rounded-full bg-texto text-fundo">
        <Icone nome="lupa" className="h-5 w-5" />
      </button>
    </>
  );
}
