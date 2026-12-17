import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container, Selo } from "@/components/ui";
import { ContinuarLendo } from "@/components/biblia-extras";
import { LIVROS, VERSAO_LIVRE, totalCapitulos } from "@/lib/biblia";
import { cookies } from "next/headers";
import { EscolhaModoBiblia, type ModoBiblia } from "@/components/modo-biblia";
import Image from "next/image";
import { Icone } from "@/components/icone";
import { BIBLIOTECA } from "@/conteudo/biblioteca";

export const metadata: Metadata = { title: "Bíblia" };

const statusLicenca: Record<string, [string, "verde" | "amarelo" | "zinc"]> = {
  verificada: ["Disponível", "verde"],
  pendente: ["Aguardando licença", "amarelo"],
  recusada: ["Indisponível", "zinc"],
};

/** Grupos de livros na ordem da Bíblia (quantos livros cada um tem). */
const GRUPOS: [string, number, string][] = [
  ["Lei", 5, "bg-amber-100 border-amber-200"],
  ["Históricos", 12, "bg-orange-100 border-orange-200"],
  ["Poéticos", 5, "bg-rose-100 border-rose-200"],
  ["Profetas maiores", 5, "bg-violet-100 border-violet-200"],
  ["Profetas menores", 12, "bg-indigo-100 border-indigo-200"],
  ["Evangelhos", 4, "bg-emerald-100 border-emerald-200"],
  ["Histórico", 1, "bg-teal-100 border-teal-200"],
  ["Cartas de Paulo", 13, "bg-sky-100 border-sky-200"],
  ["Cartas gerais", 8, "bg-blue-100 border-blue-200"],
  ["Profecia", 1, "bg-fuchsia-100 border-fuchsia-200"],
];

const GRUPOS_LIVROS = GRUPOS.map(([nome, n, cor], k) => {
  const inicio = GRUPOS.slice(0, k).reduce((t, g) => t + g[1], 0);
  return { nome, cor, livros: LIVROS.slice(inicio, inicio + n) };
});

