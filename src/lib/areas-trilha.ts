import type { NomeIcone, Tom } from "@/components/icone";

/**
 * Trilhas de formação da igreja, na ordem do caminho de quem chega:
 * 1 Primeiros Passos → 2 Escola da Palavra → 3 Grupos (quem participa) → 4 Servir com Propósito (ministérios, professores e líderes) → 5 Espaço Cidadania → 6 Empreendedorismo.
 * Cada área tem subgrupos (ex.: cada ministério) e cada subgrupo tem os seus cursos.
 */
export type IdArea = "primeiros-passos" | "escola-da-palavra" | "grupos" | "ministerios" | "cidadania" | "empreendedorismo";

export const AREAS_TRILHA: { id: IdArea; passo: number; nome: string; tipo: string; /** Frase curta que convida a entrar. */ chamada: string; texto: string; icone: NomeIcone; tom: Tom; cor: string; /** Fundo liso com a cor do texto. */ liso: string; trilhas?: string[] }[] = [
  {
    id: "primeiros-passos",
    passo: 1,
    nome: "Primeiros Passos",
    tipo: "Novos membros",
    chamada: "Chegou agora? Comece por aqui.",
    texto: "Para quem está chegando: conheça a igreja, a fé e dê os primeiros passos com Jesus.",
    icone: "ola",
    tom: "amarelo",
    cor: "from-amarelo-escuro to-zinc-950",
    liso: "bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]",
    trilhas: ["novos-membros", "escola-bem-vindos", "escola-batismo", "escola-igreja"],
  },
  {
    id: "escola-da-palavra",
    passo: 2,
    nome: "Escola da Palavra",
    tipo: "Teologia",
    chamada: "Vá mais fundo na Palavra.",
    texto: "Estude a Bíblia com profundidade: doutrina, história e grandes temas da fé.",
    icone: "biblia",
    tom: "vermelho",
    cor: "from-vermelho to-zinc-950",
    liso: "bg-vermelho text-white [--icone-corte:var(--vermelho)]",
    trilhas: ["temas-biblicos", "escola-ensino-biblico"],
  },
  {
    id: "grupos",
    passo: 3,
    nome: "Grupos Missionários",
    tipo: "Para quem participa",
    chamada: "Cresça junto com o seu grupo.",
    texto: "Cursos para quem participa dos grupos: crianças, juniores, adolescentes, jovens, mulheres, homens e casais.",
    icone: "pessoas",
    tom: "amarelo",
    cor: "from-amarelo-escuro to-zinc-950",
    liso: "bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]",
  },
  {
    id: "ministerios",
    passo: 4,
    nome: "Servir com Propósito",
    tipo: "Ministérios e liderança",
    chamada: "Quer servir? Aprenda com quem já faz.",
    texto: "Para quem quer servir, ensinar ou liderar: cada ministério tem a sua trilha de capacitação.",
    icone: "maos",
    tom: "azul",
    cor: "from-azul to-zinc-950",
    liso: "bg-azul text-white [--icone-corte:var(--azul)]",
  },
  {
    id: "cidadania",
    passo: 5,
    nome: "Espaço Cidadania",
    tipo: "Para toda a comunidade",
    chamada: "Conheça seus direitos e aprenda algo novo.",
    texto: "Cursos grátis para a vida: saúde, línguas, trabalho, dinheiro e tecnologia.",
    icone: "globo",
    tom: "roxo",
    cor: "from-roxo to-zinc-950",
    liso: "bg-roxo text-white [--icone-corte:var(--roxo)]",
    trilhas: ["comunidade"],
  },
  {
    id: "empreendedorismo",
    passo: 6,
    nome: "Empreendedorismo",
    tipo: "Trabalho e negócios",
    chamada: "Tire a sua ideia do papel.",
    texto: "Para quem quer começar ou organizar um pequeno negócio: ideia, preço, vendas, MEI e propósito.",
    icone: "brilho",
    tom: "verde",
    cor: "from-verde to-zinc-950",
    liso: "bg-verde text-white [--icone-corte:var(--verde)]",
    trilhas: ["emp-comecar", "emp-dinheiro", "emp-vendas", "emp-formalizar", "emp-proposito"],
  },
];
