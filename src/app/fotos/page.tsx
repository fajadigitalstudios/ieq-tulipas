import type { Metadata } from "next";
import { AvisoDemo } from "@/components/ui";
import { FeedFotos } from "@/components/feed-fotos";
import { lerFeedFotos } from "@/lib/fotos";

export const metadata: Metadata = { title: "Fotos e vídeos", description: "Fotos e vídeos dos cultos, eventos e encontros da IEQ Tulipas." };

export default async function Fotos({ searchParams }: PageProps<"/fotos">) {
  const { album } = await searchParams;
  const albuns = await lerFeedFotos();
  return (
    <>
      <AvisoDemo mostrar={albuns.some((a) => a.demo)} />
      <FeedFotos albuns={albuns} inicial={typeof album === "string" && albuns.some((a) => a.slug === album) ? album : undefined} />
    </>
  );
}
