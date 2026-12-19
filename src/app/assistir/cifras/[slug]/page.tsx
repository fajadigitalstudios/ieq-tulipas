import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { VisorCifra } from "@/components/visor-cifra";
import { CifraEmVideo } from "@/components/cifra-em-video";
import { TONS } from "@/lib/cifra";

export const metadata: Metadata = { title: "Letra e cifra" };

/** Com a cifra autorizada abre a nossa tela de leitura; senão, o vídeo que mostra a letra com os acordes. */
export default async function PaginaCifra({ params, searchParams }: PageProps<"/assistir/cifras/[slug]">) {
  const { slug } = await params;
  const { tom } = await searchParams;
  const db = await criarClienteServidor();
  const { data: l } = await db.from("louvores").select("titulo, artista, youtube_id, tom, cifra, cifra_video, autorizacao").eq("slug", slug).maybeSingle();
  if (!l?.cifra && !l?.cifra_video) redirect("/assistir/cifras");
  if (!l.cifra)
    return <CifraEmVideo titulo={l.titulo} artista={l.artista} youtubeId={l.youtube_id} cifraVideo={l.cifra_video!} tom={typeof tom === "string" && TONS.includes(tom.replace(/m$/, "")) ? tom : null} />;
  return <VisorCifra titulo={l.titulo} artista={l.artista} youtubeId={l.youtube_id} tomOriginal={l.tom} tomPedido={typeof tom === "string" ? tom : null} cifra={l.cifra} credito={l.autorizacao} />;
}
