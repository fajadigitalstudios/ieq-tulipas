import type { Metadata } from "next";
import Link from "@/components/link";
import { JOGOS_KIDS } from "@/components/kids/catalogo";
import { IconeKids } from "@/components/kids/icone-kids";

export const metadata: Metadata = { title: "Jogos bíblicos infantis online e grátis", description: "Jogos bíblicos para crianças a partir de 3 anos: pintar, memória, quebra-cabeça, labirinto e mais. Sem anúncios e sem cadastro." };

export default function JogosKids() {
  return (
    <div className="min-h-dvh bg-linear-to-b from-azul to-roxo pb-12 text-white">
      <div className="mx-auto max-w-4xl px-5 pt-5">
        <h1 className="font-titulo text-5xl leading-none tracking-wide sm:text-6xl">Vamos brincar?</h1>
        <p className="mt-2 text-lg opacity-90 sm:text-xl">Escolha um jogo. Toque no alto-falante para ouvir o que fazer.</p>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-4">
          {JOGOS_KIDS.map((j) => (
            <li key={j.slug}>
              <Link href={`/kids/jogos/${j.slug}`} className={`block h-full rounded-3xl ${j.cor} p-4 shadow-lg transition active:scale-95 hover:-translate-y-1 sm:p-5`}>
                <IconeKids nome={j.icone} className="h-20 w-20 sm:h-24 sm:w-24" />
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
