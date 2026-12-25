import { Container, TopoPagina } from "@/components/ui";
import { ComoEstou } from "@/components/devocional/como-estou";
import { AbasDevocional } from "@/components/devocional/abas";
import { hojeIgreja } from "@/lib/devocional";
import { SENTIMENTOS } from "@/conteudo/sentimentos";
import { palavraDoDia } from "@/conteudo/palavras-sentimento";

export const dynamic = "force-dynamic";

export const metadata = { title: "Devocional para ansiedade, medo, tristeza e mais", description: "Diga como você está se sentindo e receba um devocional para este momento, com versículo, reflexão e oração. De ansioso a grato, com palavra nova a cada dia." };

export default function PaginaComoEstou() {
  const hoje = hojeIgreja();
  const deHoje = Object.fromEntries(SENTIMENTOS.map((s) => [s.slug, palavraDoDia(s.slug, hoje, s.pergunta).referencia]));
  return (
    <>
      <TopoPagina titulo="Como você está hoje?" resumo="Conte para Deus como está o seu coração. Vamos montar um devocional para este momento, com uma palavra nova a cada dia." cor="amarelo" icone="coracao" estreito>
        <AbasDevocional ativa="sentindo" />
      </TopoPagina>
      <Container className="max-w-2xl py-8 sm:py-12">
        <ComoEstou deHoje={deHoje} />
      </Container>
    </>
  );
}
