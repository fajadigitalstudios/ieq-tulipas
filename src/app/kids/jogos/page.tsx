import type { Metadata } from "next";
import Link from "@/components/link";
import { claro, JOGOS_KIDS } from "@/components/kids/catalogo";
import { IconeKids } from "@/components/kids/icone-kids";

export const metadata: Metadata = { title: "Jogos bíblicos infantis online e grátis", description: "Jogos bíblicos para crianças a partir de 3 anos: pintar, memória, quebra-cabeça, labirinto e mais. Sem anúncios e sem cadastro." };

export default function JogosKids() {
  return (
    <div className="min-h-dvh kids-fundo bg-[#fff7de] pb-12 text-zinc-900">
      <div className="mx-auto max-w-4xl px-5 pt-5">
        <h1 className="flex items-center justify-between gap-3 font-titulo text-5xl leading-none tracking-wide sm:text-6xl">Vamos brincar? <IconeKids nome="foguete" className="kids-balancar mr-2 h-14 w-14 sm:h-20 sm:w-20 xl:hidden" /></h1>
        <p className="mt-2 text-lg sm:text-xl">Escolha um jogo. Toque no alto-falante para ouvir o que fazer.</p>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-4">
          {JOGOS_KIDS.map((j) => (
            <li key={j.slug}>
              <Link href={`/kids/jogos/${j.slug}`} className={`block h-full rounded-3xl bg-white p-3 shadow-sm transition active:scale-95`}>
                <span className={`grid aspect-[4/3] place-items-center rounded-2xl ${claro(j.cor)}`}><IconeKids nome={j.icone} className="h-20 w-20 sm:h-24 sm:w-24" /></span>
                <span className="mt-2 block text-lg font-bold leading-tight sm:text-xl">{j.titulo}</span>
                <span className="mt-1 block text-sm text-zinc-700">{j.historia}</span>
                <span className="mt-2 inline-block rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-bold">{j.idade} anos</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
