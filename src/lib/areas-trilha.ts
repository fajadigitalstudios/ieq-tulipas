import type { NomeIcone, Tom } from "@/components/icone";

/**
 * As quatro áreas de cursos da igreja:
 * 1 Vida com Jesus (quem está começando, a Bíblia, a família e os grupos) → 2 Ministérios → 3 Empreendedorismo → 4 Cidadania.
 * Cada área tem subgrupos (ex.: cada ministério) e cada subgrupo tem os seus cursos.
 */
export type IdArea = "vida-com-jesus" | "ministerios" | "empreendedorismo" | "cidadania";

export const AREAS_TRILHA: { id: IdArea; passo: number; nome: string; tipo: string; /** Frase curta que convida a entrar. */ chamada: string; texto: string; icone: NomeIcone; tom: Tom; cor: string; /** Fundo liso, em tom pastel, com a cor do texto. */ liso: string; trilhas?: string[] }[] = [
  {
    id: "vida-com-jesus",
    passo: 1,
    nome: "Vida com Jesus",
    tipo: "Fé, Bíblia e família",
    chamada: "Quer começar com Jesus? É por aqui.",
    texto: "Para quem está chegando e para quem quer crescer: os primeiros passos na fé, o batismo, como ler a Bíblia, o casamento e a família.",
    icone: "cruz",
    tom: "vermelho",
    cor: "from-vermelho to-zinc-950",
    liso: "bg-[#ecccc3] text-zinc-900 [--icone-corte:#ecccc3]",
    trilhas: ["novos-membros", "escola-bem-vindos", "escola-batismo", "escola-igreja", "temas-biblicos", "escola-ensino-biblico", "escola-casais"],
  },
  {
    id: "ministerios",
    passo: 2,
    nome: "Ministérios",
    tipo: "Servir e liderar",
    chamada: "Quer servir? Aprenda com quem já faz.",
    texto: "Para quem quer servir, ensinar ou liderar: cada ministério tem a sua trilha de capacitação.",
    icone: "maos",
    tom: "azul",
    cor: "from-azul to-zinc-950",
    liso: "bg-[#c5d3e2] text-zinc-900 [--icone-corte:#c5d3e2]",
  },
  {
    id: "empreendedorismo",
    passo: 3,
    nome: "Empreendedorismo",
    tipo: "Trabalho e negócios",
    chamada: "Tire a sua ideia do papel.",
    texto: "Para quem quer começar ou organizar um pequeno negócio: ideia, preço, vendas, MEI e propósito.",
    icone: "brilho",
    tom: "verde",
    cor: "from-verde to-zinc-950",
    liso: "bg-[#c9d8c3] text-zinc-900 [--icone-corte:#c9d8c3]",
    trilhas: ["emp-comecar", "emp-dinheiro", "emp-vendas", "emp-formalizar", "emp-proposito"],
  },
  {
    id: "cidadania",
    passo: 4,
    nome: "Cidadania",
    tipo: "Para toda a comunidade",
    chamada: "Conheça seus direitos e aprenda algo novo.",
    texto: "Cursos grátis para a vida: saúde, línguas, trabalho, dinheiro e tecnologia.",
    icone: "globo",
    tom: "roxo",
    cor: "from-roxo to-zinc-950",
    liso: "bg-[#d8cce2] text-zinc-900 [--icone-corte:#d8cce2]",
    trilhas: ["comunidade"],
  },
];
