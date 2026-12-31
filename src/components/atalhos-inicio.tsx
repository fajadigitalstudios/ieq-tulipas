"use client";

import Link from "@/components/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Icone, Selo, type Tom } from "@/components/icone";
import { AREAS, type Atalho } from "@/config/areas";
import { BotaoFacil, BotaoTema, ControleLetra } from "@/components/tema";

// 14 na tela + "Mais". Com 3 ou 5 colunas fecham 15 lugares; com 4, o "Mais" ocupa dois e fecha 16: a última linha nunca sobra
const PRINCIPAIS: Atalho[] = [
  ["/devocional", "livro", "Devocional", "ouro"],
  ["/estudar/biblia", "biblia", "Bíblia", "vermelho"],
  ["/estudar/planos", "marcador", "Planos de leitura", "amarelo"],
  ["/kids", "crianca", "Kids", "roxo"],
  ["/assistir", "tela", "Mensagens", "azul"],
  ["/assistir/louvores", "musica", "Louvores", "roxo"],
  ["/igreja/empresarios", "loja", "Empresários", "amarelo"],
  ["/oracoes", "pomba", "Orar", "vermelho"],
  ["/estudar/trilhas", "capelo", "Trilhas", "azul"],
  ["/igreja/grupos", "pessoas", "Grupos", "vermelho"],
  ["/agenda", "calendario", "Agenda", "amarelo"],
  ["/estudar/jogos", "controle", "Jogos", "azul"],
  ["/fotos", "camera", "Fotos e vídeos", "roxo"],
  ["/igreja/contribua", "coracao", "Contribua", "amarelo"],
];

// Ícones cheios, como os de aplicativo no celular: cada cor é a mesma da área no resto do site
const CHEIO: Partial<Record<Tom, string>> = {
  vermelho: "bg-vermelho text-white [--icone-corte:var(--vermelho)]",
  azul: "bg-azul text-white [--icone-corte:var(--azul)]",
  roxo: "bg-roxo text-white [--icone-corte:var(--roxo)]",
  amarelo: "bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]",
};
const APP = "atalho-app group flex w-full flex-col items-center gap-2 rounded-2xl text-center text-xs font-semibold leading-tight @min-[30em]:text-sm";
const QUADRO = "grid h-16 w-16 place-items-center rounded-[1.6rem] rounded-br-md transition-transform group-hover:-translate-y-0.5 group-active:scale-90 sm:h-[4.5rem] sm:w-[4.5rem]";

function Icone16({ a, onClick }: { a: Atalho; onClick?: () => void }) {
  const [href, icone, rotulo, tom] = a;
  return (
    <Link href={href} onClick={onClick} className="group flex flex-col items-center gap-1.5 text-center text-xs font-semibold leading-tight sm:text-sm">
      <Selo nome={icone} tom={tom} className="transition group-hover:-translate-y-0.5 group-active:scale-95 sm:h-16 sm:w-16" />
      {rotulo}
    </Link>
  );
}

/** Acesso rápido da página inicial: 14 atalhos + "Mais", que abre tudo o que o site tem. */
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
      <div className="@container text-base">
      <ul className="grid grid-cols-3 gap-x-1 gap-y-5 @min-[19em]:grid-cols-4 @min-[24em]:grid-cols-5">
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
        <li className="@min-[19em]:col-span-2 @min-[24em]:col-span-1">
          <button type="button" onClick={() => setAberto(true)} aria-haspopup="dialog" className={APP}>
            <span className={`${QUADRO} @min-[19em]:w-[calc(100%-1rem)] @min-[24em]:w-16 @min-[24em]:sm:w-[4.5rem] bg-texto text-fundo [--icone-corte:var(--texto)]`} aria-hidden>
              <Icone nome="mais" className="h-8 w-8 sm:h-9 sm:w-9" />
            </span>
            Mais
          </button>
        </li>
      </ul>
      </div>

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
                {AREAS.map((g) => (
                  <section key={g.titulo}>
                    <h3 className="mb-3 text-sm font-bold text-apagado">{g.titulo}</h3>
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
                  <h3 className="text-sm font-bold text-apagado">Do seu jeito</h3>
                  <BotaoFacil className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-linha font-semibold" />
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
