import Link from "@/components/link";
import { AvisoDemo, Container, TopoPagina } from "@/components/ui";
import { HojeDevocional } from "@/components/devocional/hoje";
import { hojeIgreja } from "@/lib/devocional";
import { devocionalDaData, diasAnteriores } from "@/lib/devocional-dia";
import { campanhaDeHoje } from "@/lib/campanhas";
import { AbasDevocional } from "@/components/devocional/abas";
import { CartaoCampanha } from "@/components/devocional/campanha";

export const metadata = { title: "Devocional do dia: palavra, reflexão e oração", description: "Devocional diário grátis e online: uma frase, uma passagem da Bíblia, uma reflexão curta e uma oração para hoje. Leva poucos minutos, no celular ou no computador." };

export default async function PaginaDevocional() {
  const hoje = hojeIgreja();
  const [atual, anteriores, campanha] = await Promise.all([devocionalDaData(hoje), diasAnteriores(hoje), campanhaDeHoje(hoje)]);

  return (
    <>
      <AvisoDemo mostrar={!!atual?.demo} texto="Devocionais de exemplo, aguardando validação da igreja." />
      <TopoPagina titulo="Devocional do dia" resumo="Poucos minutos por dia: uma frase, a Palavra, uma reflexão e uma oração." cor="amarelo" icone="livro" estreito>
        <AbasDevocional ativa="dia" />
      </TopoPagina>
      <Container className="max-w-2xl py-8 sm:py-12">
        {campanha && <CartaoCampanha c={campanha} />}
        <HojeDevocional
          hoje={hoje}
          atual={atual && { data: atual.data, slug: atual.slug, titulo: atual.titulo, passagem: atual.passagem, frase: atual.frase, frase_autor: atual.frase_autor, pensamento: atual.pensamento, arte: atual.arte, plano: atual.plano }}
          anteriores={anteriores}
        />
        <p className="mt-10 text-lg">
          Está começando? <Link href="/devocional/como-fazer" className="font-semibold underline underline-offset-4">Veja como fazer um devocional, passo a passo</Link>
        </p>
      </Container>
    </>
  );
}
