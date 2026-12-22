"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "@/components/link";
import { criarClienteNavegador } from "@/lib/supabase/client";
import { CHAVE_SESSAO, type Sessao } from "./entrar";
import { OPCOES_GS } from "./cores";

type Estado = {
  estado: "espera" | "pergunta" | "resposta" | "placar" | "fim";
  titulo: string;
  n: number;
  total: number;
  enunciado: string | null;
  opcoes: string[] | null;
  correta: number | null;
  referencia: string | null;
  restam_ms: number | null;
  minha: number | null;
  acertei: boolean | null;
  ganhei: number | null;
  pontos: number;
  posicao: number;
  nome: string;
  jogadores: number;
};

/** Tela do celular de quem joga: acompanha a sala a cada segundo. */
export function TelaJogador() {
  const [sessao] = useState<Sessao | null>(() => {
    try {
      return JSON.parse(globalThis.sessionStorage?.getItem(CHAVE_SESSAO) ?? "null");
    } catch {
      return null;
    }
  });
  const [e, setE] = useState<Estado | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [enviada, setEnviada] = useState<number | null>(null);

  const atualizar = useCallback(async () => {
    if (!sessao) return;
    const { data, error } = await criarClienteNavegador().rpc("gs_estado", { p_sala: sessao.sala, p_jogador: sessao.jogador, p_token: sessao.token });
    if (error) return setErro(error.message);
    setErro(null);
    setE(data as Estado);
  }, [sessao]);

  useEffect(() => {
    if (!sessao) return;
    let vivo = true;
    const laco = async () => {
      await atualizar();
      if (vivo) setTimeout(laco, 1200);
    };
    laco();
    return () => {
      vivo = false;
    };
  }, [sessao, atualizar]);

  if (!sessao)
    return (
      <div className="p-8 text-center">
        <p className="text-xl font-bold">Você ainda não entrou numa sala.</p>
        <Link href="/estudar/jogos/game-show" className="mt-4 inline-block rounded-full bg-amarelo px-6 py-3 font-black text-zinc-900">
          Entrar com o código
        </Link>
      </div>
    );
  if (!e) return <p className="p-10 text-center text-xl">{erro ?? "Conectando…"}</p>;

  async function responder(k: number) {
    if (!sessao || enviada === e!.n) return;
    setEnviada(e!.n);
    const { error } = await criarClienteNavegador().rpc("gs_responder", { p_sala: sessao.sala, p_jogador: sessao.jogador, p_token: sessao.token, p_opcao: k });
    if (error) setErro(error.message);
    atualizar();
  }

  const respondeu = e.minha !== null || enviada === e.n;
  const topo = (
    <div className="flex items-center justify-between bg-black/40 px-4 py-2 text-sm font-bold">
      <span className="truncate">{e.nome}</span>
      <span>
        {e.pontos.toLocaleString("pt-BR")} pts · {e.posicao}º
      </span>
    </div>
  );

  if (e.estado === "pergunta" && !respondeu)
    return (
      <div className="flex min-h-dvh flex-col">
        {topo}
        <p className="px-4 pt-3 text-center text-sm font-semibold text-white/80">
          Pergunta {e.n} de {e.total}
        </p>
        <p className="px-4 pb-3 text-center text-lg font-bold leading-snug">{e.enunciado}</p>
        <div className="grid flex-1 grid-cols-2 gap-3 p-3">
          {(e.opcoes ?? []).map((o, k) => (
            <button key={k} onClick={() => responder(k)} className={`${OPCOES_GS[k].cor} flex flex-col items-center justify-center gap-2 rounded-3xl p-3 text-center shadow-lg active:scale-95`}>
              <span className="text-4xl leading-none">{OPCOES_GS[k].forma}</span>
              <span className="text-base font-bold leading-tight">{o}</span>
            </button>
          ))}
        </div>
      </div>
    );

  let corpo: React.ReactNode;
  if (e.estado === "espera")
    corpo = (
      <>
        <p className="font-titulo text-5xl tracking-wide">Você está dentro!</p>
        <p className="mt-2 text-lg">Olhe para o telão. O jogo começa já já.</p>
        <p className="mt-6 text-white/70">{e.jogadores} jogando</p>
      </>
    );
  else if (e.estado === "pergunta")
    corpo = (
      <>
        <p className="font-titulo text-5xl tracking-wide">Resposta enviada</p>
        <p className="mt-2 text-lg">Aguarde os outros…</p>
      </>
    );
  else if (e.estado === "resposta")
    corpo = (
      <div className={`rounded-3xl p-6 ${e.acertei ? "bg-emerald-600" : "bg-red-600"}`}>
        <p className="font-titulo text-6xl tracking-wide">{e.acertei ? "Acertou!" : e.minha === null ? "Não respondeu" : "Errou"}</p>
        {e.acertei && <p className="mt-1 text-2xl font-black">+{(e.ganhei ?? 0).toLocaleString("pt-BR")}</p>}
        {!e.acertei && e.correta !== null && e.opcoes && (
          <p className="mt-2 text-lg">
            Certa: <strong>{e.opcoes[e.correta]}</strong>
          </p>
        )}
        {e.referencia && <p className="mt-1 text-sm opacity-90">{e.referencia}</p>}
        <p className="mt-4 text-lg font-bold">Você está em {e.posicao}º lugar</p>
      </div>
    );
  else if (e.estado === "placar")
    corpo = (
      <>
        <p className="text-lg">Você está em</p>
        <p className="font-titulo text-8xl leading-none tracking-wide text-amarelo">{e.posicao}º</p>
        <p className="mt-2 text-lg">{e.pontos.toLocaleString("pt-BR")} pontos</p>
      </>
    );
  else
    corpo = (
      <>
        <p className="text-lg">Fim de jogo! Você ficou em</p>
        <p className="font-titulo text-8xl leading-none tracking-wide text-amarelo">{e.posicao}º</p>
        <p className="mt-2 text-xl font-bold">{e.pontos.toLocaleString("pt-BR")} pontos</p>
        <Link href="/estudar/jogos" className="mt-8 inline-block rounded-full bg-white px-6 py-3 font-black text-zinc-900">
          Ver outros jogos
        </Link>
      </>
    );

  return (
    <div className="flex min-h-dvh flex-col">
      {topo}
      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">{corpo}</div>
      {erro && <p className="bg-red-700 p-2 text-center text-sm">{erro}</p>}
    </div>
  );
}
