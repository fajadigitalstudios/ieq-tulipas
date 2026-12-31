import { calarNovidades, chaveAvisos, desligarAparelho, ligarAparelho } from "@/lib/acoes/lembretes";
import { lerSino } from "@/lib/sino";

/** Avisos na tela deste aparelho. Só no navegador. */
export const temAviso = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
export const noIphone = () => /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
export function avisosLigados() {
  try {
    return temAviso() && Notification.permission === "granted" && localStorage.getItem("avisos-ligados") === "1";
  } catch {
    return false;
  }
}

/** Leva para os avisos na tela o que a pessoa desligou no sininho. Sem avisos ligados, não há o que mudar. */
export async function levarCalados(calados: string[]) {
  if (!avisosLigados()) return;
  const s = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
  if (s) await calarNovidades(s.endpoint, calados);
}

/** Guarda (ou renova) o endereço deste aparelho na igreja. */
export async function registrarAparelho() {
  await navigator.serviceWorker.register("/sw.js");
  const reg = await navigator.serviceWorker.ready;
  let s = await reg.pushManager.getSubscription();
  if (!s) {
    const chave = await chaveAvisos();
    if (!chave) throw new Error("sem chave");
    s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chave });
  }
  const k = s.toJSON().keys;
  if (!k || !(await ligarAparelho(s.endpoint, k.p256dh, k.auth))) throw new Error("não guardou");
  const { calados } = lerSino();
  if (calados.length) await calarNovidades(s.endpoint, calados);
  return reg;
}

/** Pede a permissão e liga. Devolve o recado de erro, ou null se deu certo. Chame direto do toque: o iPhone exige. */
export async function ligarAvisos(): Promise<string | null> {
  try {
    if ((await Notification.requestPermission()) !== "granted") return "O celular não deixou. Libere os avisos deste site nas configurações do navegador.";
    const reg = await registrarAparelho();
    localStorage.setItem("avisos-ligados", "1");
    await reg.showNotification("Tudo certo!", { body: "É assim que os avisos da igreja vão aparecer.", icon: "/marca/icone-app-512.png", data: "/lembretes" });
    return null;
  } catch {
    return "Não consegui ligar os avisos. Confira a internet e tente de novo.";
  }
}

export async function desligarAvisos(): Promise<string | null> {
  try {
    const s = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
    if (s) {
      await desligarAparelho(s.endpoint);
      await s.unsubscribe();
    }
    localStorage.removeItem("avisos-ligados");
    return null;
  } catch {
    return "Não consegui desligar. Tente de novo.";
  }
}
