"use client";

import Link from "next/link";
import { Capa } from "@/components/devocional/cartao";
import { useProgressoPlanos } from "@/components/devocional/progresso-planos";

export type PlanoResumo = { slug: string; titulo: string; descricao: string; dias: number; arte: number };

/** Fileira de capas de planos de um tema, com o progresso de cada um. */
export function FileiraPlanos({ planos }: { planos: PlanoResumo[] }) {
  const prog = useProgressoPlanos();
  return (
    <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
      {planos.map((p) => {
        const lidos = Math.min(prog.lidos[p.slug]?.length ?? 0, p.dias);
        return (
          <li key={p.slug} className="w-60 shrink-0 snap-start sm:w-auto">
            <Link href={`/estudar/planos/tema/${p.slug}`} className="group block">
              <Capa arte={p.arte} className="flex aspect-[4/5] flex-col justify-end rounded-2xl p-4 transition group-hover:-translate-y-1">
                <span className="self-start rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-bold uppercase tracking-widest text-white backdrop-blur">{p.dias} dias</span>
                <span className="mt-2 font-titulo text-3xl leading-none tracking-wide drop-shadow">{p.titulo}</span>
                {lidos > 0 && (
                  <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-white/40">
                    <span className="block h-full rounded-full bg-amarelo" style={{ width: `${Math.round((lidos / p.dias) * 100)}%` }} />
                  </span>
                )}
              </Capa>
              <span className="mt-2 line-clamp-2 block text-sm text-apagado">{lidos === p.dias ? "✓ Concluído · " : lidos ? `${lidos} de ${p.dias} lidos · ` : ""}{p.descricao}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Lista dos dias de um plano com o que já foi lido, e o botão de marcar o dia aberto. */
export function DiasPlano({ slug, total, aberto }: { slug: string; total: number; aberto: number }) {
  const prog = useProgressoPlanos();
  const lidos = prog.lidos[slug] ?? [];
  return (
    <ol className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
      {Array.from({ length: total }, (_, i) => i + 1).map((n) => {
        const lido = lidos.includes(n);
        return (
          <li key={n}>
            <Link
              href={`/estudar/planos/tema/${slug}?dia=${n}`}
              scroll={false}
              className={`grid h-12 w-12 place-items-center rounded-full border-2 text-sm font-bold ${
                n === aberto ? "border-texto bg-texto text-fundo" : lido ? "border-amarelo bg-amarelo-claro text-amarelo-escuro" : "border-linha"
              }`}
              aria-label={`Dia ${n}${lido ? " (lido)" : ""}`}
            >
              {lido && n !== aberto ? "✓" : n}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export function MarcarDia({ slug, dia, total }: { slug: string; dia: number; total: number }) {
  const prog = useProgressoPlanos();
  const lido = (prog.lidos[slug] ?? []).includes(dia);
  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => prog.marcar(slug, dia, !lido)}
        className={`flex min-h-14 w-full items-center justify-center rounded-full font-semibold ${lido ? "border-2 border-amarelo bg-amarelo-claro text-amarelo-escuro" : "bg-texto text-fundo"}`}
      >
        {lido ? "✓ Dia lido (tocar para desmarcar)" : "Marcar dia como lido"}
      </button>
      {lido && dia < total && (
        <Link href={`/estudar/planos/tema/${slug}?dia=${dia + 1}`} className="flex min-h-12 items-center justify-center rounded-full border-2 border-texto font-semibold">
          Ir para o dia {dia + 1} →
        </Link>
      )}
      {!prog.logado && prog.pronto && (
        <p className="text-center text-sm text-apagado">
          <Link href={`/entrar?voltar=/estudar/planos/tema/${slug}`} className="font-semibold underline underline-offset-4">
            Entre na sua conta
          </Link>{" "}
          para guardar o progresso em qualquer celular.
        </p>
      )}
    </div>
  );
}
