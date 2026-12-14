import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { pagina } from "@/lib/dados";
import { AvisoDemo, Container, TopoPagina } from "@/components/ui";
import { Markdown } from "@/components/markdown";

/** Página de texto editável pelo painel (tabela `paginas`). */
export async function PaginaCms({ slug, voltar, children }: { slug: string; voltar?: { href: string; rotulo: string }; children?: ReactNode }) {
  const p = await pagina(slug);
  if (!p) notFound();
  return (
    <>
      <AvisoDemo mostrar={p.demo} />
      <TopoPagina titulo={p.titulo} resumo={p.resumo} voltar={voltar} />
      <Container className="max-w-3xl py-10">
        <Markdown texto={p.corpo} />
        {children}
      </Container>
    </>
  );
}
