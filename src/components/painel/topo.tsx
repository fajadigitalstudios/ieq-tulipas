import type { ReactNode } from "react";
import Link from "@/components/link";
import { Icone, type NomeIcone } from "@/components/icone";
import { CORES_TOPO, FOLHA, type CorTopo } from "@/components/ui";

/** Cabeçalho das telas do painel: folha colorida, com o que a tela faz em uma frase. */
export function TopoPainel({ titulo, resumo, voltar, cor = "areia", icone, children }: { titulo: string; resumo?: ReactNode; voltar?: { href: string; rotulo: string }; cor?: CorTopo; icone?: NomeIcone; children?: ReactNode }) {
  return (
    <header className={`${FOLHA} ${CORES_TOPO[cor]} px-5 py-5 sm:px-8 sm:py-7`}>
      {voltar && (
        <Link href={voltar.href} className="-mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold underline-offset-4 hover:underline">
          <span aria-hidden>‹</span> {voltar.rotulo}
        </Link>
      )}
      <div className="flex items-start justify-between gap-3 sm:gap-6">
        <h1 className="min-w-0 text-balance break-words font-titulo text-[clamp(2.25rem,12vw,3rem)] leading-[0.92] tracking-wide sm:text-6xl">{titulo}</h1>
        {icone && <Icone nome={icone} className="h-11 w-11 shrink-0 sm:h-20 sm:w-20" />}
      </div>
      {resumo && <div className="mt-2 max-w-xl font-medium leading-snug">{resumo}</div>}
      {children}
    </header>
  );
}
