"use client";

import Link from "@/components/link";
import { usePathname } from "next/navigation";

/** Menu do painel: desliza para o lado no celular e marca a tela atual. */
import { Icone, type NomeIcone } from "@/components/icone";

export function PainelNav({ itens }: { itens: [string, string, string][] /* [link, ícone, rótulo] */ }) {
  const caminho = usePathname();
  const ativo = (href: string) => (href === "/painel" ? caminho === "/painel" : caminho.startsWith(href));
  return (
    <nav aria-label="Painel" className="sticky top-16 z-30 border-b border-zinc-800 bg-texto text-fundo">
      <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 py-2 [scrollbar-width:none] sm:px-5">
        {itens.map(([href, emoji, r]) => (
          <li key={href} className="shrink-0">
            <Link
              href={href}
              aria-current={ativo(href) ? "page" : undefined}
              ref={ativo(href) ? (el) => el?.scrollIntoView({ inline: "nearest", block: "nearest" }) : undefined}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-semibold transition ${ativo(href) ? "bg-amarelo text-zinc-900" : "hover:bg-zinc-800"}`}
            >
              <Icone nome={emoji as NomeIcone} className="h-4 w-4" />
              {r}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
