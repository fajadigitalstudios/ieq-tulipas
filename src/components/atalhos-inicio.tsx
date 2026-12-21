"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Icone, Selo, type NomeIcone, type Tom } from "@/components/icone";
import { BotaoTema, ControleLetra } from "@/components/tema";

type Atalho = [href: string, icone: NomeIcone, rotulo: string, tom: Tom];

// Os 15 mais usados na tela; o 16º é o "Mais", com tudo do site
const PRINCIPAIS: Atalho[] = [
  ["/devocional", "livro", "Devocional", "ouro"],
  ["/estudar/biblia", "biblia", "Bíblia", "vermelho"],
  ["/estudar/planos", "marcador", "Planos de leitura", "amarelo"],
  ["/kids", "crianca", "Kids", "roxo"],
  ["/assistir", "tela", "Mensagens", "azul"],
  ["/assistir/louvores", "musica", "Louvores", "roxo"],
  ["/oracoes", "pomba", "Orar", "vermelho"],
  ["/estudar/trilhas", "capelo", "Trilhas", "azul"],
  ["/igreja/grupos", "pessoas", "Grupos", "vermelho"],
  ["/agenda", "calendario", "Agenda", "amarelo"],
  ["/estudar/jogos", "controle", "Jogos", "azul"],
  ["/fotos", "camera", "Fotos e vídeos", "roxo"],
  ["/estudar/meus-documentos", "editar", "Meus esboços", "ouro"],
  ["/testemunhos", "aspas", "Testemunhos", "vermelho"],
  ["/igreja/contribua", "coracao", "Contribua", "amarelo"],
];

// Ícones cheios, como os de aplicativo no celular: cada cor é a mesma da área no resto do site
const CHEIO: Partial<Record<Tom, string>> = {
  vermelho: "bg-vermelho text-white [--icone-corte:var(--vermelho)]",
  azul: "bg-azul text-white [--icone-corte:var(--azul)]",
  roxo: "bg-roxo text-white [--icone-corte:var(--roxo)]",
  amarelo: "bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]",
};
const APP = "group flex w-full flex-col items-center gap-2 rounded-2xl text-center text-xs font-semibold leading-tight lg:text-sm";
const QUADRO = "grid h-16 w-16 place-items-center rounded-[1.6rem] rounded-br-md transition-transform group-hover:-translate-y-0.5 group-active:scale-90 sm:h-[4.5rem] sm:w-[4.5rem]";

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

/** Acesso rápido da página inicial: 15 atalhos + "Mais", que abre tudo o que o site tem. */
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
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(calc(4.6rem*var(--escala-letra)),1fr))] gap-x-1 gap-y-5 sm:grid-cols-[repeat(auto-fit,minmax(max(11.2%,calc(5rem*var(--escala-letra))),1fr))] lg:grid-cols-4">
        {PRINCIPAIS.map(([href, icone, rotulo, tom]) => (
          <li key={href}>
            <Link href={href} className={APP}>
              <span className={`${QUADRO} ${CHEIO[tom] ?? CHEIO.amarelo}`} aria-hidden>
                <Icone nome={icone} className="h-8 w-8 sm:h-9 sm:w-9" />
              </span>
              {rotulo}
            </Link>
          </li>
        ))}
        <li>
          <button type="button" onClick={() => setAberto(true)} aria-haspopup="dialog" className={APP}>
            <span className={`${QUADRO} bg-texto text-fundo [--icone-corte:var(--texto)]`} aria-hidden>
              <Icone nome="mais" className="h-8 w-8 sm:h-9 sm:w-9" />
            </span>
            Mais
          </button>
        </li>
      </ul>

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
