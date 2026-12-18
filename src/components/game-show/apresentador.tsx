"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { criarClienteNavegador } from "@/lib/supabase/client";
import { embaralhar } from "@/components/jogos-adultos/catalogo";
import { DIFICEIS, FACEIS, FINAIS, MEDIAS, type P } from "@/components/jogos-adultos/banco-perguntas";
import { OPCOES_GS } from "./cores";

type Sala = { id: string; codigo: string; titulo: string; estado: "espera" | "pergunta" | "resposta" | "placar" | "fim"; pergunta_n: number; total: number; enunciado: string | null; opcoes: string[] | null; correta: number | null; referencia: string | null };
type Painel = { sala: Sala; jogadores: { id: string; nome: string; pontos: number; sequencia: number }[]; respostas: number; votos: Record<string, number>; restam_ms: number | null };
type Q = { p: string; ops: string[]; certa: number; ref: string };
const CHAVE = "gameshow:apresentando";

/** Monta as perguntas da partida: começa fácil e vai apertando. */
function montarPerguntas(total: number): Q[] {
  const n1 = Math.ceil(total * 0.4);
  const n2 = Math.ceil(total * 0.35);
  const n3 = Math.max(0, total - n1 - n2 - 1);
  const lista: P[] = [...embaralhar(FACEIS).slice(0, n1), ...embaralhar(MEDIAS).slice(0, n2), ...embaralhar(DIFICEIS).slice(0, n3), embaralhar(FINAIS)[0]].slice(0, total);
  return lista.map(([p, ops, ref]) => {
    const ordem = embaralhar([0, 1, 2, 3]);
    return { p, ops: ordem.map((k) => ops[k]), certa: ordem.indexOf(0), ref };
  });
}

