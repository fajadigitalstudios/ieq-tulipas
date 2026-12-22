import Link from "@/components/link";
import { Icone, type NomeIcone } from "@/components/icone";

export type AbaDevocional = "dia" | "sentindo" | "palavra";

const ABAS: [AbaDevocional, string, NomeIcone, string][] = [
  ["dia", "/devocional", "calendario", "Do dia"],
  ["sentindo", "/devocional/como-estou", "coracao", "O que estou sentindo"],
  ["palavra", "/estudar/meus-documentos/novo?tipo=devocional", "editar", "Monte sua palavra"],
];

/** As três formas de fazer o devocional: o do dia (igual para toda a igreja), pelo que a pessoa sente e escrevendo a própria palavra. */
export function AbasDevocional({ ativa }: { ativa: AbaDevocional }) {
  return (
    <nav aria-label="Tipo de devocional" className="mt-5 grid grid-cols-3 gap-1 rounded-3xl bg-black/10 p-1">
      {ABAS.map(([id, href, icone, rotulo]) => {
        const on = id === ativa;
        return (
          <Link
            key={id}
            href={href}
            aria-current={on ? "page" : undefined}
            className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-[1.25rem] px-1.5 py-2 text-center text-xs font-semibold leading-tight transition sm:flex-row sm:gap-2 sm:text-sm ${on ? "bg-zinc-900 text-white [--icone-corte:var(--color-zinc-900)]" : "text-zinc-900 hover:bg-black/10"}`}
          >
            <Icone nome={icone} className="h-5 w-5 shrink-0" /> {rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
