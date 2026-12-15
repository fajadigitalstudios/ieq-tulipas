import { notFound } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/ui";
import { JOGOS_ADULTOS } from "@/components/jogos-adultos/catalogo";
import { JogoAdulto } from "@/components/jogos-adultos";

export function generateStaticParams() {
  return JOGOS_ADULTOS.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: PageProps<"/estudar/jogos/[slug]">) {
  const { slug } = await params;
  const j = JOGOS_ADULTOS.find((x) => x.slug === slug);
  return { title: j ? `${j.titulo} · Jogos bíblicos` : "Jogo" };
}

export default async function PaginaJogo({ params }: PageProps<"/estudar/jogos/[slug]">) {
  const { slug } = await params;
  const j = JOGOS_ADULTOS.find((x) => x.slug === slug);
  if (!j) notFound();
  return (
    <div className={`min-h-dvh bg-gradient-to-b ${j.cor} pb-16 text-white`}>
      <Container className="py-6">
        <Link href="/estudar/jogos" className="text-sm font-semibold text-white/80 underline underline-offset-4">
          ← Todos os jogos
        </Link>
        <h1 className="mt-3 font-titulo text-5xl tracking-wide sm:text-6xl">
          {j.emoji} {j.titulo}
        </h1>
        <p className="mb-6 text-white/80">{j.resumo}</p>
        <JogoAdulto slug={j.slug} />
      </Container>
    </div>
  );
}
