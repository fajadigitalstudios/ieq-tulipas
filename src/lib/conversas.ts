import type { NomeIcone } from "@/components/icone";

/** Tipos de conversa da linha privada. Ajuda e missões só os pastores (super admin) leem. */
export const TIPOS_CONVERSA: Record<string, { rotulo: string; texto: string; icone: NomeIcone; cor: string; soPastores: boolean }> = {
  mensagem: { rotulo: "Mensagem", texto: "Falar com a igreja, tirar uma dúvida", icone: "envelope", cor: "bg-azul-claro text-azul", soPastores: false },
  solicitacao: { rotulo: "Solicitação", texto: "Declaração, batismo, casamento, visita, apresentação de criança", icone: "documento", cor: "bg-amarelo-claro text-amarelo-escuro", soPastores: false },
  ajuda: { rotulo: "Pedido de ajuda", texto: "Passando por um momento difícil? Os pastores leem em sigilo", icone: "maos", cor: "bg-vermelho-claro text-vermelho", soPastores: true },
  missoes: { rotulo: "Missões", texto: "Ajuda social, cesta básica, apoio a missionários ou quero ajudar", icone: "globo", cor: "bg-roxo-claro text-roxo", soPastores: true },
};

export const ESTADOS_CONVERSA: Record<string, string> = { aberta: "Esperando resposta", respondida: "Respondida", encerrada: "Encerrada" };

export const tipoConversa = (t: string) => TIPOS_CONVERSA[t] ?? TIPOS_CONVERSA.mensagem;

export const quandoConversa = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date(iso));
