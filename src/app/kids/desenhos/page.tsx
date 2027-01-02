import type { Metadata } from "next";
import { IconeKids } from "@/components/kids/icone-kids";
import { TvKids } from "@/components/kids/tv-kids";
import { categoriasKids } from "@/lib/kids-musicas";

export const metadata: Metadata = { title: "Desenhos bíblicos para crianças", description: "Desenhos cristãos e histórias da Bíblia em vídeo para crianças assistirem, sem cadastro." };

export default async function DesenhosKids({ searchParams }: PageProps<"/kids/desenhos">) {
  const { cat } = await searchParams;
  const { desenhos: categorias } = await categoriasKids();
  const inicial = typeof cat === "string" ? cat : undefined;
  return (
    <div className="min-h-dvh kids-fundo bg-[#f3edff] pb-44 text-zinc-900">
      <div className="mx-auto max-w-5xl px-5 pt-5">
        <h1 className="mb-4 flex items-center justify-between gap-3 font-titulo text-4xl leading-none tracking-wide sm:mb-5 sm:text-6xl">Hora do desenho! <IconeKids nome="sorvete" className="kids-balancar mr-2 h-14 w-14 sm:h-20 sm:w-20 xl:hidden" /></h1>
        <TvKids categorias={categorias} inicial={inicial} todasNome="Todos" vazio="Ainda não tem desenhos aqui." />
        <p className="mt-10 text-center text-xs text-zinc-700">Os desenhos são vídeos do YouTube; o nome do canal de cada um aparece embaixo do título.</p>
      </div>
    </div>
  );
}
