"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Selo, type NomeIcone, type Tom } from "@/components/icone";
import { BotaoTema, ControleLetra } from "@/components/tema";

type Atalho = [href: string, icone: NomeIcone, rotulo: string, tom: Tom];

// Os mais usados durante a semana, em texto; "Tudo do site" abre o resto
const PRINCIPAIS: [href: string, rotulo: string][] = [
  ["/estudar/biblia", "Bíblia"],
  ["/estudar/planos", "Planos de leitura"],
  ["/assistir/louvores", "Louvores"],
  ["/kids", "Kids"],
  ["/estudar/trilhas", "Trilhas de cursos"],
  ["/estudar/jogos", "Jogos bíblicos"],
  ["/fotos", "Fotos e vídeos"],
  ["/igreja/contribua", "Contribua"],
];

const TODOS: { titulo: string; itens: Atalho[] }[] = [
  {
    titulo: "Vida com Deus",
    itens: [
      ["/devocional", "livro", "Devocional", "ouro"],
      ["/estudar/biblia", "biblia", "Bíblia", "vermelho"],
      ["/estudar/planos", "marcador", "Planos de leitura", "amarelo"],
      ["/oracoes", "pomba", "Orar", "escuro"],
      ["/estudar/meus-documentos", "editar", "Meus esboços", "ouro"],
      ["/testemunhos", "aspas", "Testemunhos", "vermelho"],
      ["/downloads", "baixar", "Downloads", "azul"],
    ],
  },
  {
    titulo: "Assistir e ouvir",
    itens: [
      ["/assistir", "tela", "Mensagens", "azul"],
      ["/assistir/louvores", "musica", "Louvores", "roxo"],
      ["/assistir/cifras", "harpa", "Letras e cifras", "ouro"],
      ["/blog", "editar", "Blog", "neutro"],
    ],
  },
  {
    titulo: "Estudar e brincar",
    itens: [
      ["/estudar/trilhas", "capelo", "Trilhas", "azul"],
      ["/estudar/jogos", "controle", "Jogos", "azul"],
      ["/kids", "crianca", "Kids", "roxo"],
    ],
  },
  {
    titulo: "A igreja",
    itens: [
      ["/agenda", "calendario", "Agenda", "amarelo"],
      ["/igreja/grupos", "pessoas", "Grupos", "vermelho"],
      ["/igreja/pastores", "usuario", "Pastores", "neutro"],
      ["/fotos", "camera", "Fotos e vídeos", "azul"],
      ["/igreja/doutrina", "cruz", "O que cremos", "vermelho"],
      ["/igreja/historia", "igreja", "Nossa história", "neutro"],
      ["/igreja/valores", "coracao", "Nossos valores", "azul"],
      ["/igreja/empresarios", "caixa", "Empresários", "ouro"],
      ["/igreja/contribua", "coracao", "Contribua", "amarelo"],
    ],
  },
  {
    titulo: "Primeira vez aqui",
    itens: [
      ["/sou-novo", "ola", "Sou novo", "amarelo"],
      ["/contato", "pino", "Contato e endereço", "neutro"],
    ],
  },
];

function Icone16({ a, onClick }: { a: Atalho; onClick?: () => void }) {
  const [href, icone, rotulo, tom] = a;
  return (
    <Link href={href} onClick={onClick} className="group flex flex-col items-center gap-1.5 text-center text-xs font-semibold leading-tight sm:text-sm">
      <Selo nome={icone} tom={tom} className="transition group-hover:-translate-y-0.5 group-active:scale-95 sm:h-16 sm:w-16" />
      {rotulo}
    </Link>
  );
}

/** Fim da página inicial: links do dia a dia + botão que abre tudo o que o site tem. */
export function AtalhosInicio() {
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("keydown", fechar);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", fechar);
      document.body.style.overflow = "";
    };
  }, [aberto]);

  return (
    <>
      <h2 id="durante-a-semana" className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">
        Durante a semana
      </h2>
      <ul className="mt-4 grid grid-cols-2 gap-x-6 md:grid-cols-4">
        {PRINCIPAIS.map(([href, rotulo]) => (
          <li key={href}>
            <Link href={href} className="flex min-h-12 items-center text-lg font-medium underline-offset-4 hover:underline">
              {rotulo}
            </Link>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setAberto(true)} aria-haspopup="dialog" className="mt-4 inline-flex min-h-12 items-center rounded-full border-2 border-texto px-6 font-semibold transition-colors hover:bg-texto hover:text-fundo">
        Ver tudo do site
      </button>

      {aberto &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" onClick={() => setAberto(false)}>
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Tudo o que o site tem"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] w-full overflow-y-auto rounded-t-3xl bg-fundo p-5 pb-8 text-texto sm:max-w-2xl sm:rounded-3xl"
            >
              <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-linha sm:hidden" />
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-titulo text-3xl tracking-wide">Tudo no site</h2>
                <button type="button" onClick={() => setAberto(false)} className="grid h-11 w-11 place-items-center rounded-full bg-suave text-xl" aria-label="Fechar">
                  ✕
                </button>
              </div>
              <div className="mt-4 space-y-6">
                {TODOS.map((g) => (
                  <section key={g.titulo}>
                    <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-apagado">{g.titulo}</h3>
                    <ul className="grid grid-cols-[repeat(auto-fill,minmax(calc(5.5rem*var(--escala-letra)),1fr))] gap-x-2 gap-y-4">
                      {g.itens.map((a) => (
                        <li key={a[0]}>
                          <Icone16 a={a} onClick={() => setAberto(false)} />
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
                <section className="space-y-2 border-t border-linha pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-apagado">Do seu jeito</h3>
                  <BotaoTema comTexto className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-linha font-semibold" />
                  <ControleLetra className="rounded-2xl border border-linha px-4 py-1.5" />
                </section>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
