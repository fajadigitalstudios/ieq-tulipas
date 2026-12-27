import type { Metadata } from "next";
import Link from "@/components/link";
import { DadosGoogle } from "@/components/dados-google";
import { Icone } from "@/components/icone";
import { Jornada, type Passo } from "@/components/jornada";
import { Container, TopoPagina } from "@/components/ui";
import { igreja } from "@/config/igreja";
import { configuracao, siteUrl, type ConfigIgreja } from "@/lib/dados";

const TITULO = "Me converti, e agora? Primeiros passos com Jesus";
const RESUMO = "Aceitou Jesus e não sabe por onde começar? Veja o passo a passo para novos convertidos: como orar, ler a Bíblia, fazer devocional, se batizar e crescer na fé.";

export const metadata: Metadata = { title: TITULO, description: RESUMO, openGraph: { type: "article" } };

const H2 = "mt-14 font-titulo text-4xl leading-none tracking-wide sm:text-5xl";
const LINK = "font-semibold underline underline-offset-4";
const biblia = (ref: string) => `/estudar/biblia/ir?ref=${encodeURIComponent(ref)}`;

const PASSOS: Passo[] = [
  { id: "orar", icone: "maos", titulo: "Converse com Jesus", texto: "Orar é falar com Deus do seu jeito. Pode ser assim: “Jesus, eu creio no Senhor. Perdoa os meus pecados, entra na minha vida e me ensina a caminhar contigo. Amém.”", links: [["/oracoes", "Pedir oração"]] },
  { id: "contar", icone: "balao", titulo: "Conte para alguém", texto: "Ninguém caminha sozinho. Conte a novidade para uma pessoa de confiança e avise a igreja, para que alguém possa ajudar você.", links: [["/contato", "Falar com a igreja"]] },
  { id: "biblia", icone: "biblia", titulo: "Leia a Bíblia aos poucos", texto: "Comece pelo Evangelho de João, que mostra quem é Jesus. São 21 capítulos: um por dia dá três semanas. Leia devagar e marque o que tocar você.", links: [["/estudar/biblia/joao/1", "Ler João 1"]] },
  { id: "devocional", icone: "livro", titulo: "Faça um devocional", texto: "É um encontro de 10 minutos por dia: um trecho da Bíblia, um pensamento e uma oração. O plano de 21 dias foi feito para quem está começando.", links: [["/estudar/planos/tema/primeiros-passos-na-fe", "Começar os 21 dias"], ["/devocional/como-fazer", "Como fazer"]] },
  { id: "culto", icone: "igreja", titulo: "Venha ao culto", texto: "É onde a gente canta, ouve a Palavra e ora junto. Venha como está. Se for a primeira vez, veja antes como é e como chegar.", links: [["/sou-novo", "Minha primeira visita"]] },
  { id: "grupo", icone: "pessoas", titulo: "Ache a sua turma", texto: "Nos grupos você faz amigos e tira dúvidas sem vergonha. Tem para crianças, adolescentes, jovens, mulheres e homens.", links: [["/igreja/grupos", "Ver os grupos"]] },
  { id: "batismo", icone: "pomba", titulo: "Entenda o batismo", texto: "O batismo nas águas mostra por fora o que Jesus já fez por dentro. Leia o plano de uma semana e, quando quiser dar esse passo, avise a igreja pelo botão.", links: [["/estudar/planos/tema/batismo-e-santa-ceia", "Entender em 7 dias"]] },
  { id: "estudar", icone: "capelo", titulo: "Estude com a igreja", texto: "Com a base firme, siga aprendendo. Conheça o Discipulado Quadrangular aqui embaixo e os cursos em vídeo, que são grátis.", links: [["/estudar/trilhas/vida-com-jesus", "Ver os cursos"]] },
];

const SEMANA: [ref: string, pergunta: string][] = [
  ["João 1:1-18", "Quem é Jesus?"],
  ["João 3:1-21", "O que é nascer de novo?"],
  ["Lucas 15:11-32", "Como Deus recebe quem volta?"],
  ["Salmos 23", "Quem cuida de mim?"],
  ["Mateus 6:5-15", "Como eu oro?"],
  ["Romanos 8:31-39", "O que pode me separar do amor de Deus?"],
  ["Atos 2:37-47", "Como viviam os primeiros cristãos?"],
];

const LICOES = ["Bíblia: que livro é esse?", "Por que estudar a Bíblia?", "Pecado: a queda do homem", "A salvação", "O novo nascimento", "Quem é Deus?", "Quem é Jesus?", "A oração", "A igreja", "Dízimos e ofertas"];

