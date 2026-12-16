import type { NomeIcone } from "@/components/icone";

/** Ramos do guia de empresários. */
export const RAMOS: Record<string, { rotulo: string; icone: NomeIcone }> = {
  alimentacao: { rotulo: "Alimentação", icone: "presente" },
  beleza: { rotulo: "Beleza e estética", icone: "brilho" },
  saude: { rotulo: "Saúde e bem-estar", icone: "coracao" },
  construcao: { rotulo: "Construção e reforma", icone: "casa" },
  casa: { rotulo: "Casa e limpeza", icone: "casa" },
  automotivo: { rotulo: "Automotivo", icone: "engrenagem" },
  educacao: { rotulo: "Aulas e educação", icone: "livro" },
  tecnologia: { rotulo: "Tecnologia", icone: "celular" },
  comunicacao: { rotulo: "Comunicação e design", icone: "camera" },
  moda: { rotulo: "Moda", icone: "estrela" },
  eventos: { rotulo: "Festas e eventos", icone: "festa" },
  servicos: { rotulo: "Serviços gerais", icone: "chave" },
  juridico: { rotulo: "Jurídico", icone: "documento" },
  financeiro: { rotulo: "Contábil e financeiro", icone: "lista" },
  comercio: { rotulo: "Comércio e lojas", icone: "caixa" },
  outro: { rotulo: "Outros", icone: "mais" },
};

export const ramo = (r: string) => RAMOS[r] ?? RAMOS.outro;

export const ESTADOS_EMPRESA: Record<string, { rotulo: string; cor: string }> = {
  pendente: { rotulo: "Esperando aprovação", cor: "bg-amarelo-claro text-amarelo-escuro" },
  publicado: { rotulo: "No site", cor: "bg-azul-claro text-azul" },
  recusado: { rotulo: "Não aprovado", cor: "bg-vermelho-claro text-vermelho" },
  oculto: { rotulo: "Escondido", cor: "bg-suave text-apagado" },
};

/** Só números, com DDI 55 quando faltar. */
export function limparWhats(v: string) {
  const n = v.replace(/\D/g, "");
  if (!n) return null;
  return n.length <= 11 ? `55${n}` : n;
}

export function linkInstagram(v: string | null) {
  if (!v) return null;
  if (/^https?:\/\//.test(v)) return v;
  return `https://www.instagram.com/${v.replace(/^@/, "").replace(/\/+$/, "")}/`;
}
