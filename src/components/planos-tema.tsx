"use client";

import Link from "next/link";
import { Icone, type NomeIcone } from "@/components/icone";

// Mesmas cores e ícones da lista de planos (os quatro quadrantes)
const CORES = ["bg-vermelho-claro text-vermelho", "bg-amarelo-claro text-amarelo-escuro", "bg-azul-claro text-azul", "bg-roxo-claro text-roxo"];
const ICONES: NomeIcone[] = ["cruz", "pomba", "calice", "coroa"];
import { useProgressoPlanos } from "@/components/devocional/progresso-planos";

export type PlanoResumo = { slug: string; titulo: string; descricao: string; dias: number; arte: number };

/** Fileira de capas de planos de um tema, com o progresso de cada um. */
export function FileiraPlanos({ planos }: { planos: PlanoResumo[] }) {
  const prog = useProgressoPlanos();
  return (
    <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {planos.map((p, i) => {
        const lidos = Math.min(prog.lidos[p.slug]?.length ?? 0, p.dias);
        return (
          <li key={p.slug}>
            <Link href={`/estudar/planos/tema/${p.slug}`} className="flex h-full gap-4 rounded-2xl border border-linha p-4 transition hover:border-texto">
              <span className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl ${CORES[i % CORES.length]}`}>
                <Icone nome={ICONES[i % ICONES.length]} className="h-6 w-6" />
                <span className="mt-0.5 text-[10px] font-bold uppercase">{p.dias} dias</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold leading-snug">{p.titulo}</span>
                <span className="mt-0.5 line-clamp-2 block text-sm text-apagado">{p.descricao}</span>
                {lidos > 0 && (
                  <span className="mt-2 block">
                    <span className="block h-2 overflow-hidden rounded-full bg-suave">
                      <span className="block h-full rounded-full bg-amarelo" style={{ width: `${Math.round((lidos / p.dias) * 100)}%` }} />
                    </span>
                    <span className="mt-1 block text-xs font-semibold text-amarelo-escuro">{lidos === p.dias ? "✓ Concluído" : `${lidos} de ${p.dias} dias lidos`}</span>
                  </span>
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Lista dos dias de um plano com o que já foi lido, e o botão de marcar o dia aberto. */
export function DiasPlano({ slug, total, aberto, href, chave }: { slug: string; total: number; aberto: number; href?: string; chave?: string }) {
  const prog = useProgressoPlanos();
  const lidos = prog.lidos[chave ?? slug] ?? [];
  const base = href ?? `/estudar/planos/tema/${slug}`;
  return (
    <ol className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
      {Array.from({ length: total }, (_, i) => i + 1).map((n) => {
        const lido = lidos.includes(n);
        return (
          <li key={n}>
            <Link
              href={`${base}?dia=${n}`}
              scroll={false}
              ref={n === aberto ? (el) => el?.scrollIntoView({ block: "nearest", inline: "center" }) : undefined}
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

export function MarcarDia({ slug, dia, total, href, chave }: { slug: string; dia: number; total: number; href?: string; chave?: string }) {
  const prog = useProgressoPlanos();
  const k = chave ?? slug;
  const base = href ?? `/estudar/planos/tema/${slug}`;
  const lido = (prog.lidos[k] ?? []).includes(dia);
  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => prog.marcar(k, dia, !lido)}
        className={`flex min-h-14 w-full items-center justify-center rounded-full font-semibold ${lido ? "border-2 border-amarelo bg-amarelo-claro text-amarelo-escuro" : "bg-texto text-fundo"}`}
      >
        {lido ? "✓ Dia lido (tocar para desmarcar)" : "Marcar dia como lido"}
      </button>
      {lido && dia < total && (
        <Link href={`${base}?dia=${dia + 1}`} className="flex min-h-12 items-center justify-center rounded-full border-2 border-texto font-semibold">
          Ir para o dia {dia + 1} →
        </Link>
      )}
      {!prog.logado && prog.pronto && (
        <p className="text-center text-sm text-apagado">
          <Link href={`/entrar?voltar=${encodeURIComponent(base)}`} className="font-semibold underline underline-offset-4">
            Entre na sua conta
          </Link>{" "}
          para guardar o progresso em qualquer celular.
        </p>
      )}
    </div>
  );
}
