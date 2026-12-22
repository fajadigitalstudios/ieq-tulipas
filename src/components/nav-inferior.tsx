"use client";

import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { navInferior } from "@/config/igreja";
import { iconesNav } from "@/components/icones";

/** Barra inferior do celular: Início, Igreja, Assistir, Estudar, Perfil. */
export function NavInferior() {
  const caminho = usePathname();
  if (caminho.startsWith("/kids")) return null; // A Área Kids tem navegação própria

  return (
    <nav aria-label="Atalhos" className="nav-celular letra-fixa fixed inset-x-0 bottom-0 z-40 border-t border-linha bg-fundo/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="grid grid-cols-5">
        {navInferior.map((item) => {
          const ativo = item.href === "/" ? caminho === "/" : caminho.startsWith(item.href);
          const Icone = iconesNav[item.icone];
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={ativo ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-0.5 text-center text-[11px] font-semibold leading-tight [overflow-wrap:anywhere] ${ativo ? "text-texto" : "text-apagado"}`}
              >
                <span className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors ${ativo ? "bg-amarelo text-zinc-900" : ""}`}>
                  <Icone className="h-6 w-6" />
                </span>
                {item.rotulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
