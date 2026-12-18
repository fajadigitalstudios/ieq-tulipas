/**
 * Lê as imagens e a legenda de um post público do Instagram, pelas páginas públicas que ele oferece.
 * Não usa chave nem login. O Instagram pode recusar a leitura: quem chama precisa tratar o null.
 */
export const codigoInstagram = (url: string) => url.match(/^(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([\w-]{5,40})/)?.[1] ?? null;

const desescapar = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");

/** Devolve o endereço só se for uma imagem hospedada pelo próprio Instagram. */
export function imagemDoInstagram(bruto: string | null | undefined) {
  if (!bruto) return null;
  try {
    const u = new URL(bruto);
    return u.protocol === "https:" && !u.port && !u.username && /(^|\.)(cdninstagram\.com|fbcdn\.net)$/.test(u.hostname) ? u.href : null;
  } catch {
    return null;
  }
}

/** Baixa uma imagem do Instagram (servidor). */
export async function baixarImagemInstagram(url: string) {
  const segura = imagemDoInstagram(url);
  if (!segura) return null;
  try {
    const r = await fetch(segura, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15_000) });
    const tipo = r.headers.get("content-type")?.split(";")[0] ?? "";
    const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Record<string, string>)[tipo];
    if (!r.ok || !ext) return null;
    const dados = await r.arrayBuffer();
    return dados.byteLength < 10 * 1024 * 1024 ? { dados, tipo, ext } : null;
  } catch {
    return null;
  }
}

const pegar = async (url: string) => {
  try {
    const r = await fetch(url, { headers: { "Accept-Language": "pt-BR,pt;q=0.9" }, cache: "no-store", signal: AbortSignal.timeout(12_000) });
    return r.ok ? await r.text() : "";
  } catch {
    return "";
  }
};

const MESES_EN = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

export type PostInstagram = { imagens: string[]; legenda: string; postadoEm: string | null };

export async function lerPostInstagram(url: string): Promise<PostInstagram | null> {
  const codigo = codigoInstagram(url);
  if (!codigo) return null;
  // As duas páginas se completam: num link de carrossel o "embed" pode vir sem legenda, e a página do post a traz.
  const [embed, pagina] = await Promise.all([pegar(`https://www.instagram.com/p/${codigo}/embed/captioned/`), pegar(`https://www.instagram.com/p/${codigo}/`)]);
  const meta = (p: string) => desescapar(pagina.match(new RegExp(`<meta property="og:${p}" content="([^"]*)"`))?.[1] ?? "");

  // Imagens: a principal na maior versão e, se for carrossel, as outras
  const tag = embed.match(/<img[^>]*class="[^"]*EmbeddedMediaImage[^"]*"[^>]*>/)?.[0] ?? "";
  const maior = (tag.match(/srcset="([^"]+)"/)?.[1] ?? "")
    .split(/,(?=https:)/)
    .map((p) => p.trim().split(/\s+/))
    .sort((a, b) => parseInt(b[1] ?? "0") - parseInt(a[1] ?? "0"))[0]?.[0];
  const inicioLista = embed.indexOf("edge_sidecar_to_children");
  const carrossel =
    inicioLista < 0
      ? []
      : [...embed.slice(inicioLista).matchAll(/display_url\\*":\s*\\*"(https:.*?)\\*"[,}]/g)].map((m) => imagemDoInstagram(m[1].replace(/\\+u0026/g, "&").replace(/\\+\//g, "/")));
  const principal = imagemDoInstagram(desescapar(maior ?? "")) ?? imagemDoInstagram(desescapar(tag.match(/\ssrc="([^"]+)"/)?.[1] ?? "")) ?? imagemDoInstagram(meta("image"));
  const listaCarrossel = carrossel.filter((x): x is string => !!x);
  const imagens = [...new Set(listaCarrossel.length ? listaCarrossel : principal ? [principal] : [])].slice(0, 10);

  const bloco = embed.match(/<div class="Caption">([\s\S]*?)(?:<div class="CaptionComments"|<\/div>)/)?.[1] ?? "";
  const doEmbed = desescapar(
    bloco
      .replace(/<a class="CaptionUsername"[\s\S]*?<\/a>/, "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, ""),
  ).trim();
  const descricaoMeta = meta("description");
  const daPagina = (meta("title").match(/: "([\s\S]*)"\s*$/)?.[1] ?? descricaoMeta.match(/: "([\s\S]*)"\.?\s*$/)?.[1] ?? "").trim();
  const legenda = doEmbed || daPagina;

  // "... no December 16, 2026: ..."
  const d = descricaoMeta.match(/\b([A-Z][a-z]+) (\d{1,2}), (20\d\d)\b/);
  const mes = d ? MESES_EN.indexOf(d[1].toLowerCase()) + 1 : 0;
  const postadoEm = d && mes ? `${d[3]}-${String(mes).padStart(2, "0")}-${d[2].padStart(2, "0")}` : null;

  return imagens.length || legenda ? { imagens, legenda, postadoEm } : null;
}

const COMECA_COM_EMOJI = /^\p{Extended_Pictographic}\uFE0F?\s*/u;

/** Arruma a legenda para o site: tira hashtags e pontinhos, separa parágrafos e transforma linhas com emoji em lista. */
export function diagramarLegenda(legenda: string) {
  const linhas = legenda
    .split("\n")
    .map((l) => l.replace(/(?:\s*#[\p{L}\p{N}_]+[\p{Extended_Pictographic}\uFE0F\u200D]*)+\s*$/u, "").trim())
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

/** Um título para o evento: o assunto conhecido ou a primeira linha da legenda, sem emojis. */
export function tituloDoPost(legenda: string) {
  const t = legenda.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const assunto = (
    [
      [/santa ?ceia/, "Culto de Santa Ceia"],
      [/culto (?:da|de) virada|reveillon/, "Culto da virada"],
      [/natal/, "Culto especial de Natal"],
      [/altar da resposta/, "Altar da Resposta"],
      [/batismo/, "Batismo"],
      [/vigilia/, "Vigília"],
    ] as [RegExp, string][]
  ).find(([r]) => r.test(t))?.[1];
  if (assunto) return assunto;
  const linha = (legenda.split("\n").find((l) => l.trim()) ?? "").replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").replace(/#[\p{L}\p{N}_]+/gu, "").replace(/\s+/g, " ").trim();
  return linha.length >= 4 && linha.length <= 70 ? linha : "";
}
