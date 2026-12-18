import type { NomeIcone } from "@/components/icone";

/** Áreas dos cursos para a comunidade (cada uma vira um subgrupo do Espaço Cidadania e um link no rodapé). */
export const AREAS_COMUNIDADE: { id: string; titulo: string; texto: string; icone: NomeIcone; categorias: string[] }[] = [
  { id: "saude", titulo: "Saúde", texto: "Primeiros socorros e cuidado com a vida", icone: "coracao", categorias: ["saude"] },
  { id: "linguas", titulo: "Línguas", texto: "Inglês, francês e outros idiomas", icone: "globo", categorias: ["ingles", "frances", "idiomas"] },
  { id: "capacitacao", titulo: "Capacitação profissional", texto: "Para o trabalho e para empreender", icone: "medalha", categorias: ["trabalho", "informatica", "photoshop", "criatividade"] },
  { id: "cidadania", titulo: "Cidadania", texto: "Direitos, deveres e vida prática", icone: "documento", categorias: ["cidadania", "vida_pratica"] },
  { id: "financeiro", titulo: "Financeiro", texto: "Organizar o dinheiro e sair das dívidas", icone: "estrela", categorias: ["financas"] },
  { id: "tecnologia", titulo: "Tecnologia e inclusão digital", texto: "Celular, internet e computador sem medo", icone: "celular", categorias: ["inclusao_digital"] },
];

export const areaDoCurso = (categoria: string | null | undefined) =>
  AREAS_COMUNIDADE.find((a) => a.categorias.includes(categoria ?? "")) ?? AREAS_COMUNIDADE[AREAS_COMUNIDADE.length - 1];
