import { AvisoDemo, Container, TopoPagina } from "@/components/ui";
import { ComoEstou } from "@/components/devocional/como-estou";
import { AbasDevocional } from "@/components/devocional/abas";
import { hojeIgreja } from "@/lib/devocional";
import { SENTIMENTOS } from "@/conteudo/sentimentos";
import { palavraDoDia } from "@/conteudo/palavras-sentimento";

export const dynamic = "force-dynamic";

export const metadata = { title: "Devocional · O que estou sentindo", description: "Responda duas perguntas e receba um devocional para o que você está sentindo." };

export default function PaginaComoEstou() {
  const hoje = hojeIgreja();
  const deHoje = Object.fromEntries(SENTIMENTOS.map((s) => [s.slug, palavraDoDia(s.slug, hoje, s.pergunta).referencia]));
  return (
    <>
      <AvisoDemo mostrar texto="Devocionais de exemplo, aguardando validação da igreja." />
      <TopoPagina titulo="Como você está hoje?" resumo="Conte para Deus como está o seu coração. Vamos montar um devocional para este momento, com uma palavra nova a cada dia." cor="amarelo" icone="coracao" estreito>
        <AbasDevocional ativa="sentindo" />
      </TopoPagina>
      <Container className="max-w-2xl py-8 sm:py-12">
        <ComoEstou deHoje={deHoje} />
      </Container>
    </>
  );
}
