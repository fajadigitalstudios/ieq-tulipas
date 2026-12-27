import type { Metadata } from "next";
import Link from "@/components/link";
import { Icone, type NomeIcone } from "@/components/icone";
import { PaginaCms } from "@/components/pagina-cms";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "No que crê a Igreja Quadrangular",
  description: "No que crê a Igreja do Evangelho Quadrangular: a visão de Ezequiel, Aimee Semple McPherson, os quatro símbolos e a declaração de fé, explicados com simplicidade.",
};

const H2 = "font-titulo text-4xl leading-none tracking-wide sm:text-5xl";
const LINK = "font-semibold underline underline-offset-4";
const biblia = (ref: string) => `/estudar/biblia/ir?ref=${encodeURIComponent(ref)}`;

/** Os quatro rostos de Ezequiel 1:10 e o que Aimee viu em cada um. */
const ROSTOS: [rosto: string, icone: NomeIcone, cor: string, jesus: string, texto: string, ref: string][] = [
  ["Homem", "cruz", "bg-vermelho text-white [--icone-corte:var(--vermelho)]", "Jesus, o Salvador", "Deus se fez gente como nós. Viveu entre nós, morreu na cruz e ressuscitou para nos salvar.", "João 3:16"],
  ["Leão", "pomba", "bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]", "Jesus, o que batiza com o Espírito Santo", "O leão fala de força e coragem: o poder que o Espírito Santo dá para viver e falar de Jesus.", "Atos 1:8"],
  ["Boi", "calice", "bg-azul text-white [--icone-corte:var(--azul)]", "Jesus, o que cura", "O boi carrega o peso. Jesus levou sobre si as nossas dores e continua cuidando de quem sofre.", "Isaías 53:4-5"],
  ["Águia", "coroa", "bg-roxo text-white [--icone-corte:var(--roxo)]", "Jesus, o Rei que vem", "A águia voa alto. Jesus subiu ao céu e vai voltar como Rei para buscar a sua igreja.", "1 Tessalonicenses 4:16-17"],
];

/** Pontos da Declaração de Fé que o texto do painel ainda não traz. */
const MAIS: [string, string, string][] = [
  ["O ser humano e o pecado", "Fomos criados à imagem de Deus, mas a desobediência nos afastou dele. Por isso todos precisam de Jesus.", "Romanos 5:12"],
  ["Arrependimento", "Quem se arrepende de verdade e confia em Jesus encontra perdão e paz com Deus.", "1 João 1:9"],
  ["O novo nascimento", "Quem recebe Jesus começa uma vida nova, com novos desejos e um novo jeito de ver o mundo.", "2 Coríntios 5:17"],
  ["Crescer todos os dias", "A fé amadurece com oração, Bíblia, amor e serviço. É uma caminhada, passo a passo.", "2 Pedro 3:18"],
  ["Os dons e o fruto do Espírito", "O Espírito Santo reparte dons para servir a igreja e forma em nós amor, alegria, paz e paciência.", "Gálatas 5:22-23"],
  ["Equilíbrio", "A fé não combina com fanatismo. O nosso modelo é Jesus: firme, humilde e cheio de graça.", "Filipenses 4:5"],
  ["Apresentação das crianças", "Os pais apresentam os filhos a Deus e assumem o compromisso de criá-los na fé.", "Lucas 2:22"],
];

