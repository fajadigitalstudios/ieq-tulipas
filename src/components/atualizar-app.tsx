"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icone } from "@/components/icone";
import { usePlayer } from "@/components/player";
import { avisarVersaoNova } from "@/lib/sino";

type Versao = { versao: string; quando: string };
const noAr = async (): Promise<Versao> => {
  const r = await fetch("/versao", { cache: "no-store" });
  if (!r.ok) throw new Error("sem resposta");
  return r.json();
};
const atrasado = (v: Versao) => v.versao !== process.env.NEXT_PUBLIC_VERSAO;

/** Jogo, prova, aula, painel: recarregar sozinho faria a pessoa perder o que está fazendo. */
const NO_MEIO = /^\/(painel|kids|certificado|estudar\/(jogos|quiz|meus-documentos|trilhas\/curso))/;
function escrevendoOuVendo() {
  const campos = [...document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("textarea, input:not([type=hidden], [type=checkbox], [type=radio], [type=submit], [type=button])")];
  return campos.some((c) => c.value) || !!document.querySelector("iframe, dialog[open], [aria-modal=true], [contenteditable=true]");
}

/** Confere ao voltar, a cada troca de página e de 5 em 5 minutos, e atualiza sozinho. Se a pessoa estiver no meio de algo, o aviso fica na tela até ela atualizar ou sair dali. */
export function AtualizarSozinho() {
  const caminho = usePathname();
  const { atual } = usePlayer();
  const [nova, setNova] = useState(false);
  const ocupado = useRef(false);
  const ultima = useRef(0);

  useEffect(() => {
    ocupado.current = !!atual || NO_MEIO.test(caminho);
    const conferir = async () => {
      if (document.visibilityState !== "visible" || Date.now() - ultima.current < 30_000) return;
      ultima.current = Date.now();
      try {
        const v = await noAr();
        if (!atrasado(v)) return;
        // Uma vez por versão: se o recarregar não resolver, fica o botão
        if (ocupado.current || escrevendoOuVendo() || sessionStorage.getItem("atualizou") === v.versao) return setNova(true);
        sessionStorage.setItem("atualizou", v.versao);
        window.location.reload();
      } catch {
        // Sem internet: confere na próxima volta
      }
    };
    void conferir();
    document.addEventListener("visibilitychange", conferir);
    window.addEventListener("pageshow", conferir);
    const relogio = setInterval(conferir, 5 * 60_000);
    return () => {
      clearInterval(relogio);
      document.removeEventListener("visibilitychange", conferir);
      window.removeEventListener("pageshow", conferir);
    };
  }, [atual, caminho]);

  useEffect(() => {
    if (nova) avisarVersaoNova();
  }, [nova]);

  if (!nova) return null;
  return (
    <div role="status" className="fixed inset-x-3 top-20 z-[46] mx-auto flex max-w-md flex-wrap items-center gap-3 rounded-3xl rounded-br-lg border-2 border-amarelo bg-zinc-900 p-4 text-white shadow-2xl">
      <p className="min-w-0 flex-1 basis-48">
        <strong className="block font-titulo text-2xl font-normal leading-none tracking-wide">Atualize o aplicativo</strong>
        <span className="mt-1 block text-sm">Tem versão nova. Leva um segundo.</span>
      </p>
      <button type="button" onClick={() => window.location.reload()} className="min-h-12 flex-auto rounded-full bg-amarelo px-6 font-bold text-zinc-900">Atualizar agora</button>
    </div>
  );
}

/** No fim da página, só para quem abriu pelo aplicativo instalado (no navegador, o lugar é do convite para baixar). */
export function AtualizarApp() {
  const [recado, setRecado] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const conferir = async () => {
    setOcupado(true);
    try {
      const v = await noAr();
      if (atrasado(v)) return window.location.reload();
      setRecado(`Você já está com a versão mais nova, de ${new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(v.quando))}.`);
    } catch {
      setRecado("Sem internet agora. Tente de novo daqui a pouco.");
    }
    setOcupado(false);
  };
  return (
    <section aria-label="Atualizar o aplicativo" className="mx-auto mb-8 hidden max-w-6xl px-5 [@media(display-mode:standalone)]:block">
      <div className="flex flex-col gap-4 rounded-[2.25rem] rounded-br-lg bg-zinc-900 p-5 text-white sm:flex-row sm:items-center sm:p-7">
        <div className="sm:flex-1">
          <p className="font-titulo text-3xl leading-none tracking-wide sm:text-4xl">Aplicativo sempre em dia</p>
          <p className="mt-1 text-sm">Ele se atualiza sozinho quando você abre. Se quiser conferir, toque no botão.</p>
          <p role="status" className="mt-2 text-sm font-bold text-amarelo empty:hidden">{recado}</p>
        </div>
        <button type="button" onClick={conferir} disabled={ocupado} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-amarelo px-6 font-bold text-zinc-900 transition active:scale-95 disabled:opacity-60">
          <Icone nome="check" className="h-5 w-5" /> {ocupado ? "Conferindo..." : "Atualizar agora"}
        </button>
      </div>
    </section>
  );
}
