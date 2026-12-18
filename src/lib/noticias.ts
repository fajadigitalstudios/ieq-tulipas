/** Blog / notícias da igreja: categorias, cores e utilidades. */
export const CATEGORIAS_NOTICIA: [id: string, nome: string, cor: string][] = [
  ["igreja", "Igreja", "text-vermelho"],
  ["cultos", "Cultos e eventos", "text-azul"],
  ["ministerios", "Ministérios", "text-roxo"],
  ["missoes", "Missões e ação social", "text-amarelo-escuro"],
  ["familia", "Família", "text-vermelho"],
  ["jovens", "Jovens", "text-azul"],
  ["kids", "Kids", "text-roxo"],
  ["estudos", "Estudos e Trilhas", "text-amarelo-escuro"],
  ["testemunhos", "Testemunhos", "text-vermelho"],
];
export const categoriaNoticia = (id: string) => CATEGORIAS_NOTICIA.find(([c]) => c === id) ?? ["igreja", "Igreja", "text-vermelho"];

export type NoticiaResumo = {
  slug: string;
  titulo: string;
  linha_fina: string | null;
  capa_url: string | null;
  categoria: string;
  destaque: boolean;
  publicado_em: string | null;
  autor_nome: string | null;
  corpo?: string;
};
export const COLUNAS_RESUMO = "slug, titulo, linha_fina, capa_url, categoria, destaque, publicado_em, autor_nome";

export const dataNoticia = (iso: string | null, longa = false) =>
  iso
    ? new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: longa ? "long" : "2-digit", year: "numeric", ...(longa ? { hour: "2-digit", minute: "2-digit" } : {}) }).format(new Date(iso))
    : "";

export const minutosDeLeitura = (texto: string) => Math.max(1, Math.round(texto.split(/\s+/).length / 200));

export const slugNoticia = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 70) || "noticia";
