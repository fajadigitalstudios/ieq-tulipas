"use client";

import { startTransition, useActionState, useState } from "react";
import { salvarRepertorio } from "@/lib/acoes/repertorio";
import { botaoForm, campo } from "@/components/ui";
import { Icone } from "@/components/icone";
import { TONS } from "@/lib/cifra";

type Item = { id: string; tom: string; obs: string };
export type RepertorioSalvo = { id: string; titulo: string; data: string | null; itens: Item[] };

/** Toque nos louvores para colocar na lista; depois escolha o tom e a ordem. */
export function MontarRepertorio({ louvores, atual }: { louvores: { id: string; titulo: string; artista: string | null; tom: string | null }[]; atual?: RepertorioSalvo }) {
  const [res, acao, enviando] = useActionState(salvarRepertorio, null);
  const [itens, setItens] = useState<Item[]>(atual?.itens ?? []);
  const [busca, setBusca] = useState("");
  const nome = new Map(louvores.map((l) => [l.id, l]));
  const q = busca.trim().toLowerCase();
  const livres = louvores.filter((l) => !itens.some((i) => i.id === l.id) && `${l.titulo} ${l.artista ?? ""}`.toLowerCase().includes(q));
  const mudar = (k: number, novo: Partial<Item>) => setItens((v) => v.map((i, j) => (j === k ? { ...i, ...novo } : i)));
  const subir = (k: number) => setItens((v) => v.map((i, j) => (j === k - 1 ? v[k] : j === k ? v[k - 1] : i)));
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const dados = new FormData(e.currentTarget);
        dados.set("itens", JSON.stringify(itens));
        startTransition(() => acao(dados));
      }}
      className="space-y-5 rounded-3xl border border-linha p-4 sm:p-6"
    >
      {atual && <input type="hidden" name="id" value={atual.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Nome</span>
          <input name="titulo" required maxLength={80} defaultValue={atual?.titulo ?? "Culto de domingo"} className={campo} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Dia</span>
          <input type="date" name="data" defaultValue={atual?.data ?? ""} className={campo} />
        </label>
      </div>
      {!!itens.length && (
        <ol className="space-y-2">
          {itens.map((i, k) => (
            <li key={i.id} className="rounded-2xl bg-suave p-3">
              <div className="flex items-center gap-2">
                <span className="min-w-0 flex-1 font-bold leading-tight">
                  {k + 1}. {nome.get(i.id)?.titulo ?? "Louvor retirado do site"}
                </span>
                <button type="button" disabled={k === 0} onClick={() => subir(k)} aria-label="Subir na lista" className="grid h-11 w-11 place-items-center rounded-full bg-fundo disabled:opacity-30">
                  <Icone nome="seta" className="h-5 w-5 -rotate-90" />
                </button>
                <button type="button" onClick={() => setItens((v) => v.filter((_, j) => j !== k))} aria-label="Tirar da lista" className="grid h-11 w-11 place-items-center rounded-full bg-fundo">
                  <Icone nome="fechar" className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-2 grid grid-cols-[7rem_1fr] gap-2">
                <select aria-label="Tom" value={i.tom} onChange={(e) => mudar(k, { tom: e.target.value })} className={campo}>
                  <option value="">Tom</option>
                  {TONS.flatMap((t) => [t, `${t}m`]).map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
                <input aria-label="Recado para a banda" value={i.obs} maxLength={200} onChange={(e) => mudar(k, { obs: e.target.value })} placeholder="Recado para a banda" className={campo} />
              </div>
            </li>
          ))}
        </ol>
      )}
      <div>
        <p className="mb-1 text-sm font-semibold">Toque para colocar na lista</p>
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar louvor" aria-label="Buscar louvor" className={campo} />
        <ul className="mt-2 flex max-h-72 flex-wrap gap-2 overflow-y-auto">
          {livres.map((l) => (
            <li key={l.id}>
              <button type="button" onClick={() => setItens((v) => (v.length < 30 ? [...v, { id: l.id, tom: l.tom ?? "", obs: "" }] : v))} className="min-h-11 rounded-full border-2 border-linha px-4 text-left text-sm font-semibold hover:border-texto">
                + {l.titulo}
              </button>
            </li>
          ))}
        </ul>
      </div>
      {res?.erro && (
        <p role="alert" className="rounded-xl bg-vermelho-claro p-3 text-sm font-semibold">
          {res.erro}
        </p>
      )}
      <button disabled={enviando} className={`${botaoForm} w-full`}>
        {enviando ? "Salvando…" : "Salvar repertório"}
      </button>
    </form>
  );
}
