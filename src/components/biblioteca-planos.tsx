"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Icone } from "@/components/icone";
import { useProgressoPlanos } from "@/components/devocional/progresso-planos";

export type ResumoBiblioteca = { id: string; busca?: string; title: string; category: string; description: string; durationDays: number; cover: string; coverAlt: string };

const DURACOES = [
  { id: "curto", nome: "Até 10 dias", ok: (d: number) => d <= 10 },
  { id: "medio", nome: "11 a 31 dias", ok: (d: number) => d > 10 && d <= 31 },
  { id: "longo", nome: "Mais de um mês", ok: (d: number) => d > 31 },
];

/** Primeiro dia ainda não lido. */
const proximoDia = (lidos: number[], total: number) => {
  const s = new Set(lidos);
  for (let n = 1; n <= total; n++) if (!s.has(n)) return n;
  return total;
};

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Capa 3:2 (o título já está na imagem, por isso nada é cortado). */
export function CapaPlano({ p, prioridade }: { p: ResumoBiblioteca; prioridade?: boolean }) {
  return (
    <span className="relative block aspect-[3/2] overflow-hidden rounded-2xl bg-zinc-900">
      <Image src={p.cover} alt={`${p.title}, ${p.durationDays} dias. ${p.coverAlt}`} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" priority={prioridade} />
    </span>
  );
}

function Progresso({ lidos, total }: { lidos: number; total: number }) {
  return (
    <span className="mt-2 block">
      <span className="block h-2 overflow-hidden rounded-full bg-suave">
        <span className="block h-full rounded-full bg-amarelo" style={{ width: `${Math.round((lidos / total) * 100)}%` }} />
      </span>
      <span className="mt-1 block text-xs font-semibold text-amarelo-escuro">{lidos >= total ? "✓ Concluído" : `${lidos} de ${total} dias lidos`}</span>
    </span>
  );
}

