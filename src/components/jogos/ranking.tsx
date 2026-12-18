"use client";

import { useCallback, useEffect, useState } from "react";
import { criarClienteNavegador } from "@/lib/supabase/client";
import { Icone } from "@/components/icone";

export type Linha = { nome: string; pontos: number };
const CHAVE_NOME = "jogador:nome";

/** Busca o ranking de um jogo (e recarrega quando pedir). */
export function useRanking(jogo: string) {
  const [lista, setLista] = useState<Linha[] | null>(null);
  const carregar = useCallback(async () => {
    const { data } = await criarClienteNavegador().rpc("ranking_jogo", { p_jogo: jogo, p_limite: 10 });
    setLista((data ?? []) as Linha[]);
  }, [jogo]);
  useEffect(() => {
    let vivo = true;
    criarClienteNavegador()
      .rpc("ranking_jogo", { p_jogo: jogo, p_limite: 10 })
      .then(({ data }) => vivo && setLista((data ?? []) as Linha[]));
    return () => {
      vivo = false;
    };
  }, [jogo]);
  return { lista, carregar };
}

const COR_POS = ["bg-amarelo text-zinc-900", "bg-zinc-300 text-zinc-900", "bg-amber-700 text-white"];

/** Lista do top 10, com medalhas de 1º, 2º e 3º. */
export function ListaRanking({ lista, destaque, claro = false }: { lista: Linha[] | null; destaque?: string | null; claro?: boolean }) {
  if (!lista) return <p className={`py-6 text-center text-sm ${claro ? "text-apagado" : "text-white/70"}`}>Carregando ranking…</p>;
  if (!lista.length) return <p className={`py-6 text-center ${claro ? "text-apagado" : "text-white/80"}`}>Ninguém jogou ainda. O primeiro lugar é seu!</p>;
  return (
    <ol className="space-y-1.5">
      {lista.map((l, i) => {
        const eu = destaque && l.nome.toLowerCase() === destaque.toLowerCase();
        return (
          <li key={`${l.nome}-${i}`} className={`flex items-center gap-3 rounded-xl px-3 py-2 ${eu ? "bg-amarelo text-zinc-900 ring-2 ring-white" : claro ? "bg-suave" : "bg-white/10"}`}>
            <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-black ${COR_POS[i] ?? (claro ? "bg-fundo" : "bg-white/15")}`}>{i + 1}</span>
            <span className="min-w-0 flex-1 truncate font-semibold">{l.nome}</span>
            <strong className="tabular-nums">{l.pontos.toLocaleString("pt-BR")}</strong>
          </li>
        );
      })}
    </ol>
  );
}

/** Fim da partida: mostra os pontos e salva no ranking com o nome. */
export function SalvarNoRanking({ jogo, pontos, aoSalvar, deNovo }: { jogo: string; pontos: number; aoSalvar: (nome: string) => void; deNovo: () => void }) {
  const [nome, setNome] = useState(() => globalThis.localStorage?.getItem(CHAVE_NOME) ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [salvo, setSalvo] = useState(false);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setErro(null);
    const { error } = await criarClienteNavegador().rpc("salvar_recorde", { p_jogo: jogo, p_pontos: Math.round(pontos), p_nome: nome.trim() });
    setEnviando(false);
    if (error) return setErro(error.message);
    localStorage.setItem(CHAVE_NOME, nome.trim());
    setSalvo(true);
    aoSalvar(nome.trim());
  }

  return (
    <div className="rounded-3xl bg-white p-5 text-zinc-900 shadow-2xl sm:p-6">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-zinc-500">Fim de jogo</p>
      <p className="font-titulo text-5xl leading-none tracking-wide">{Math.round(pontos).toLocaleString("pt-BR")} pontos</p>
      {pontos <= 0 ? (
        <p className="mt-3 text-zinc-600">Faça pelo menos 1 ponto para entrar no ranking.</p>
      ) : salvo ? (
        <p className="mt-3 flex items-center gap-2 font-semibold text-emerald-700">
          <Icone nome="check" className="h-5 w-5" /> Salvo no ranking como {nome}.
        </p>
      ) : (
        <form onSubmit={salvar} className="mt-4 flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="nome-ranking">
            Seu nome
          </label>
          <input
            id="nome-ranking"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            maxLength={20}
            minLength={2}
            required
            placeholder="Seu nome no ranking"
            className="min-h-12 w-full min-w-0 rounded-full sm:w-auto sm:flex-1 border-2 border-zinc-300 px-4 text-lg font-semibold focus:border-zinc-900"
          />
          <button disabled={enviando} className="min-h-12 w-full rounded-full bg-zinc-900 px-6 sm:w-auto font-bold text-white disabled:opacity-50">
            {enviando ? "Salvando…" : "Salvar no ranking"}
          </button>
          {erro && <p className="w-full text-sm font-semibold text-red-700">{erro}</p>}
        </form>
      )}
      <button onClick={deNovo} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-amarelo font-bold text-zinc-900">
        <Icone nome="recomecar" className="h-5 w-5" /> Jogar de novo
      </button>
    </div>
  );
}
