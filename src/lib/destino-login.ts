/** Só caminhos deste site: "//site" e "/\\site" levariam a pessoa para fora. */
export const caminhoInterno = (v: unknown) => (typeof v === "string" && /^\/(?![/\\])[^\\\s]*$/.test(v) ? v : "/");

/** Depois de entrar: volta para a página de onde a pessoa veio (ou o início) com o aviso "que bom ter você". */
export function destinoDepoisDeEntrar(v: string | null | undefined) {
  const caminho = caminhoInterno(v);
  const [base, hash] = caminho.split("#");
  return `${base}${base.includes("?") ? "&" : "?"}entrou=1${hash ? `#${hash}` : ""}`;
}
