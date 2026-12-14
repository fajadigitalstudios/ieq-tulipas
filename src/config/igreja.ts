/**
 * Tudo que muda de uma igreja para outra fica aqui (e na tabela `configuracoes`).
 * Para adaptar o projeto a outra igreja: troque este arquivo, as imagens em
 * public/marca e os dados do banco. O resto do código é igual.
 */
export const igreja = {
  sigla: "IEQ Tulipas",
  nome: "Igreja do Evangelho Quadrangular Tulipas",
  cidade: "Jundiaí - SP",
  fuso: "America/Sao_Paulo",
  denominacao: "Igreja do Evangelho Quadrangular",
  slogan: "Uma família para você pertencer.",
  marca: {
    logo: "/marca/logo-completo.webp",
    logoBranco: "/marca/logo-completo-branco.webp",
    simbolo: "/marca/simbolo.webp",
    simboloBranco: "/marca/simbolo-branco.webp",
    tulipa: "/marca/tulipa.webp",
    tulipaBranco: "/marca/tulipa-branco.webp",
    assinatura: "/marca/assinatura.webp",
    assinaturaBranco: "/marca/assinatura-branco.webp",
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
];

export const diasSemana = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
