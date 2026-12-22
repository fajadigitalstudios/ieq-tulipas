/**
 * Tudo que muda de uma igreja para outra fica aqui (e na tabela `configuracoes`).
 * Para adaptar o projeto a outra igreja: troque este arquivo, as imagens em
 * public/marca e os dados do banco. O resto do código é igual.
 */
export const igreja = {
  sigla: "IEQ Tulipas",
  nome: "Igreja do Evangelho Quadrangular Tulipas",
  // Como as pessoas procuram a igreja no Google
  outrosNomes: ["IEQ Tulipas", "Tulipas IEQ", "Quadrangular Tulipas", "Igreja Quadrangular Tulipas", "Igreja Tulipas", "Igreja do Evangelho Quadrangular Jardim das Tulipas"],
  cidade: "Jundiaí - SP",
  fuso: "America/Sao_Paulo",
  denominacao: "Igreja do Evangelho Quadrangular",
  slogan: "Uma família para você pertencer.",
  marca: {
    // Logotipo oficial (símbolo | coração #PrMks). Use este como padrão.
    // Em PNG de propósito: o Next entrega em AVIF/WebP, e celular antigo (sem WebP) recebe com o fundo transparente.
    oficial: "/marca/logo-oficial.png",
    oficialBranco: "/marca/logo-oficial-branco.webp",
    logo: "/marca/logo-completo.webp",
    logoBranco: "/marca/logo-completo-branco.webp",
    simbolo: "/marca/simbolo.png",
    simboloBranco: "/marca/simbolo-branco.png",
    tulipa: "/marca/tulipa.png",
    tulipaBranco: "/marca/tulipa-branco.png",
    assinatura: "/marca/assinatura.webp",
    assinaturaBranco: "/marca/assinatura-branco.webp",
  },
  // Pastor titular: aparece na abertura do site e na página Pastores.
  pastor: {
    nome: "Pr. Markinhos Luxo",
    funcao: "Pastor da IEQ Tulipas",
    casal: "Pr. Markinhos Luxo e Pra. Milena Martins",
    fotos: [
      { src: "/pastor/pastor-sorriso.png", w: 704, h: 1100 },
      { src: "/pastor/pastor-aponta.png", w: 1049, h: 1100 },
      { src: "/pastor/pastor-fala.png", w: 1119, h: 1100 },
    ],
    fotoCasal: { src: "/pastor/casal-pastoral.png", w: 927, h: 1100 },
  },
  // Cores dos quatro quadrantes, usadas só como acento
  acentos: {
    vermelho: "#d62828",
    amarelo: "#f2b705",
    azul: "#1d4ed8",
    roxo: "#6d28d9",
  },
} as const;

export type ItemNav = { href: string; rotulo: string; icone: "inicio" | "igreja" | "assistir" | "estudar" | "perfil" };

export const navInferior: ItemNav[] = [
  { href: "/", rotulo: "Início", icone: "inicio" },
  { href: "/igreja", rotulo: "Igreja", icone: "igreja" },
  { href: "/assistir", rotulo: "Assistir", icone: "assistir" },
  { href: "/estudar", rotulo: "Estudar", icone: "estudar" },
  { href: "/perfil", rotulo: "Perfil", icone: "perfil" },
];

export const navTopo = [
  { href: "/igreja", rotulo: "Igreja" },
  { href: "/agenda", rotulo: "Agenda" },
  { href: "/assistir", rotulo: "Assistir" },
  { href: "/estudar", rotulo: "Estudar" },
  { href: "/oracoes", rotulo: "Orações" },
  { href: "/kids", rotulo: "Kids" },
  { href: "/blog", rotulo: "Blog" },
];

export const diasSemana = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
