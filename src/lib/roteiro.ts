export type ItemRoteiro = { oque: string; quem: string; obs: string };

export const ROTEIRO_PADRAO = ["Abertura e oração", "Louvor", "Avisos e visitantes", "Oferta", "Palavra", "Oração final"];
export const LIMITE_ROTEIRO = 40;

/** Aceita só o que o roteiro tem, no tamanho certo, e pula as linhas vazias. */
export function limparRoteiro(bruto: unknown): ItemRoteiro[] {
  const curto = (x: unknown, n: number) => (typeof x === "string" ? x.trim().slice(0, n) : "");
  return (Array.isArray(bruto) ? bruto : [])
    .map((i) => ({ oque: curto(i?.oque, 80), quem: curto(i?.quem, 120), obs: curto(i?.obs, 300) }))
    .filter((i) => i.oque)
    .slice(0, LIMITE_ROTEIRO);
}

/** Mensagem pronta para o WhatsApp. */
export const textoRoteiro = (titulo: string, quando: string, itens: ItemRoteiro[]) =>
  [`*Roteiro: ${titulo}*`, quando, "", ...itens.map((i, n) => `${n + 1}. *${i.oque}*${i.quem ? `: ${i.quem}` : ""}${i.obs ? `\n${i.obs}` : ""}`), "", "Para ver no site:"].join("\n");
