import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { pagina } from "@/lib/dados";
import { AvisoDemo, Container, TopoPagina, type CorTopo } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import type { NomeIcone } from "@/components/icone";

/** Página de texto editável pelo painel (tabela `paginas`). `antes` entra antes do texto. */
export async function PaginaCms({
  slug,
  voltar,
  children,
  cor,
  icone,
  antes,
  tituloTexto,
}: {
  slug: string;
  voltar?: { href: string; rotulo: string };
  children?: ReactNode;
  cor?: CorTopo;
  icone?: NomeIcone;
  antes?: ReactNode;
  tituloTexto?: string;
}) {
  const p = await pagina(slug);
  if (!p) notFound();
  return (
    <>
      <AvisoDemo mostrar={p.demo} />
      <TopoPagina titulo={p.titulo} resumo={p.resumo} voltar={voltar} cor={cor} icone={icone} estreito />
      {antes}
      <Container className="max-w-3xl py-8 sm:py-10">
        {tituloTexto && <h2 className="mb-3 font-titulo text-3xl tracking-wide">{tituloTexto}</h2>}
        <Markdown texto={p.corpo} />
        {children}
      </Container>
    </>
  );
}
