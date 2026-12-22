import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Acordes } from "@/components/acordes";
import { LetraGenius } from "@/components/letra-genius";
import { VisorCifra } from "@/components/visor-cifra";
import { Container } from "@/components/ui";

const buscar = async (slug: string) => {
  const db = await criarClienteServidor();
  const { data } = await db.from("louvores").select("titulo, artista, youtube_id, tom, cifra, autorizacao, genius_id, ordem").eq("slug", slug).eq("status", "publicado").maybeSingle();
  return data;
};

export async function generateMetadata({ params }: PageProps<"/tocar/[slug]">): Promise<Metadata> {
  const l = await buscar((await params).slug);
  return { title: l ? `${l.titulo}, letra e acordes` : "Letra" };
}

/** Um louvor: letra com cifra quando a igreja tem autorização; senão, a letra pelo quadro oficial do Genius. */
export default async function PaginaLouvor({ params, searchParams }: PageProps<"/tocar/[slug]">) {
  const { slug } = await params;
  const { tom } = await searchParams;
  const l = await buscar(slug);
  if (!l) notFound();
  if (l.cifra) return <VisorCifra titulo={l.titulo} artista={l.artista} youtubeId={l.youtube_id} tomOriginal={l.tom} tomPedido={typeof tom === "string" ? tom : null} cifra={l.cifra} credito={l.autorizacao} />;
  if (!l.genius_id) redirect("/tocar");
  const db = await criarClienteServidor();
  const { data: proximo } = await db.from("louvores").select("slug, titulo").eq("status", "publicado").not("genius_id", "is", null).gt("ordem", l.ordem).order("ordem").limit(1).maybeSingle();
  return (
    <Container className={`py-6 ${l.youtube_id ? "max-w-6xl" : "max-w-3xl"}`}>
      <Link href="/tocar#louvores" className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
        ← Todos os louvores
      </Link>
      <h1 className="mt-1 font-titulo text-5xl leading-none tracking-wide sm:text-6xl">{l.titulo}</h1>
      <p className="mt-1 text-lg text-apagado">{l.artista}</p>
      <div className={l.youtube_id ? "lg:grid lg:grid-cols-2 lg:items-start lg:gap-10" : ""}>
        {l.youtube_id && <Acordes key={`acordes-${slug}`} youtubeId={l.youtube_id} titulo={l.titulo} />}
        <div className="min-w-0">
          <LetraGenius key={slug} id={l.genius_id} titulo={l.titulo} artista={l.artista} youtubeId={l.youtube_id} />
        </div>
      </div>
      {proximo && (
        <Link href={`/tocar/${proximo.slug}`} className="mt-6 flex min-h-16 items-center justify-between gap-3 rounded-3xl rounded-br-lg bg-suave px-5 py-3 font-bold">
          <span>
            <span className="block text-sm font-normal text-apagado">Próximo louvor</span>
            {proximo.titulo}
          </span>
          <span aria-hidden className="text-2xl">›</span>
        </Link>
      )}
    </Container>
  );
}
