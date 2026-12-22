import Link from "@/components/link";
import type { ReactNode } from "react";
import { matricular } from "@/lib/acoes/estudo";

/** Um toque: quem tem conta já sai matriculado e na aula; quem não tem vai direto para a aula (a primeira é aberta). */
export function ComecarCurso({ cursoId, slug, aula, logado, aberta = true, className, children }: { cursoId: string; slug: string; aula?: string; logado: boolean; aberta?: boolean; className: string; children: ReactNode }) {
  const destino = `/estudar/trilhas/curso/${slug}${aula ? `/${aula}` : ""}`;
  if (!logado)
    return (
      <Link href={aula && aberta ? destino : `/entrar?voltar=${destino}`} className={className}>
        {children}
      </Link>
    );
  return (
    <form action={matricular} className="contents">
      <input type="hidden" name="curso_id" value={cursoId} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="aula" value={aula ?? ""} />
      <button className={className}>{children}</button>
    </form>
  );
}
