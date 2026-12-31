import type { NomeIcone } from "@/components/icone";

/** Tipos de conversa da linha privada. "leem" é o que o banco garante: quem abre cada tipo. */
export const TIPOS_CONVERSA: Record<string, { rotulo: string; texto: string; icone: NomeIcone; cor: string; leem: string; secretaria?: boolean }> = {
  lider: { rotulo: "Falar com o líder", texto: "Do seu grupo, ministério ou célula", icone: "pessoas", cor: "bg-roxo-claro text-roxo", leem: "o líder do grupo e os pastores" },
  pastor: { rotulo: "Falar com o pastor", texto: "Marcar uma conversa, uma visita ou um conselho", icone: "usuario", cor: "bg-amarelo-claro text-amarelo-escuro", leem: "os pastores" },
  mensagem: { rotulo: "Mensagem", texto: "Falar com a igreja, tirar uma dúvida", icone: "envelope", cor: "bg-azul-claro text-azul", leem: "a secretaria e os pastores", secretaria: true },
  solicitacao: { rotulo: "Solicitação", texto: "Declaração, batismo, casamento, visita, apresentação de criança", icone: "documento", cor: "bg-azul-claro text-azul", leem: "a secretaria e os pastores", secretaria: true },
  ajuda: { rotulo: "Pedido de ajuda", texto: "Passando por um momento difícil? Os pastores leem em sigilo", icone: "maos", cor: "bg-vermelho-claro text-vermelho", leem: "os pastores" },
  missoes: { rotulo: "Missões", texto: "Ajuda social, cesta básica, apoio a missionários ou quero ajudar", icone: "globo", cor: "bg-roxo-claro text-roxo", leem: "os pastores" },
};

export const ESTADOS_CONVERSA: Record<string, string> = { aberta: "Esperando resposta", respondida: "Respondida", encerrada: "Encerrada" };

export const tipoConversa = (t: string) => TIPOS_CONVERSA[t] ?? TIPOS_CONVERSA.mensagem;

export const quandoConversa = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(iso));
