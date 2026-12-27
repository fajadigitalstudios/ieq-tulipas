"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "@/components/link";
import { Icone, type NomeIcone } from "@/components/icone";
import { IconeKids } from "@/components/kids/icone-kids";
import { usePlayer } from "@/components/player";

type Cena = { titulo: string; texto: string; cor: string; href: string; botao: string; arte: ReactNode };

const VERMELHO = "bg-vermelho text-white [--icone-corte:var(--vermelho)]";
const AMARELO = "bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]";
const AZUL = "bg-azul text-white [--icone-corte:var(--azul)]";
const ROXO = "bg-roxo text-white [--icone-corte:var(--roxo)]";
const PRETO = "bg-zinc-900 text-white [--icone-corte:#1c1916]";
const PAPEL = "rounded-3xl rounded-br-md bg-white text-zinc-900 [--icone-corte:#fff]";

/** Cada peça da cena entra um pouco depois da outra; os movimentos estão no globals.css (passeio-*). */
const vez = (i: number): CSSProperties => ({ animationDelay: `${0.25 + i * 0.35}s` });

const PETALAS: [NomeIcone, string, string][] = [
  ["pomba", "rounded-[42%] rounded-br-md " + VERMELHO, "Orar"],
  ["biblia", "rounded-[42%] rounded-bl-md " + AMARELO, "Ler"],
  ["tela", "rounded-[42%] rounded-tr-md " + AZUL, "Assistir"],
  ["capelo", "rounded-[42%] rounded-tl-md " + ROXO, "Aprender"],
];

