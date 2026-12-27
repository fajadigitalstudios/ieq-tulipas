"use client";

import { useEffect, useState } from "react";
import Link from "@/components/link";
import { Icone, type NomeIcone } from "@/components/icone";
import { linkWhats } from "@/lib/whatsapp";

export type Passo = { id: string; icone: NomeIcone; titulo: string; texto: string; links: [href: string, rotulo: string][] };

const CHAVE = "jornada-fe";
const MOMENTOS = {
  aceitei: { rotulo: "Aceitei Jesus agora", fala: "Que alegria! A Bíblia diz que há festa no céu quando alguém volta para Deus (Lucas 15:7). Comece pelo passo 1 e vá no seu ritmo.", whats: "Aceitei Jesus há pouco tempo" },
  voltei: { rotulo: "Estou voltando", fala: "Bem-vindo de volta. O pai da parábola correu para abraçar o filho antes de ele terminar o pedido de desculpas (Lucas 15:20). É assim que Deus recebe você.", whats: "Estou voltando para Jesus" },
  conhecendo: { rotulo: "Ainda estou conhecendo", fala: "Pode perguntar, duvidar e ir devagar. Jesus disse: “Venham e vejam” (João 1:39). Leia a primeira semana aqui embaixo e tire as suas conclusões.", whats: "Quero conhecer mais sobre Jesus" },
} as const;
type Momento = keyof typeof MOMENTOS;

const PASTILHA = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 font-bold transition active:scale-95";

/** Passo a passo de quem está começando. Fica guardado só no aparelho da pessoa; a igreja não recebe nada disso. */
export function Jornada({ passos, whatsapp }: { passos: Passo[]; whatsapp?: string | null }) {
  const [momento, setMomento] = useState<Momento | null>(null);
  const [feitos, setFeitos] = useState<string[]>([]);

  useEffect(() => {
    try {
      const g = JSON.parse(localStorage.getItem(CHAVE) ?? "{}");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- só dá para ler o aparelho depois que a página abre
      if (g.momento in MOMENTOS) setMomento(g.momento);
      if (Array.isArray(g.feitos)) setFeitos(passos.map((p) => p.id).filter((id) => g.feitos.includes(id)));
    } catch {}
  }, [passos]);

  const guardar = (m: Momento | null, f: string[]) => {
    setMomento(m);
    setFeitos(f);
    try {
      localStorage.setItem(CHAVE, JSON.stringify({ momento: m, feitos: f }));
    } catch {}
  };

  const proximo = passos.find((p) => !feitos.includes(p.id));
  const whats = linkWhats(whatsapp, `Olá! Vim pelo site da IEQ Tulipas. ${momento ? MOMENTOS[momento].whats : "Estou começando com Jesus"} e quero alguém da igreja para caminhar comigo.`);
  const batismo = linkWhats(whatsapp, "Olá! Vim pelo site da IEQ Tulipas. Quero me batizar nas águas. Como eu faço?");
  const botaoBatismo = batismo && (
    <a href={batismo} target="_blank" rel="noopener noreferrer" className={`${PASTILHA} bg-verde text-white`}>
      <Icone nome="whatsapp" className="h-6 w-6" /> Quero me batizar
    </a>
  );

  return (
    <>
      <fieldset>
        <legend className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Em que momento você está?</legend>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {(Object.keys(MOMENTOS) as Momento[]).map((m) => (
            <button key={m} type="button" aria-pressed={momento === m} onClick={() => guardar(m, feitos)} className={`${PASTILHA} border-2 ${momento === m ? "border-roxo bg-roxo text-white" : "border-texto"}`}>
              {MOMENTOS[m].rotulo}
            </button>
          ))}
        </div>
      </fieldset>
      <p aria-live="polite" className={momento ? "mt-5 text-lg leading-relaxed" : ""}>{momento && MOMENTOS[momento].fala}</p>

      {whats && (
        <div className="mt-5 grid gap-2 sm:flex">
          <a href={whats} target="_blank" rel="noopener noreferrer" className={`${PASTILHA} bg-verde text-white`}>
            <Icone nome="whatsapp" className="h-6 w-6" /> Quero alguém comigo
          </a>
          {botaoBatismo}
        </div>
      )}

      <div className="mt-12 flex items-end justify-between gap-4">
        <h2 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Seu passo a passo</h2>
        <p className="shrink-0 font-bold" aria-live="polite">{feitos.length} de {passos.length}</p>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-linha" aria-hidden>
        <div className="h-full origin-left rounded-full bg-roxo transition-transform duration-500" style={{ transform: `scaleX(${feitos.length / passos.length})` }} />
      </div>

      <ol className="mt-8 space-y-9">
        {passos.map((p, i) => {
          const feito = feitos.includes(p.id);
          return (
            <li key={p.id} className="flex gap-4 sm:gap-6">
              <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-[1.4rem] rounded-br-md sm:h-16 sm:w-16 ${feito || p === proximo ? "bg-roxo text-white [--icone-corte:var(--roxo)]" : "bg-suave [--icone-corte:var(--suave)]"}`} aria-hidden>
                <Icone nome={feito ? "check" : p.icone} className="h-8 w-8" />
              </span>
              <div className="min-w-0 flex-1">
                {p === proximo && <p className="text-sm font-bold text-roxo">Seu próximo passo</p>}
                <h3 className="font-titulo text-3xl leading-none tracking-wide sm:text-4xl">{i + 1}. {p.titulo}</h3>
                <p className="mt-2 leading-relaxed sm:text-lg">{p.texto}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {p.id === "batismo" && botaoBatismo}
                  {p.links.map(([href, rotulo]) => (
                    <Link key={href} href={href} className={`${PASTILHA} bg-texto text-fundo`}>{rotulo}</Link>
                  ))}
                  <button type="button" aria-pressed={feito} aria-label={`Já fiz: ${p.titulo}`} onClick={() => guardar(momento, feito ? feitos.filter((x) => x !== p.id) : [...feitos, p.id])} className={`${PASTILHA} border-2 border-texto`}>
                    {feito && <Icone nome="check" className="h-5 w-5" />} {feito ? "Feito" : "Já fiz"}
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      {!proximo && <p className="mt-8 text-lg font-bold">Você completou o caminho! Agora ajude outra pessoa a começar o dela.</p>}
      <p className="mt-8 text-sm text-apagado">As suas marcas ficam guardadas só neste aparelho. Ninguém da igreja vê.</p>
    </>
  );
}
