import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { lerCapitulo, livroPorSlug, totalCapitulos, VERSAO_LIVRE, vizinhos } from "@/lib/biblia";

export async function generateMetadata({ params }: PageProps<"/estudar/biblia/[livro]/[capitulo]">): Promise<Metadata> {
  const p = await params;
  const livro = livroPorSlug(p.livro);
  return { title: livro ? `${livro.nome} ${p.capitulo} · Bíblia` : "Bíblia" };
}

export default async function CapituloBiblia({ params }: PageProps<"/estudar/biblia/[livro]/[capitulo]">) {
  const p = await params;
  const livro = livroPorSlug(p.livro);
  if (!livro) notFound();
  const capitulo = Number(p.capitulo);
  const versiculos = await lerCapitulo(livro, capitulo);
  if (!versiculos) notFound();
  const { anterior, proximo } = vizinhos(livro, capitulo);
  const link = (x: { livro: { slug: string; nome: string }; capitulo: number }) => `/estudar/biblia/${x.livro.slug}/${x.capitulo}`;

  const navegacao = (
    <nav className="flex items-center justify-between gap-3" aria-label="Capítulos">
      {anterior ? (
        <Link href={link(anterior)} className="rounded-full border-2 border-texto px-4 py-2 text-sm font-semibold hover:bg-suave">← {anterior.livro.nome} {anterior.capitulo}</Link>
      ) : <span />}
      {proximo ? (
        <Link href={link(proximo)} className="rounded-full border-2 border-texto px-4 py-2 text-sm font-semibold hover:bg-suave">{proximo.livro.nome} {proximo.capitulo} →</Link>
      ) : <span />}
    </nav>
  );

  return (
    <Container className="max-w-3xl py-10">
      <div className="flex flex-wrap items-center gap-x-3 text-sm font-medium text-apagado">
        <Link href="/estudar/biblia" className="hover:text-texto">Bíblia</Link>
        <span>/</span>
        <Link href={`/estudar/biblia/${livro.slug}`} className="hover:text-texto">{livro.nome}</Link>
        <span className="ml-auto rounded-full bg-suave px-3 py-1">{VERSAO_LIVRE.nome}</span>
      </div>
      <h1 className="mt-4 font-titulo text-5xl tracking-wide">
        {livro.nome} {capitulo}
      </h1>
      <p className="mt-1 text-sm text-apagado">Capítulo {capitulo} de {totalCapitulos(livro)}</p>

      <div className="mt-6">{navegacao}</div>

      <div className="mt-8 space-y-1 text-lg leading-relaxed">
        {versiculos.map(([n, texto]) => (
          <p key={n} id={`v${n}`} className="scroll-mt-24 rounded-lg px-2 py-1 target:bg-amber-100">
            <a href={`#v${n}`} className="mr-2 align-super text-xs font-bold text-apagado no-underline hover:text-texto">{n}</a>
            {texto}
          </p>
        ))}
      </div>

      <div className="mt-10">{navegacao}</div>
      <p className="mt-10 border-t border-linha pt-4 text-xs text-apagado">
        {VERSAO_LIVRE.atribuicao}{" "}
        <a href={VERSAO_LIVRE.licencaUrl} className="underline" target="_blank" rel="noopener noreferrer">Licença</a>
      </p>
    </Container>
  );
}
