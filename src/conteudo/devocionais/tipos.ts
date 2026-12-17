/** Temas dos planos de leitura (também usados para agrupar na página de planos). */
export type Tema = "quadrangular" | "historias" | "profecias" | "novos" | "vida";

export const TEMAS: Record<Tema, { nome: string; resumo: string }> = {
  quadrangular: { nome: "Evangelho Quadrangular", resumo: "Jesus Salva, Batiza com o Espírito Santo, Cura e Breve Voltará." },
  novos: { nome: "Para novos convertidos", resumo: "Primeiros passos na fé, com calma e sem complicação." },
  historias: { nome: "Histórias da Bíblia", resumo: "Os grandes relatos, do princípio aos apóstolos." },
  profecias: { nome: "Profecias", resumo: "O que Deus prometeu, o que já se cumpriu e o que está por vir." },
  vida: { nome: "Vida cristã", resumo: "Oração, família, paz, sabedoria e fé no dia a dia." },
};

/**
 * Uma série (plano de leitura) do devocional diário. Cada linha de `dias` é um dia:
 * passagem | título | versículo do dia | pensamento | reflexão | pergunta | pedido de oração
 */
export type SerieBruta = {
  slug: string;
  titulo: string;
  descricao: string;
  tema: Tema;
  /** Partes fixas da oração da série (a oração do dia junta estas partes ao pedido do dia). */
  adoracao: string;
  gratidao: string;
  entrega: string;
  dias: string;
};