export default function Doutrina() {
  const visao = (
    <Container className="max-w-3xl pt-8 text-lg leading-relaxed sm:pt-12">
      <h2 className={H2}>A visão que deu nome à igreja</h2>
      <p className="mt-3">
        Há mais de 2.500 anos, o profeta Ezequiel viu o céu aberto. No meio do fogo e da luz havia quatro seres, e cada um tinha quatro rostos: de homem, de leão, de boi e de águia (<Link href={biblia("Ezequiel 1:4-14")} className={LINK}>Ezequiel 1:4-14</Link>).
      </p>
      <p className="mt-4">
        Em 1922, a evangelista <strong>Aimee Semple McPherson</strong> pregava sobre esse texto em Oakland, na Califórnia. Nos quatro rostos ela viu quatro retratos do mesmo Jesus: aquele que salva, batiza com o Espírito Santo, cura e vai voltar. Deu a essa mensagem o nome de <strong>Evangelho Quadrangular</strong>: igual dos quatro lados, inteiro e firme.
      </p>

      <ul className="mt-8 space-y-7">
        {ROSTOS.map(([rosto, icone, cor, jesus, texto, ref]) => (
          <li key={rosto} className="flex items-start gap-4 sm:gap-6">
            <span className={`grid h-20 w-20 shrink-0 place-items-center rounded-[1.6rem] rounded-br-md sm:h-24 sm:w-24 ${cor}`} aria-hidden>
              <Icone nome={icone} className="h-11 w-11 sm:h-14 sm:w-14" />
            </span>
            <div>
              <h3 className="font-titulo text-3xl leading-none tracking-wide sm:text-4xl">{rosto}</h3>
              <p className="mt-1 font-bold leading-snug">{jesus}</p>
              <p className="mt-1 text-base leading-relaxed">
                {texto} <Link href={biblia(ref)} className={LINK}>{ref}</Link>
              </p>
            </div>
          </li>
        ))}
      </ul>

      <h2 className={`${H2} mt-12`}>Quem foi Aimee</h2>
      <p className="mt-3">
        Aimee era missionária na China quando ficou viúva, aos 19 anos, esperando a primeira filha. Voltou para casa e, tempos depois, saiu para pregar: atravessou os Estados Unidos de carro, fazendo cultos de cidade em cidade.
      </p>
      <p className="mt-4">
        Em janeiro de 1923 ela abriu o Angelus Temple, em Los Angeles, a primeira igreja quadrangular. No ano seguinte já pregava em uma rádio própria. Na crise dos anos 1930, o refeitório da igreja alimentou e vestiu mais de 1,5 milhão de pessoas.
      </p>
      <blockquote className="mt-8 border-l-4 border-vermelho pl-5">
        <p className="text-balance font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Jesus Cristo é o mesmo ontem, hoje e para sempre</p>
        <footer className="mt-2 text-base">
          <Link href={biblia("Hebreus 13:8")} className={LINK}>Hebreus 13:8</Link>, o versículo que acompanha a Quadrangular desde o começo
        </footer>
      </blockquote>
    </Container>
  );

  return (
    <PaginaCms icone="cruz" slug="doutrina" voltar={{ href: "/igreja", rotulo: "Igreja" }} antes={visao} tituloTexto="O Evangelho Quadrangular">
      <h2 className={`${H2} mt-12`}>Mais da nossa fé</h2>
      <dl className="mt-5 space-y-5 text-lg leading-relaxed">
        {MAIS.map(([nome, texto, ref]) => (
          <div key={nome}>
            <dt className="font-bold">{nome}</dt>
            <dd>
              {texto} <Link href={biblia(ref)} className={LINK}>{ref}</Link>
            </dd>
          </div>
        ))}
      </dl>

      <Link href="/me-converti" className="mt-10 flex items-center justify-between gap-4 rounded-[2.25rem] rounded-br-lg bg-roxo p-6 text-white transition active:scale-[0.98] sm:p-8">
        <span>
          <span className="block font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Quero dar o próximo passo</span>
          <span className="mt-1 block">Um caminho simples para quem está começando com Jesus.</span>
        </span>
        <span className="text-3xl" aria-hidden>›</span>
      </Link>

      <p className="mt-8 text-sm leading-relaxed text-apagado">
        Fontes: <a href="https://www.quadrangular.com.br/Artigo/6846/No-que-cremos" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Declaração de Fé</a> e <a href="https://www.quadrangular.com.br/Artigo/6843/Doutrina-Quadrangular" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">doutrina</a> no portal da Igreja do Evangelho Quadrangular; <a href="https://www.foursquare.org/about/history/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">história da Foursquare Church</a>. Textos resumidos com as nossas palavras.
      </p>
    </PaginaCms>
  );
}
