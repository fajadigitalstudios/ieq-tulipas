"use server";

import { entidadePorSlug } from "@/config/painel";
import { codigoInstagram, diagramarLegenda, lerPostInstagram, tituloDaLegenda } from "@/lib/instagram";
import { bancoLivre, exigirAcesso } from "@/lib/painel";

export type PostPuxado = { erro: string } | { erro?: undefined; arte: string | null; descricao: string; titulo: string };

const NAO_DEU = "O Instagram não liberou este post. Confira se o perfil é público. Se for, envie a arte e escreva a descrição nos campos abaixo: o link fica guardado.";

/** Busca o post, guarda uma cópia da arte no site (o link do Instagram vence em poucos dias) e devolve os textos prontos. */
export async function puxarInstagram(url: string): Promise<PostPuxado> {
  await exigirAcesso(entidadePorSlug("eventos")!);
  if (!codigoInstagram(url.trim())) return { erro: "Cole o link de um post, como https://www.instagram.com/p/..." };
  const post = await lerPostInstagram(url.trim());
  if (!post) return { erro: NAO_DEU };

  let arte: string | null = null;
  if (post.imagem) {
    try {
      const r = await fetch(post.imagem, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15_000) });
      const tipo = r.headers.get("content-type")?.split(";")[0] ?? "";
      const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Record<string, string>)[tipo];
      const dados = await r.arrayBuffer();
      if (r.ok && ext && dados.byteLength < 10 * 1024 * 1024) {
        const db = await bancoLivre();
        const caminho = `eventos/${crypto.randomUUID()}.${ext}`;
        const { error } = await db.storage.from("publico").upload(caminho, dados, { contentType: tipo, upsert: false, cacheControl: "31536000" });
        if (!error) arte = db.storage.from("publico").getPublicUrl(caminho).data.publicUrl;
      }
    } catch {
      // segue só com o texto
    }
  }
  if (!arte && !post.legenda) return { erro: NAO_DEU };
  return { arte, descricao: diagramarLegenda(post.legenda), titulo: tituloDaLegenda(post.legenda) };
}
