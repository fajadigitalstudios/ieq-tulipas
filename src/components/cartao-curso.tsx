import Image from "next/image";
import Link from "next/link";
import { ICONE_CURSO, corCurso } from "@/lib/cursos";
import { Icone } from "@/components/icone";
import { duracao } from "@/lib/tempo";

export type CursoResumo = {
  slug: string;
  titulo: string;
  subtitulo?: string | null;
  capa_url?: string | null;
  carga_horaria_min?: number | null;
  categoria_comunidade?: string | null;
  fonte_nome?: string | null;
  instrutor_nome?: string | null;
  aulas?: number;
  destaque_home?: boolean;
};

function Capa({ c, icone, progresso, pequena }: { c: CursoResumo; icone: ReturnType<typeof iconeDe>; progresso?: number; pequena?: boolean }) {
  return (
    <div className={`relative aspect-video overflow-hidden rounded-xl bg-gradient-to-br ${corCurso(c.slug)}`}>
      {c.capa_url ? (
        <Image src={c.capa_url} alt="" fill sizes={pequena ? "160px" : "(max-width: 640px) 70vw, 300px"} className="object-cover transition duration-300 group-hover:scale-105" />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-amarelo" aria-hidden>
          <Icone nome={icone} className={pequena ? "h-8 w-8" : "h-12 w-12"} />
        </span>
      )}
      {typeof progresso === "number" && (
        <span className="absolute inset-x-0 bottom-0 h-1.5 bg-black/30">
          <span className="block h-full bg-amarelo" style={{ width: `${progresso}%` }} />
        </span>
      )}
    </div>
  );
}

const iconeDe = (c: CursoResumo) => ICONE_CURSO[c.categoria_comunidade ?? ""] ?? "capelo";

/**
 * Cartão de curso no estilo das grandes plataformas: capa, título forte, quem ensina e o tamanho do curso.
 * "linha" é a versão de lista (capa pequena à esquerda), boa para o celular.
 */
export function CartaoCurso({ c, progresso, variante = "cartao" }: { c: CursoResumo; progresso?: number; variante?: "cartao" | "linha" }) {
  const icone = iconeDe(c);
  const quem = c.instrutor_nome || c.fonte_nome || "IEQ Tulipas";
  const meta = [c.aulas ? `${c.aulas} aula${c.aulas > 1 ? "s" : ""}` : null, c.carga_horaria_min ? duracao(c.carga_horaria_min * 60) : null].filter(Boolean).join(" · ");
  const selos = (
    <span className="mt-1.5 flex flex-wrap gap-1.5">
      {c.destaque_home && <span className="rounded bg-amarelo-claro px-1.5 py-0.5 text-[11px] font-bold text-amarelo-escuro">Destaque</span>}
      <span className="rounded bg-suave px-1.5 py-0.5 text-[11px] font-bold">Grátis</span>
    </span>
  );

  if (variante === "linha") {
    return (
      <Link href={`/estudar/trilhas/curso/${c.slug}`} className="group flex gap-3 py-3">
        <div className="w-32 shrink-0 sm:w-44">
          <Capa c={c} icone={icone} progresso={progresso} pequena />
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 font-bold leading-snug group-hover:underline">{c.titulo}</p>
          <p className="mt-0.5 truncate text-xs text-apagado">{quem}</p>
          {meta && <p className="mt-0.5 text-xs text-apagado">{typeof progresso === "number" ? `${progresso}% concluído` : meta}</p>}
          {selos}
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/estudar/trilhas/curso/${c.slug}`} className="group flex h-full flex-col">
      <Capa c={c} icone={icone} progresso={progresso} />
      <div className="flex flex-1 flex-col pt-2">
        <p className="line-clamp-2 font-bold leading-snug group-hover:underline">{c.titulo}</p>
        <p className="mt-0.5 truncate text-xs text-apagado">{quem}</p>
        <p className="mt-0.5 text-xs text-apagado">{typeof progresso === "number" ? `${progresso}% concluído` : meta}</p>
        {selos}
      </div>
    </Link>
  );
}

/** Fileira que desliza para o lado no celular (como nas plataformas de curso). */
export function FileiraCursos({ cursos }: { cursos: CursoResumo[] }) {
  return (
    <ul className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
      {cursos.map((c) => (
        <li key={c.slug} className="w-[70%] shrink-0 snap-start sm:w-auto">
          <CartaoCurso c={c} />
        </li>
      ))}
    </ul>
  );
}
