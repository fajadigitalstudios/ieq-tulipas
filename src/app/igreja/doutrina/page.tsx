import type { Metadata } from "next";
import Link from "@/components/link";
import { Icone, type NomeIcone } from "@/components/icone";
import { PaginaCms } from "@/components/pagina-cms";
import { Container } from "@/components/ui";
import { DadosGoogle } from "@/components/dados-google";
import { igreja } from "@/config/igreja";
import { siteUrl } from "@/lib/dados";

export const metadata: Metadata = {
  title: "No que crê a Igreja Quadrangular",
  description: "No que crê a Igreja do Evangelho Quadrangular: a visão de Ezequiel, Aimee Semple McPherson, os quatro símbolos e a declaração de fé, explicados com simplicidade.",
};

const H2 = "font-titulo text-4xl leading-none tracking-wide sm:text-5xl";
const LINK = "font-semibold underline underline-offset-4";
const biblia = (ref: string) => `/estudar/biblia/ir?ref=${encodeURIComponent(ref)}`;

/** Os quatro rostos de Ezequiel 1:10 e o que Aimee viu em cada um. */
const ROSTOS: { rosto: string; icone: NomeIcone; cor: string; jesus: string; texto: string; vida: string; refs: string[] }[] = [
  {
    rosto: "Homem", icone: "cruz", cor: "bg-vermelho text-white [--icone-corte:var(--vermelho)]", jesus: "Jesus, o Salvador",
    texto: "Deus se fez gente. Jesus sentiu fome, cansaço e tristeza, morreu em nosso lugar e ressuscitou. A salvação é presente de Deus, não prêmio por bom comportamento.",
    vida: "Você não precisa se consertar para depois procurar Jesus. Comece por ele.",
    refs: ["João 1:14", "João 3:16", "Efésios 2:8-9"],
  },
  {
    rosto: "Leão", icone: "pomba", cor: "bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]", jesus: "Jesus, o que batiza com o Espírito Santo",
    texto: "O leão fala de força e coragem. João Batista anunciou que Jesus batizaria com o Espírito Santo, e isso aconteceu no Pentecostes.",
    vida: "O Espírito Santo dá força para viver a fé em casa e no trabalho e para falar de Jesus sem medo.",
    refs: ["Mateus 3:11", "Atos 1:8", "Atos 2:1-4"],
  },
  {
    rosto: "Boi", icone: "calice", cor: "bg-azul text-white [--icone-corte:var(--azul)]", jesus: "Jesus, o que cura",
    texto: "O boi é o animal que carrega peso. Isaías disse que o Messias levaria as nossas dores, e os Evangelhos mostram Jesus curando doentes por onde passava.",
    vida: "Oramos por cura com fé. O tratamento médico continua: orar e se cuidar andam juntos.",
    refs: ["Isaías 53:4-5", "Mateus 8:16-17", "Tiago 5:14-16"],
  },
  {
    rosto: "Águia", icone: "coroa", cor: "bg-roxo text-white [--icone-corte:var(--roxo)]", jesus: "Jesus, o Rei que vem",
    texto: "A águia voa acima de tudo. Jesus subiu ao céu e prometeu voltar. Ninguém sabe o dia nem a hora.",
    vida: "Quem espera o Rei vive com esperança, faz o bem e não perde tempo com previsões de data.",
    refs: ["Atos 1:11", "Mateus 24:36", "1 Tessalonicenses 4:16-17"],
  },
];

/** Datas conferidas nas fontes do fim da página. */
const AIMEE: [string, string][] = [
  ["1890", "Nasce em Ontário, no Canadá. A mãe servia no Exército de Salvação e o pai era metodista."],
  ["1910", "Vai para a China como missionária com o marido, Robert Semple, que morre de malária. Volta viúva, aos 20 anos, com a filha pequena, Roberta."],
  ["1913", "Já casada com Harold McPherson, fica entre a vida e a morte em um hospital. Ela contou que ali disse sim ao chamado de Deus e melhorou."],
  ["1915", "Começa as suas campanhas em Mount Forest, no Canadá. Com as ofertas, compra a primeira tenda."],
  ["1918", "Atravessa os Estados Unidos de carro, pregando de cidade em cidade, e passa a morar em Los Angeles."],
  ["1922", "Em Oakland, prega sobre Ezequiel 1 em uma tenda para cerca de 8 mil pessoas. Nasce o nome Evangelho Quadrangular."],
  ["1923", "Abre o Angelus Temple no dia 1º de janeiro. Em fevereiro começa o instituto bíblico, para formar homens e mulheres."],
  ["1924", "Põe no ar a rádio da igreja, a KFSG, e envia os primeiros missionários, para a Índia."],
  ["1928", "Abre um posto de ajuda que, nos anos da Grande Depressão, alimentou e vestiu mais de 1,5 milhão de pessoas."],
  ["1944", "Prega pela última vez em Oakland e morre no dia seguinte, aos 53 anos. O filho, Rolf, lidera a igreja pelos 44 anos seguintes."],
];

