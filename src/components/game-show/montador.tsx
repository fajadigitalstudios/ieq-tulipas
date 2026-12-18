"use client";

import { useEffect, useState } from "react";
import { Icone, type NomeIcone } from "@/components/icone";
import { criarClienteNavegador } from "@/lib/supabase/client";
import { FormPergunta } from "./form-pergunta";
import { MAXIMO, TEMAS, lerPerguntas, nomeTema, outraDoSite, quantasDoTema, sortear, type Pergunta } from "./perguntas";

type Jogo = { id: string; titulo: string; perguntas: Pergunta[] };
type Rascunho = { titulo: string; lista: Pergunta[]; jogoId: string | null; temas: string[]; segundos: number };
const CHAVE = "gameshow:rascunho";
const TITULO = "Game Show IEQ Tulipas";

function lerRascunho(): Rascunho | null {
  try {
    const r = JSON.parse(localStorage.getItem(CHAVE) ?? "null");
    const lista = lerPerguntas(r?.lista);
    return lista.length ? { titulo: String(r.titulo ?? TITULO), lista, jogoId: r.jogoId ?? null, temas: Array.isArray(r.temas) ? r.temas : [], segundos: Number(r.segundos) || 20 } : null;
  } catch {
    return null;
  }
}

const opcao = (ativo: boolean) => `min-h-12 rounded-xl font-black ${ativo ? "bg-amarelo text-zinc-900" : "bg-white/15"}`;
const mini = "inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/15 px-3.5 text-sm font-semibold disabled:opacity-30";

