import type { NomeIcone } from "@/components/icone";

export type CategoriaJogo = "fliperama" | "perguntas" | "raciocinio";
export type JogoAdulto = {
  slug: string;
  /** Nome do jogo no ranking. */
  chave: string;
  titulo: string;
  icone: NomeIcone;
  resumo: string;
  comoJogar: string[];
  cor: string;
  categoria: CategoriaJogo;
};

export const CATEGORIAS_JOGO: [CategoriaJogo, string, string][] = [
  ["fliperama", "Fliperama", "Reflexo, velocidade e fases que ficam mais difíceis."],
  ["perguntas", "Perguntas e respostas", "Teste o quanto você conhece da Bíblia."],
  ["raciocinio", "Raciocínio", "Memória, atenção e estratégia."],
];

export const JOGOS_ADULTOS: JogoAdulto[] = [
  {
    slug: "arca-de-noe",
    chave: "arca_de_noe",
    titulo: "Arca de Noé",
    icone: "arca",
    resumo: "Leve a arca de um lado para o outro e recolha os animais antes do dilúvio.",
    comoJogar: ["Arraste o dedo (ou use as setas) para mover a arca.", "Pegue os animais. Pegar o par do mesmo bicho em seguida vale o dobro.", "Fuja das pedras e dos raios: você tem 3 corações.", "A cada fase a chuva fica mais forte."],
    cor: "from-sky-700 to-cyan-950",
    categoria: "fliperama",
  },
  {
    slug: "mar-vermelho",
    chave: "mar_vermelho",
    titulo: "Travessia do Mar Vermelho",
    icone: "ondas",
    resumo: "Corra pelo caminho aberto no mar, desvie dos obstáculos e não pare.",
    comoJogar: ["Toque à esquerda ou à direita do Moisés (ou use as setas) para trocar de faixa.", "Desvie das rodas de carruagem e das pedras.", "Pegue as estrelas para ganhar pontos extras.", "A corrida fica cada vez mais rápida."],
    cor: "from-red-700 to-rose-950",
    categoria: "fliperama",
  },
  {
    slug: "jonas-e-o-grande-peixe",
    chave: "jonas",
    titulo: "Jonas e o Grande Peixe",
    icone: "peixe",
    resumo: "Nade entre os corais e leve o peixe até Nínive.",
    comoJogar: ["Toque na tela (ou aperte espaço) para nadar para cima.", "Passe pelo meio dos corais sem encostar.", "Cada coral vencido vale 1 ponto. Bolhas douradas valem 5."],
    cor: "from-teal-700 to-emerald-950",
    categoria: "fliperama",
  },
  {
    slug: "muros-de-neemias",
    chave: "muros",
    titulo: "Muros de Neemias",
    icone: "caixa",
    resumo: "Encaixe as pedras e reconstrua os muros de Jerusalém.",
    comoJogar: ["Use os botões ou as setas para mover e girar a pedra.", "Complete uma linha inteira para ela sumir e ganhar pontos.", "A cada 8 linhas a velocidade aumenta."],
    cor: "from-amber-700 to-orange-950",
    categoria: "fliperama",
  },
  {
    slug: "show-do-milhao",
    chave: "show_do_milhao",
    titulo: "Show do Milhão Bíblico",
    icone: "trofeu",
    resumo: "16 perguntas, do fácil ao difícil, rumo ao prêmio máximo. Use as ajudas com sabedoria.",
    comoJogar: [
      "Cada acerto sobe um degrau do prêmio. Errou, perde quase tudo.",
      "Você pode parar a qualquer hora e levar o que já ganhou.",
      "Ajudas (uma vez cada): Cartas (tira opções erradas), Universitários (palpite do público), Pular (até 3 vezes).",
      "A última pergunta vale o prêmio máximo: tudo ou nada!",
      "As perguntas mudam a cada partida.",
    ],
    cor: "from-indigo-800 to-violet-950",
    categoria: "perguntas",
  },
  {
    slug: "quiz-relampago",
    chave: "quiz_relampago",
    titulo: "Quiz Relâmpago",
    icone: "ampulheta",
    resumo: "10 perguntas, 15 segundos cada. Quanto mais rápido, mais pontos.",
    comoJogar: ["Responda antes do tempo acabar.", "Responder rápido dá mais pontos.", "Três acertos seguidos dão bônus."],
    cor: "from-violet-700 to-purple-950",
    categoria: "perguntas",
  },
  {
    slug: "quem-disse",
    chave: "quem_disse",
    titulo: "Quem Disse?",
    icone: "balao",
    resumo: "Leia a frase e descubra qual personagem bíblico falou.",
    comoJogar: ["Leia a frase.", "Escolha quem disse.", "Veja a referência para ler a história completa."],
    cor: "from-sky-700 to-blue-950",
    categoria: "perguntas",
  },
  {
    slug: "nomes-embaralhados",
    chave: "embaralhados",
    titulo: "Nomes Embaralhados",
    icone: "letras",
    resumo: "Desembaralhe as letras e descubra o nome bíblico.",
    comoJogar: ["Toque nas letras na ordem certa.", "Use a dica se precisar, mas ela custa pontos."],
    cor: "from-rose-700 to-pink-950",
    categoria: "perguntas",
  },
  {
    slug: "memoria-biblica",
    chave: "memoria_biblica",
    titulo: "Memória Bíblica",
    icone: "lampada",
    resumo: "Vire as cartas e ache os pares. São 5 fases, cada uma com mais cartas e menos tempo.",
    comoJogar: ["Vire duas cartas por vez e encontre os pares de personagens.", "Termine a fase antes do tempo acabar.", "Menos jogadas e mais tempo sobrando = mais pontos.", "Acertos seguidos dão bônus."],
    cor: "from-fuchsia-700 to-purple-950",
    categoria: "raciocinio",
  },
  {
    slug: "mahjong-biblico",
    chave: "mahjong",
    titulo: "Mahjong Bíblico",
    icone: "brilho",
    resumo: "Encontre os pares livres e limpe o tabuleiro. Três níveis: o difícil é para mestres.",
    comoJogar: ["Toque em duas peças iguais que estejam livres: sem peça por cima e com um dos lados aberto.", "Dicas e misturas são poucas e custam pontos.", "Quanto mais rápido, mais pontos."],
    cor: "from-emerald-700 to-teal-950",
    categoria: "raciocinio",
  },
];

/** Recorde salvo só neste aparelho. Avisa a página que a partida terminou (para o ranking). */
export const recorde = {
  ler: (jogo: string) => Number(globalThis.localStorage?.getItem(`recorde:${jogo}`) ?? 0),
  salvar: (jogo: string, pontos: number, menorMelhor = false) => {
    const atual = recorde.ler(jogo);
    const melhor = !atual || (menorMelhor ? pontos < atual : pontos > atual);
    if (melhor) localStorage.setItem(`recorde:${jogo}`, String(pontos));
    if (!menorMelhor) window.dispatchEvent(new CustomEvent("jogo:fim", { detail: { pontos } }));
    return melhor;
  },
};

export function embaralhar<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
