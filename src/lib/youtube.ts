/** Acha o código do vídeo em qualquer formato de link do YouTube (ou o código puro). */
export function codigoYoutube(texto: string): string | null {
  const t = texto.trim();
  if (/^[\w-]{11}$/.test(t)) return t;
  try {
    const u = new URL(t.startsWith("http") ? t : `https://${t}`);
    if (!/(^|\.)youtube\.com$|(^|\.)youtube-nocookie\.com$|^youtu\.be$/.test(u.hostname)) return null;
    if (u.hostname === "youtu.be") return u.pathname.slice(1, 12) || null;
    const v = u.searchParams.get("v");
    if (v) return v.slice(0, 11);
    const m = u.pathname.match(/\/(?:shorts|embed|live|v)\/([\w-]{11})/);
    return m?.[1] ?? null;
  } catch {
    return null;
  }
}

/** Campos de vídeo do painel: aceita o link colado e completa o resto. Sem o midia_url a mensagem não aparece no site. */
export function completarVideo(d: Record<string, unknown>): string | null {
  const id = String(d.midia_id ?? "").trim();
  if (!id || (d.midia_provedor && d.midia_provedor !== "youtube")) return null;
  const v = codigoYoutube(id);
  if (!v || !/^[\w-]{11}$/.test(v)) return "Não reconheci o link do YouTube. Copie de novo pelo botão Compartilhar do vídeo.";
  Object.assign(d, { midia_provedor: "youtube", midia_id: v, midia_url: `https://www.youtube.com/watch?v=${v}` });
  return null;
}

/** Nome e canal do vídeo direto do YouTube (sem chave de API). */
export async function dadosDoVideo(id: string): Promise<{ titulo: string; canal: string | null } | null> {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    const j = (await r.json()) as { title?: string; author_name?: string };
    return j.title ? { titulo: j.title, canal: j.author_name ?? null } : null;
  } catch {
    return null;
  }
}

/** Acha o código da playlist num link do YouTube (playlist?list=... ou watch?v=...&list=...). */
export function codigoPlaylistYoutube(texto: string): string | null {
  try {
    const t = texto.trim();
    const u = new URL(/^https?:/.test(t) ? t : `https://${t}`);
    if (!/(^|\.)youtube\.com$|^youtu\.be$/.test(u.hostname)) return null;
    const l = u.searchParams.get("list");
    return l && /^[\w-]{10,64}$/.test(l) ? l : null;
  } catch {
    return null;
  }
}

export type VideoDaLista = { id: string; titulo: string; canal: string | null; seg: number | null };
type No = Record<string, unknown>;
const pega = (o: unknown, ...chaves: (string | number)[]): unknown => chaves.reduce<unknown>((x, k) => (x && typeof x === "object" ? (x as No)[k] : undefined), o);
const segundos = (t: unknown) => (typeof t === "string" && /^\d+(:\d\d){1,2}$/.test(t) ? t.split(":").reduce((s, n) => s * 60 + Number(n), 0) : null);

/** Lê o nome e os vídeos de uma playlist pública do YouTube (até 100), sem chave de API. */
export async function lerPlaylistYoutube(id: string): Promise<{ titulo: string | null; videos: VideoDaLista[]; parcial: boolean }> {
  const videos: VideoDaLista[] = [];
  let titulo: string | null = null;
  let soFeed = false;
  try {
    const r = await fetch(`https://www.youtube.com/playlist?list=${id}&hl=pt-BR`, {
      headers: { "Accept-Language": "pt-BR,pt;q=0.9", "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36", Cookie: "SOCS=CAI" },
      signal: AbortSignal.timeout(12000),
    });
    const dados = JSON.parse((await r.text()).match(/ytInitialData\s*=\s*(\{[\s\S]*?\});<\/script>/)?.[1] ?? "null");
    const nome = pega(dados, "metadata", "playlistMetadataRenderer", "title");
    titulo = typeof nome === "string" ? nome : null;
    const andar = (o: unknown) => {
      if (!o || typeof o !== "object") return;
      const n = o as No;
      const novo = n.lockupViewModel as No | undefined;
      const antigo = n.playlistVideoRenderer as No | undefined;
      if (novo && novo.contentType === "LOCKUP_CONTENT_TYPE_VIDEO") {
        const meta = pega(novo, "metadata", "lockupMetadataViewModel");
        const t = pega(meta, "title", "content");
        const canal = pega(meta, "metadata", "contentMetadataViewModel", "metadataRows", 0, "metadataParts", 0, "text", "content");
        const tempo = JSON.stringify(novo.contentImage ?? "").match(/"text":"(\d+(?::\d\d){1,2})"/)?.[1];
        if (typeof t === "string") videos.push({ id: String(novo.contentId), titulo: t, canal: typeof canal === "string" ? canal : null, seg: segundos(tempo) });
      } else if (antigo?.videoId) {
        const t = pega(antigo, "title", "runs", 0, "text");
        const canal = pega(antigo, "shortBylineText", "runs", 0, "text");
        if (typeof t === "string") videos.push({ id: String(antigo.videoId), titulo: t, canal: typeof canal === "string" ? canal : null, seg: Number(antigo.lengthSeconds) || null });
      } else Object.values(n).forEach(andar);
    };
    andar(dados);
  } catch {
    // Cai no plano B abaixo
  }
  if (!videos.length) {
    // Plano B: o feed oficial da playlist (só os 15 primeiros)
    soFeed = true;
    titulo = null;
    try {
      const x = await (await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${id}`, { signal: AbortSignal.timeout(8000) })).text();
      const texto = (s?: string) => (s ?? "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
      titulo ??= texto(x.match(/<title>([^<]*)<\/title>/)?.[1]) || null;
      for (const e of x.split("<entry>").slice(1)) {
        const v = e.match(/<yt:videoId>([\w-]{11})</)?.[1];
        if (v) videos.push({ id: v, titulo: texto(e.match(/<title>([^<]*)</)?.[1]) || "Vídeo", canal: texto(e.match(/<name>([^<]*)</)?.[1]) || null, seg: null });
      }
    } catch {
      // Sem internet ou playlist privada
    }
  }
  const vistos = new Set<string>();
  const unicos = videos.filter((v) => /^[\w-]{11}$/.test(v.id) && !vistos.has(v.id) && vistos.add(v.id)).slice(0, 100);
  // Nos limites (15 do feed, 100 da página) pode haver mais vídeos na playlist
  return { titulo, videos: unicos, parcial: soFeed ? unicos.length >= 15 : videos.length >= 100 };
}

/** Miniatura do vídeo. Fica aqui, e não no player, porque páginas do servidor também usam. */
export const capaYoutube = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
