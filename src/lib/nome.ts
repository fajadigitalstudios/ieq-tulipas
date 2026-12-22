/** Nome e pelo menos um sobrenome, para o campo do formulário (atributo pattern). */
export const NOME_COMPLETO = "\\s*\\S{2,}(\\s+\\S+)*\\s+\\S{2,}\\s*";

/** Nome e pelo menos um sobrenome de verdade: "Maria", "Maria S" e "Maria da" não valem. */
export function nomeCompleto(v: string | null | undefined) {
  const partes = (v ?? "").trim().split(/\s+/).filter((p) => /\p{L}.*\p{L}/u.test(p) && !/^(de|da|do|das|dos)$/i.test(p));
  return partes.length >= 2;
}
