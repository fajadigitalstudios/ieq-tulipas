import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JOGOS_KIDS } from "@/components/kids/catalogo";
import { JogoKids } from "@/components/kids/jogos";

export function generateStaticParams() {
  return JOGOS_KIDS.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: PageProps<"/kids/jogos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const jogo = JOGOS_KIDS.find((j) => j.slug === slug);
  return { title: jogo ? `${jogo.titulo} · Jogo bíblico infantil` : "Área Kids", description: jogo && `${jogo.titulo}: jogo bíblico para crianças a partir de ${parseInt(jogo.idade)} anos. ${jogo.historia}. Grátis, sem anúncios e sem cadastro.` };
}

export default async function PaginaJogoKids({ params }: PageProps<"/kids/jogos/[slug]">) {
  const { slug } = await params;
  const jogo = JOGOS_KIDS.find((j) => j.slug === slug);
  if (!jogo) notFound();
  return (
    <div className="min-h-dvh bg-linear-to-b from-azul to-roxo pb-12 text-white">
      <h1 className="sr-only">{jogo.titulo}</h1>
      <JogoKids slug={slug} />
    </div>
  );
}
