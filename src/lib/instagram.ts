/**
 * Lê a arte e a legenda de um post público do Instagram, pela página de incorporação ("embed") que ele oferece.
 * Não usa chave nem login. O Instagram pode recusar a leitura: quem chama precisa tratar o null.
 */
export const codigoInstagram = (url: string) => url.match(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([\w-]{5,40})/)?.[1] ?? null;

const desescapar = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");

/** Só imagens hospedadas pelo próprio Instagram. */
function enderecoSeguro(bruto: string | undefined) {
  if (!bruto) return null;
  try {
    const u = new URL(desescapar(bruto));
    return u.protocol === "https:" && /(^|\.)(cdninstagram\.com|fbcdn\.net)$/.test(u.hostname) ? u.href : null;
  } catch {
    return null;
  }
}

const pegar = async (url: string) => {
  const r = await fetch(url, { headers: { "Accept-Language": "pt-BR,pt;q=0.9" }, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  return r.ok ? r.text() : "";
};

export async function lerPostInstagram(url: string): Promise<{ imagem: string | null; legenda: string } | null> {
  const codigo = codigoInstagram(url);
  if (!codigo) return null;
  try {
    const html = await pegar(`https://www.instagram.com/p/${codigo}/embed/captioned/`);
    const tag = html.match(/<img[^>]*class="[^"]*EmbeddedMediaImage[^"]*"[^>]*>/)?.[0] ?? "";
    // A maior versão da lista; sem lista, a principal
    const maior = (tag.match(/srcset="([^"]+)"/)?.[1] ?? "")
      .split(/,(?=https:)/)
      .map((p) => p.trim().split(/\s+/))
      .sort((a, b) => parseInt(b[1] ?? "0") - parseInt(a[1] ?? "0"))[0]?.[0];
    let imagem = enderecoSeguro(maior) ?? enderecoSeguro(tag.match(/\ssrc="([^"]+)"/)?.[1]);
    const bloco = html.match(/<div class="Caption">([\s\S]*?)(?:<div class="CaptionComments"|<\/div>)/)?.[1] ?? "";
    const legenda = desescapar(
      bloco
        .replace(/<a class="CaptionUsername"[\s\S]*?<\/a>/, "")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<[^>]+>/g, ""),
    ).trim();
    // Reels e alguns carrosséis não trazem a imagem no embed: usa a capa da página do post
    if (!imagem) imagem = enderecoSeguro((await pegar(`https://www.instagram.com/p/${codigo}/`)).match(/property="og:image" content="([^"]+)"/)?.[1]);
    return imagem || legenda ? { imagem, legenda } : null;
  } catch {
    return null;
  }
}

const COMECA_COM_EMOJI = /^\p{Extended_Pictographic}\uFE0F?\s*/u;

/** Arruma a legenda para o site: tira hashtags e pontinhos, separa parágrafos e transforma linhas com emoji em lista. */
export function diagramarLegenda(legenda: string) {
  const linhas = legenda
    .split("\n")
    .map((l) => l.replace(/(?:\s*#[\p{L}\p{N}_]+)+\s*$/u, "").trim())
    .map((l) => (/^[.\-_•·⠀\s]*$/.test(l) ? "" : l));
  const saida: string[] = [];
  linhas.forEach((l, i) => {
    if (!l) return;
    const ehItem = (x?: string) => !!x && (COMECA_COM_EMOJI.test(x) || /^[-•*]\s+/.test(x));
    const item = ehItem(l) && (ehItem(linhas[i - 1]) || ehItem(linhas[i + 1]));
    const anterior = saida.at(-1);
    saida.push(`${anterior && !(item && anterior.trimStart().startsWith("- ")) ? "\n" : ""}${item ? `- ${l.replace(/^[-•*]\s+/, "")}` : l.replace(/^#+\s*/, "")}`);
  });
  return saida.join("\n").slice(0, 5000);
}

/** Primeira linha da legenda, sem emojis, quando serve de título. */
export function tituloDaLegenda(legenda: string) {
  const t = (legenda.split("\n").find((l) => l.trim()) ?? "").replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").replace(/#[\p{L}\p{N}_]+/gu, "").replace(/\s+/g, " ").trim();
  return t.length >= 4 && t.length <= 70 ? t : "";
}
