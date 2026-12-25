import { notFound } from "next/navigation";
import { FluxoDevocional } from "@/components/devocional/fluxo";
import { ehPasso, hojeIgreja, lerTrecho } from "@/lib/devocional";
import { SENTIMENTOS, areaPorSlug, oracaoDoSentimento, sentimentoPorSlug } from "@/conteudo/sentimentos";
import { palavraDoDia } from "@/conteudo/palavras-sentimento";

export function generateStaticParams() {
  return SENTIMENTOS.map((s) => ({ sentimento: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/devocional/como-estou/[sentimento]">) {
  const { sentimento } = await params;
  const s = sentimentoPorSlug(sentimento);
  return { title: s ? `Devocional para quem está ${s.nome.toLowerCase()}` : "Devocional", description: s && `${s.titulo} (${s.passagem}). ${s.pensamento} Com versículo, reflexão e oração.` };
}

export default async function DevocionalSentimento({ params, searchParams }: PageProps<"/devocional/como-estou/[sentimento]">) {
  const { sentimento } = await params;
  const sp = await searchParams;
  const s = sentimentoPorSlug(sentimento);
  if (!s) notFound();
  const area = areaPorSlug(typeof sp.area === "string" ? sp.area : undefined);
  // Muda todo dia (só repete depois de mais de 90 dias): versículo, palavra e pergunta de hoje
  const hoje = hojeIgreja();
  const dia = palavraDoDia(s.slug, hoje, s.pergunta);
  const [trecho, chave] = await Promise.all([lerTrecho(s.passagem), lerTrecho(dia.referencia)]);

  return (
    <FluxoDevocional
      semProgresso
      dev={{
        data: hoje,
        slug: `como-estou/${s.slug}${area ? `?area=${area.slug}` : ""}`,
        titulo: s.titulo,
        frase: chave?.versiculos.map(([, t]) => t).join(" ") ?? dia.palavra,
        frase_autor: dia.referencia,
        pensamento: dia.palavra,
        passagem: s.passagem,
        texto: `**Palavra de hoje (${dia.referencia}).** ${dia.palavra}\n\n${s.reflexao}\n\n> **Para pensar:** ${dia.pergunta}`,
        oracao: oracaoDoSentimento(s, area, dia),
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
