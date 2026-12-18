"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";

export type Sessao = { sala: string; jogador: string; token: string; nome: string; codigo: string };
export const CHAVE_SESSAO = "gameshow:sessao";

/** Formulário: código da sala + nome. Guarda a sessão no aparelho e abre a tela do jogador. */
export function EntrarNaSala({ codigoInicial }: { codigoInicial: string }) {
  const r = useRouter();
  const [codigo, setCodigo] = useState(codigoInicial.toUpperCase());
  const [nome, setNome] = useState(() => globalThis.localStorage?.getItem("jogador:nome") ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [indo, setIndo] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setIndo(true);
    setErro(null);
    const { data, error } = await criarClienteNavegador().rpc("gs_entrar", { p_codigo: codigo.trim(), p_nome: nome.trim() });
    setIndo(false);
    if (error || !data) return setErro(error?.message ?? "Não foi possível entrar.");
    const d = data as { sala: string; jogador: string; token: string; nome: string };
    localStorage.setItem("jogador:nome", nome.trim());
    sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify({ ...d, codigo: codigo.trim().toUpperCase() } satisfies Sessao));
    r.push("/estudar/jogos/game-show/jogar");
  }

  return (
    <form onSubmit={entrar} className="mt-4 space-y-3">
      <input
        value={codigo}
        onChange={(e) => setCodigo(e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4))}
        placeholder="CÓDIGO"
        aria-label="Código da sala"
        autoCapitalize="characters"
        autoComplete="off"
        required
        minLength={4}
        className="min-h-16 w-full rounded-2xl border-4 border-zinc-900 bg-white px-4 text-center font-titulo text-5xl tracking-[0.4em] text-zinc-900"
      />
      <input
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        placeholder="Seu nome"
        aria-label="Seu nome"
        maxLength={20}
        minLength={2}
        required
        className="min-h-14 w-full rounded-2xl border-2 border-zinc-900/30 bg-white px-4 text-center text-xl font-bold text-zinc-900"
      />
      {erro && <p className="rounded-xl bg-red-600 p-2 text-center text-sm font-semibold text-white">{erro}</p>}
      <button disabled={indo} className="min-h-14 w-full rounded-full bg-zinc-900 text-xl font-black text-white disabled:opacity-50">
        {indo ? "Entrando…" : "Entrar no jogo"}
      </button>
    </form>
  );
}