const CENAS: Cena[] = [
  {
    titulo: "Tudo começa na flor",
    texto: "Quatro pétalas, quatro caminhos: orar, ler, assistir e aprender. Elas ficam na página inicial.",
    cor: PRETO, href: "/", botao: "Ver a página inicial",
    arte: (
      <div className="grid w-56 grid-cols-2 gap-1.5">
        {PETALAS.map(([icone, cor, nome], i) => (
          <span key={nome} style={vez(i)} className={`passeio-pula grid aspect-square place-content-center justify-items-center ${cor}`}>
            <Icone nome={icone} className="h-11 w-11" />
            <span className="font-titulo text-2xl leading-none tracking-wide">{nome}</span>
          </span>
        ))}
      </div>
    ),
  },
  {
    titulo: "Dez minutos com Deus",
    texto: "Todo dia tem um devocional novo. A Bíblia dá para ler ou ouvir, e os planos de leitura guiam você.",
    cor: AMARELO, href: "/devocional", botao: "Abrir o devocional",
    arte: (
      <div className={`passeio-sobe w-60 space-y-3 p-5 ${PAPEL}`}>
        <span className="flex items-center gap-2 font-titulo text-2xl leading-none tracking-wide"><Icone nome="biblia" className="h-8 w-8" /> Salmo 23</span>
        {["O Senhor é", "o meu pastor,", "nada me", "faltará."].map((l, i) => (
          <span key={l} className="relative block w-fit px-1 text-xl font-bold leading-snug">
            <span style={vez(i + 1)} className="passeio-risca absolute inset-0 rounded bg-amarelo/60" />
            <span className="relative">{l}</span>
          </span>
        ))}
      </div>
    ),
  },
  {
    titulo: "Ninguém ora sozinho",
    texto: "Mande o seu pedido e ore pelos pedidos dos outros. Se quiser, o seu nome não aparece.",
    cor: VERMELHO, href: "/oracoes", botao: "Pedir oração",
    arte: (
      <div className="w-64 space-y-2.5">
        {["Pela minha família", "Por um emprego", "Pela saúde do meu pai"].map((t, i) => (
          <span key={t} style={vez(i)} className={`passeio-sobe flex items-center justify-between gap-3 px-4 py-3.5 font-bold ${PAPEL} ${i === 1 ? "ml-6" : "mr-6"}`}>
            {t} <span style={vez(i + 3)} className="passeio-pula text-vermelho"><Icone nome="coracao" className="h-7 w-7" /></span>
          </span>
        ))}
      </div>
    ),
  },
  {
    titulo: "O culto continua em casa",
    texto: "Mensagens dos cultos e listas de louvor. A música segue tocando enquanto você anda pelo site.",
    cor: AZUL, href: "/assistir", botao: "Ver as mensagens",
    arte: (
      <div className={`passeio-sobe w-64 p-4 ${PAPEL}`}>
        <span className="grid aspect-video place-items-center rounded-2xl bg-zinc-900 text-white"><span style={vez(1)} className="passeio-pula grid h-16 w-16 place-items-center rounded-full bg-vermelho"><Icone nome="play" className="h-8 w-8" /></span></span>
        <span className="mt-3 flex h-12 items-end justify-center gap-1.5">
          {[0, 3, 1, 5, 2, 4, 1, 3, 0, 5, 2].map((d, i) => <span key={i} style={{ animationDelay: `-${d * 0.17}s` }} className="passeio-onda h-full w-2.5 origin-bottom rounded-full bg-azul" />)}
        </span>
      </div>
    ),
  },
  {
    titulo: "Aprenda sem pagar nada",
    texto: "Cursos em vídeo de fé, família, dinheiro e profissão. Os que têm prova final dão certificado.",
    cor: ROXO, href: "/estudar/trilhas", botao: "Ver os cursos",
    arte: (
      <div className="w-60">
        <div className={`passeio-sobe space-y-3 p-5 ${PAPEL}`}>
          {["Aula 1", "Aula 2", "Prova final"].map((t, i) => (
            <span key={t} className="flex items-center gap-3 text-lg font-bold"><span style={vez(i + 1)} className="passeio-pula grid h-8 w-8 place-items-center rounded-full bg-roxo text-white"><Icone nome="check" className="h-5 w-5" /></span>{t}</span>
          ))}
        </div>
        <span style={vez(5)} className="passeio-pula -mt-4 ml-auto flex w-fit items-center gap-2 rounded-full bg-amarelo px-4 py-2.5 font-bold text-zinc-900"><Icone nome="medalha" className="h-6 w-6" /> Certificado</span>
      </div>
    ),
  },
  {
    titulo: "Um lugar só das crianças",
    texto: "Músicas, desenhos e jogos da Bíblia. Sem anúncios e sem cadastro.",
    cor: "bg-[#bfe3ff] text-zinc-900", href: "/kids", botao: "Entrar no Kids",
    arte: (
      <div className="grid w-60 grid-cols-2 gap-3">
        {(["musica", "tela", "controle", "lapis"] as const).map((n, i) => (
          <span key={n} style={vez(i)} className="passeio-pula"><span style={{ animationDelay: `-${i * 0.6}s` }} className="kids-balancar grid place-items-center rounded-3xl rounded-br-md bg-white p-3"><IconeKids nome={n} className="h-20 w-20" /></span></span>
        ))}
      </div>
    ),
  },
  {
    titulo: "Quem conhece a Bíblia?",
    texto: "Show do Milhão, quiz, memória e jogos para brincar com o grupo inteiro.",
    cor: AZUL, href: "/estudar/jogos", botao: "Jogar agora",
    arte: (
      <div className="w-64 space-y-2.5">
        <span className="passeio-sobe block text-center font-titulo text-3xl leading-none tracking-wide">Quem construiu a arca?</span>
        {["Moisés", "Noé", "Davi"].map((t, i) => (
          <span key={t} style={vez(i + 1)} className={`passeio-sobe relative flex min-h-14 items-center justify-between overflow-hidden px-5 text-lg font-bold ${PAPEL}`}>
            {i === 1 && <span style={vez(6)} className="passeio-risca absolute inset-0 bg-amarelo" />}
            <span className="relative">{t}</span>
            {i === 1 && <span style={vez(7)} className="passeio-pula relative"><Icone nome="check" className="h-7 w-7" /></span>}
          </span>
        ))}
      </div>
    ),
  },
  {
    titulo: "A igreja na palma da mão",
    texto: "Agenda, grupos, fotos, pastores, guia de empresários e ofertas. E o caminho até a nossa porta.",
    cor: "bg-[#dcd7cd] text-zinc-900 [--icone-corte:#fff]", href: "/igreja", botao: "Conhecer a igreja",
    arte: (
      <div className="grid w-64 grid-cols-3 gap-2.5">
        {([["calendario", "Agenda"], ["pessoas", "Grupos"], ["camera", "Fotos"], ["loja", "Negócios"], ["coracao", "Ofertas"], ["pino", "Endereço"]] as [NomeIcone, string][]).map(([n, t], i) => (
          <span key={t} style={vez(i)} className={`passeio-pula grid justify-items-center gap-1.5 py-4 text-sm font-bold ${PAPEL}`}><Icone nome={n} className="h-9 w-9" />{t}</span>
        ))}
      </div>
    ),
  },
  {
    titulo: "Agora é com você",
    texto: "Está começando com Jesus? Tem um passo a passo feito para você.",
    cor: ROXO, href: "/me-converti", botao: "Quero começar",
    arte: (
      <div className="grid w-60 justify-items-center gap-5">
        <span className="passeio-pula"><Icone nome="tulipa" className="h-32 w-32" /></span>
        <span className="flex gap-2.5">{(["cruz", "pomba", "calice", "coroa"] as const).map((n, i) => <span key={n} style={vez(i + 1)} className={`passeio-pula grid h-12 w-12 place-items-center rounded-2xl rounded-br-md ${[VERMELHO, AMARELO, AZUL, PRETO][i]}`}><Icone nome={n} className="h-7 w-7" /></span>)}</span>
      </div>
    ),
  },
];