/** Antes do jogo: escolher por tema, montar o próprio jogo, conferir cada pergunta e abrir a sala. */
export function Montador({ ocupado, erro, aoAbrir }: { ocupado: boolean; erro: string | null; aoAbrir: (titulo: string, lista: Pergunta[], segundos: number) => void }) {
  const db = criarClienteNavegador();
  const [guardado, setGuardado] = useState(lerRascunho);
  const [tela, setTela] = useState<"inicio" | "temas" | "lista">("inicio");
  const [titulo, setTitulo] = useState(TITULO);
  const [temas, setTemas] = useState<string[]>([]);
  const [total, setTotal] = useState(10);
  const [segundos, setSegundos] = useState(20);
  const [lista, setLista] = useState<Pergunta[]>([]);
  const [jogoId, setJogoId] = useState<string | null>(null);
  const [form, setForm] = useState<{ editar?: Pergunta } | null>(null);
  const [meus, setMeus] = useState<Jogo[]>([]);
  const [apagar, setApagar] = useState<string | null>(null);
  const [recado, setRecado] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    db.from("gs_jogos")
      .select("id, titulo, perguntas")
      .order("atualizado_em", { ascending: false })
      .limit(50)
      .then(({ data }) => setMeus((data ?? []).map((j) => ({ id: j.id, titulo: j.titulo, perguntas: lerPerguntas(j.perguntas) }))));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // O que está sendo montado fica no aparelho: fechar a página sem querer não perde nada
  useEffect(() => {
    if (tela !== "lista") return;
    try {
      if (lista.length) localStorage.setItem(CHAVE, JSON.stringify({ titulo, lista, jogoId, temas, segundos }));
      else localStorage.removeItem(CHAVE);
    } catch {
      // Sem espaço ou navegação privada: segue sem rascunho
    }
  }, [tela, titulo, lista, jogoId, temas, segundos]);

  function abrirLista(r: Partial<Rascunho>) {
    setTitulo(r.titulo ?? TITULO);
    setLista(r.lista ?? []);
    setJogoId(r.jogoId ?? null);
    setTemas(r.temas ?? []);
    if (r.segundos) setSegundos(r.segundos);
    setForm(null);
    setRecado(null);
    setTela("lista");
    window.scrollTo({ top: 0 });
  }

  async function salvar() {
    setSalvando(true);
    const dados = { titulo: titulo.trim() || "Meu jogo", perguntas: lista };
    let { data, error } = jogoId ? await db.from("gs_jogos").update(dados).eq("id", jogoId).select("id").maybeSingle() : { data: null, error: null };
    // Jogo novo, ou um que foi apagado enquanto era montado
    if (!data && !error) ({ data, error } = await db.from("gs_jogos").insert(dados).select("id").maybeSingle());
    setSalvando(false);
    if (error || !data) {
      setRecado({ tipo: "erro", texto: "Não deu para salvar agora. Suas perguntas continuam neste aparelho. Tente de novo." });
      return false;
    }
    setJogoId(data.id);
    setMeus((m) => [{ id: data.id, ...dados }, ...m.filter((j) => j.id !== data.id)]);
    setRecado({ tipo: "ok", texto: "Jogo salvo. Ele fica em “Meus jogos” para usar de novo." });
    return true;
  }

  async function abrirSala() {
    // Quem escreveu perguntas não perde o trabalho: o jogo é guardado junto
    if ((jogoId || lista.some((q) => q.minha)) && !(await salvar())) return;
    aoAbrir(titulo.trim() || "Game Show", lista, segundos);
  }

  async function apagarJogo(id: string) {
    const { error } = await db.from("gs_jogos").delete().eq("id", id);
    setApagar(null);
    if (error) return setRecado({ tipo: "erro", texto: "Não deu para apagar agora. Tente de novo." });
    setMeus((m) => m.filter((j) => j.id !== id));
  }

  const aviso = (recado || erro) && (
    <p role="status" className={`rounded-xl p-3 text-sm font-semibold ${recado?.tipo === "ok" && !erro ? "bg-emerald-700" : "bg-red-700"}`}>
      {erro ?? recado?.texto}
    </p>
  );

  // ------------------------------------------------------------------ começo
  if (tela === "inicio") {
    const caminhos: [NomeIcone, string, string, () => void][] = [
      ["lista", "Escolher por tema", "O site sorteia perguntas prontas e você confere uma por uma.", () => setTela("temas")],
      ["lapis", "Criar o meu jogo", "Você escreve todas as perguntas, sobre o que quiser.", () => abrirLista({ titulo: "Meu jogo" })],
    ];
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h2 className="font-titulo text-4xl tracking-wide">Como vai ser o jogo?</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {caminhos.map(([icone, t, d, ir], i) => (
              <li key={t}>
                <button type="button" onClick={ir} className={`flex h-full w-full items-start gap-4 rounded-3xl p-5 text-left ${i === 0 ? "bg-amarelo text-zinc-900" : "bg-white text-zinc-900"}`}>
                  <Icone nome={icone} className="h-8 w-8 shrink-0" />
                  <span>
                    <span className="block text-xl font-black">{t}</span>
                    <span className="block text-sm">{d}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {guardado && (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white/10 p-4 ring-1 ring-white/25">
            <p className="min-w-48 flex-1">
              <strong className="block">Continuar de onde parou</strong>
              <span className="text-sm text-white/75">{guardado.titulo} · {guardado.lista.length} {guardado.lista.length === 1 ? "pergunta" : "perguntas"}</span>
            </p>
            <button type="button" onClick={() => abrirLista(guardado)} className="min-h-11 rounded-full bg-white px-5 font-bold text-zinc-900">Continuar</button>
          </div>
        )}
        {!!meus.length && (
          <div>
            <h2 className="font-titulo text-3xl tracking-wide">Meus jogos</h2>
            <ul className="mt-2 divide-y divide-white/15 rounded-2xl bg-white/10 px-4">
              {meus.map((j) => (
                <li key={j.id} className="flex flex-wrap items-center gap-2 py-3">
                  <span className="min-w-40 flex-1">
                    <strong className="block break-words">{j.titulo}</strong>
                    <span className="text-sm text-white/75">{j.perguntas.length} {j.perguntas.length === 1 ? "pergunta" : "perguntas"}</span>
                  </span>
                  {apagar === j.id ? (
                    <>
                      <span className="text-sm">Apagar de vez?</span>
                      <button type="button" onClick={() => apagarJogo(j.id)} className={`${mini} bg-red-700`}>Apagar</button>
                      <button type="button" onClick={() => setApagar(null)} className={mini}>Não</button>
                    </>
                  ) : (
                    <>
                      <button type="button" onClick={() => setApagar(j.id)} aria-label={`Apagar ${j.titulo}`} className={mini}>Apagar</button>
                      <button type="button" onClick={() => abrirLista({ titulo: j.titulo, lista: j.perguntas, jogoId: j.id })} className="min-h-11 rounded-full bg-white px-5 font-bold text-zinc-900">Abrir</button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        {aviso}
      </div>
    );
  }

  const voltar = (
    <button
      type="button"
      onClick={() => {
        setGuardado(lerRascunho());
        setRecado(null);
        setTela("inicio");
      }}
      className="min-h-11 text-sm font-semibold text-white/80 underline underline-offset-4"
    >
      ← Voltar
    </button>
  );

  // ------------------------------------------------------------------- temas
  if (tela === "temas") {
    const disponiveis = temas.length ? temas.reduce((n, t) => n + quantasDoTema(t), 0) : Infinity;
    return (
      <div className="mx-auto max-w-2xl">
        {voltar}
        <h2 className="font-titulo text-4xl tracking-wide">Perguntas sobre o quê?</h2>
        <p className="text-sm text-white/75">Marque um ou mais temas. Sem marcar nenhum, vem de tudo um pouco.</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {TEMAS.map((t) => {
            const ativo = temas.includes(t.id);
            return (
              <li key={t.id}>
                <button type="button" aria-pressed={ativo} onClick={() => setTemas((l) => (ativo ? l.filter((x) => x !== t.id) : [...l, t.id]))} className={`flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 text-left font-bold ${ativo ? "bg-amarelo text-zinc-900" : "bg-white/15"}`}>
                  <Icone nome={t.icone} className="h-6 w-6 shrink-0" />
                  <span className="flex-1">{t.nome}</span>
                  {ativo && <Icone nome="check" className="h-5 w-5" />}
                </button>
              </li>
            );
          })}
        </ul>
        <fieldset className="mt-5">
          <legend className="font-semibold">Quantas perguntas?</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[5, 10, 15].map((n) => (
              <button key={n} type="button" aria-pressed={total === n} onClick={() => setTotal(n)} className={opcao(total === n)}>{n}</button>
            ))}
          </div>
        </fieldset>
        {disponiveis < total && <p className="mt-2 text-sm text-white/80">Este tema tem {disponiveis} perguntas prontas. Na próxima tela você pode completar com as suas.</p>}
        <button type="button" onClick={() => abrirLista({ lista: sortear(total, temas), temas })} className="mt-5 min-h-14 w-full rounded-full bg-amarelo text-xl font-black text-zinc-900">
          Ver as perguntas
        </button>
      </div>
    );
  }

  // --------------------------------------------------------- lista de perguntas
  const cheia = lista.length >= MAXIMO;
  const mover = (i: number, para: number) =>
    setLista((l) => {
      const n = [...l];
      [n[i], n[para]] = [n[para], n[i]];
      return n;
    });
  const guardar = (q: Pergunta) => {
    setLista((l) => (l.some((x) => x.id === q.id) ? l.map((x) => (x.id === q.id ? q : x)) : [...l, q]));
    setForm(null);
    setRecado(null);
  };
  const semMais = () => setRecado({ tipo: "erro", texto: "Acabaram as perguntas prontas deste tema. Escreva uma sua." });

  return (
    <div className="mx-auto max-w-3xl">
      {voltar}
      <label className="block font-semibold">
        Nome do jogo
        <input value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={60} className="mt-1 min-h-12 w-full rounded-xl bg-white px-3 text-base text-zinc-900" />
      </label>

      <h2 className="mt-6 font-titulo text-4xl tracking-wide">{lista.length ? `${lista.length} ${lista.length === 1 ? "pergunta" : "perguntas"}` : "Escreva a primeira pergunta"}</h2>
      {!!lista.length && <p className="text-sm text-white/75">Elas aparecem nesta ordem. Só você vê esta tela com as respostas: abra antes de ligar o telão.</p>}

      <ol className="mt-3 space-y-3">
        {lista.map((q, i) =>
          form?.editar?.id === q.id ? (
            <li key={q.id}>
              <FormPergunta inicial={q} aoSalvar={guardar} aoFechar={() => setForm(null)} />
            </li>
          ) : (
            <li key={q.id} className="rounded-2xl bg-white/10 p-4">
              <div className="flex gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amarelo font-black text-zinc-900">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="break-words text-lg font-bold leading-snug">{q.p}</p>
                  <p className="mt-1 flex items-start gap-1.5 break-words text-sm"><Icone nome="check" className="mt-0.5 h-4 w-4 shrink-0 text-amarelo" /> {q.ops[0]}</p>
                  <p className="mt-1 text-xs text-white/70">{nomeTema(q.tema)}{q.ref && ` · ${q.ref}`}{q.minha && " · escrita por você"}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {!q.minha && (
                  <button
                    type="button"
                    className={mini}
                    onClick={() => {
                      const nova = outraDoSite(lista, [q.tema]);
                      if (nova) setLista((l) => l.map((x) => (x.id === q.id ? nova : x)));
                      else semMais();
                    }}
                  >
                    <Icone nome="recomecar" className="h-4 w-4" /> Trocar
                  </button>
                )}
                <button type="button" className={mini} onClick={() => setForm({ editar: q })}><Icone nome="lapis" className="h-4 w-4" /> Mudar</button>
                <button type="button" className={mini} onClick={() => setLista((l) => l.filter((x) => x.id !== q.id))}><Icone nome="fechar" className="h-4 w-4" /> Tirar</button>
                <span className="ml-auto flex gap-2">
                  <button type="button" className={mini} disabled={i === 0} onClick={() => mover(i, i - 1)} aria-label={`Subir a pergunta ${i + 1}`}>↑</button>
                  <button type="button" className={mini} disabled={i === lista.length - 1} onClick={() => mover(i, i + 1)} aria-label={`Descer a pergunta ${i + 1}`}>↓</button>
                </span>
              </div>
            </li>
          ),
        )}
      </ol>

      <div className="mt-4">
        {(form && !form.editar) || (!lista.length && !form) ? (
          <FormPergunta key={lista.length} aoSalvar={guardar} aoFechar={() => (lista.length ? setForm(null) : setTela("inicio"))} />
        ) : cheia ? (
          <p className="text-sm text-white/75">O jogo chegou ao limite de {MAXIMO} perguntas.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => setForm({})} className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-white px-4 text-lg font-black text-zinc-900">
              <Icone nome="mais" className="h-5 w-5" /> Escrever uma pergunta
            </button>
            <button
              type="button"
              onClick={() => {
                const nova = outraDoSite(lista, temas);
                if (nova) setLista((l) => [...l, nova]);
                else semMais();
              }}
              className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-white/15 px-4 text-lg font-bold"
            >
              <Icone nome="mais" className="h-5 w-5" /> Pegar uma do site
            </button>
          </div>
        )}
      </div>

      {!!lista.length && (
        <div className="mt-6 space-y-4 border-t border-white/20 pt-5">
          <fieldset>
            <legend className="font-semibold">Tempo por pergunta</legend>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {[15, 20, 30, 45].map((n) => (
                <button key={n} type="button" aria-pressed={segundos === n} onClick={() => setSegundos(n)} className={opcao(segundos === n)}>{n}s</button>
              ))}
            </div>
          </fieldset>
          {aviso}
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <button type="button" disabled={ocupado || salvando} onClick={abrirSala} className="min-h-14 rounded-full bg-amarelo px-6 text-xl font-black text-zinc-900 disabled:opacity-50">
              {ocupado ? "Abrindo…" : "Abrir a sala"}
            </button>
            <button type="button" disabled={ocupado || salvando} onClick={salvar} className="min-h-14 rounded-full bg-white/15 px-6 font-bold disabled:opacity-50">
              {salvando ? "Salvando…" : "Salvar para depois"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
