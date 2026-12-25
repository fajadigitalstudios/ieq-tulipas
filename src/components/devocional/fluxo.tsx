"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "@/components/link";
import { useRouter } from "next/navigation";
import { Icone } from "@/components/icone";
import { Markdown } from "@/components/markdown";
import { PASSOS, type Passo } from "@/lib/devocional-passos";
import { sequenciaAtual, tulipa } from "@/lib/sequencia";
import { hojeLocal, useProgressoDevocional } from "@/components/devocional/progresso";
import { TulipaCrescendo } from "@/components/devocional/tulipa";
import { CHAVE_LEMBRETE, LembreteDevocional } from "@/components/devocional/lembrete";
import { useVoz } from "@/components/devocional/voz";

export type DevocionalFluxo = {
  /** Data do devocional ("AAAA-MM-DD"); o progresso é guardado por ela. */
  data: string;
  slug: string;
  pensamento?: string | null;
  /** Número da arte de fundo (paisagem ilustrada). */
  arte?: number;
  titulo: string;
  frase: string;
  frase_autor: string | null;
  passagem: string;
  texto: string;
  oracao: string;
  capa_url: string | null;
  pregacao: { slug: string; titulo: string } | null;
};

type Etapa = Passo | "fim";
const TAMANHOS = ["text-lg", "text-xl", "text-2xl"];

async function compartilhar(titulo: string, texto: string, caminho: string) {
  const url = new URL(caminho, window.location.origin).toString();
  try {
    if (navigator.share) return await navigator.share({ title: titulo, text: texto, url });
    await navigator.clipboard.writeText(`${texto}\n${url}`);
  } catch {}
}

function Topo({ titulo, aoFechar, caminho, textoCompartilhar, escuro }: { titulo: string; aoFechar: () => void; caminho: string; textoCompartilhar: string; escuro?: boolean }) {
  const botao = `grid h-11 w-11 place-items-center rounded-full ${escuro ? "bg-white/15 text-white" : "bg-black/5"}`;
  return (
    <div className={`sticky top-0 z-20 flex items-center justify-between gap-3 px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))] ${escuro ? "bg-zinc-950/70 backdrop-blur" : "bg-inherit"}`}>
      <button type="button" onClick={aoFechar} className="grid h-12 w-12 place-items-center rounded-full bg-white text-zinc-900 shadow-md ring-1 ring-black/10" aria-label="Sair do devocional" title="Sair">
        <Icone nome="fechar" className="h-6 w-6" />
      </button>
      <p className="min-w-0 flex-1 truncate text-center font-titulo text-xl tracking-wide">{titulo}</p>
      <button type="button" onClick={() => compartilhar(titulo, textoCompartilhar, caminho)} className={botao} aria-label="Compartilhar">
        <Icone nome="compartilhar" className="h-5 w-5" />
      </button>
    </div>
  );
}

