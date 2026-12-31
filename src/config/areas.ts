import type { NomeIcone, Tom } from "@/components/icone";

export type Atalho = [href: string, icone: NomeIcone, rotulo: string, tom: Tom];

/** Tudo o que o site tem, por assunto. Usado no botão Mais, na busca e em Meus favoritos. */
export const AREAS: { titulo: string; itens: Atalho[] }[] = [
  {
    titulo: "Vida com Deus",
    itens: [
      ["/devocional", "livro", "Devocional", "ouro"],
      ["/estudar/biblia", "biblia", "Bíblia", "vermelho"],
      ["/estudar/planos", "marcador", "Planos de leitura", "amarelo"],
      ["/oracoes", "pomba", "Orar", "escuro"],
      ["/estudar/meus-documentos", "editar", "Meus esboços", "ouro"],
      ["/ajuda", "maos", "Mural de ajuda", "vermelho"],
      ["/testemunhos", "aspas", "Testemunhos", "vermelho"],
      ["/lembretes", "sino", "Lembretes", "ouro"],
      ["/downloads", "baixar", "Downloads", "azul"],
    ],
  },
  {
    titulo: "Assistir e ouvir",
    itens: [
      ["/assistir", "tela", "Mensagens", "azul"],
      ["/assistir/louvores", "musica", "Louvores", "roxo"],
      ["/blog", "editar", "Blog", "neutro"],
    ],
  },
  {
    titulo: "Estudar e brincar",
    itens: [
      ["/estudar/trilhas", "capelo", "Trilhas", "azul"],
      ["/estudar/jogos", "controle", "Jogos", "azul"],
      ["/kids", "crianca", "Kids", "roxo"],
    ],
  },
  {
    titulo: "A igreja",
    itens: [
      ["/agenda", "calendario", "Agenda", "amarelo"],
      ["/igreja/grupos", "pessoas", "Grupos", "vermelho"],
      ["/igreja/celulas", "casa", "Células", "azul"],
      ["/igreja/pastores", "usuario", "Pastores", "neutro"],
      ["/igreja/lideres", "pessoas", "Nossos líderes", "vermelho"],
      ["/fotos", "camera", "Fotos e vídeos", "azul"],
      ["/igreja/doutrina", "cruz", "O que cremos", "vermelho"],
      ["/igreja/historia", "igreja", "Nossa história", "neutro"],
      ["/igreja/valores", "coracao", "Nossos valores", "azul"],
      ["/igreja/empresarios", "caixa", "Empresários", "ouro"],
      ["/igreja/contribua", "coracao", "Contribua", "amarelo"],
    ],
  },
  {
    titulo: "Primeira vez aqui",
    itens: [
      ["/sou-novo", "ola", "Sou novo", "amarelo"],
      ["/me-converti", "coroa", "Me converti", "roxo"],
      ["/passeio", "bussola", "Conheça o site", "azul"],
      ["/contato", "pino", "Contato e endereço", "neutro"],
    ],
  },
];

export const TODAS_AS_AREAS = AREAS.flatMap((g) => g.itens);

/** A área de um endereço: "/estudar/trilhas/curso/x" fica em Trilhas. */
export function areaDoCaminho(caminho: string) {
  return TODAS_AS_AREAS.filter(([href]) => caminho === href || caminho.startsWith(`${href}/`)).sort((a, b) => b[0].length - a[0].length)[0];
}
