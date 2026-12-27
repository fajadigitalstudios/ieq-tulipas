import type { Metadata } from "next";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import { Container, TopoPagina } from "@/components/ui";
import { LIVROS, livroPorSlug, totalCapitulos } from "@/lib/biblia";

export function generateStaticParams() {
  return LIVROS.map((l) => ({ livro: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/estudar/biblia/[livro]">): Promise<Metadata> {
  const livro = livroPorSlug((await params).livro);
  return { title: livro ? `${livro.nome} · Bíblia online` : "Bíblia", description: livro && `Leia e ouça o livro de ${livro.nome} na Bíblia online e grátis, em português. Capítulos: ${totalCapitulos(livro)}. Escolha um capítulo, marque versículos e ouça em voz alta.` };
}

export default async function LivroBiblia({ params }: PageProps<"/estudar/biblia/[livro]">) {
  const livro = livroPorSlug((await params).livro);
  if (!livro) notFound();
  const total = totalCapitulos(livro);
  return (
    <>
      <TopoPagina cor="amarelo" icone="biblia" titulo={livro.nome} resumo={`${total} ${total === 1 ? "capítulo" : "capítulos"}. Escolha um para ler.`} voltar={{ href: "/estudar/biblia", rotulo: "Bíblia" }} />
      <Container className="py-6 sm:py-10">
        <ul className="grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-12">
          {Array.from({ length: total }, (_, i) => i + 1).map((c) => (
            <li key={c}>
              <Link href={`/estudar/biblia/${livro.slug}/${c}`} className="flex h-12 items-center justify-center rounded-xl bg-suave font-bold hover:bg-texto hover:text-fundo">
                {c}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
