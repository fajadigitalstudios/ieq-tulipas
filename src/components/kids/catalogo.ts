import type { NomeIcone } from "@/components/icones-desenho";

/** Cor forte (do painel e do catálogo) na versão clara que a Área Kids usa de fundo. */
const CLARAS: Record<string, string> = { vermelho: "bg-[#ffd9d9]", amarelo: "bg-[#ffebad]", azul: "bg-[#d6e6ff]", roxo: "bg-[#e5d8ff]" };
export const claro = (cor: string) => CLARAS[/bg-(\w+)/.exec(cor)?.[1] ?? ""] ?? "bg-[#cdf0d8]";

export type JogoKids = { slug: string; titulo: string; icone: NomeIcone; historia: string; idade: string; cor: string };

/** Os jogos da Área Kids (3 a 7 anos). Ordem = do mais fácil ao mais difícil. */
export const JOGOS_KIDS: JogoKids[] = [
  { slug: "pintar", titulo: "Pintar e Desenhar", icone: "lapis", historia: "Deus fez tudo colorido", idade: "3+", cor: "bg-roxo" },
  { slug: "vestir", titulo: "Hora de se Vestir", icone: "camiseta", historia: "Do culto à armadura de Deus", idade: "3+", cor: "bg-vermelho" },
  { slug: "cores-do-arco-iris", titulo: "Cores do Arco-íris", icone: "arcoIris", historia: "A promessa de Deus a Noé", idade: "3+", cor: "bg-vermelho" },
  { slug: "ovelha-perdida", titulo: "A Ovelha Perdida", icone: "ovelha", historia: "O bom pastor", idade: "3+", cor: "bg-amarelo text-zinc-900" },
  { slug: "memoria-da-arca", titulo: "Memória da Arca", icone: "arca", historia: "Os animais na arca", idade: "3+", cor: "bg-azul" },
  { slug: "qual-e-a-sombra", titulo: "Qual é a Sombra?", icone: "pomba", historia: "Coisas da Bíblia", idade: "3+", cor: "bg-roxo" },
  { slug: "estrelas-de-abraao", titulo: "Estrelas de Abraão", icone: "estrela", historia: "A promessa a Abraão", idade: "4+", cor: "bg-vermelho" },
  { slug: "paes-e-peixes", titulo: "Pães e Peixes", icone: "peixe", historia: "Jesus alimenta a multidão", idade: "4+", cor: "bg-amarelo text-zinc-900" },
  { slug: "qual-e-o-diferente", titulo: "Qual é o Diferente?", icone: "lupa", historia: "Olhos atentos", idade: "4+", cor: "bg-azul" },
  { slug: "harpa-de-davi", titulo: "A Harpa de Davi", icone: "harpa", historia: "Davi louva a Deus", idade: "5+", cor: "bg-roxo" },
  { slug: "caminho-para-casa", titulo: "Caminho para Casa", icone: "casa", historia: "O Senhor é meu pastor", idade: "5+", cor: "bg-vermelho" },
  { slug: "quebra-cabeca-da-arca", titulo: "Quebra-cabeça", icone: "quebraCabeca", historia: "Arca, Jonas, Belém e mais", idade: "5+", cor: "bg-amarelo text-zinc-900" },
];
