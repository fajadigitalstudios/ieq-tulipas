import type { MetadataRoute } from "next";
import { TODAS_AS_AREAS } from "@/config/areas";
import { JOGOS_KIDS } from "@/components/kids/catalogo";
import { noAr } from "@/lib/mensagens";
import { montarTrilhas } from "@/lib/trilhas";
import { siteUrl } from "@/lib/dados";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Páginas públicas para o Google. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = await criarClienteServidor();
  const [{ data: cursos }, { data: noticias }, { data: grupos }, { data: eventos }, { data: mensagens }, { data: playlists }, { data: trilhas }] = await Promise.all([
    db.from("cursos").select("slug").eq("status", "publicado").limit(1000),
    db.from("noticias").select("slug").eq("status", "publicado").limit(1000),
    db.from("grupos").select("slug").eq("status", "publicado"),
    // Só o que foge dos cultos da semana, que são todos iguais
    db.from("eventos").select("slug").eq("status", "publicado").eq("visibilidade", "publico").eq("demo", false).gte("inicio", new Date().toISOString()).limit(200),
    db.from("pregacoes").select("slug").or(noAr()).limit(1000),
    db.from("playlists").select("slug").eq("status", "publicado").in("area", ["louvor", "videos"]).limit(200),
    montarTrilhas().then((data) => ({ data })),
  ]);
  return [
    "",
    "/igreja",
    "/estudar",
    "/devocional/como-estou",
    "/kids/jogos",
    "/kids/musicas",
    "/kids/desenhos",
    "/kids/professor",
    ...TODAS_AS_AREAS.map(([href]) => href).filter((h) => h !== "/estudar/meus-documentos"),
    ...(cursos ?? []).map((c) => `/estudar/trilhas/curso/${c.slug}`),
    ...(noticias ?? []).map((n) => `/blog/${n.slug}`),
    ...(grupos ?? []).map((g) => `/igreja/grupos/${g.slug}`),
    ...(eventos ?? []).map((e) => `/agenda/${e.slug}`),
    ...(mensagens ?? []).map((m) => `/assistir/${m.slug}`),
    ...(playlists ?? []).map((p) => `/assistir/playlists/${p.slug}`),
    ...(trilhas ?? []).map((t) => `/estudar/trilhas/${t.id}`),
    ...JOGOS_KIDS.map((j) => `/kids/jogos/${j.slug}`),
  ].map((caminho) => ({ url: `${siteUrl()}${caminho}` }));
}