const BRASIL: [string, string][] = [
  ["1951", "Os missionários Harold e Mary Williams começam a primeira igreja, em São João da Boa Vista, no interior de São Paulo."],
  ["1953", "Com o pregador Raymond Boatright, começam as campanhas em tendas de lona. Uma delas é armada no Cambuci, em São Paulo."],
  ["Anos 1960", "Com George Russell, a igreja assume a meta de chegar a todas as capitais do país."],
  ["Hoje", "Segundo a denominação, são mais de 17 mil templos e obras no Brasil. No mundo, mais de 100 mil igrejas em mais de 150 nações."],
];

/** Pontos da Declaração de Fé que o texto do painel ainda não traz. */
const MAIS: [string, string, string[]][] = [
  ["O ser humano e o pecado", "Fomos criados à imagem de Deus. A desobediência nos afastou dele, e todos sentimos as consequências. Por isso todos precisam de Jesus.", ["Gênesis 1:27", "Romanos 5:12"]],
  ["O plano de Deus para salvar", "Cristo morreu por nós quando ainda éramos pecadores. Ele pagou inteiramente a nossa dívida.", ["Romanos 5:8", "Tito 2:14"]],
  ["Arrependimento", "Quem se arrepende de verdade e confia em Jesus é perdoado e passa a ter paz com Deus.", ["Romanos 10:6-10", "1 João 1:9"]],
  ["O novo nascimento", "A conversão muda a pessoa por dentro. Vêm novos desejos, novos interesses e um novo jeito de ver a vida.", ["2 Coríntios 5:17", "Gálatas 2:20"]],
  ["Crescer todos os dias", "A fé amadurece com oração, Bíblia, amor e serviço. É uma caminhada, passo a passo.", ["2 Coríntios 7:1", "2 Pedro 3:18"]],
  ["Vida cheia do Espírito", "Andar no Espírito aparece no dia a dia: na paciência, na verdade, no jeito de falar e de tratar as pessoas.", ["Efésios 4:30-32", "Gálatas 5:16"]],
  ["Os dons e o fruto do Espírito", "Os dons servem para edificar a igreja. O fruto é o caráter de Jesus formado em nós: amor, alegria, paz, paciência e domínio próprio, entre outros.", ["1 Coríntios 12:1-11", "Gálatas 5:22-23"]],
  ["Equilíbrio", "A fé não combina com fanatismo. O nosso modelo é Jesus: firme, humilde e cheio de graça.", ["Filipenses 4:5", "Colossenses 3:12-13"]],
  ["Apresentação das crianças", "Os pais apresentam os filhos a Deus, como Jesus foi apresentado no templo, e assumem o compromisso de criá-los na fé.", ["Lucas 2:22-23", "1 Samuel 1:27-28"]],
  ["A vida em igreja", "Ninguém foi feito para crer sozinho. Na igreja adoramos juntos, apoiamos uns aos outros e servimos.", ["Atos 16:5", "Hebreus 10:24-25"]],
  ["As autoridades", "Oramos por quem governa e respeitamos as leis. Se uma ordem contraria a Palavra de Deus, obedecemos a Deus.", ["Romanos 13:1-5", "Atos 4:18-20"]],
  ["O juízo, o céu e o inferno", "Todos vão prestar contas a Deus. O céu é o lar eterno de quem está em Cristo, sem dor nem morte. O inferno é a separação eterna de Deus, e Jesus veio para nos livrar dela.", ["2 Coríntios 5:10", "João 14:2", "Mateus 13:41-42"]],
];

