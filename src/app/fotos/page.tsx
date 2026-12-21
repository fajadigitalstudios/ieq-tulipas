import type { Metadata } from "next";
import { AvisoDemo } from "@/components/ui";
import { FeedFotos } from "@/components/feed-fotos";
import { InstagramIgreja } from "@/components/instagram-igreja";
import { configuracao, type ConfigIgreja } from "@/lib/dados";
import { lerFeedFotos } from "@/lib/fotos";

export const metadata: Metadata = { title: "Fotos e vídeos", description: "Fotos e vídeos dos cultos, eventos e encontros da IEQ Tulipas." };

export default async function Fotos({ searchParams }: PageProps<"/fotos">) {
  const { album } = await searchParams;
  const [albuns, { valor: cfg }] = await Promise.all([lerFeedFotos(), configuracao<ConfigIgreja>("igreja")]);
  return (
    <>
      <AvisoDemo mostrar={albuns.some((a) => a.demo)} />
      <FeedFotos albuns={albuns} inicial={typeof album === "string" && albuns.some((a) => a.slug === album) ? album : undefined} instagram={cfg?.instagram ?? null} />
      <section className="mx-auto max-w-xl px-3 pb-8">
        <h2 className="mb-3 font-titulo text-3xl tracking-wide">No nosso Instagram</h2>
        <InstagramIgreja url={cfg?.instagram} />
      </section>
    </>
  );
}
