"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { SeletorIdioma } from "@/components/tradutor";

const GRUPOS: { titulo: string; itens: [string, string, string][] }[] = [
  {
    titulo: "Vida com Deus",
    itens: [
      ["/oracoes", "🕯️", "Quarto de Guerra"],
      ["/estudar/meus-documentos/novo?tipo=devocional", "📖", "Devocional"],
      ["/testemunhos", "🙌", "Testemunhos"],
      ["/estudar/biblia", "✝️", "Bíblia"],
    ],
  },
  {
    titulo: "Aprender e se divertir",
    itens: [
      ["/estudar/faculdade", "🎓", "Cursos"],
      ["/estudar/jogos", "🎮", "Jogos"],
      ["/assistir", "▶️", "Mensagens"],
      ["/kids", "🧸", "Kids"],
    ],
  },
  {
    titulo: "A igreja",
    itens: [
      ["/sou-novo", "👋", "Sou novo"],
      ["/agenda", "📅", "Agenda"],
      ["/igreja/grupos", "🤝", "Grupos"],
      ["/contato", "📍", "Contato"],
    ],
  },
];

export function MenuCelular({ eEquipe }: { eEquipe?: boolean }) {
  const [aberto, setAberto] = useState(false);
  const caminho = usePathname();
  const [caminhoAberto, setCaminhoAberto] = useState(caminho);
  // Fecha ao trocar de página
  if (aberto && caminho !== caminhoAberto) {
    setAberto(false);
    setCaminhoAberto(caminho);
  }

  useEffect(() => {
    document.documentElement.style.overflow = aberto ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [aberto]);

  return (
    <>
      <button
        onClick={() => {
          setCaminhoAberto(caminho);
          setAberto(true);
        }}
        aria-label="Abrir menu"
        aria-expanded={aberto}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-linha md:hidden"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {aberto &&
        createPortal(
        <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex flex-col bg-fundo md:hidden">
          <div className="faixa-quadrantes h-1" />
          <div className="flex h-16 items-center justify-between px-5">
            <span className="font-titulo text-3xl tracking-wide">Menu</span>
            <button onClick={() => setAberto(false)} aria-label="Fechar menu" className="flex h-10 w-10 items-center justify-center rounded-full bg-suave text-xl">
              ✕
            </button>
          </div>
          <div className="flex-1 space-y-6 overflow-y-auto px-5 pb-28">
            {GRUPOS.map((g) => (
              <div key={g.titulo}>
                <p className="mb-2 text-xs font-bold uppercase tracking-widest text-apagado">{g.titulo}</p>
                <ul className="grid grid-cols-4 gap-2">
                  {g.itens.map(([href, emoji, rotulo]) => (
                    <li key={href}>
                      <Link href={href} onClick={() => setAberto(false)} className="flex flex-col items-center gap-1 rounded-2xl bg-suave px-1 py-3 text-center text-xs font-semibold leading-tight">
                        <span className="text-2xl" aria-hidden>{emoji}</span>
                        {rotulo}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {eEquipe && (
              <Link href="/painel" onClick={() => setAberto(false)} className="flex min-h-12 items-center justify-center rounded-full border border-linha font-semibold">
                ⚙️ Painel da equipe
              </Link>
            )}
            <SeletorIdioma onEscolher={() => setAberto(false)} />
          </div>
        </div>,
          document.body,
        )}
    </>
  );
}