function Livros({ titulo, testamento }: { titulo: string; testamento: "AT" | "NT" }) {
  const grupos = GRUPOS_LIVROS.filter((g) => g.livros[0]?.testamento === testamento);
  return (
    <section className="mt-8 sm:mt-10">
      <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">{titulo}</h2>
      <div className="mt-3 space-y-4">
        {grupos.map((g) => (
          <div key={g.nome}>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-apagado">{g.nome}</p>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {g.livros.map((l) => (
                <li key={l.codigo}>
                  <Link href={`/estudar/biblia/${l.slug}`} className={`flex min-h-11 items-center justify-center rounded-xl border px-2 py-2 text-center text-sm font-semibold leading-tight text-zinc-900 hover:brightness-95 ${g.cor}`}>
                    {l.nome}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Jeito tradicional: os 66 livros em ordem, como o índice de uma Bíblia impressa. */
function Indice({ titulo, testamento }: { titulo: string; testamento: "AT" | "NT" }) {
  const livros = LIVROS.filter((l) => l.testamento === testamento);
  const inicio = testamento === "AT" ? 1 : 40;
  return (
    <section>
      <h2 className="border-b-2 border-texto pb-2 font-titulo text-3xl tracking-wide sm:text-4xl">{titulo}</h2>
      <ol className="divide-y divide-linha">
        {livros.map((l, i) => (
          <li key={l.codigo}>
            <Link href={`/estudar/biblia/${l.slug}`} className="flex items-baseline gap-3 py-2.5 hover:bg-suave sm:px-2">
              <span className="w-6 shrink-0 text-right text-xs tabular-nums text-apagado">{inicio + i}</span>
              <span className="flex-1 font-semibold">{l.nome}</span>
              <span className="text-xs text-apagado">{totalCapitulos(l)} cap.</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default async function Biblia({ searchParams }: PageProps<"/estudar/biblia">) {
  const sp = await searchParams;
  const nao = sp.nao;
  const guardado = (await cookies()).get("biblia_modo")?.value;
  const modo: ModoBiblia = sp.modo === "tradicional" || sp.modo === "visual" ? sp.modo : guardado === "tradicional" ? "tradicional" : "visual";
  const supabase = await criarClienteServidor();
  const { data: versoes } = await supabase.from("biblia_versoes").select("*").order("ordem");

  return (
    <>
      <header className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-amber-950 text-white">
        <Container className="max-w-3xl py-8 sm:py-12">
          <Link href="/estudar" className="text-sm font-semibold text-white/70 hover:text-white">
            ← Estudar
          </Link>
          <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Bíblia</h1>
          <form action="/estudar/biblia/ir" className="mt-4 flex gap-2">
            <label className="sr-only" htmlFor="ref">Ir para</label>
            <input id="ref" name="ref" placeholder="João 3:16, Salmos 23, Gn 1" className="min-h-12 min-w-0 flex-1 rounded-full border-0 bg-white px-5 text-base text-zinc-900 outline-none ring-amber-400 focus:ring-2" />
            <button className="min-h-12 shrink-0 rounded-full bg-amber-400 px-5 font-semibold text-zinc-900 hover:bg-amber-300">Abrir</button>
          </form>
          {typeof nao === "string" && <p className="mt-3 text-sm font-semibold text-red-300">Não encontrei “{nao}”. Tente o nome do livro e o capítulo, ex.: Romanos 8.</p>}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <a href="#livros" className="flex flex-col gap-2 rounded-3xl bg-white/10 p-4 ring-1 ring-white/15 active:scale-[0.98]">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-400 text-zinc-900">
                <Icone nome="biblia" className="h-6 w-6" />
              </span>
              <strong className="text-lg leading-tight">Ler a Bíblia</strong>
              <span className="text-xs text-white/70">66 livros, fácil de achar</span>
            </a>
            <Link href="/estudar/planos" className="flex flex-col gap-2 rounded-3xl bg-white/10 p-4 ring-1 ring-white/15 active:scale-[0.98]">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-zinc-900">
                <Icone nome="marcador" className="h-6 w-6" />
              </span>
              <strong className="text-lg leading-tight">Planos de leitura</strong>
              <span className="text-xs text-white/70">{BIBLIOTECA.length} planos, um pouco por dia</span>
            </Link>
          </div>
          <ContinuarLendo />
          <Link href="/estudar/biblia/favoritos" className="mt-3 inline-block text-sm font-semibold text-amber-300 underline underline-offset-4">
            ★ Meus favoritos e anotações
          </Link>
        </Container>
      </header>
      <Container className="max-w-5xl py-4 sm:py-8">
        <section className="mt-2">
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-xl font-bold">Planos de leitura</h2>
            <Link href="/estudar/planos" className="min-h-10 px-1 text-sm font-semibold text-amarelo-escuro">
              Ver todos ({BIBLIOTECA.length})
            </Link>
          </div>
          <ul className="-mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
            {["biblia-em-365-dias", "salmos", "quatro-evangelhos", "ansiedade-e-paz", "proverbios", "jesus"].map((id) => BIBLIOTECA.find((p) => p.id === id)).filter((p) => p !== undefined).map((p) => (
              <li key={p.id} className="w-[70%] max-w-[16rem] shrink-0 snap-start">
                <Link href={`/estudar/planos/b/${p.id}`} className="relative block aspect-[3/2] overflow-hidden rounded-2xl bg-zinc-900 active:scale-[0.98]">
                  <Image src={p.cover} alt={`${p.title}, ${p.durationDays} dias`} fill sizes="16rem" className="object-cover" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <div id="livros" className="mt-6 max-w-md scroll-mt-24 sm:mt-8">
          <EscolhaModoBiblia atual={modo} />
        </div>
        {modo === "visual" ? (
          <>
            <Livros titulo="Antigo Testamento" testamento="AT" />
            <Livros titulo="Novo Testamento" testamento="NT" />
          </>
        ) : (
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            <Indice titulo="Antigo Testamento" testamento="AT" />
            <Indice titulo="Novo Testamento" testamento="NT" />
          </div>
        )}

        <h2 className="mt-12 font-titulo text-3xl tracking-wide">Versões</h2>
        <ul className="mt-3 divide-y divide-linha rounded-2xl border border-linha">
          {versoes?.map((v) => {
            const [rotulo, cor] = statusLicenca[v.licenca_status] ?? [v.licenca_status, "zinc"];
            return (
              <li key={v.sigla} className="flex items-center justify-between gap-4 p-4">
                <span>
                  <strong>{v.sigla}</strong> <span className="text-apagado">— {v.nome}</span>
                </span>
                <Selo cor={cor}>{v.ativa ? "Disponível" : rotulo}</Selo>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-sm text-apagado">
          {VERSAO_LIVRE.atribuicao}{" "}
          <a href={VERSAO_LIVRE.licencaUrl} className="underline" target="_blank" rel="noopener noreferrer">Ver licença</a>
        </p>
      </Container>
    </>
  );
}
