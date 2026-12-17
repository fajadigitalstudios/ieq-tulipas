import Link from "next/link";
import { AvisoDemo, Container } from "@/components/ui";
import { ComoEstou } from "@/components/devocional/como-estou";
import { Paisagem } from "@/components/paisagem";

export const metadata = { title: "Como você está hoje? · Devocional", description: "Responda duas perguntas e receba um devocional para o que você está sentindo." };

export default function PaginaComoEstou() {
  return (
    <>
      <AvisoDemo mostrar texto="Devocionais de exemplo, aguardando validação da igreja." />
      <header className="relative isolate overflow-hidden secao-escura">
        <Paisagem arte={2} />
        <Container className="max-w-2xl py-8 sm:py-12">
          <Link href="/devocional" className="text-sm font-medium text-apagado hover:text-texto">
            ← Devocional do dia
          </Link>
          <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Como você está hoje?</h1>
          <p className="mt-3 max-w-lg text-apagado">Conte para Deus como está o seu coração. Vamos montar um devocional para este momento.</p>
        </Container>
      </header>
      <Container className="max-w-2xl py-8 sm:py-12">
        <ComoEstou />
      </Container>
    </>
  );
}
