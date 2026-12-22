/** Escolha do aviso de privacidade, guardada só no aparelho: "sim" (tudo) ou "nao" (só o necessário). */
const CHAVE = "aviso-privacidade";
export const EVENTO_PRIVACIDADE = "aviso-privacidade";

export function lerEscolha(): string {
  try {
    return localStorage.getItem(CHAVE) ?? "";
  } catch {
    return "nao"; // sem armazenamento não dá para lembrar: não insiste a cada página
  }
}
export const aceitouContagem = () => lerEscolha() === "sim";

export function guardarEscolha(v: "sim" | "nao" | "") {
  try {
    if (v) localStorage.setItem(CHAVE, v);
    else localStorage.removeItem(CHAVE);
    if (v !== "sim") {
      localStorage.removeItem("acesso-aparelho");
      sessionStorage.removeItem("acesso-visita");
    }
  } catch {}
  window.dispatchEvent(new Event(EVENTO_PRIVACIDADE));
}
