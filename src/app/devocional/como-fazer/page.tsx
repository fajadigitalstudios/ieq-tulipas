import type { Metadata } from "next";
import Link from "@/components/link";
import { DadosGoogle } from "@/components/dados-google";
import { Container, TopoPagina } from "@/components/ui";
import { igreja } from "@/config/igreja";
import { siteUrl } from "@/lib/dados";

const TITULO = "Como fazer um devocional: passo a passo simples";
const RESUMO = "Aprenda a fazer um devocional diário em 5 passos: escolher a hora, ler a Bíblia, pensar no texto, orar e anotar. Com exemplo pronto e dúvidas comuns.";

export const metadata: Metadata = { title: TITULO, description: RESUMO, openGraph: { type: "article" } };

const LINK = "font-semibold underline underline-offset-4";
const H2 = "mt-12 font-titulo text-4xl leading-none tracking-wide sm:text-5xl";

const PASSOS = [
  ["Escolha uma hora e um lugar", "Pode ser ao acordar, no almoço ou antes de dormir. O melhor horário é o que você consegue repetir amanhã. Deixe o celular no silencioso."],
  ["Leia um trecho curto da Bíblia", "De 5 a 15 versículos já bastam. Se não sabe por onde começar, vá ao Evangelho de João, aos Salmos ou siga um plano de leitura."],
  ["Pense no que leu", "Faça três perguntas: o que este texto mostra sobre Deus? O que ele diz sobre mim? O que eu posso fazer hoje por causa dele?"],
  ["Ore a partir do texto", "Agradeça, peça perdão, peça ajuda e ore por mais alguém. Fale com as suas palavras, como quem conversa."],
  ["Anote uma frase", "Escreva a data, a passagem e o que ficou no coração. Daqui a um mês, você relê e vê o caminho que fez."],
];

const DUVIDAS = [
  ["Quanto tempo dura um devocional?", "De 10 a 15 minutos é um bom começo. Vale mais fazer um pouco todo dia do que uma hora uma vez por mês."],
  ["Por onde começar a ler a Bíblia?", "Pelo Evangelho de João, que apresenta quem é Jesus, ou pelos Salmos, que ensinam a orar em qualquer situação. São 21 capítulos em João: um por dia dá três semanas."],
  ["E se eu perder um dia?", "Continue de onde parou. O devocional é um encontro com Deus, não uma prova."],
  ["Preciso comprar algum livro?", "Não. Basta uma Bíblia, de papel ou no celular. Um caderno ajuda, mas não é obrigatório."],
  ["Qual é a diferença entre devocional e estudo bíblico?", "O devocional é um momento diário e curto, para ouvir a Deus e orar. O estudo bíblico é mais longo e aprofunda o contexto, a história e a doutrina do texto. Um completa o outro."],
  ["Dá para fazer devocional em família?", "Dá. Leiam poucos versículos em voz alta, cada um diz o que entendeu e alguém termina orando. Com crianças, cinco minutos bastam."],
];

export default function ComoFazerDevocional() {
  return (
    <>
      <DadosGoogle
        dados={{
          "@type": "Article",
          headline: TITULO,
          description: RESUMO,
          url: `${siteUrl()}/devocional/como-fazer`,
          image: `${siteUrl()}/opengraph-image.png`,
          datePublished: "2026-12-25",
          inLanguage: "pt-BR",
          author: { "@type": "Church", "@id": `${siteUrl()}/#igreja`, name: igreja.nome, url: siteUrl() },
          publisher: { "@type": "Church", "@id": `${siteUrl()}/#igreja`, name: igreja.nome, url: siteUrl() },
        }}
      />
      <TopoPagina titulo="Como fazer um devocional" resumo="Cinco passos simples para ler a Bíblia e orar todos os dias, mesmo com pouco tempo." voltar={{ href: "/devocional", rotulo: "Devocional" }} cor="amarelo" icone="livro" estreito />
      <Container className="max-w-3xl py-8 text-lg leading-relaxed sm:py-12">
        <h2 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">O que é um devocional?</h2>
        <p className="mt-3">
          Devocional é um tempo separado todos os dias para estar com Deus: ler um trecho da Bíblia, pensar no que ele diz e orar. Leva de 10 a 15 minutos e pode ser feito em casa, no ônibus ou no intervalo do trabalho.
        </p>

        <h2 className={H2}>Como fazer um devocional em 5 passos</h2>
        <ol className="mt-5 space-y-6">
          {PASSOS.map(([nome, texto], i) => (
            <li key={nome} className="flex gap-4">
              <span aria-hidden className="w-8 shrink-0 font-titulo text-5xl leading-none text-amarelo-escuro">{i + 1}</span>
              <div>
                <h3 className="text-xl font-bold leading-snug">{nome}</h3>
                <p className="mt-1">{texto}</p>
              </div>
            </li>
          ))}
        </ol>

        <h2 className={H2}>Exemplo de devocional pronto</h2>
        <dl className="mt-4 space-y-4">
          <div><dt className="font-bold">Passagem</dt><dd><Link href="/estudar/biblia/ir?ref=Filipenses%204%3A4-9" className={LINK}>Filipenses 4:4-9</Link></dd></div>
          <div><dt className="font-bold">O que mostra sobre Deus</dt><dd>Ele ouve cada pedido e dá uma paz que vai além do que a gente entende.</dd></div>
          <div><dt className="font-bold">O que diz sobre mim</dt><dd>Eu posso trocar a preocupação por oração, com gratidão.</dd></div>
          <div><dt className="font-bold">O que faço hoje</dt><dd>Escrevo as três preocupações que mais pesam e oro por cada uma.</dd></div>
          <div><dt className="font-bold">Oração</dt><dd>Senhor, eu te entrego o que está me preocupando. Obrigado porque o Senhor cuida de mim. Guarda o meu coração e a minha mente hoje. Em nome de Jesus, amém.</dd></div>
        </dl>

        <h2 className={H2}>Comece agora</h2>
        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li><Link href="/devocional" className={LINK}>Devocional do dia</Link>, com frase, passagem, reflexão e oração</li>
          <li><Link href="/devocional/como-estou" className={LINK}>Devocional pelo que você está sentindo</Link>, como ansiedade, medo ou gratidão</li>
          <li><Link href="/estudar/planos" className={LINK}>Planos de leitura da Bíblia</Link>, de uma semana a um ano</li>
          <li><Link href="/estudar/planos/tema/aprendendo-a-orar" className={LINK}>Aprendendo a orar</Link>, um plano de 14 dias</li>
        </ul>

        <h2 className={H2}>Dúvidas comuns</h2>
        <div className="mt-2 divide-y divide-linha">
          {DUVIDAS.map(([p, r]) => (
            <div key={p} className="py-5">
              <h3 className="font-bold">{p}</h3>
              <p className="mt-1">{r}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-base text-apagado">
          Escrito pela {igreja.nome}, em Jundiaí. Tudo aqui é grátis. <Link href="/sou-novo" className={LINK}>Venha nos visitar</Link>
        </p>
      </Container>
    </>
  );
}