function BotaoOuvir({ texto, escuro }: { texto: string; escuro?: boolean }) {
  const { falando, alternar } = useVoz();
  return (
    <button
      type="button"
      onClick={() => alternar(texto)}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ${escuro ? "bg-white/15 text-white" : "bg-black/5"}`}
    >
      <Icone nome={falando ? "pausa" : "som"} className="h-5 w-5" />
      {falando ? "Pausar" : "Ouvir"}
    </button>
  );
}

/** Devocional em tela cheia: frase → passagem (um versículo por tela) → devocional → oração → comemoração. */
export function FluxoDevocional({
  dev,
  versiculos,
  tituloPassagem,
  inicial,
  semProgresso = false,
}: {
  dev: DevocionalFluxo;
  versiculos: [number, string][];
  tituloPassagem: string;
  inicial: Passo;
  /** Devocional extra (ex.: "Como você está?"): não conta na sequência do dia. */
  semProgresso?: boolean;
}) {
  const router = useRouter();
  const prog = useProgressoDevocional();
  const [etapa, setEtapa] = useState<Etapa>(inicial);
  const [verso, setVerso] = useState(0);
  const [tamanho, setTamanho] = useState(0);
  const [pedirLembrete, setPedirLembrete] = useState(false);
  const caminho = `/devocional/${dev.slug}`;
  // Sair volta para a página de onde a pessoa veio (ou para o Devocional, se abriu direto pelo link)
  const fechar = useCallback(() => {
    window.speechSynthesis?.cancel();
    if (window.history.length > 1 && document.referrer.startsWith(location.origin)) router.back();
    else router.push("/devocional");
  }, [router]);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") fechar();
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [fechar]);

  // Trava a rolagem da página de trás enquanto o devocional está aberto
  useEffect(() => {
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = antes;
    };
  }, []);

  const concluir = (passo: Passo) => {
    if (!semProgresso) prog.marcar(dev.data, passo);
    const i = PASSOS.findIndex((p) => p.id === passo);
    const proximo = PASSOS[i + 1]?.id;
    window.speechSynthesis?.cancel();
    if (proximo) {
      setEtapa(proximo);
      setVerso(0);
    } else {
      let jaTem = true;
      try {
        jaTem = !!localStorage.getItem(CHAVE_LEMBRETE);
      } catch {}
      setPedirLembrete(!jaTem && !semProgresso);
      setEtapa("fim");
    }
    document.getElementById("fluxo-devocional")?.scrollTo({ top: 0 });
  };

  const fonte = TAMANHOS[tamanho];
  const trocarFonte = (
    <button type="button" onClick={() => setTamanho((t) => (t + 1) % TAMANHOS.length)} className="grid h-11 w-11 place-items-center rounded-full bg-black/5 font-titulo text-xl" aria-label="Tamanho da letra">
      A
    </button>
  );

  return (
    <div id="fluxo-devocional" className="fixed inset-0 z-[60] overflow-y-auto overscroll-contain">
      {etapa === "frase" && (
        <div className="flex min-h-full flex-col bg-amarelo text-zinc-900">
          <Topo titulo="Frase do dia" aoFechar={fechar} caminho={caminho} textoCompartilhar={`“${dev.frase}”`} />
          <div className="flex flex-1 flex-col justify-center px-7 py-10">
            <Icone nome="aspas" className="h-12 w-12 opacity-80" />
            <p className="mt-4 font-titulo text-4xl leading-tight tracking-wide sm:text-6xl">{dev.frase}</p>
            {dev.frase_autor && <p className="mt-4 font-semibold opacity-75">— {dev.frase_autor}</p>}
            {dev.pensamento && <p className="mt-6 max-w-xl text-xl font-medium leading-snug">{dev.pensamento}</p>}
            <h1 className="mt-6 text-sm font-semibold opacity-70">{dev.titulo}</h1>
          </div>
          <div className="px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <button type="button" onClick={() => concluir("frase")} className="flex min-h-14 w-full items-center justify-center rounded-full bg-zinc-900 font-semibold text-white">
              Continuar
            </button>
          </div>
        </div>
      )}

      {etapa === "passagem" && (
        <div className="flex min-h-full flex-col bg-fundo text-texto">
          <Topo titulo={tituloPassagem} aoFechar={fechar} caminho={caminho} textoCompartilhar={`${versiculos[verso]?.[1] ?? ""} (${tituloPassagem})`} />
          <div className="flex gap-1.5 px-6 pt-2" aria-hidden>
            {versiculos.map((_, i) => (
              <span key={i} className={`h-1 flex-1 rounded-full ${i <= verso ? "bg-texto" : "bg-texto/15"}`} />
            ))}
          </div>
          <div className="relative flex flex-1 flex-col justify-center px-7 py-10">
            <p className="font-titulo text-5xl">{versiculos[verso]?.[0]}.</p>
            <p className={`mt-4 leading-relaxed ${fonte}`}>{versiculos[verso]?.[1]}</p>
            {/* toque à esquerda volta, à direita avança */}
            <button type="button" aria-label="Versículo anterior" disabled={verso === 0} onClick={() => setVerso((v) => Math.max(0, v - 1))} className="absolute inset-y-0 left-0 w-1/3" />
            <button
              type="button"
              aria-label="Próximo versículo"
              disabled={verso >= versiculos.length - 1}
              onClick={() => setVerso((v) => Math.min(versiculos.length - 1, v + 1))}
              className="absolute inset-y-0 right-0 w-2/3"
            />
          </div>
          <div className="space-y-3 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            {verso === 0 && <p className="text-center text-sm text-apagado">Toque na direita para avançar e na esquerda para voltar.</p>}
            {verso >= versiculos.length - 1 ? (
              <button type="button" onClick={() => concluir("passagem")} className="flex min-h-14 w-full items-center justify-center rounded-full bg-texto font-semibold text-fundo">
                Concluir passagem
              </button>
            ) : (
              <p className="text-center text-sm font-semibold text-apagado">
                {verso + 1} de {versiculos.length}
              </p>
            )}
            <div className="flex items-center justify-between">
              {trocarFonte}
              <BotaoOuvir texto={versiculos.map(([n, t]) => `${n}. ${t}`).join(" ")} />
              <Link href={`/estudar/biblia/ir?ref=${encodeURIComponent(dev.passagem)}`} className="inline-flex min-h-11 items-center rounded-full bg-black/5 px-4 text-sm font-semibold">
                Ler na Bíblia
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Reflexão e oração já vêm na página, escondidas até a vez delas: o Google e as IAs leem o texto inteiro */}
      <div hidden={etapa !== "devocional"} className="flex min-h-full flex-col bg-fundo text-texto">
        <div className="sticky top-0 z-10 bg-fundo/95 backdrop-blur">
          <Topo titulo={tituloPassagem} aoFechar={fechar} caminho={caminho} textoCompartilhar={dev.titulo} />
        </div>
        <article className="mx-auto w-full max-w-2xl flex-1 px-6 pb-6 pt-4">
          <h1 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">{dev.titulo}</h1>
          <div className="mt-4 flex items-center gap-2">
            <BotaoOuvir texto={`${dev.titulo}. ${dev.texto}`} />
            {trocarFonte}
          </div>
          <Markdown texto={dev.texto} className={`mt-6 leading-relaxed ${fonte}`} />
        </article>
        <div className="sticky bottom-0 bg-fundo/95 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
          <button type="button" onClick={() => concluir("devocional")} className="mx-auto flex min-h-14 w-full max-w-2xl items-center justify-center rounded-full bg-texto font-semibold text-fundo">
            Concluir devocional
          </button>
        </div>
      </div>

      <div hidden={etapa !== "oracao"} className="relative flex min-h-full flex-col bg-zinc-950 text-white">
        {dev.capa_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={dev.capa_url} loading="lazy" alt="" className="fixed inset-0 h-full w-full object-cover opacity-45" />
        ) : (
          <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.55),transparent_60%),radial-gradient(ellipse_at_bottom,rgba(242,183,5,0.25),transparent_55%)]" aria-hidden />
        )}
        <div className="relative flex min-h-full flex-1 flex-col">
          <Topo titulo="Oração" aoFechar={fechar} caminho={caminho} textoCompartilhar={dev.oracao.split("\n")[0]} escuro />
          <div className="mx-auto w-full max-w-2xl flex-1 px-7 py-8">
            <Icone nome="pomba" className="h-10 w-10 text-amarelo" />
            <Markdown texto={dev.oracao} className={`mt-4 leading-relaxed ${fonte}`} />
          </div>
          <div className="mx-auto w-full max-w-2xl space-y-3 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <div className="flex justify-center">
              <BotaoOuvir texto={dev.oracao} escuro />
            </div>
            <button type="button" onClick={() => concluir("oracao")} className="flex min-h-14 w-full items-center justify-center rounded-full bg-white font-semibold text-zinc-900">
              Amém · Concluir oração
            </button>
          </div>
        </div>
      </div>

      {etapa === "fim" && semProgresso && <FimExtra titulo={dev.titulo} />}
      {etapa === "fim" && !semProgresso && <Comemoracao dev={dev} prog={prog} pedirLembrete={pedirLembrete} aoLembrar={() => setPedirLembrete(false)} />}
    </div>
  );
}

function Comemoracao({
  dev,
  prog,
  pedirLembrete,
  aoLembrar,
}: {
  dev: DevocionalFluxo;
  prog: ReturnType<typeof useProgressoDevocional>;
  pedirLembrete: boolean;
  aoLembrar: () => void;
}) {
  const hoje = hojeLocal();
  const dias = prog.dias.includes(hoje) ? prog.dias : [...prog.dias, hoje];
  const seq = sequenciaAtual(dias, hoje);
  const { estagio, jardim } = tulipa(dias.length);
  return (
    <div className="flex min-h-full flex-col bg-amarelo-claro text-texto">
      <div className="flex justify-end px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <Link href="/devocional" className="grid h-12 w-12 place-items-center rounded-full bg-white text-zinc-900 shadow-md ring-1 ring-black/10" aria-label="Sair do devocional">
          <Icone nome="fechar" className="h-6 w-6" />
        </Link>
      </div>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center px-6 text-center">
        <h1 className="font-titulo text-5xl leading-none tracking-wide">Devocional concluído!</h1>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-semibold shadow-sm">
          <Icone nome="chama" className="h-5 w-5 text-vermelho" />
          {seq} {seq === 1 ? "dia seguido" : "dias seguidos"}
        </p>
        <TulipaCrescendo estagio={estagio} className="mt-4 h-56 w-56" />
        <div className="w-full">
          <div className="flex gap-1">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className={`h-2 flex-1 rounded-full ${i < estagio ? "bg-vermelho" : "bg-black/10"}`} />
            ))}
          </div>
          <p className="mt-2 text-sm text-apagado">
            Sua tulipa cresce a cada devocional: {estagio} de 10.
            {jardim > 0 && ` Você já tem ${jardim} ${jardim === 1 ? "tulipa florida" : "tulipas floridas"} no jardim.`}
          </p>
        </div>

        {pedirLembrete && (
          <div className="mt-6 w-full rounded-3xl bg-white p-5 text-left shadow-sm">
            <LembreteDevocional aoTerminar={aoLembrar} />
            <button type="button" onClick={aoLembrar} className="mt-2 w-full py-2 text-sm font-semibold text-apagado">
              Agora não
            </button>
          </div>
        )}

        {!prog.logado && prog.pronto && (
          <p className="mt-5 rounded-2xl bg-white/70 p-3 text-sm">
            <Link href="/entrar?voltar=/devocional" className="font-semibold underline underline-offset-4">
              Entre na sua conta
            </Link>{" "}
            para guardar a sua sequência em qualquer celular.
          </p>
        )}
      </div>
      <div className="mx-auto grid w-full max-w-md gap-2 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6">
        {dev.pregacao && (
          <Link href={`/assistir/${dev.pregacao.slug}`} className="flex min-h-12 items-center justify-center rounded-full border-2 border-texto px-5 font-semibold">
            Assistir à mensagem: {dev.pregacao.titulo}
          </Link>
        )}
        <Link href="/devocional" className="flex min-h-14 items-center justify-center rounded-full bg-texto font-semibold text-fundo">
          Voltar para Hoje
        </Link>
      </div>
    </div>
  );
}

function FimExtra({ titulo }: { titulo: string }) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-amarelo-claro px-6 text-center text-texto">
      <Link href="/devocional/como-estou" className="fixed left-4 top-[max(0.75rem,env(safe-area-inset-top))] grid h-12 w-12 place-items-center rounded-full bg-white text-zinc-900 shadow-md ring-1 ring-black/10" aria-label="Sair do devocional">
        <Icone nome="fechar" className="h-6 w-6" />
      </Link>
      <Icone nome="pomba" className="h-16 w-16 text-amarelo-escuro" />
      <h1 className="mt-4 font-titulo text-5xl leading-none tracking-wide">Amém!</h1>
      <p className="mt-3 max-w-sm text-lg">Deus ouviu a sua oração. {titulo}: leve essa palavra com você hoje.</p>
      <div className="mt-8 grid w-full max-w-sm gap-2">
        <Link href="/devocional" className="flex min-h-14 items-center justify-center rounded-full bg-texto font-semibold text-fundo">
          Fazer o devocional de hoje
        </Link>
        <Link href="/oracoes" className="flex min-h-12 items-center justify-center rounded-full border-2 border-texto font-semibold">
          Pedir oração à igreja
        </Link>
        <Link href="/devocional/como-estou" className="py-2 text-sm font-semibold text-apagado underline underline-offset-4">
          Responder de novo
        </Link>
      </div>
    </div>
  );
}
