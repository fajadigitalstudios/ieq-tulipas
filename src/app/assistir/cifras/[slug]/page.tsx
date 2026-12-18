import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { VisorCifra } from "@/components/visor-cifra";

export const metadata: Metadata = { title: "Letra e cifra" };

/** Só músicas com a cifra autorizada abrem aqui. As outras abrem no Cifra Club. */
export default async function PaginaCifra({ params, searchParams }: PageProps<"/assistir/cifras/[slug]">) {
  const { slug } = await params;
  const { tom } = await searchParams;
  const db = await criarClienteServidor();
  const { data: l } = await db.from("louvores").select("titulo, artista, youtube_id, tom, cifra, autorizacao").eq("slug", slug).maybeSingle();
  if (!l?.cifra) redirect("/assistir/cifras");
  return <VisorCifra titulo={l.titulo} artista={l.artista} youtubeId={l.youtube_id} tomOriginal={l.tom} tomPedido={typeof tom === "string" ? tom : null} cifra={l.cifra} credito={l.autorizacao} />;
}
