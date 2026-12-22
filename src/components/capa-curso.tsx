import { Icone } from "@/components/icone";
import { corCurso, iconeCapa, rotuloCapa } from "@/lib/cursos";

/** Capa de curso sem foto, no mesmo desenho das capas com foto: logotipo, tema, nome e ícone. Cresce junto com o quadro. */
export function CapaCurso({ slug, titulo, categoria }: { slug: string; titulo: string; categoria?: string | null }) {
  // "Trilha de Ensino — Jornada Pedagógica": a primeira parte vira o rótulo
  const [antes, depois] = titulo.split(" — ");
  return (
    <span className={`@container absolute inset-0 block bg-linear-to-br text-white ${corCurso(slug)}`} aria-hidden>
      <span className="absolute -right-[6cqw] top-1/2 grid h-[46cqw] w-[46cqw] -translate-y-1/2 place-items-center rounded-full bg-white/10 ring-1 ring-white/25">
        <Icone nome={iconeCapa(slug, categoria)} className="h-[22cqw] w-[22cqw]" />
      </span>
      <span className="absolute inset-0 flex flex-col p-[5cqw]">
        {/* eslint-disable-next-line @next/next/no-img-element -- logotipo pequeno, já otimizado */}
        <img src="/marca/simbolo-branco-p.png" alt="" className="h-[11cqw] w-auto self-start" />
        <span className="mt-[3.5cqw] block h-[0.8cqw] w-[10cqw] rounded-full bg-amarelo" />
        <span className="mt-[2cqw] text-[3.4cqw] font-bold uppercase leading-none tracking-wide text-amarelo">{depois ? antes : rotuloCapa(slug, categoria)}</span>
        <span className="mt-[2cqw] line-clamp-3 w-[60cqw] text-[6.3cqw] font-bold uppercase leading-[1.08]">{depois ?? titulo}</span>
      </span>
    </span>
  );
}
