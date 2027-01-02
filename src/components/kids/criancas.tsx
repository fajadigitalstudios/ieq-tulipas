"use client";

import { useState } from "react";
import { Icone } from "@/components/icone";
import { ContaAdulto, abrirJanela, janelaKids } from "@/components/saida-kids";
import { MAX_CRIANCAS, MAX_NOME, ROSTOS, corDa, escolherCrianca, salvarCrianca, tirarCrianca, useCriancas, type Crianca } from "@/lib/criancas-kids";
import { IconeKids } from "./icone-kids";

const NOME_ROSTO: Record<string, string> = { ovelha: "Ovelha", pomba: "Pomba", peixe: "Peixe", estrela: "Estrela", arcoIris: "Arco-íris", tulipa: "Tulipa", sorriso: "Sol", arca: "Arca", donut: "Donut", sorvete: "Sorvete", foguete: "Foguete", dinossauro: "Dinossauro" };

/** "Quem vai brincar?": a criança toca no seu desenho. Incluir, mudar e tirar é só com um adulto. */
export function Criancas() {
  const { criancas, ativa } = useCriancas();
  const [tela, setTela] = useState<"conta" | "lista" | null>(null);
  return (
    <>
      <div className="grid grid-cols-4 gap-y-3 py-2 sm:flex sm:gap-3" role="group" aria-label="Quem vai brincar?">
        {criancas.map((c) => (
          <button key={c.id} type="button" onClick={() => escolherCrianca(c.id)} aria-pressed={ativa?.id === c.id} className="flex w-full flex-col items-center gap-1 sm:w-20 transition active:scale-95">
            <span className={`grid h-16 w-16 place-items-center rounded-full ${corDa(c)} ${ativa?.id === c.id ? "ring-4 ring-azul" : "ring-2 ring-white"}`}>
              <IconeKids nome={c.icone} className="h-11 w-11" />
            </span>
            <span translate="no" className="notranslate w-full truncate text-center text-sm font-bold">{c.nome}</span>
          </button>
        ))}
        <button type="button" onClick={() => setTela("conta")} className="flex w-full flex-col items-center gap-1 sm:w-20 text-center transition active:scale-95">
          <span className="grid h-16 w-16 place-items-center rounded-full border-2 border-dashed border-zinc-500 bg-white/70">
            <Icone nome={criancas.length ? "lapis" : "mais"} className="h-7 w-7" />
          </span>
          <span className="text-sm font-bold leading-tight">{criancas.length ? "Mudar" : "Pôr nome"}</span>
        </button>
      </div>
      <h1 className="mt-3 font-titulo text-5xl leading-none tracking-wide sm:text-6xl">
        Oi{ativa && <>, <span translate="no" className="notranslate">{ativa.nome}</span></>}! O que vamos fazer hoje?
      </h1>
      {tela === "conta" && <ContaAdulto botao="Entrar" onCerto={() => setTela("lista")} onFechar={() => setTela(null)} />}
      {tela === "lista" && <Cuidar criancas={criancas} fechar={() => setTela(null)} />}
    </>
  );
}

type Ficha = { id?: string; nome: string; icone: Crianca["icone"] };

function Cuidar({ criancas, fechar }: { criancas: Crianca[]; fechar: () => void }) {
  const nova = (): Ficha => ({ nome: "", icone: ROSTOS.find((r) => !criancas.some((c) => c.icone === r)) ?? "estrela" });
  const [ficha, setFicha] = useState<Ficha | null>(criancas.length ? null : nova);
  const [tirar, setTirar] = useState(false);
  const [erro, setErro] = useState(false);
  const abrirFicha = (f: Ficha) => {
    setTirar(false);
    setErro(false);
    setFicha(f);
  };

  return (
    <dialog ref={abrirJanela} onClose={fechar} aria-labelledby="titulo-criancas" className={janelaKids}>
      <h2 id="titulo-criancas" className="font-titulo text-3xl leading-none tracking-wide">{!ficha ? "Crianças da casa" : ficha.id ? "Mudar criança" : "Nova criança"}</h2>
      {ficha ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!salvarCrianca(ficha)) return setErro(true);
            if (criancas.length) setFicha(null);
            else fechar();
          }}
        >
          <label className="mt-3 block font-bold">
            Primeiro nome ou apelido
            <input autoFocus required maxLength={MAX_NOME} pattern=".*\S.*" autoComplete="off" autoCapitalize="words" value={ficha.nome} onChange={(e) => setFicha({ ...ficha, nome: e.target.value })} className="mt-1 w-full rounded-2xl border-2 border-zinc-400 bg-white px-4 py-3 text-xl font-normal" />
          </label>
          <fieldset className="mt-4">
            <legend className="font-bold">Desenho</legend>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {ROSTOS.map((r) => (
                <button key={r} type="button" aria-label={NOME_ROSTO[r]} aria-pressed={ficha.icone === r} onClick={() => setFicha({ ...ficha, icone: r })} className={`grid aspect-square place-items-center rounded-2xl ${ficha.icone === r ? "bg-[#d6e6ff] ring-4 ring-azul" : "bg-zinc-100"}`}>
                  <IconeKids nome={r} className="h-11 w-11" />
                </button>
              ))}
            </div>
          </fieldset>
          <p className="mt-3 text-sm text-zinc-700">O nome fica só neste aparelho. A igreja não recebe.</p>
          {erro && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">Não deu para guardar neste aparelho. Saia da janela anônima e tente de novo.</p>}
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={() => (criancas.length ? setFicha(null) : fechar())} className="min-h-12 flex-1 rounded-full border-2 border-zinc-300 font-bold">Voltar</button>
            <button className="min-h-12 flex-1 rounded-full bg-zinc-900 font-bold text-white">Salvar</button>
          </div>
          {ficha.id && (
            <button
              type="button"
              onClick={() => {
                if (!tirar) return setTirar(true);
                tirarCrianca(ficha.id!);
                setFicha(null);
              }}
              className={`mt-3 min-h-12 w-full rounded-full font-bold ${tirar ? "bg-red-700 text-white" : "text-red-700"}`}
            >
              {tirar ? "Tirar mesmo? As pinturas somem" : "Tirar esta criança"}
            </button>
          )}
        </form>
      ) : (
        <>
          <ul className="mt-3 space-y-2">
            {criancas.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => abrirFicha(c)} className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-zinc-100 p-2 text-left font-bold">
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${corDa(c)}`}><IconeKids nome={c.icone} className="h-8 w-8" /></span>
                  <span translate="no" className="notranslate min-w-0 flex-1 truncate">{c.nome}</span>
                  <span className="pr-2 text-sm underline">Mudar</span>
                </button>
              </li>
            ))}
          </ul>
          {criancas.length < MAX_CRIANCAS ? (
            <button type="button" onClick={() => abrirFicha(nova())} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-zinc-300 font-bold"><Icone nome="mais" className="h-5 w-5" /> Nova criança</button>
          ) : (
            <p className="mt-3 text-sm text-zinc-700">Já são {MAX_CRIANCAS} crianças, o máximo deste aparelho.</p>
          )}
          <button type="button" onClick={fechar} className="mt-3 min-h-12 w-full rounded-full bg-zinc-900 font-bold text-white">Pronto</button>
        </>
      )}
    </dialog>
  );
}