const BOTAO = "grid h-12 w-12 place-items-center rounded-full bg-black/20 transition hover:bg-black/30 active:scale-90 disabled:opacity-40";

/** Passeio pelo site: cenas que passam sozinhas, com música. Dá para pausar, voltar, pular e tirar o som. */
export function Passeio() {
  const [cena, setCena] = useState(-1); // -1 = capa
  const [tocando, setTocando] = useState(false);
  const [som, setSom] = useState(true);
  const audio = useRef<HTMLAudioElement>(null);
  const player = usePlayer();

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    a.volume = 0.4;
    if (tocando && som) a.play().catch(() => {});
    else a.pause();
  }, [tocando, som]);
  const fechar = () => {
    setTocando(false);
    setCena(-1);
  };
  useEffect(() => {
    if (cena < 0) return;
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [cena]);
  // Aba escondida ou tela apagada: a música para junto com as cenas
  useEffect(() => {
    const ver = () => document.hidden && setTocando(false);
    document.addEventListener("visibilitychange", ver);
    return () => document.removeEventListener("visibilitychange", ver);
  }, []);

  const comecar = () => {
    if (player.tocando) player.alternar();
    setCena(0);
    setTocando(true);
  };
  const passar = () => (cena < CENAS.length - 1 ? setCena(cena + 1) : setTocando(false));
  const c = CENAS[Math.max(cena, 0)];

  return (
    <section aria-label="Passeio pelo site" className={`mx-auto flex w-full max-w-md flex-col transition-colors duration-500 sm:relative sm:h-[41rem] sm:rounded-[2.25rem] sm:rounded-br-lg ${cena < 0 ? `min-h-[27rem] rounded-[2.25rem] rounded-br-lg ${PRETO}` : `max-sm:fixed max-sm:inset-0 max-sm:z-[90] max-sm:max-w-none max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:pb-[env(safe-area-inset-bottom)] ${c.cor}`}`} data-parado={!tocando}>
      <audio ref={audio} src="/marca/passeio-gospel.mp3" loop preload="none" />
      {cena < 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 p-7 text-center">
          <span className="grid grid-cols-2 gap-1.5" aria-hidden>
            {PETALAS.map(([icone, cor, nome]) => <span key={nome} className={`grid h-24 w-24 place-items-center ${cor}`}><Icone nome={icone} className="h-12 w-12" /></span>)}
          </span>
          <p className="text-balance text-xl font-bold leading-snug">Um passeio de um minuto por tudo o que o site tem.</p>
          <button type="button" onClick={comecar} className="inline-flex min-h-14 items-center gap-2 rounded-full bg-amarelo px-7 text-lg font-bold text-zinc-900 transition active:scale-95">
            <Icone nome="play" className="h-6 w-6" /> Começar o passeio
          </button>
          <p className="flex items-center gap-2 text-sm"><Icone nome="som" className="h-5 w-5" /> Com música. Dá para tirar o som.</p>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3 pl-5 pr-3 pt-3">
            <div className="flex flex-1 gap-1" aria-hidden>
            {CENAS.map((x, i) => (
              <span key={x.titulo} className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/25">
                {i < cena && <span className="block h-full bg-current" />}
                {/* A barra é o relógio: quando ela enche, a cena passa. Pausou a barra, pausou o passeio */}
                {i === cena && <span key={cena} onAnimationEnd={passar} className="passeio-barra block h-full origin-left bg-current" />}
              </span>
            ))}
          </div>
          <button type="button" aria-label="Fechar o passeio" onClick={fechar} className="grid h-11 w-11 place-items-center rounded-full transition active:scale-90"><Icone nome="fechar" className="h-6 w-6" /></button>
          </div>
          <div key={cena} className="flex flex-1 flex-col px-6 pt-2">
            <div className="grid flex-1 place-items-center py-2 [@media(min-height:601px)_and_(max-height:720px)]:[zoom:0.75] [@media(max-height:600px)]:[zoom:0.55]" aria-hidden>{c.arte}</div>
            <div aria-live="polite">
              <h2 className="passeio-sobe text-balance font-titulo text-[2.9rem] leading-[0.92] tracking-wide">{c.titulo}</h2>
              <p style={vez(0)} className="passeio-sobe mt-2 text-lg font-medium leading-snug">{c.texto}</p>
            </div>
            <Link href={c.href} className="mt-4 inline-flex min-h-12 w-fit items-center rounded-full bg-white px-6 font-bold text-zinc-900 transition active:scale-95">{c.botao}</Link>
          </div>
          <div className="flex items-center justify-between px-5 pb-5 pt-4">
            <button type="button" aria-label="Cena anterior" disabled={!cena} onClick={() => setCena(cena - 1)} className={BOTAO}><Icone nome="proximo" className="h-6 w-6 -scale-x-100" /></button>
            {!tocando && cena === CENAS.length - 1 ? (
              <button type="button" aria-label="Ver de novo" onClick={comecar} className={BOTAO}><Icone nome="recomecar" className="h-6 w-6" /></button>
            ) : (
              <button type="button" aria-label={tocando ? "Pausar" : "Continuar"} onClick={() => setTocando(!tocando)} className={BOTAO}><Icone nome={tocando ? "pausa" : "play"} className="h-6 w-6" /></button>
            )}
            <button type="button" aria-label="Som" aria-pressed={som} onClick={() => setSom(!som)} className={`${BOTAO} relative`}>
              <Icone nome="som" className="h-6 w-6" />
              {!som && <span className="absolute h-0.5 w-8 rotate-45 bg-current" />}
            </button>
            <button type="button" aria-label="Próxima cena" disabled={cena === CENAS.length - 1} onClick={() => setCena(cena + 1)} className={BOTAO}><Icone nome="proximo" className="h-6 w-6" /></button>
          </div>
        </>
      )}
    </section>
  );
}
