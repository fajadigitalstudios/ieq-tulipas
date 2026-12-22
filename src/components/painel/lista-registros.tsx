import type { ReactNode } from "react";
import Link from "@/components/link";
import { Icone } from "@/components/icone";
import { Selo } from "@/components/ui";

export type ItemLista = { id: string; href: string; titulo: string; detalhe?: string; imagem?: string | null; situacao?: string; /** Botão ao lado da linha (fora do link). */ acao?: ReactNode };

const SITUACAO: Record<string, [string, "verde" | "amarelo" | "zinc" | "azul"]> = {
  publicado: ["No site", "verde"],
  rascunho: ["Rascunho", "amarelo"],
  agendado: ["Agendado", "azul"],
  arquivado: ["Arquivado", "zinc"],
};

/** Lista do painel: miniatura, nome e situação. Tocar em qualquer ponto da linha abre para mudar. */
export function ListaRegistros({ itens, comImagem }: { itens: ItemLista[]; comImagem: boolean }) {
  return (
    <ul className="divide-y divide-linha overflow-hidden rounded-2xl border border-linha">
      {itens.map((r) => (
        <li key={r.id} className={r.acao ? "flex flex-wrap items-center" : undefined}>
          <Link href={r.href} className="flex min-h-16 min-w-0 flex-1 basis-60 items-center gap-3 p-3 hover:bg-suave">
            {comImagem &&
              (r.imagem ? (
                // eslint-disable-next-line @next/next/no-img-element -- miniatura de endereço livre digitado no painel
                <img src={r.imagem} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-xl bg-suave object-cover" />
              ) : (
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-suave">
                  <Icone nome="imagem" className="h-6 w-6 opacity-50" />
                </span>
              ))}
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 font-semibold leading-snug">{r.titulo}</span>
              {r.detalhe && <span className="block truncate text-sm text-apagado">{r.detalhe}</span>}
            </span>
            {r.situacao && <Selo cor={SITUACAO[r.situacao]?.[1] ?? "zinc"}>{SITUACAO[r.situacao]?.[0] ?? r.situacao}</Selo>}
          </Link>
          {r.acao && <div className="px-3 pb-3 sm:pb-0">{r.acao}</div>}
        </li>
      ))}
    </ul>
  );
}
