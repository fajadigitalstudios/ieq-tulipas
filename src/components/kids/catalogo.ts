export type JogoKids = { slug: string; titulo: string; emoji: string; historia: string; idade: string; cor: string };

/** Os jogos da Área Kids (3 a 7 anos). Ordem = do mais fácil ao mais difícil. */
export const JOGOS_KIDS: JogoKids[] = [
  { slug: "cores-do-arco-iris", titulo: "Cores do Arco-íris", emoji: "🌈", historia: "A promessa de Deus a Noé", idade: "3+", cor: "bg-vermelho" },
  { slug: "ovelha-perdida", titulo: "A Ovelha Perdida", emoji: "🐑", historia: "O bom pastor", idade: "3+", cor: "bg-green-600" },
  { slug: "memoria-da-arca", titulo: "Memória da Arca", emoji: "🦁", historia: "Os animais na arca", idade: "3+", cor: "bg-azul" },
  { slug: "qual-e-a-sombra", titulo: "Qual é a Sombra?", emoji: "🕊️", historia: "Coisas da Bíblia", idade: "3+", cor: "bg-roxo" },
  { slug: "estrelas-de-abraao", titulo: "Estrelas de Abraão", emoji: "⭐", historia: "A promessa a Abraão", idade: "4+", cor: "bg-indigo-800" },
  { slug: "paes-e-peixes", titulo: "Pães e Peixes", emoji: "🐟", historia: "Jesus alimenta a multidão", idade: "4+", cor: "bg-amber-600" },
  { slug: "qual-e-o-diferente", titulo: "Qual é o Diferente?", emoji: "🔍", historia: "Olhos atentos", idade: "4+", cor: "bg-pink-600" },
  { slug: "harpa-de-davi", titulo: "A Harpa de Davi", emoji: "🎵", historia: "Davi louva a Deus", idade: "5+", cor: "bg-orange-600" },
  { slug: "caminho-para-casa", titulo: "Caminho para Casa", emoji: "🏡", historia: "O Senhor é meu pastor", idade: "5+", cor: "bg-teal-600" },
  { slug: "quebra-cabeca-da-arca", titulo: "Quebra-cabeça da Arca", emoji: "🧩", historia: "Noé e a arca", idade: "5+", cor: "bg-sky-600" },
];
