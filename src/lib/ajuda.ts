/** Tipos de ajuda (a mesma lista do banco). */
export const TIPOS_AJUDA = { carona: "Carona", cesta: "Cesta básica", visita: "Visita", outro: "Outra ajuda" };
export const tipoAjuda = (t: string) => TIPOS_AJUDA[t as keyof typeof TIPOS_AJUDA] ?? TIPOS_AJUDA.outro;