export default async function MeConverti() {
  const { valor: cfg } = await configuracao<ConfigIgreja>("igreja");
  return (
    <>
      <DadosGoogle
        dados={{
          "@type": "Article",
          headline: TITULO,
          description: RESUMO,
          url: `${siteUrl()}/me-converti`,
          image: `${siteUrl()}/opengraph-image.png`,
          datePublished: "2026-12-27",
          inLanguage: "pt-BR",
          author: { "@type": "Church", "@id": `${siteUrl()}/#igreja`, name: igreja.nome, url: siteUrl() },
          publisher: { "@type": "Church", "@id": `${siteUrl()}/#igreja`, name: igreja.nome, url: siteUrl() },
        }}
      />
      <TopoPagina titulo="Me converti, e agora?" resumo="Quero conhecer mais Jesus: um caminho simples, um passo de cada vez." voltar={{ href: "/sou-novo", rotulo: "Sou novo aqui" }} cor="roxo" icone="coroa" estreito />
      <Container className="max-w-3xl py-8 sm:py-12">
        <Jornada passos={PASSOS} whatsapp={cfg?.whatsapp} />

        <h2 className={H2}>Sua primeira semana</h2>
        <p className="mt-3 text-lg leading-relaxed">Uma leitura curta e uma pergunta por dia. Anote a resposta com as suas palavras.</p>
        <ol className="mt-3 divide-y divide-linha">
          {SEMANA.map(([ref, pergunta], i) => (
            <li key={ref}>
              <Link href={biblia(ref)} className="flex min-h-16 items-center gap-4 py-3 hover:underline">
                <span className="w-14 shrink-0 font-titulo text-2xl leading-none tracking-wide text-roxo">Dia {i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold leading-snug">{pergunta}</span>
                  <span className="block text-apagado">{ref}</span>
                </span>
                <span className="text-xl" aria-hidden>›</span>
              </Link>
            </li>
          ))}
        </ol>

        <section className="-mx-5 mt-14 bg-amarelo-claro px-5 py-8 sm:mx-0 sm:rounded-[2.25rem] sm:rounded-br-lg sm:p-10">
          <h2 className="font-titulo text-5xl leading-[0.95] tracking-wide sm:text-6xl">O livrinho de quem está começando</h2>
          <p className="mt-3 text-lg leading-relaxed">
            <strong>Discipulado Quadrangular, volume 1 (aluno)</strong> é o material da Secretaria Geral de Missões da Igreja do Evangelho Quadrangular. São 10 temas, com 2 aulas cada um, para estudar com alguém da igreja:
          </p>
          <ol className="mt-4 list-decimal space-y-1 pl-6 sm:columns-2 sm:gap-10">
            {LICOES.map((l) => <li key={l}>{l}</li>)}
          </ol>
          <a href="https://loja.sgmbrasil.com.br/discipulado-quadrangular-aluno-vol1" target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-texto px-6 font-bold text-fundo transition active:scale-95">
            Ver na loja oficial <Icone nome="externo" className="h-5 w-5" />
          </a>
          <p className="mt-3 text-sm">O livro é vendido pela loja da Secretaria de Missões, não por este site. Antes de comprar, fale com a igreja.</p>
        </section>

        <h2 className={H2}>Dúvidas de quem está começando</h2>
        <dl className="mt-4 space-y-5 text-lg leading-relaxed">
          <div><dt className="font-bold">Errei de novo. Perdi a salvação?</dt><dd>Não desista. Conte a Deus, peça perdão e levante. <Link href={biblia("1 João 1:9")} className={LINK}>1 João 1:9</Link> diz que ele é fiel para perdoar.</dd></div>
          <div><dt className="font-bold">Preciso mudar tudo de uma vez?</dt><dd>Não. Jesus recebe você como está e vai transformando aos poucos, enquanto você caminha com ele.</dd></div>
          <div><dt className="font-bold">E se eu não sentir nada quando oro?</dt><dd>Continue. Deus ouve mesmo quando você não sente. A fé cresce com a constância, não com a emoção do dia.</dd></div>
          <div><dt className="font-bold">Minha família não entende. O que eu faço?</dt><dd>Tenha paciência e ame mais. O seu jeito de viver vai falar mais alto do que qualquer discussão.</dd></div>
        </dl>
      </Container>
    </>
  );
}
