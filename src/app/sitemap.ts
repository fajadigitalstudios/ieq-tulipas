import type { MetadataRoute } from "next";
import { TODAS_AS_AREAS } from "@/config/areas";
import { JOGOS_ADULTOS } from "@/components/jogos-adultos/catalogo";
import { JOGOS_KIDS } from "@/components/kids/catalogo";
import { AULAS_KIDS } from "@/config/aulas-kids";
import { BIBLIOTECA } from "@/conteudo/biblioteca";
import { PLANOS } from "@/conteudo/devocionais";
import { SENTIMENTOS } from "@/conteudo/sentimentos";
import { LIVROS } from "@/lib/biblia";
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
    db.from("eventos").select("slug").eq("status", "publicado").eq("visibilidade", "publico").eq("demo", false).not("slug", "like", "culto-2%").gte("inicio", new Date().toISOString()).limit(200),
    db.from("pregacoes").select("slug").or(noAr()).limit(1000),
    // Playlist sem música fica fora
    db.from("playlists").select("slug, playlist_itens!inner(id)").eq("status", "publicado").in("area", ["louvor", "videos"]).limit(1, { referencedTable: "playlist_itens" }).limit(200),
    montarTrilhas().then((data) => ({ data })),
  ]);
  return [
    "",
    "/igreja",
    "/estudar",
    "/devocional/como-fazer",
    "/devocional/como-estou",
    ...SENTIMENTOS.map((s) => `/devocional/como-estou/${s.slug}`),
    ...BIBLIOTECA.map((p) => `/estudar/planos/b/${p.id}`),
    ...PLANOS.map((p) => `/estudar/planos/tema/${p.slug}`),
    "/lembretes",
    "/downloads/projeto-de-vida",
    "/estudar/jogos/game-show",
    "/estudar/jogos/karaoke",
    ...JOGOS_ADULTOS.map((j) => `/estudar/jogos/${j.slug}`),
    ...LIVROS.map((l) => `/estudar/biblia/${l.slug}`),
    "/kids/jogos",
    "/kids/musicas",
    "/kids/desenhos",
    "/kids/professor",
    ...AULAS_KIDS.map((a) => `/kids/professor/${a.slug}`),
    ...TODAS_AS_AREAS.map(([href]) => href).filter((h) => h !== "/estudar/meus-documentos"),
    ...(cursos ?? []).map((c) => `/estudar/trilhas/curso/${c.slug}`),
    ...(noticias ?? []).map((n) => `/blog/${n.slug}`),
    ...(grupos ?? []).map((g) => `/igreja/grupos/${g.slug}`),
    ...(eventos ?? []).map((e) => `/agenda/${e.slug}`),
    ...(mensagens ?? []).map((m) => `/assistir/${m.slug}`),
    ...(playlists ?? []).map((p) => `/assistir/playlists/${p.slug}`),
    ...(trilhas ?? []).flatMap((t) => [`/estudar/trilhas/${t.id}`, ...t.subgrupos.map((s) => `/estudar/trilhas/${t.id}/${s.id}`)]),
    ...JOGOS_KIDS.map((j) => `/kids/jogos/${j.slug}`),
  ].map((caminho) => ({ url: `${siteUrl()}${caminho}` }));
}
