import { notFound } from "next/navigation";
import { FluxoDevocional } from "@/components/devocional/fluxo";
import { ehPasso, hojeIgreja, lerTrecho } from "@/lib/devocional";
import { SENTIMENTOS, areaPorSlug, oracaoDoSentimento, sentimentoPorSlug } from "@/conteudo/sentimentos";

export function generateStaticParams() {
  return SENTIMENTOS.map((s) => ({ sentimento: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/devocional/como-estou/[sentimento]">) {
  const { sentimento } = await params;
  const s = sentimentoPorSlug(sentimento);
  return { title: s ? `${s.titulo} · Devocional` : "Devocional", description: s?.pensamento };
}

export default async function DevocionalSentimento({ params, searchParams }: PageProps<"/devocional/como-estou/[sentimento]">) {
  const { sentimento } = await params;
  const sp = await searchParams;
  const s = sentimentoPorSlug(sentimento);
  if (!s) notFound();
  const area = areaPorSlug(typeof sp.area === "string" ? sp.area : undefined);
  const [trecho, chave] = await Promise.all([lerTrecho(s.passagem), lerTrecho(s.chave)]);

  return (
    <FluxoDevocional
      semProgresso
      dev={{
        data: hojeIgreja(),
        slug: `como-estou/${s.slug}${area ? `?area=${area.slug}` : ""}`,
        titulo: s.titulo,
        frase: chave?.versiculos.map(([, t]) => t).join(" ") ?? s.pensamento,
        frase_autor: s.chave,
        pensamento: s.pensamento,
        passagem: s.passagem,
        texto: `${s.reflexao}\n\n> **Para pensar:** ${s.pergunta}`,
        oracao: oracaoDoSentimento(s, area),
        capa_url: null,
        arte: SENTIMENTOS.indexOf(s) * 5 + 1,
        pregacao: null,
      }}
      versiculos={trecho?.versiculos ?? [[0, s.passagem]]}
      tituloPassagem={trecho?.titulo ?? s.passagem}
      inicial={ehPasso(sp.passo) ? sp.passo : "frase"}
    />
  );
}
