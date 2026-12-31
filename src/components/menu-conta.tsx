"use client";

import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { sair } from "@/lib/acoes/conta";
import { Icone, type NomeIcone } from "@/components/icone";

/** Botão da conta no topo: abre Meu perfil, atalhos e Sair. */
export function MenuConta({ nome, eEquipe }: { nome: string; eEquipe?: boolean }) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const caminho = usePathname();
  const [caminhoAberto, setCaminhoAberto] = useState(caminho);
  if (aberto && caminho !== caminhoAberto) {
    setAberto(false);
    setCaminhoAberto(caminho);
  }

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      if (!caixa.current?.contains(e.target as Node)) setAberto(false);
    };
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("mousedown", fora);
    window.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fora);
      window.removeEventListener("keydown", tecla);
    };
  }, [aberto]);

  const itens: [string, NomeIcone, string][] = [
    ["/perfil", "usuario", "Meu perfil"],
    ["/avisos", "sino", "Avisos e novidades"],
    ["/downloads", "baixar", "Downloads"],
    ["/perfil/musicas", "musica", "Minhas músicas"],
    ["/estudar/biblia/favoritos", "marcador", "Meus versículos"],
    ["/estudar/meus-documentos", "documento", "Meus textos"],
    ...(eEquipe ? ([["/painel", "engrenagem", "Painel da igreja"]] as [string, NomeIcone, string][]) : []),
  ];

  return (
    <div ref={caixa} className="relative">
      <button
        type="button"
        onClick={() => {
          setCaminhoAberto(caminho);
          setAberto((a) => !a);
        }}
        aria-expanded={aberto}
        aria-haspopup="menu"
        aria-label={`Sua conta, ${nome}`}
        className="flex h-10 items-center gap-2 rounded-full bg-texto pl-1 pr-1 text-sm font-semibold text-fundo sm:pr-3"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amarelo font-titulo text-xl text-zinc-900" aria-hidden>
          {nome.charAt(0).toUpperCase()}
        </span>
        <span className="hidden max-w-28 truncate sm:inline">{nome}</span>
        <span className="hidden text-xs sm:inline" aria-hidden>▾</span>
      </button>
      {aberto && (
        <div role="menu" className="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border border-linha bg-fundo shadow-2xl">
          <p className="border-b border-linha px-4 py-3 text-sm">
            Olá, <strong>{nome}</strong>!
          </p>
          <ul className="py-1">
            {itens.map(([href, icone, rotulo]) => (
              <li key={href}>
                <Link href={href} role="menuitem" className="flex min-h-11 items-center gap-3 px-4 text-sm font-semibold hover:bg-suave">
                  <Icone nome={icone} className="h-5 w-5 text-apagado" /> {rotulo}
                </Link>
              </li>
            ))}
          </ul>
          <form action={sair} className="border-t border-linha p-2">
            <button role="menuitem" className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-suave text-sm font-semibold text-vermelho hover:bg-vermelho hover:text-white">
              Sair da conta
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
