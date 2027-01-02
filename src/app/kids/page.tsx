import type { Metadata } from "next";
import Link from "@/components/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { SaidaKids } from "@/components/saida-kids";
import { claro, JOGOS_KIDS } from "@/components/kids/catalogo";
import { Criancas } from "@/components/kids/criancas";
import { FileiraVideos } from "@/components/kids/tv-kids";
import { categoriasKids } from "@/lib/kids-musicas";
import type { NomeIcone } from "@/components/icone";
import { IconeKids } from "@/components/kids/icone-kids";

export const metadata: Metadata = { title: "Bíblia para crianças: músicas, desenhos e jogos", description: "Músicas cristãs, desenhos, jogos bíblicos e aulas para crianças. Grátis, sem anúncios e sem cadastro." };

const cores = ["bg-[#ffd9d9]", "bg-[#ffebad]", "bg-[#d6e6ff]", "bg-[#e5d8ff]"];
const icones: Record<string, NomeIcone> = { historia: "biblia", video: "tela", musica: "musica", jogo: "quebraCabeca" };

/** Área Kids: sem cadastro de criança, sem anúncios, sem links para fora. */
export default async function Kids() {
  const supabase = await criarClienteServidor();
  const [{ data: itens }, { musicas: categorias, desenhos }] = await Promise.all([supabase.from("kids_conteudos").select("*").eq("demo", false).order("ordem"), categoriasKids()]);
  const totalMusicas = categorias.reduce((n, c) => n + c.itens.length, 0);
  const totalDesenhos = desenhos.reduce((n, c) => n + c.itens.length, 0);

  const PORTAS = [
    ["/kids/desenhos", "tela", "Desenhos", `${totalDesenhos} para assistir`, "bg-[#e5d8ff]", "donut"],
    ["/kids/musicas", "musica", "Músicas", `${totalMusicas} para cantar`, "bg-[#ffd9d9]", "sorvete"],
    ["/kids/jogos", "controle", "Jogos", `${JOGOS_KIDS.length} para brincar`, "bg-[#ffebad]", "foguete"],
    ["/kids/jogos/pintar", "lapis", "Pintar", "e desenhar", "bg-[#cdf0d8]", "dinossauro"],
  ] as const;
  const titulo = "flex items-center gap-2 font-titulo text-3xl tracking-wide";

  return (
    <div className="min-h-dvh kids-fundo bg-[#eaf3ff] pb-44 text-zinc-900">
      <div className="mx-auto max-w-5xl px-5 pt-3">
        <Criancas />

        {/* As quatro portas grandes: dá para a criança tocar sem ler */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {PORTAS.map(([href, icone, nome, texto, cor, enfeite]) => (
            <Link key={href} href={href} className={`relative flex flex-col items-center justify-center rounded-[2rem] ${cor} px-3 py-5 text-center transition active:scale-95`}>
              <span className="absolute -right-2 -top-3"><IconeKids nome={enfeite} className="kids-balancar h-12 w-12" /></span>
              <IconeKids nome={icone} className="h-20 w-20 sm:h-24 sm:w-24" />
              <span className="mt-2 font-titulo text-4xl leading-none tracking-wide">{nome}</span>
              <span className="mt-1 text-sm font-semibold">{texto}</span>
            </Link>
          ))}
        </div>

        {/* shortcut: os 12 primeiros de cada; quem quer mais toca em Desenhos ou Músicas */}
        {([["tela", "Para assistir", desenhos, "melancia"], ["musica", "Para cantar", categorias, "balao"]] as const).map(([icone, nome, lista, enfeite]) => {
          const itens = lista.flatMap((c) => c.itens).filter((m, i, t) => m.id && t.findIndex((x) => x.id === m.id) === i).slice(0, 12);
          return !!itens.length && (
            <section key={nome} className="mt-8">
              <h2 className={titulo}><IconeKids nome={icone} className="h-9 w-9" /> {nome} <IconeKids nome={enfeite} className="ml-auto mr-2 h-12 w-12" /></h2>
              <FileiraVideos itens={itens} />
            </section>
          );
        })}

        <section className="mt-8">
          <h2 className={titulo}><IconeKids nome="estrela" className="h-9 w-9" /> Escolha um tema <IconeKids nome="cupcake" className="ml-auto mr-2 h-12 w-12" /></h2>
          <ul className="-mx-5 mt-3 flex gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
            {[...desenhos, ...categorias].map((c) => (
              <li key={c.slug} className="shrink-0">
                <Link href={`/kids/${desenhos.includes(c) ? "desenhos" : "musicas"}?cat=${c.slug}`} className={`flex h-full w-28 flex-col items-center gap-1 rounded-3xl ${claro(c.cor)} p-4 text-center transition active:scale-95`}>
                  <IconeKids nome={c.icone} lista={c.slug} className="h-14 w-14" />
                  <span className="max-w-full text-sm font-bold leading-tight">{c.nome}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-8">
          <h2 className={titulo}><IconeKids nome="quebraCabeca" className="h-9 w-9" /> Jogar agora <IconeKids nome="nuvem" className="ml-auto mr-2 h-12 w-12" /></h2>
          <ul className="-mx-5 mt-3 flex gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
            {JOGOS_KIDS.map((j) => (
              <li key={j.slug} className="shrink-0">
                <Link href={`/kids/jogos/${j.slug}`} className="block h-full w-36 rounded-3xl bg-white p-2 pb-3 transition active:scale-95">
                  <span className={`grid aspect-[4/3] place-items-center rounded-2xl ${claro(j.cor)}`}><IconeKids nome={j.icone} className="h-16 w-16" /></span>
                  <span className="mt-2 block px-1 text-sm font-bold leading-tight">{j.titulo}</span>
                  <span className="block px-1 text-xs text-zinc-700">{j.idade} anos</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {!!itens?.length && (
          <section className="mt-6">
            <h2 className={titulo}><IconeKids nome="tulipa" className="h-9 w-9" /> Da nossa igreja</h2>
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {itens.map((it, i) => (
                <li key={it.id} className={`rounded-3xl ${cores[i % 4]} p-4`}>
                  <IconeKids nome={icones[it.tipo] ?? "estrela"} className="h-14 w-14" />
                  <p className="mt-2 text-lg font-bold leading-tight">{it.titulo}</p>
                  {it.descricao && <p className="text-sm">{it.descricao}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-10 text-center">
          <SaidaKids destino="/kids/professor" rotulo="Sou professor(a): aulas e desenhos para imprimir" />
        </div>
        <p className="mt-6 text-center text-xs text-zinc-700">Sem anúncios e sem cadastro de criança: o nome fica só neste aparelho. Para sair, um adulto responde uma continha.</p>
      </div>
    </div>
  );
}
