import type { NomeIcone, Tom } from "@/components/icone";

/**
 * Trilhas de formação da igreja, na ordem do caminho de quem chega:
 * 1 Primeiros Passos → 2 Escola da Palavra → 3 Grupos (quem participa) → 4 Servir com Propósito (ministérios, professores e líderes) → 5 Espaço Cidadania → 6 Empreendedorismo.
 * Cada área tem subgrupos (ex.: cada ministério) e cada subgrupo tem os seus cursos.
 */
export type IdArea = "primeiros-passos" | "escola-da-palavra" | "grupos" | "ministerios" | "cidadania" | "empreendedorismo";

export const AREAS_TRILHA: { id: IdArea; passo: number; nome: string; tipo: string; texto: string; icone: NomeIcone; tom: Tom; cor: string; trilhas?: string[] }[] = [
  {
    id: "primeiros-passos",
    passo: 1,
    nome: "Primeiros Passos",
    tipo: "Novos membros",
    texto: "Para quem está chegando: conheça a igreja, a fé e dê os primeiros passos com Jesus.",
    icone: "ola",
    tom: "amarelo",
    cor: "from-amarelo-escuro to-zinc-950",
    trilhas: ["novos-membros", "escola-bem-vindos", "escola-batismo", "escola-igreja"],
  },
  {
    id: "escola-da-palavra",
    passo: 2,
    nome: "Escola da Palavra",
    tipo: "Teologia",
    texto: "Estude a Bíblia com profundidade: doutrina, história e grandes temas da fé.",
    icone: "biblia",
    tom: "vermelho",
    cor: "from-vermelho to-zinc-950",
    trilhas: ["temas-biblicos", "escola-ensino-biblico"],
  },
  {
    id: "grupos",
    passo: 3,
    nome: "Grupos Missionários",
    tipo: "Para quem participa",
    texto: "Cursos para quem participa dos grupos: crianças, juniores, adolescentes, jovens, mulheres, homens e casais.",
    icone: "pessoas",
    tom: "amarelo",
    cor: "from-amarelo-escuro to-zinc-950",
  },
  {
    id: "ministerios",
    passo: 4,
    nome: "Servir com Propósito",
    tipo: "Ministérios e liderança",
    texto: "Para quem quer servir, ensinar ou liderar: cada ministério tem a sua trilha de capacitação.",
    icone: "maos",
    tom: "azul",
    cor: "from-azul to-zinc-950",
  },
  {
    id: "cidadania",
    passo: 5,
    nome: "Espaço Cidadania",
    tipo: "Para toda a comunidade",
    texto: "Cursos grátis para a vida: saúde, línguas, trabalho, dinheiro e tecnologia.",
    icone: "globo",
    tom: "roxo",
    cor: "from-roxo to-zinc-950",
    trilhas: ["comunidade"],
  },
  {
    id: "empreendedorismo",
    passo: 6,
    nome: "Empreendedorismo",
    tipo: "Trabalho e negócios",
    texto: "Para quem quer começar ou organizar um pequeno negócio: ideia, preço, vendas, MEI e propósito.",
    icone: "brilho",
    tom: "verde",
    cor: "from-verde to-zinc-950",
    trilhas: ["emp-comecar", "emp-dinheiro", "emp-vendas", "emp-formalizar", "emp-proposito"],
  },
];
