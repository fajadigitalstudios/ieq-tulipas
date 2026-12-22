import Link from "@/components/link";
import { Icone } from "@/components/icone";
import type { AreaMontada } from "@/lib/trilhas";

/** As quatro áreas de cursos, cada uma no seu cartão. `completo` mostra também a explicação (página de cursos). */
export function CartoesAreas({ areas, completo = false }: { areas: AreaMontada[]; completo?: boolean }) {
  return (
    <ul className={`grid grid-cols-[repeat(auto-fit,minmax(calc(8.4rem*var(--escala-letra)),1fr))] gap-3 sm:grid-cols-2 sm:gap-4 ${completo ? "" : "lg:grid-cols-4"}`}>
      {areas.map((a) => (
        <li key={a.id} className="@container">
          <Link href={`/estudar/trilhas/${a.id}`} className={`relative flex h-full min-h-60 flex-col overflow-hidden rounded-[2rem] rounded-br-lg p-3 pt-4 transition active:scale-[0.97] sm:p-5 lg:min-h-72 ${a.liso}`}>
            <span className="pointer-events-none absolute -bottom-5 -right-5 opacity-10" aria-hidden>
              <Icone nome={a.icone} className="h-32 w-32 sm:h-44 sm:w-44" />
            </span>
            <Icone nome={a.icone} className="h-10 w-10 sm:h-12 sm:w-12" />
            {/* O tamanho acompanha a largura do cartão: a palavra comprida precisa caber inteira */}
            <h3 className={`mt-3 font-titulo leading-[0.95] [-webkit-text-stroke:0.022em_currentColor] ${a.nome.length > 14 ? "text-[min(13cqw,3.75rem)]" : "text-[min(18.2cqw,3.75rem)]"}`}>{a.nome}</h3>
            <span className="mt-1.5 block text-[0.95rem] font-bold leading-snug sm:text-lg sm:leading-snug">{a.chamada}</span>
            {completo && <span className="mt-2 hidden max-w-md sm:block">{a.texto}</span>}
            <span className="relative mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-sm font-bold">
              {a.total > 0 && <span>{a.total} {a.total > 1 ? "cursos" : "curso"}</span>}
              <span className="inline-flex min-h-10 items-center rounded-full bg-zinc-900 px-4 text-white">Entrar</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
