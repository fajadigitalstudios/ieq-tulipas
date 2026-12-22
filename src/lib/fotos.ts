import { codigoYoutube } from "@/lib/youtube";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Uma foto do feed, venha do site, de uma pasta do Google Drive ou do Instagram da igreja. */
export type FotoFeed = { id: string; url: string; largura: number | null; altura: number | null; legenda: string | null; link?: string | null; /** Quando entrou no Drive (os últimos envios aparecem primeiro). */ envio?: string | null; /** Vídeo do Drive: endereço do player (a `url` é a capa). */ player?: string };
export type AlbumFeed = { slug: string; titulo: string; data: string | null; descricao: string | null; capa: string | null; albumUrl: string | null; /** Código do vídeo do YouTube de apresentação. */ video: string | null; origem: "site" | "instagram"; demo: boolean; fotos: FotoFeed[] };

/** Tira o id da pasta de um link do Drive (drive.google.com/drive/folders/ID?usp=...). */
export function idPastaDrive(url: string | null | undefined) {
  return url?.match(/folders\/([\w-]{10,})/)?.[1] ?? url?.match(/[?&]id=([\w-]{10,})/)?.[1] ?? null;
}

// shortcut: só as 200 fotos mais novas de cada pasta, paginar quando alguém pedir as antigas
/** Fotos e vídeos de uma pasta pública do Google Drive. Precisa de GOOGLE_DRIVE_API_KEY no servidor; sem a chave, devolve vazio. */
export async function fotosDoDrive(pastaUrl: string | null | undefined): Promise<FotoFeed[]> {
  const chave = process.env.GOOGLE_DRIVE_API_KEY;
  const pasta = idPastaDrive(pastaUrl);
  if (!chave || !pasta) return [];
  const q = encodeURIComponent(`'${pasta}' in parents and (mimeType contains 'image/' or mimeType contains 'video/') and trashed = false`);
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=createdTime%20desc&pageSize=200&fields=files(id,mimeType,createdTime,videoMediaMetadata(width,height),imageMediaMetadata(width,height))&key=${chave}`;
  try {
    const r = await fetch(url, { next: { revalidate: 300 } }); // 5 min: foto apagada no Drive sai logo do site
    if (!r.ok) {
      console.error("Google Drive respondeu", r.status);
      return [];
    }
    const j = (await r.json()) as { files?: { id: string; mimeType: string; createdTime: string; videoMediaMetadata?: { width?: number; height?: number }; imageMediaMetadata?: { width?: number; height?: number } }[] };
    return (j.files ?? []).map((f) => ({
      id: `drive-${f.id}`,
      url: `https://lh3.googleusercontent.com/d/${f.id}=w1440`,
      largura: (f.imageMediaMetadata ?? f.videoMediaMetadata)?.width ?? null,
      altura: (f.imageMediaMetadata ?? f.videoMediaMetadata)?.height ?? null,
      legenda: null,
      envio: f.createdTime,
      player: f.mimeType.startsWith("video/") ? `https://drive.google.com/file/d/${f.id}/preview` : undefined,
    }));
  } catch {
    return [];
  }
}

/** Últimas fotos do Instagram da igreja. Precisa de INSTAGRAM_ACCESS_TOKEN (conta profissional); sem ele, devolve vazio. */
export async function fotosDoInstagram(): Promise<FotoFeed[]> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return [];
  try {
    const r = await fetch(`https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=48&access_token=${token}`, { next: { revalidate: 1800 } });
    if (!r.ok) return [];
    const j = (await r.json()) as { data?: { id: string; caption?: string; media_type: string; media_url?: string; thumbnail_url?: string; permalink: string }[] };
    return (j.data ?? [])
      .map((m) => ({ id: `ig-${m.id}`, url: (m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url) ?? "", largura: null, altura: null, legenda: m.caption?.slice(0, 400) ?? null, link: m.permalink }))
      .filter((f) => f.url);
  } catch {
    return [];
  }
}

/** Todos os álbuns publicados com as fotos (site + Drive), e por último o Instagram como um "destaque" à parte. */
export async function lerFeedFotos(): Promise<AlbumFeed[]> {
  const supabase = await criarClienteServidor();
  const { data } = await supabase
    .from("galerias")
    .select("slug, titulo, descricao, data, capa_url, album_url, drive_pasta_url, video_url, demo, galeria_fotos(id, url, largura, altura, legenda, ordem)")
    .eq("status", "publicado")
    .order("data", { ascending: false, nullsFirst: false })
    .order("ordem", { referencedTable: "galeria_fotos" })
    .limit(80);

  const [albuns, insta] = await Promise.all([
    Promise.all(
      (data ?? []).map(async (a): Promise<AlbumFeed> => {
        const drive = await fotosDoDrive(a.drive_pasta_url);
        const fotos: FotoFeed[] = [...drive, ...a.galeria_fotos.map((f) => ({ id: f.id, url: f.url, largura: f.largura, altura: f.altura, legenda: f.legenda }))];
        return { slug: a.slug, titulo: a.titulo, data: a.data, descricao: a.descricao, capa: a.capa_url ?? fotos[0]?.url ?? null, albumUrl: a.album_url, video: a.video_url ? codigoYoutube(a.video_url) : null, origem: "site", demo: a.demo, fotos };
      }),
    ),
    fotosDoInstagram(),
  ]);
  const novidade = (a: AlbumFeed) => a.fotos.find((f) => f.envio)?.envio ?? a.data ?? "";
  const lista = albuns.filter((a) => a.fotos.length || a.video).sort((a, b) => novidade(b).localeCompare(novidade(a)));
  if (insta.length) lista.push({ slug: "instagram", titulo: "Instagram", data: null, descricao: "Direto do Instagram da igreja", capa: insta[0].url, albumUrl: null, video: null, origem: "instagram", demo: false, fotos: insta });
  return lista;
}

export type QuadroFoto = { id: string; href: string; img: string; titulo: string; video: boolean };

/** Os quadros da página inicial: dos álbuns mais novos, o vídeo e até 3 fotos de cada um. */
export const quadrosDosAlbuns = (albuns: AlbumFeed[]): QuadroFoto[] =>
  albuns.flatMap((a) => {
    const href = `/fotos?album=${a.slug}`;
    return [
      ...(a.video ? [{ id: `video-${a.slug}`, href, img: `https://i.ytimg.com/vi/${a.video}/mqdefault.jpg`, titulo: a.titulo, video: true }] : []),
      ...a.fotos.slice(0, 3).map((f) => ({ id: f.id, href, img: f.url, titulo: a.titulo, video: !!f.player })),
    ];
  });
