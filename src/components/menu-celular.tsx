"use client";

import Link from "@/components/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { SeletorIdioma } from "@/components/tradutor";
import { Icone, type NomeIcone } from "@/components/icone";
import { sair } from "@/lib/acoes/conta";
import { BotaoFacil, BotaoTema, ControleLetra } from "@/components/tema";

// Cada grupo usa a cor de um quadrante do símbolo
const GRUPOS: { titulo: string; cor: string; itens: [string, NomeIcone, string][] }[] = [
  {
    titulo: "Vida com Deus",
    cor: "text-vermelho",
    itens: [
      ["/oracoes", "pomba", "Quarto de Guerra"],
      ["/estudar/meus-documentos/novo?tipo=devocional", "livro", "Devocional"],
      ["/testemunhos", "aspas", "Testemunhos"],
      ["/estudar/biblia", "biblia", "Bíblia"],
      ["/estudar/planos", "marcador", "Planos de leitura"],
    ],
  },
  {
    titulo: "Aprender e se divertir",
    cor: "text-azul",
    itens: [
      ["/estudar/trilhas", "capelo", "Trilhas"],
      ["/estudar/jogos", "controle", "Jogos"],
      ["/assistir", "tela", "Mensagens"],
      ["/assistir/louvores", "musica", "Playlists"],
    ],
  },
  {
    titulo: "A igreja",
    cor: "text-roxo",
    itens: [
      ["/sou-novo", "ola", "Sou novo"],
      ["/agenda", "calendario", "Agenda"],
      ["/igreja/grupos", "pessoas", "Grupos"],
      ["/igreja/celulas", "casa", "Células"],
      ["/igreja/pastores", "usuario", "Pastores"],
      ["/igreja/lideres", "pessoas", "Líderes"],
      ["/fotos", "camera", "Fotos e vídeos"],
      ["/blog", "editar", "Blog"],
      ["/igreja/empresarios", "caixa", "Empresários"],
      ["/igreja/doutrina", "cruz", "O que cremos"],
      ["/igreja/contribua", "coracao", "Contribua"],
      ["/contato", "pino", "Contato"],
    ],
  },
];

const caminhoDe = (href: string) => href.split("?")[0];

export function MenuCelular({ eEquipe, nome }: { eEquipe?: boolean; nome?: string | null }) {
  const [aberto, setAberto] = useState(false);
  const caminho = usePathname();
  const [caminhoAberto, setCaminhoAberto] = useState(caminho);
  // Fecha ao trocar de página
  if (aberto && caminho !== caminhoAberto) {
    setAberto(false);
    setCaminhoAberto(caminho);
  }

  useEffect(() => {
    if (!aberto) return;
    document.documentElement.style.overflow = "hidden";
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberto(false);
    };
    window.addEventListener("keydown", tecla);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", tecla);
    };
  }, [aberto]);

  const fechar = () => setAberto(false);

  return (
    <>
      <button
        onClick={() => {
          setCaminhoAberto(caminho);
          setAberto(true);
        }}
        aria-label="Abrir menu"
        aria-expanded={aberto}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-linha lg:hidden"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {aberto &&
        createPortal(
          <div role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex flex-col bg-fundo lg:hidden">
            <div className="faixa-quadrantes h-1" />
            <div className="flex h-16 shrink-0 items-center justify-between px-5">
              <span className="font-titulo text-3xl tracking-wide">Menu</span>
              <button onClick={fechar} aria-label="Fechar menu" className="flex h-10 w-10 items-center justify-center rounded-full bg-suave text-xl">
                ✕
              </button>
            </div>
            <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 pb-28">
              {/* Conta */}
              <Link href={nome ? "/perfil" : "/entrar"} onClick={fechar} className="flex items-center gap-3 rounded-2xl bg-texto p-4 text-fundo">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amarelo font-titulo text-2xl text-zinc-900" aria-hidden>
                  {nome ? nome.charAt(0).toUpperCase() : <Icone nome="usuario" className="h-6 w-6" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{nome ? `Olá, ${nome}!` : "Entrar ou criar conta"}</span>
                  <span className="block text-sm text-zinc-400">{nome ? "Meu perfil, cursos e documentos" : "Salve estudos, devocionais e orações"}</span>
                </span>
                <span className="text-2xl" aria-hidden>
                  ›
                </span>
              </Link>
              {nome && (
                <form action={sair} className="-mt-3">
                  <button className="flex min-h-11 w-full items-center justify-center rounded-2xl border border-linha text-sm font-semibold text-vermelho">
                    Sair da conta
                  </button>
                </form>
              )}

              <BotaoFacil className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-areia px-4 text-left font-bold leading-tight [--icone-corte:var(--areia)]" />

              {GRUPOS.map((g) => (
                <div key={g.titulo}>
                  <p className="mb-2 text-sm font-bold text-apagado">{g.titulo}</p>
                  <ul className="grid grid-cols-4 gap-2">
                    {g.itens.map(([href, icone, rotulo]) => {
                      const ativo = caminho === caminhoDe(href);
                      return (
                        <li key={href}>
                          <Link
                            href={href}
                            onClick={fechar}
                            aria-current={ativo ? "page" : undefined}
                            className={`flex h-full flex-col items-center gap-1 rounded-2xl px-1 py-3 text-center text-xs font-semibold leading-tight ${ativo ? "bg-amarelo [--icone-corte:var(--amarelo)]" : "bg-suave [--icone-corte:var(--suave)]"}`}
                          >
                            <Icone nome={icone} className={`h-6 w-6 ${ativo ? "text-texto" : g.cor}`} />
                            {rotulo}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}

              <Link href="/kids" onClick={fechar} className="flex items-center gap-3 rounded-2xl bg-roxo-claro p-4 font-semibold">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-roxo text-fundo" aria-hidden>
                  <Icone nome="crianca" className="h-7 w-7" />
                </span>
                <span className="flex-1">
                  Área Kids
                  <span className="block text-sm font-normal text-apagado">Desenhos, músicas e jogos</span>
                </span>
                <span className="text-2xl" aria-hidden>
                  ›
                </span>
              </Link>

              {/* Leva ao fim da página, onde ficam os botões do WhatsApp */}
              <button
                type="button"
                onClick={() => {
                  fechar();
                  setTimeout(() => document.getElementById("fale-conosco")?.scrollIntoView({ block: "center" }), 50);
                }}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-verde font-semibold text-white"
              >
                <Icone nome="whatsapp" className="h-5 w-5" /> Falar com a gente
              </button>

              {eEquipe && (
                <Link href="/painel" onClick={fechar} className="flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-texto font-semibold">
                  <Icone nome="engrenagem" className="h-5 w-5" /> Painel da equipe
                </Link>
              )}

              <BotaoTema comTexto className="mb-2 flex min-h-12 w-full items-center gap-2 rounded-2xl border border-linha px-4 font-semibold" />
              <ControleLetra className="mb-2 rounded-2xl border border-linha px-4 py-1.5" />
              <details className="group rounded-2xl border border-linha">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 font-semibold [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-2"><Icone nome="globo" className="h-5 w-5" /> Idioma do site</span>
                  <span className="text-apagado transition group-open:rotate-180" aria-hidden>
                    ▾
                  </span>
                </summary>
                <div className="px-4 pb-4">
                  <SeletorIdioma semTitulo onEscolher={fechar} />
                </div>
              </details>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
