"use server";

import { entidadePorSlug } from "@/config/painel";
import { codigoInstagram, diagramarLegenda, lerPostInstagram } from "@/lib/instagram";
import { exigirAcesso } from "@/lib/painel";

export type PostPuxado = { erro: string } | { erro?: undefined; imagens: string[]; legenda: string; descricao: string; postadoEm: string | null };

/** Lê o post. Nada é gravado aqui: a arte escolhida é copiada para o site quando a pessoa salva o evento. */
export async function puxarInstagram(url: string): Promise<PostPuxado> {
  await exigirAcesso(entidadePorSlug("eventos")!);
  if (!codigoInstagram(url.trim())) return { erro: "Esse não é o link de um post. No Instagram, abra o post, toque no aviãozinho e em “Copiar link”." };
  const post = await lerPostInstagram(url.trim());
  if (!post) return { erro: "O Instagram não liberou este post. Confira se o perfil é público. Se for, preencha os campos abaixo." };
  return { imagens: post.imagens, legenda: post.legenda, descricao: diagramarLegenda(post.legenda), postadoEm: post.postadoEm };
}
