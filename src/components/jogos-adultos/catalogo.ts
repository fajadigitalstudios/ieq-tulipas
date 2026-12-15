export type JogoAdulto = { slug: string; titulo: string; emoji: string; resumo: string; cor: string };

export const JOGOS_ADULTOS: JogoAdulto[] = [
  { slug: "mahjong-biblico", titulo: "Mahjong Bíblico", emoji: "🀄", resumo: "Encontre os pares de símbolos bíblicos e limpe o tabuleiro.", cor: "from-emerald-700 to-teal-900" },
  { slug: "muros-de-neemias", titulo: "Muros de Neemias", emoji: "🧱", resumo: "Encaixe as pedras e reconstrua os muros de Jerusalém.", cor: "from-amber-700 to-orange-900" },
  { slug: "vilarejo-de-belem", titulo: "Vilarejo de Belém", emoji: "🏘️", resumo: "Construa e faça crescer uma aldeia dos tempos bíblicos.", cor: "from-yellow-600 to-amber-800" },
  { slug: "quiz-relampago", titulo: "Quiz Relâmpago", emoji: "⚡", resumo: "10 perguntas, 15 segundos cada. Quanto você sabe da Bíblia?", cor: "from-violet-700 to-indigo-900" },
  { slug: "quem-disse", titulo: "Quem Disse?", emoji: "🗣️", resumo: "Leia a frase e descubra qual personagem bíblico falou.", cor: "from-sky-700 to-blue-900" },
  { slug: "nomes-embaralhados", titulo: "Nomes Embaralhados", emoji: "🔤", resumo: "Desembaralhe as letras e descubra o nome bíblico.", cor: "from-rose-700 to-pink-900" },
];

/** Recorde salvo só neste aparelho. */
export const recorde = {
  ler: (jogo: string) => Number(globalThis.localStorage?.getItem(`recorde:${jogo}`) ?? 0),
  salvar: (jogo: string, pontos: number, menorMelhor = false) => {
    const atual = recorde.ler(jogo);
    const melhor = !atual || (menorMelhor ? pontos < atual : pontos > atual);
    if (melhor) localStorage.setItem(`recorde:${jogo}`, String(pontos));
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