export function TelaApresentador() {
  const db = criarClienteNavegador();
  const [titulo, setTitulo] = useState("Game Show IEQ Tulipas");
  const [total, setTotal] = useState(10);
  const [segundos, setSegundos] = useState(20);
  const [salvo] = useState<{ sala: string; perguntas: Q[]; segundos: number } | null>(() => {
    try {
      return JSON.parse(globalThis.sessionStorage?.getItem(CHAVE) ?? "null");
    } catch {
      return null;
    }
  });
  const [sala, setSala] = useState<string | null>(salvo?.sala ?? null);
  const [perguntas, setPerguntas] = useState<Q[]>(salvo?.perguntas ?? []);
  const [seg, setSeg] = useState(salvo?.segundos ?? 20);
  const [painel, setPainel] = useState<Painel | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const revelando = useRef(false);

  const atualizar = useCallback(async () => {
    if (!sala) return;
    const { data, error } = await db.rpc("gs_painel", { p_sala: sala });
    if (error) return setErro(error.message);
    setPainel(data as unknown as Painel);
  }, [sala]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!sala) return;
    let vivo = true;
    const laco = async () => {
      await atualizar();
      if (vivo) setTimeout(laco, 1000);
    };
    laco();
    return () => {
      vivo = false;
    };
  }, [sala, atualizar]);

  const codigo = painel?.sala.codigo;
  useEffect(() => {
    if (!codigo) return;
    QRCode.toDataURL(`${location.origin}/estudar/jogos/game-show?c=${codigo}`, { margin: 1, width: 360 }).then(setQr);
  }, [codigo]);

  async function criar() {
    setOcupado(true);
    setErro(null);
    const { data, error } = await db.rpc("gs_criar", { p_titulo: titulo.trim() || "Game Show", p_total: total });
    setOcupado(false);
    if (error || !data) return setErro(error?.message ?? "Não foi possível criar a sala.");
    const id = (data as { id: string }).id;
    const ps = montarPerguntas(total);
    sessionStorage.setItem(CHAVE, JSON.stringify({ sala: id, perguntas: ps, segundos }));
    setPerguntas(ps);
    setSeg(segundos);
    setSala(id);
  }

  async function acao(fn: () => PromiseLike<{ error: { message: string } | null }>) {
    setOcupado(true);
    const { error } = await fn();
    setOcupado(false);
    if (error) setErro(error.message);
    else setErro(null);
    atualizar();
  }

  const s = painel?.sala;
  const atual = s && s.pergunta_n > 0 ? perguntas[s.pergunta_n - 1] : null;
  const proxima = () => {
    const q = perguntas[s!.pergunta_n];
    revelando.current = false;
    return acao(() => db.rpc("gs_perguntar", { p_sala: sala!, p_enunciado: q.p, p_opcoes: q.ops, p_segundos: seg }));
  };
  const revelar = useCallback(() => {
    if (!atual || !sala || revelando.current) return;
    revelando.current = true;
    return acao(() => db.rpc("gs_revelar", { p_sala: sala, p_correta: atual.certa, p_referencia: atual.ref }));
  }, [atual, sala]); // eslint-disable-line react-hooks/exhaustive-deps

  // Revela sozinho quando o tempo acaba ou todo mundo respondeu
  const todos = !!painel && painel.jogadores.length > 0 && painel.respostas >= painel.jogadores.length;
  useEffect(() => {
    if (s?.estado !== "pergunta") return;
    if (painel?.restam_ms === 0 || todos) {
      const t = setTimeout(() => revelar(), 600);
      return () => clearTimeout(t);
    }
  }, [s?.estado, painel?.restam_ms, todos, revelar]);

  function sair() {
    sessionStorage.removeItem(CHAVE);
    setSala(null);
    setPainel(null);
  }

  if (!sala)
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white/10 p-6 ring-1 ring-white/15">
        <h2 className="font-titulo text-4xl tracking-wide">Nova sala</h2>
        <label className="mt-4 block text-sm font-semibold">
          Nome do jogo
          <input value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={60} className="mt-1 min-h-12 w-full rounded-xl bg-white px-3 text-zinc-900" />
        </label>
        <fieldset className="mt-4">
          <legend className="text-sm font-semibold">Quantas perguntas</legend>
          <div className="mt-1 grid grid-cols-3 gap-2">
            {[5, 10, 15].map((n) => (
              <button key={n} type="button" onClick={() => setTotal(n)} className={`min-h-12 rounded-xl font-black ${total === n ? "bg-amarelo text-zinc-900" : "bg-white/10"}`}>
                {n}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-4">
          <legend className="text-sm font-semibold">Tempo por pergunta</legend>
          <div className="mt-1 grid grid-cols-3 gap-2">
            {[15, 20, 30].map((n) => (
              <button key={n} type="button" onClick={() => setSegundos(n)} className={`min-h-12 rounded-xl font-black ${segundos === n ? "bg-amarelo text-zinc-900" : "bg-white/10"}`}>
                {n}s
              </button>
            ))}
          </div>
        </fieldset>
        <p className="mt-4 text-sm text-white/70">As perguntas começam fáceis e vão ficando difíceis. A última vale como a grande final.</p>
        {erro && <p className="mt-3 rounded-xl bg-red-600 p-2 text-sm">{erro}</p>}
        <button disabled={ocupado} onClick={criar} className="mt-5 min-h-14 w-full rounded-full bg-amarelo text-xl font-black text-zinc-900 disabled:opacity-50">
          Abrir a sala
        </button>
      </div>
    );

  if (!s) return <p className="p-10 text-center text-2xl">{erro ?? "Abrindo a sala…"}</p>;

  const ranking = painel!.jogadores;
  const totalVotos = Object.values(painel!.votos).reduce((a, b) => a + b, 0) || 1;
  const botao = "min-h-14 rounded-full px-6 text-lg font-black disabled:opacity-40";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-amarelo">{s.titulo}</p>
          <p className="text-white/70">
            {s.pergunta_n ? `Pergunta ${s.pergunta_n} de ${s.total}` : "Esperando a turma"} · {ranking.length} jogando
          </p>
        </div>
        <p className="rounded-2xl bg-white px-5 py-2 text-zinc-900">
          <span className="text-xs font-bold uppercase">Código</span> <span className="font-titulo text-4xl tracking-[0.3em]">{s.codigo}</span>
        </p>
      </div>

      {s.estado === "espera" && (
        <div className="grid gap-6 md:grid-cols-[auto_1fr]">
          <div className="rounded-3xl bg-white p-4 text-center text-zinc-900">
            {/* QR gerado na hora como data URL: next/image não ajuda aqui */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {qr && <img src={qr} alt="QR Code para entrar no jogo" className="mx-auto h-64 w-64" />}
            <p className="mt-2 text-sm font-semibold">Aponte a câmera ou entre em</p>
            <p className="font-bold">ieqtulipas · Jogos · Game Show</p>
          </div>
          <div>
            <h2 className="font-titulo text-5xl tracking-wide">Quem já entrou</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {ranking.map((j) => (
                <li key={j.id} className="rounded-full bg-white/15 px-4 py-2 text-lg font-bold">
                  {j.nome}
                </li>
              ))}
              {!ranking.length && <li className="text-white/60">Ninguém ainda. Peça para lerem o QR Code.</li>}
            </ul>
          </div>
        </div>
      )}

      {(s.estado === "pergunta" || s.estado === "resposta") && atual && (
        <div>
          <div className="rounded-3xl bg-white p-6 text-center text-zinc-900 sm:p-10">
            <p className="text-2xl font-black leading-snug sm:text-4xl">{atual.p}</p>
          </div>
          <div className="mt-3 flex items-center justify-between text-lg font-bold">
            {s.estado === "pergunta" ? (
              <span className="grid h-16 w-16 place-items-center rounded-full bg-amarelo font-titulo text-4xl text-zinc-900">{Math.ceil((painel!.restam_ms ?? 0) / 1000)}</span>
            ) : (
              <span className="text-amarelo">{atual.ref}</span>
            )}
            <span>
              {painel!.respostas} de {ranking.length} responderam
            </span>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {atual.ops.map((o, k) => {
              const certa = s.estado === "resposta" && k === atual.certa;
              const apagada = s.estado === "resposta" && !certa;
              const v = painel!.votos[k] ?? 0;
              return (
                <div key={k} className={`relative overflow-hidden rounded-2xl ${OPCOES_GS[k].cor} p-4 text-xl font-bold sm:text-2xl ${apagada ? "opacity-40" : ""} ${certa ? "ring-8 ring-white" : ""}`}>
                  {s.estado === "resposta" && <span className="absolute inset-y-0 left-0 bg-black/25" style={{ width: `${(v / totalVotos) * 100}%` }} />}
                  <span className="relative flex items-center gap-3">
                    <span className="text-3xl">{OPCOES_GS[k].forma}</span>
                    <span className="flex-1">{o}</span>
                    {s.estado === "resposta" && <span className="font-black">{v}</span>}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(s.estado === "placar" || s.estado === "fim") && (
        <div className="rounded-3xl bg-white/10 p-6">
          <h2 className="text-center font-titulo text-6xl tracking-wide">{s.estado === "fim" ? "Campeões" : "Placar"}</h2>
          <ol className="mx-auto mt-4 max-w-2xl space-y-2">
            {ranking.slice(0, s.estado === "fim" ? 10 : 5).map((j, i) => (
              <li key={j.id} className={`flex items-center gap-4 rounded-2xl px-5 py-3 text-xl font-bold ${i === 0 ? "bg-amarelo text-zinc-900" : i < 3 ? "bg-white/20" : "bg-white/10"}`}>
                <span className="w-10 font-titulo text-4xl">{i + 1}º</span>
                <span className="flex-1 truncate">{j.nome}</span>
                {j.sequencia > 1 && <span className="text-sm">{j.sequencia} seguidas</span>}
                <span className="tabular-nums">{j.pontos.toLocaleString("pt-BR")}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {erro && <p className="rounded-xl bg-red-600 p-3">{erro}</p>}

      <div className="flex flex-wrap gap-3 border-t border-white/15 pt-5">
        {(s.estado === "espera" || s.estado === "placar" || s.estado === "resposta") && s.pergunta_n < s.total && (
          <button disabled={ocupado || (s.estado === "espera" && !ranking.length)} onClick={proxima} className={`${botao} bg-amarelo text-zinc-900`}>
            {s.pergunta_n === 0 ? "Começar o jogo" : s.pergunta_n === s.total - 1 ? "Pergunta final" : "Próxima pergunta"}
          </button>
        )}
        {s.estado === "pergunta" && (
          <button disabled={ocupado} onClick={revelar} className={`${botao} bg-white text-zinc-900`}>
            Revelar resposta
          </button>
        )}
        {s.estado === "resposta" && (
          <button disabled={ocupado} onClick={() => acao(() => db.rpc("gs_mudar", { p_sala: sala, p_estado: "placar" }))} className={`${botao} bg-white/15`}>
            Ver placar
          </button>
        )}
        {s.estado !== "fim" && s.pergunta_n > 0 && (
          <button disabled={ocupado} onClick={() => acao(() => db.rpc("gs_mudar", { p_sala: sala, p_estado: "fim" }))} className={`${botao} ${s.pergunta_n >= s.total ? "bg-amarelo text-zinc-900" : "bg-white/15"}`}>
            {s.pergunta_n >= s.total ? "Mostrar campeões" : "Encerrar"}
          </button>
        )}
        {s.estado === "fim" && (
          <button onClick={sair} className={`${botao} bg-white text-zinc-900`}>
            Nova sala
          </button>
        )}
        <Link href="/estudar/jogos/game-show" className="ml-auto self-center text-sm text-white/60 underline">
          Sair
        </Link>
      </div>
    </div>
  );
}
