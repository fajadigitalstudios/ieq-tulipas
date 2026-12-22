import Link from "next/link";
import { notFound } from "next/navigation";
import { AvisoDemo, Container, TopoPagina } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import { DiasPlano, MarcarDia } from "@/components/planos-tema";
import { TextoFalado } from "@/components/biblia-falada";
import { lerTrecho } from "@/lib/devocional";
import { VERSAO_LIVRE } from "@/lib/biblia";
import { lerReferencia } from "@/lib/referencia";
import { LeitorBiblia } from "@/components/leitor-biblia";
import { marcadosDoCapitulo } from "@/lib/biblia-marcados";
import { PLANOS, TEMAS, oracaoDoDia, planoPorSlug, somarData } from "@/conteudo/devocionais";

export function generateStaticParams() {
  return PLANOS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/estudar/planos/tema/[slug]">) {
  const { slug } = await params;
  const p = planoPorSlug(slug);
  return { title: p ? `${p.titulo} · Plano de leitura` : "Plano de leitura", description: p?.descricao };
}

export default async function PlanoTema({ params, searchParams }: PageProps<"/estudar/planos/tema/[slug]">) {
  const { slug } = await params;
  const plano = planoPorSlug(slug);
  if (!plano) notFound();
  const sp = await searchParams;
  const n = Math.min(Math.max(Number(sp.dia) || 1, 1), plano.dias.length);
  const dia = plano.dias[n - 1];
  const trecho = await lerTrecho(dia.passagem);
  const ref = lerReferencia(dia.passagem);
  const m = ref ? await marcadosDoCapitulo(ref.livro.usfm, ref.capitulo) : null;

  return (
    <>
      <AvisoDemo mostrar texto="Plano de exemplo, aguardando validação da igreja." />
      <TopoPagina titulo={plano.titulo} resumo={plano.descricao} voltar={{ href: "/estudar/planos", rotulo: "Planos de leitura" }} cor="amarelo" icone="marcador" estreito>
        <p className="mt-4 font-bold">
          {TEMAS[plano.tema].nome}, {plano.dias.length} dias
        </p>
      </TopoPagina>
      <Container className="max-w-3xl py-6 sm:py-10">
        <DiasPlano slug={plano.slug} total={plano.dias.length} aberto={n} />

        <article className="mt-6">
          <p className="text-sm font-bold text-apagado">
            Dia {n} · {dia.passagem}
          </p>
          <h2 className="mt-1 font-titulo text-4xl leading-none tracking-wide sm:text-5xl">{dia.titulo}</h2>

          <section className="mt-6 rounded-[2.25rem] rounded-br-lg bg-suave p-5 sm:p-7">
            <h3 className="font-titulo text-2xl tracking-wide">Leitura: {trecho?.titulo ?? dia.passagem}</h3>
            {trecho && ref && m ? (
              <LeitorBiblia usfm={ref.livro.usfm} livroNome={ref.livro.nome} capitulo={ref.capitulo} versao={VERSAO_LIVRE.sigla} logado={m.logado} iniciais={m.marcados} caminho={`/estudar/planos/tema/${plano.slug}?dia=${n}`}>
                <TextoFalado versiculos={trecho.versiculos} titulo={trecho.titulo} />
              </LeitorBiblia>
            ) : trecho ? <TextoFalado versiculos={trecho.versiculos} titulo={trecho.titulo} /> : <p className="mt-2 text-apagado">Abra a Bíblia em {dia.passagem}.</p>}
            <Link href={`/estudar/biblia/ir?ref=${encodeURIComponent(dia.passagem)}`} className="mt-4 inline-block text-sm font-semibold underline underline-offset-4">
              Abrir o capítulo inteiro na Bíblia →
            </Link>
          </section>

          <section className="mt-6 rounded-3xl bg-amarelo-claro p-5 sm:p-7">
            <p className="text-sm font-bold text-amarelo-escuro">Pensamento</p>
            <p className="mt-1 text-xl font-semibold leading-snug">{dia.pensamento}</p>
          </section>

          <section className="mt-6">
            <h3 className="font-titulo text-2xl tracking-wide">Reflexão</h3>
            <p className="mt-2 text-lg leading-relaxed">{dia.reflexao}</p>
            <p className="mt-4 rounded-2xl bg-suave p-4 text-lg">
              <strong>Para pensar:</strong> {dia.pergunta}
            </p>
          </section>

          <section className="mt-6 rounded-3xl bg-zinc-950 p-5 text-white sm:p-7">
            <h3 className="font-titulo text-2xl tracking-wide text-amarelo">Oração</h3>
            <Markdown texto={oracaoDoDia(plano, dia, somarData(plano.inicio, n - 1))} className="mt-3 leading-relaxed" />
          </section>

          <div className="mt-8">
            <MarcarDia slug={plano.slug} dia={n} total={plano.dias.length} />
          </div>
        </article>
      </Container>
    </>
  );
}
