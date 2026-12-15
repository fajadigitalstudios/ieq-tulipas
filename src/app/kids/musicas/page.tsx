import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { igreja } from "@/config/igreja";
import { SaidaKids } from "@/components/saida-kids";
import { TvKids } from "@/components/kids/tv-kids";

export const metadata: Metadata = { title: "Músicas · Área Kids" };

export default function MusicasKids() {
  return (
    <div className="min-h-dvh bg-gradient-to-b from-red-500 via-pink-500 to-roxo pb-12 text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
        <Link href="/kids" className="flex items-center gap-2">
          <Image src={igreja.marca.tulipaBranco} alt="" width={25} height={40} className="h-10 w-auto" />
          <span className="font-titulo text-3xl tracking-wide">Tulipas Kids</span>
        </Link>
        <SaidaKids />
      </div>
      <div className="mx-auto max-w-5xl px-5">
        <h1 className="mb-5 font-titulo text-5xl leading-none tracking-wide sm:text-6xl">Vamos cantar? 🎵</h1>
        <TvKids />
        <p className="mt-10 text-center text-xs opacity-80">As músicas são vídeos do YouTube; o nome do canal de cada uma aparece embaixo do título.</p>
      </div>
    </div>
  );
}
