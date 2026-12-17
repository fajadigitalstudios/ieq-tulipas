import { AvisoDemo, Container } from "@/components/ui";
import { ComoEstou } from "@/components/devocional/como-estou";
import { AbasDevocional } from "@/components/devocional/abas";
import { hojeIgreja } from "@/lib/devocional";
import { SENTIMENTOS } from "@/conteudo/sentimentos";
import { palavraDoDia } from "@/conteudo/palavras-sentimento";

export const dynamic = "force-dynamic";

export const metadata = { title: "Devocional personalizado · Como você está hoje?", description: "Responda duas perguntas e receba um devocional para o que você está sentindo." };

export default function PaginaComoEstou() {
  const hoje = hojeIgreja();
  const deHoje = Object.fromEntries(SENTIMENTOS.map((s) => [s.slug, palavraDoDia(s.slug, hoje, s.pergunta).referencia]));
  return (
    <>
      <AvisoDemo mostrar texto="Devocionais de exemplo, aguardando validação da igreja." />
      <header className="secao-escura">
        <Container className="max-w-2xl py-8 sm:py-12">
          <p className="text-sm font-semibold uppercase tracking-widest text-amarelo">Devocional personalizado</p>
          <h1 className="mt-1 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Como você está hoje?</h1>
          <p className="mt-3 max-w-lg text-apagado">Conte para Deus como está o seu coração. Vamos montar um devocional para este momento, com uma palavra nova a cada dia.</p>
          <AbasDevocional ativa="personalizado" />
        </Container>
      </header>
      <Container className="max-w-2xl py-8 sm:py-12">
        <ComoEstou deHoje={deHoje} />
      </Container>
    </>
  );
}
