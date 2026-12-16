import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { pagina } from "@/lib/dados";
import { AvisoDemo, Container, TopoPagina } from "@/components/ui";
import { Markdown } from "@/components/markdown";

type Topo = { titulo: string; resumo: string | null };

/** Página de texto editável pelo painel (tabela `paginas`). `topo` troca o cabeçalho; `antes` entra antes do texto. */
export async function PaginaCms({
  slug,
  voltar,
  children,
  topo,
  antes,
  tituloTexto,
}: {
  slug: string;
  voltar?: { href: string; rotulo: string };
  children?: ReactNode;
  topo?: (p: Topo) => ReactNode;
  antes?: ReactNode;
  tituloTexto?: string;
}) {
  const p = await pagina(slug);
  if (!p) notFound();
  return (
    <>
      <AvisoDemo mostrar={p.demo} />
      {topo ? topo({ titulo: p.titulo, resumo: p.resumo }) : <TopoPagina titulo={p.titulo} resumo={p.resumo} voltar={voltar} />}
      {antes}
      <Container className="max-w-3xl py-8 sm:py-10">
        {tituloTexto && <h2 className="mb-3 font-titulo text-3xl tracking-wide">{tituloTexto}</h2>}
        <Markdown texto={p.corpo} />
        {children}
      </Container>
    </>
  );
}