const PERGUNTAS = [
  "Qual dos quatro retratos de Jesus você conhece melhor? E qual precisa conhecer mais?",
  "Leia Ezequiel 1:4-14 em voz alta. O que essa visão mostra sobre a grandeza de Deus?",
  "Hebreus 13:8 diz que Jesus não muda. Que diferença isso faz na sua semana?",
  "Aimee disse sim em um momento difícil. O que Deus já pediu e você ainda está adiando?",
];

const FONTES: [href: string, titulo: string, de: string][] = [
  ["https://www.quadrangular.com.br/Artigo/6846/No-que-cremos", "No que cremos: Declaração de Fé", "Igreja do Evangelho Quadrangular"],
  ["https://www.quadrangular.com.br/Artigo/6843/Doutrina-Quadrangular", "Doutrina Quadrangular", "Igreja do Evangelho Quadrangular"],
  ["https://www.quadrangular.com.br/Artigo/6845/Nossa-historia", "Nossa história", "Igreja do Evangelho Quadrangular"],
  ["https://revistaplura.emnuvens.com.br/plura/article/download/795/pdf_115/3843", "O legado de uma pioneira: Aimee Semple McPherson", "Marcelo Lopes, revista Plura, 2015 (artigo acadêmico em PDF)"],
  ["https://www.foursquare.org/about/history/", "Linha do tempo da fundação", "The Foursquare Church, em inglês"],
  ["https://foursquare-org.s3.amazonaws.com/resources/Print_Brochure_Introducing_Foursquare_Gospel_English_bw.pdf", "Introducing the Foursquare Gospel", "The Foursquare Church, folheto em inglês (PDF)"],
  ["https://www.christianitytoday.com/2008/08/aimee-semple-mcpherson/", "Aimee Semple McPherson", "Christianity Today, em inglês"],
];

function Versiculos({ refs }: { refs: string[] }) {
  return (
    <span className="mt-1 flex flex-wrap gap-x-4 text-base">
      {refs.map((r) => <Link key={r} href={biblia(r)} className={`${LINK} inline-flex min-h-9 items-center`}>{r}</Link>)}
    </span>
  );
}

function LinhaDoTempo({ itens }: { itens: [string, string][] }) {
  return (
    <ol className="mt-5 divide-y divide-linha">
      {itens.map(([ano, texto]) => (
        <li key={ano} className="grid grid-cols-[4.5rem_1fr] gap-3 py-3.5 sm:grid-cols-[6rem_1fr]">
          <span className="font-titulo text-3xl leading-none tracking-wide">{ano}</span>
          <span className="text-base leading-relaxed sm:text-lg">{texto}</span>
        </li>
      ))}
    </ol>
  );
}

