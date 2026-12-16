import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { igreja } from "@/config/igreja";
import { SaidaKids } from "@/components/saida-kids";
import { JOGOS_KIDS } from "@/components/kids/catalogo";
import { Icone } from "@/components/icone";

export const metadata: Metadata = { title: "Jogos · Área Kids" };

export default function JogosKids() {
  return (
    <div className="min-h-dvh bg-gradient-to-b from-azul to-roxo pb-12 text-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4">
        <Link href="/kids" className="flex items-center gap-2">
          <Image src={igreja.marca.tulipaBranco} alt="" width={25} height={40} className="h-10 w-auto" />
          <span className="font-titulo text-3xl tracking-wide">Tulipas Kids</span>
        </Link>
        <SaidaKids />
      </div>
      <div className="mx-auto max-w-4xl px-5">
        <h1 className="font-titulo text-5xl leading-none tracking-wide sm:text-6xl">Vamos brincar?</h1>
        <p className="mt-2 text-lg opacity-90 sm:text-xl">Escolha um jogo. Toque no alto-falante para ouvir o que fazer.</p>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-4">
          {JOGOS_KIDS.map((j) => (
            <li key={j.slug}>
              <Link href={`/kids/jogos/${j.slug}`} className={`block h-full rounded-3xl ${j.cor} p-4 shadow-lg transition active:scale-95 hover:-translate-y-1 sm:p-5`}>
                <Icone nome={j.icone} className="h-12 w-12 sm:h-14 sm:w-14" />
                <span className="mt-2 block text-lg font-bold leading-tight sm:text-xl">{j.titulo}</span>
                <span className="mt-1 block text-sm opacity-90">{j.historia}</span>
                <span className="mt-2 inline-block rounded-full bg-white/25 px-2 py-0.5 text-xs font-bold">{j.idade} anos</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
