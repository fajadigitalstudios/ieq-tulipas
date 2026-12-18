import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { igreja } from "@/config/igreja";
import { SaidaKids } from "@/components/saida-kids";
import { TvKids } from "@/components/kids/tv-kids";
import { categoriasKids } from "@/lib/kids-musicas";

export const metadata: Metadata = { title: "Desenhos · Área Kids" };

export default async function DesenhosKids({ searchParams }: PageProps<"/kids/desenhos">) {
  const { cat } = await searchParams;
  const { desenhos: categorias } = await categoriasKids();
  const inicial = typeof cat === "string" ? cat : undefined;
  return (
    <div className="min-h-dvh bg-gradient-to-b from-roxo via-azul to-roxo pb-44 text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
        <Link href="/kids" className="flex items-center gap-2">
          <Image src={igreja.marca.tulipaBranco} alt="" width={25} height={40} className="h-10 w-auto" />
          <span className="font-titulo text-3xl tracking-wide">Tulipas Kids</span>
        </Link>
        <SaidaKids />
      </div>
      <div className="mx-auto max-w-5xl px-5">
        <h1 className="mb-4 font-titulo text-4xl leading-none tracking-wide sm:mb-5 sm:text-6xl">Hora do desenho!</h1>
        <TvKids categorias={categorias} inicial={inicial} todasNome="Todos" vazio="Ainda não tem desenhos aqui." />
        <p className="mt-10 text-center text-xs opacity-80">Os desenhos são vídeos do YouTube; o nome do canal de cada um aparece embaixo do título.</p>
      </div>
    </div>
  );
}
