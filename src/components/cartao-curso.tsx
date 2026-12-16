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
};

/** Cartão de curso com capa (vídeo do YouTube ou cor + ícone). */
export function CartaoCurso({ c, progresso }: { c: CursoResumo; progresso?: number }) {
  const icone = ICONE_CURSO[c.categoria_comunidade ?? ""] ?? "capelo";
  return (
    <Link href={`/estudar/faculdade/${c.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-linha bg-fundo transition hover:-translate-y-1 hover:shadow-lg">
      <div className={`relative aspect-video bg-gradient-to-br ${corCurso(c.slug)}`}>
        {c.capa_url ? (
          <Image src={c.capa_url} alt="" fill sizes="(max-width: 640px) 50vw, 300px" className="object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-amarelo" aria-hidden>
            <Icone nome={icone} className="h-12 w-12" />
          </span>
        )}
        {c.capa_url && (
          <span className="absolute left-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-texto text-amarelo shadow" aria-hidden>
            <Icone nome={icone} className="h-4 w-4" />
          </span>
        )}
        {typeof progresso === "number" && (
          <span className="absolute inset-x-0 bottom-0 h-1.5 bg-black/30">
            <span className="block h-full bg-amarelo" style={{ width: `${progresso}%` }} />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="line-clamp-2 font-bold leading-snug">{c.titulo}</p>
        {c.subtitulo && <p className="mt-1 line-clamp-2 hidden text-sm text-apagado sm:block">{c.subtitulo}</p>}
        <p className="mt-auto pt-2 text-xs font-semibold text-apagado">
          {typeof progresso === "number" ? `${progresso}% concluído` : [duracao((c.carga_horaria_min ?? 0) * 60), c.fonte_nome ? "grátis · certificado" : null].filter(Boolean).join(" · ")}
        </p>
      </div>
    </Link>
  );
}
