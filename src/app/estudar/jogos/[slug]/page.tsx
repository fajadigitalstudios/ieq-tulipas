import { notFound } from "next/navigation";
import Link from "@/components/link";
import { Container } from "@/components/ui";
import { Icone } from "@/components/icone";
import { JOGOS_ADULTOS } from "@/components/jogos-adultos/catalogo";
import { JogoAdulto } from "@/components/jogos-adultos";
import { MolduraJogo } from "@/components/jogos/moldura";

export function generateStaticParams() {
  return JOGOS_ADULTOS.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: PageProps<"/estudar/jogos/[slug]">) {
  const { slug } = await params;
  const j = JOGOS_ADULTOS.find((x) => x.slug === slug);
  return { title: j ? `${j.titulo} · Jogo bíblico online` : "Jogo", description: j && `${j.resumo} Jogo bíblico grátis, no celular ou no computador.` };
}

export default async function PaginaJogo({ params }: PageProps<"/estudar/jogos/[slug]">) {
  const { slug } = await params;
  const j = JOGOS_ADULTOS.find((x) => x.slug === slug);
  if (!j) notFound();
  return (
    <div className={`min-h-dvh bg-linear-to-b ${j.cor} pb-16 text-white`}>
      <Container className="py-5 sm:py-6">
        <Link href="/estudar/jogos" className="text-sm font-semibold text-white/80 underline underline-offset-4">
          ← Todos os jogos
        </Link>
        <h1 className="mt-3 flex items-center gap-3 font-titulo text-4xl leading-none tracking-wide sm:text-6xl">
          <Icone nome={j.icone} className="h-9 w-9 sm:h-12 sm:w-12" /> {j.titulo}
        </h1>
        <p className="mb-5 mt-1 text-white/80">{j.resumo}</p>
        <MolduraJogo chave={j.chave} comoJogar={j.comoJogar}>
          <JogoAdulto slug={j.slug} />
        </MolduraJogo>
      </Container>
    </div>
  );
}
