import type { MetadataRoute } from "next";
import { TODAS_AS_AREAS } from "@/config/areas";
import { siteUrl } from "@/lib/dados";
import { louvoresPublicados } from "@/lib/louvores";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Páginas públicas para o Google. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = await criarClienteServidor();
  const [louvores, { data: cursos }, { data: noticias }] = await Promise.all([
    louvoresPublicados(),
    db.from("cursos").select("slug").eq("status", "publicado").limit(1000),
    db.from("noticias").select("slug").eq("status", "publicado").limit(1000),
  ]);
  return [
    "",
    ...TODAS_AS_AREAS.map(([href]) => href).filter((h) => h !== "/estudar/meus-documentos"),
    ...louvores.filter((l) => l.genius_id || l.tem_cifra).map((l) => `/tocar/${l.slug}`),
    ...(cursos ?? []).map((c) => `/estudar/trilhas/curso/${c.slug}`),
    ...(noticias ?? []).map((n) => `/blog/${n.slug}`),
  ].map((caminho) => ({ url: `${siteUrl()}${caminho}` }));
}
