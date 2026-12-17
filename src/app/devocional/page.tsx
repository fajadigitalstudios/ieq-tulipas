import Link from "next/link";
import { AvisoDemo, Container } from "@/components/ui";
import { HojeDevocional } from "@/components/devocional/hoje";
import { hojeIgreja } from "@/lib/devocional";
import { devocionalDaData, diasAnteriores } from "@/lib/devocional-dia";
import { campanhaDeHoje, temaDoAno } from "@/lib/campanhas";
import { CartaoCampanha } from "@/components/devocional/campanha";

export const metadata = { title: "Devocional do dia", description: "Frase, passagem, devocional e oração: seu momento diário com Deus." };

export default async function PaginaDevocional() {
  const hoje = hojeIgreja();
  const [atual, anteriores, campanha, tema] = await Promise.all([devocionalDaData(hoje), diasAnteriores(hoje), campanhaDeHoje(hoje), temaDoAno(hoje)]);

  return (
    <>
      <AvisoDemo mostrar={!!atual?.demo} texto="Devocionais de exemplo, aguardando validação da igreja." />
      <header className="secao-escura">
        <Container className="max-w-2xl py-8 sm:py-12">
          <p className="text-sm font-semibold uppercase tracking-widest text-amarelo">Vida com Deus</p>
          <h1 className="mt-1 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Devocional do dia</h1>
          <p className="mt-3 max-w-lg text-apagado">Poucos minutos por dia: uma frase, a Palavra, uma reflexão e uma oração. Um novo devocional todo dia à meia-noite.</p>
          {tema && (
            <a href={tema.link || undefined} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-amarelo/50 px-4 text-sm font-semibold text-amarelo hover:border-amarelo">
              Tema {hoje.slice(0, 4)}: {tema.titulo}
              {tema.versiculo && <span className="font-normal opacity-80">· {tema.versiculo}</span>}
            </a>
          )}
        </Container>
      </header>
      <Container className="max-w-2xl py-8 sm:py-12">
        {campanha && <CartaoCampanha c={campanha} />}
        <HojeDevocional
          hoje={hoje}
          atual={atual && { data: atual.data, slug: atual.slug, titulo: atual.titulo, passagem: atual.passagem, frase: atual.frase, frase_autor: atual.frase_autor, pensamento: atual.pensamento, arte: atual.arte, plano: atual.plano }}
          anteriores={anteriores}
        />
        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          <Link href="/devocional/como-estou" className="rounded-3xl bg-roxo-claro p-5 transition hover:-translate-y-0.5">
            <strong className="block text-lg">Como você está hoje?</strong>
            <span className="text-sm text-apagado">Responda duas perguntas e receba um devocional para o que você está sentindo.</span>
          </Link>
          <Link href="/estudar/meus-documentos/novo?tipo=devocional" className="rounded-3xl bg-suave p-5 transition hover:-translate-y-0.5">
            <strong className="block text-lg">Monte seu devocional</strong>
            <span className="text-sm text-apagado">Escolha versículos com a Bíblia aberta e escreva o seu estudo.</span>
          </Link>
        </div>
      </Container>
    </>
  );
}