function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={onClick}
      className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition ${ativo ? "border-texto bg-texto text-fundo" : "border-linha bg-fundo hover:border-texto"}`}
    >
      {children}
    </button>
  );
}

/** Biblioteca dos 45 planos: busca, filtros por categoria e duração, e os planos em andamento. */
export function Biblioteca({ planos, categorias }: { planos: ResumoBiblioteca[]; categorias: string[] }) {
  const prog = useProgressoPlanos();
  const [busca, setBusca] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const [dur, setDur] = useState<string | null>(null);
  const lidosDe = (id: string) => prog.lidos[`b:${id}`]?.length ?? 0;

  const emAndamento = planos.filter((p) => {
    const n = lidosDe(p.id);
    return n > 0 && n < p.durationDays;
  });

  const lista = useMemo(() => {
    const q = semAcento(busca.trim());
    const d = DURACOES.find((x) => x.id === dur);
    return planos.filter(
      (p) => (!cat || p.category === cat) && (!d || d.ok(p.durationDays)) && (!q || semAcento(`${p.title} ${p.description} ${p.category} ${p.busca ?? ""}`).includes(q)),
    );
  }, [planos, busca, cat, dur]);

  const grupos = cat || busca || dur ? [{ nome: cat ?? "Resultados", planos: lista }] : categorias.map((c) => ({ nome: c, planos: lista.filter((p) => p.category === c) }));

  return (
    <div>
      {emAndamento.length > 0 && (
        <section className="mb-10">
          <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">Continuar lendo</h2>
          <ul className="-mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
            {emAndamento.map((p) => (
              <li key={p.id} className="w-64 shrink-0 snap-start">
                <Link href={`/estudar/planos/b/${p.id}?dia=${proximoDia(prog.lidos[`b:${p.id}`] ?? [], p.durationDays)}`} className="block">
                  <CapaPlano p={p} />
                  <Progresso lidos={lidosDe(p.id)} total={p.durationDays} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">Biblioteca de planos</h2>
      <p className="text-apagado">{planos.length} planos para ler a Bíblia um pouco por dia.</p>

      <div className="sticky top-16 z-10 -mx-4 mt-4 space-y-2 bg-fundo/95 px-4 py-3 backdrop-blur">
        <label className="flex min-h-12 items-center gap-2 rounded-full border border-linha bg-fundo px-4 focus-within:border-texto">
          <Icone nome="lupa" className="h-5 w-5 shrink-0 text-apagado" />
          <span className="sr-only">Buscar plano</span>
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar: Salmos, ansiedade, Davi…" className="w-full bg-transparent py-2 outline-none" type="search" />
        </label>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Categoria">
          <Chip ativo={!cat} onClick={() => setCat(null)}>
            Todas
          </Chip>
          {categorias.map((c) => (
            <Chip key={c} ativo={cat === c} onClick={() => setCat(cat === c ? null : c)}>
              {c}
            </Chip>
          ))}
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Duração">
          {DURACOES.map((d) => (
            <Chip key={d.id} ativo={dur === d.id} onClick={() => setDur(dur === d.id ? null : d.id)}>
              {d.nome}
            </Chip>
          ))}
        </div>
      </div>

      {!lista.length && <p className="mt-6 rounded-2xl bg-suave p-5 text-center text-apagado">Nenhum plano encontrado. Tente outra palavra ou tire um filtro.</p>}

      <div className="mt-4 space-y-10">
        {grupos
          .filter((g) => g.planos.length)
          .map((g) => (
            <section key={g.nome}>
              <h3 className="font-titulo text-2xl tracking-wide">{g.nome}</h3>
              <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.planos.map((p) => {
                  const n = lidosDe(p.id);
                  return (
                    <li key={p.id}>
                      <Link href={`/estudar/planos/b/${p.id}`} className="block rounded-2xl transition hover:-translate-y-0.5">
                        <CapaPlano p={p} />
                        <span className="mt-2 line-clamp-2 block text-sm text-apagado">{p.description}</span>
                        {n > 0 && <Progresso lidos={Math.min(n, p.durationDays)} total={p.durationDays} />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
      </div>
    </div>
  );
}

/** Botão Começar / Continuar e barra de progresso na tela do plano. */
export function ComecarPlano({ id, total }: { id: string; total: number }) {
  const prog = useProgressoPlanos();
  const lidos = new Set(prog.lidos[`b:${id}`] ?? []);
  const proximo = proximoDia([...lidos], total);
  const n = Math.min(lidos.size, total);
  return (
    <div className="space-y-3">
      <Link href={`/estudar/planos/b/${id}?dia=${proximo}`} className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-amarelo font-semibold text-zinc-900 hover:brightness-95">
        <Icone nome="livro" className="h-5 w-5" />
        {n === 0 ? "Começar o plano" : n >= total ? "Ler de novo o último dia" : `Continuar no dia ${proximo}`}
      </Link>
      {n > 0 && <Progresso lidos={n} total={total} />}
      {!prog.logado && prog.pronto && (
        <p className="text-sm text-apagado">
          <Link href={`/entrar?voltar=${encodeURIComponent(`/estudar/planos/b/${id}`)}`} className="font-semibold underline underline-offset-4">
            Entre na sua conta
          </Link>{" "}
          para guardar o progresso em qualquer celular.
        </p>
      )}
    </div>
  );
}

/** Lista dos dias do plano, com os já lidos marcados. */
export function ListaDias({ id, dias }: { id: string; dias: { day: number; title: string; refs: string }[] }) {
  const prog = useProgressoPlanos();
  const lidos = new Set(prog.lidos[`b:${id}`] ?? []);
  return (
    <ol className="divide-y divide-linha rounded-2xl border border-linha">
      {dias.map((d) => {
        const lido = lidos.has(d.day);
        return (
          <li key={d.day}>
            <Link href={`/estudar/planos/b/${id}?dia=${d.day}`} className="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-suave">
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${lido ? "bg-amarelo text-zinc-900" : "border-2 border-linha"}`} aria-label={lido ? "lido" : undefined}>
                {lido ? "✓" : d.day}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold leading-snug">
                  Dia {d.day} · {d.title}
                </span>
                <span className="block truncate text-sm text-apagado">{d.refs}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