export default function Doutrina() {
  const visao = (
    <Container className="max-w-3xl pt-8 text-lg leading-relaxed sm:pt-12">
      <nav aria-label="Neste estudo" className="mb-10 flex flex-wrap gap-2 text-base">
        {[["visao", "A visão"], ["aimee", "Quem foi Aimee"], ["brasil", "No Brasil"], ["cremos", "No que cremos"], ["conversar", "Para conversar"], ["fontes", "Fontes"]].map(([id, nome]) => (
          <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center rounded-full bg-suave px-4 font-bold">{nome}</a>
        ))}
      </nav>
      <h2 id="visao" className={`${H2} scroll-mt-28`}>A visão que deu nome à igreja</h2>
      <p className="mt-3">
        Há mais de 2.500 anos, o profeta Ezequiel viu o céu aberto. No meio do fogo e da luz havia quatro seres, e cada um tinha quatro rostos: de homem, de leão, de boi e de águia (<Link href={biblia("Ezequiel 1:4-14")} className={LINK}>Ezequiel 1:4-14</Link>).
      </p>
      <p className="mt-4">
        Em 1922, a evangelista <strong>Aimee Semple McPherson</strong> pregava sobre esse texto em Oakland, na Califórnia, em uma grande tenda de lona. Nos quatro rostos ela viu quatro retratos do mesmo Jesus: aquele que salva, batiza com o Espírito Santo, cura e vai voltar. Deu a essa mensagem o nome de <strong>Evangelho Quadrangular</strong>: igual dos quatro lados, inteiro e firme.
      </p>

      <ul className="mt-8 space-y-7">
        {ROSTOS.map((r) => (
          <li key={r.rosto} className="flex items-start gap-4 sm:gap-6">
            <span className={`grid h-20 w-20 shrink-0 place-items-center rounded-[1.6rem] rounded-br-md sm:h-24 sm:w-24 ${r.cor}`} aria-hidden>
              <Icone nome={r.icone} className="h-11 w-11 sm:h-14 sm:w-14" />
            </span>
            <div>
              <h3 className="font-titulo text-3xl leading-none tracking-wide sm:text-4xl">{r.rosto}</h3>
              <p className="mt-1 font-bold leading-snug">{r.jesus}</p>
              <p className="mt-1 text-base leading-relaxed">{r.texto}</p>
              <p className="mt-2 text-base leading-relaxed"><strong>Na prática:</strong> {r.vida}</p>
              <Versiculos refs={r.refs} />
            </div>
          </li>
        ))}
      </ul>

      <h2 id="aimee" className={`${H2} mt-12 scroll-mt-28`}>Quem foi Aimee</h2>
      <p className="mt-3">Viúva muito cedo e mãe de dois filhos, Aimee fundou uma igreja mundial em uma época em que quase não se via mulher no púlpito.</p>
      <LinhaDoTempo itens={AIMEE} />
      <blockquote className="mt-8 border-l-4 border-vermelho pl-5">
        <p className="text-balance font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Jesus Cristo é o mesmo ontem, hoje e para sempre</p>
        <footer className="mt-2 text-base">
          <Link href={biblia("Hebreus 13:8")} className={LINK}>Hebreus 13:8</Link>, o versículo que acompanha a Quadrangular desde o começo
        </footer>
      </blockquote>

      <h2 id="brasil" className={`${H2} mt-12 scroll-mt-28`}>Como chegou ao Brasil</h2>
      <LinhaDoTempo itens={BRASIL} />
      <p className="mt-4">
        Veja também <Link href="/igreja/historia" className={LINK}>a nossa história</Link>.
      </p>
      <span id="cremos" className="block scroll-mt-28" />
    </Container>
  );

  return (
    <>
    <DadosGoogle dados={{ "@type": "Article", headline: metadata.title, description: metadata.description, url: `${siteUrl()}/igreja/doutrina`, image: `${siteUrl()}/opengraph-image.png`, inLanguage: "pt-BR", author: { "@type": "Church", "@id": `${siteUrl()}/#igreja`, name: igreja.nome, url: siteUrl() } }} />
    <PaginaCms icone="cruz" slug="doutrina" voltar={{ href: "/igreja", rotulo: "Igreja" }} antes={visao} tituloTexto="O Evangelho Quadrangular">
      <h2 className={`${H2} mt-12`}>Mais da nossa fé</h2>
      <dl className="mt-5 space-y-5 text-lg leading-relaxed">
        {MAIS.map(([nome, texto, refs]) => (
          <div key={nome}>
            <dt className="font-bold">{nome}</dt>
            <dd>
              {texto}
              <Versiculos refs={refs} />
            </dd>
          </div>
        ))}
      </dl>

      <h2 id="conversar" className={`${H2} mt-12 scroll-mt-28`}>Para conversar em casa ou no grupo</h2>
      <ol className="mt-4 list-decimal space-y-3 pl-6 text-lg leading-relaxed">
        {PERGUNTAS.map((p) => <li key={p}>{p}</li>)}
      </ol>

      <Link href="/me-converti" className="mt-10 flex items-center justify-between gap-4 rounded-[2.25rem] rounded-br-lg bg-roxo p-6 text-white transition active:scale-[0.98] sm:p-8">
        <span>
          <span className="block font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Quero dar o próximo passo</span>
          <span className="mt-1 block">Um caminho simples para quem está começando com Jesus.</span>
        </span>
        <span className="text-3xl" aria-hidden>›</span>
      </Link>

      <h2 id="fontes" className={`${H2} mt-12 scroll-mt-28`}>Fontes para ler mais</h2>
      <ul className="mt-4 divide-y divide-linha">
        {FONTES.map(([href, titulo, de]) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 py-3 hover:underline">
              <span className="min-w-0 flex-1">
                <span className="block font-bold leading-snug">{titulo}</span>
                <span className="block text-sm text-apagado">{de}</span>
              </span>
              <Icone nome="externo" className="h-5 w-5" />
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-apagado">Este estudo resume as fontes com as nossas palavras.</p>
    </PaginaCms>
    </>
  );
}
