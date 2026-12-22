import { codigoYoutube } from "@/lib/youtube";
import { IframeYoutube } from "@/components/iframe-youtube";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Container } from "@/components/ui";
import { Icone } from "@/components/icone";
import { VisorFotos } from "@/components/visor-fotos";
import { dataSimples } from "@/lib/tempo";
import { fotosDoDrive } from "@/lib/fotos";

const lerAlbum = cache(async (slug: string) => {
  const supabase = await criarClienteServidor();
  const { data } = await supabase
    .from("galerias")
    .select("id, slug, titulo, descricao, data, capa_url, album_url, video_url, demo, eventos(slug, titulo), drive_pasta_url, galeria_fotos(id, url, largura, altura, legenda, ordem)")
    .eq("slug", slug)
    .order("ordem", { referencedTable: "galeria_fotos" })
    .maybeSingle();
  return data;
});

export async function generateMetadata({ params }: PageProps<"/fotos/[slug]">): Promise<Metadata> {
  const a = await lerAlbum((await params).slug);
  if (!a) return { title: "Fotos e vídeos" };
  const capa = a.capa_url ?? a.galeria_fotos[0]?.url;
  return { title: a.titulo, description: a.descricao ?? `Fotos: ${a.titulo}`, openGraph: capa ? { images: [capa] } : undefined };
}

export default async function Album({ params }: PageProps<"/fotos/[slug]">) {
  const a = await lerAlbum((await params).slug);
  if (!a) notFound();
  const fotos = [...a.galeria_fotos, ...(await fotosDoDrive(a.drive_pasta_url))];

  return (
    <>
      <AvisoDemo mostrar={a.demo} />
      <header className="rounded-b-[2.25rem] rounded-br-lg bg-areia">
        <Container className="py-6 sm:py-10">
          <Link href="/fotos" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold underline-offset-4 hover:underline">
            ‹ Fotos e vídeos
          </Link>
          <h1 className="mt-2 text-balance font-titulo text-[3.2rem] leading-[0.9] tracking-wide sm:text-7xl">{a.titulo}</h1>
          <p className="mt-2 font-medium">
            {[a.data && dataSimples(a.data), `${fotos.length} ${fotos.length === 1 ? "foto" : "fotos"}`].filter(Boolean).join(" · ")}
          </p>
          {a.descricao && <p className="mt-3 max-w-2xl text-white/85">{a.descricao}</p>}
          {a.eventos && (
            <Link href={`/agenda/${a.eventos.slug}`} className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20">
              <Icone nome="calendario" className="h-4 w-4 text-amarelo" /> {a.eventos.titulo}
            </Link>
          )}
        </Container>
      </header>

      {a.video_url && codigoYoutube(a.video_url) && (
        <Container className="pt-0 sm:pt-6">
          <div className="relative aspect-video overflow-hidden bg-black sm:rounded-2xl">
            <IframeYoutube id={codigoYoutube(a.video_url)!} titulo={a.titulo} allow="encrypted-media; picture-in-picture; fullscreen" className="absolute inset-0 h-full w-full" />
          </div>
        </Container>
      )}
      <div className="sm:py-6">
        <Container className="px-0 sm:px-5">
          {fotos.length ? <VisorFotos fotos={fotos} titulo={a.titulo} /> : <p className="p-8 text-center text-apagado">As fotos deste álbum chegam em breve.</p>}
        </Container>
      </div>

      {a.album_url && (
        <Container className="py-6">
          <a href={a.album_url} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-amarelo px-6 font-semibold text-texto hover:brightness-95">
            <Icone nome="imagem" className="h-5 w-5" /> Ver todas as fotos do álbum completo <Icone nome="externo" className="h-4 w-4" />
          </a>
        </Container>
      )}
    </>
  );
}
