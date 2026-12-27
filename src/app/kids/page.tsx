import type { Metadata } from "next";
import Link from "@/components/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { SaidaKids } from "@/components/saida-kids";
import { JOGOS_KIDS } from "@/components/kids/catalogo";
import { categoriasKids } from "@/lib/kids-musicas";
import type { NomeIcone } from "@/components/icone";
import { IconeKids } from "@/components/kids/icone-kids";

export const metadata: Metadata = { title: "Bíblia para crianças: músicas, desenhos e jogos", description: "Músicas cristãs, desenhos, jogos bíblicos e aulas para crianças. Grátis, sem anúncios e sem cadastro." };

const cores = ["bg-vermelho", "bg-amarelo text-zinc-900", "bg-azul", "bg-roxo"];
const icones: Record<string, NomeIcone> = { historia: "biblia", video: "tela", musica: "musica", jogo: "quebraCabeca" };

/** Área Kids: sem cadastro de criança, sem anúncios, sem links para fora. */
export default async function Kids() {
  const supabase = await criarClienteServidor();
  const [{ data: itens }, { musicas: categorias, desenhos }] = await Promise.all([supabase.from("kids_conteudos").select("*").eq("demo", false).order("ordem"), categoriasKids()]);
  const totalMusicas = categorias.reduce((n, c) => n + c.itens.length, 0);
  const totalDesenhos = desenhos.reduce((n, c) => n + c.itens.length, 0);

  return (
    <div className="min-h-dvh bg-linear-to-b from-azul to-roxo pb-44 text-white">

      <div className="mx-auto max-w-4xl px-5 pt-5">
        <h1 className="font-titulo text-5xl leading-none tracking-wide sm:text-6xl">Oi! O que vamos fazer hoje?</h1>

        {/* As quatro portas grandes: dá para a criança tocar sem ler */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4">
          <Link href="/kids/musicas" className="flex aspect-square flex-col items-center justify-center rounded-[2rem] bg-vermelho p-4 text-center shadow-xl ring-4 ring-white/20 transition active:scale-95 sm:aspect-auto sm:py-10">
            <IconeKids nome="musica" className="kids-balancar h-20 w-20 sm:h-28 sm:w-28" />
            <span className="mt-2 font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Músicas</span>
            <span className="mt-1 text-sm font-semibold opacity-90">{totalMusicas} para cantar</span>
          </Link>
          <Link href="/kids/desenhos" className="flex aspect-square flex-col items-center justify-center rounded-[2rem] bg-azul p-4 text-center shadow-xl ring-4 ring-white/20 transition active:scale-95 sm:aspect-auto sm:py-10">
            <IconeKids nome="tela" className="kids-balancar h-20 w-20 sm:h-28 sm:w-28 [animation-delay:-.6s]" />
            <span className="mt-2 font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Desenhos</span>
            <span className="mt-1 text-sm font-semibold opacity-90">{totalDesenhos} para assistir</span>
          </Link>
          <Link href="/kids/jogos" className="flex aspect-square flex-col items-center justify-center rounded-[2rem] bg-amarelo p-4 text-center text-zinc-900 shadow-xl ring-4 ring-white/20 transition active:scale-95 sm:aspect-auto sm:py-10">
            <IconeKids nome="controle" className="kids-balancar h-20 w-20 sm:h-28 sm:w-28 [animation-delay:-1.2s]" />
            <span className="mt-2 font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Jogos</span>
            <span className="mt-1 text-sm font-semibold opacity-80">{JOGOS_KIDS.length} para brincar</span>
          </Link>
          <Link href="/kids/jogos/pintar" className="flex aspect-square flex-col items-center justify-center rounded-[2rem] bg-roxo p-4 text-center shadow-xl ring-4 ring-white/20 transition active:scale-95 sm:aspect-auto sm:py-10">
            <IconeKids nome="lapis" className="kids-balancar h-20 w-20 sm:h-28 sm:w-28 [animation-delay:-1.8s]" />
            <span className="mt-2 font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Pintar</span>
            <span className="mt-1 text-sm font-semibold opacity-90">e desenhar</span>
          </Link>
        </div>

        <section className="mt-8">
          <h2 className="flex items-center gap-2 font-titulo text-3xl tracking-wide"><IconeKids nome="musica" className="h-9 w-9" /> O que você quer ver?</h2>
          <ul className="-mx-5 mt-3 flex gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
            {[...desenhos, ...categorias].map((c) => (
              <li key={c.slug} className="shrink-0">
                <Link href={`/kids/${desenhos.includes(c) ? "desenhos" : "musicas"}?cat=${c.slug}`} className={`flex w-28 flex-col items-center gap-1 rounded-3xl ${c.cor} p-4 text-center shadow-lg transition active:scale-95`}>
                  <IconeKids nome={c.icone} lista={c.slug} className="h-14 w-14" />
                  <span className="max-w-full text-sm font-bold leading-tight">{c.nome}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6">
          <h2 className="flex items-center gap-2 font-titulo text-3xl tracking-wide"><IconeKids nome="quebraCabeca" className="h-9 w-9" /> Jogar agora</h2>
          <ul className="-mx-5 mt-3 flex gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
            {JOGOS_KIDS.map((j) => (
              <li key={j.slug} className="shrink-0">
                <Link href={`/kids/jogos/${j.slug}`} className={`flex w-32 flex-col rounded-3xl ${j.cor} p-4 shadow-lg transition active:scale-95`}>
                  <IconeKids nome={j.icone} className="h-16 w-16" />
                  <span className="mt-2 max-w-full text-sm font-bold leading-tight">{j.titulo}</span>
                  <span className="mt-1 text-xs opacity-80">{j.idade} anos</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {!!itens?.length && (
          <section className="mt-6">
            <h2 className="flex items-center gap-2 font-titulo text-3xl tracking-wide"><IconeKids nome="tulipa" className="h-9 w-9" /> Da nossa igreja</h2>
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {itens.map((it, i) => (
                <li key={it.id} className={`rounded-3xl ${cores[i % 4]} p-4 shadow-lg`}>
                  <IconeKids nome={icones[it.tipo] ?? "estrela"} className="h-14 w-14" />
                  <p className="mt-2 text-lg font-bold leading-tight">{it.titulo}</p>
                  {it.descricao && <p className="text-sm opacity-90">{it.descricao}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-10 text-center">
          <SaidaKids destino="/kids/professor" rotulo="Sou professor(a): aulas e desenhos para imprimir" />
        </div>
        <p className="mt-6 text-center text-xs opacity-70">Sem anúncios e sem cadastro de criança. Para sair, um adulto responde uma continha.</p>
      </div>
    </div>
  );
}
