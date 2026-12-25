import type { Metadata } from "next";
import Link from "@/components/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container, Selo, TopoPagina, PASTILHA_TOPO } from "@/components/ui";
import { ContinuarLendo } from "@/components/biblia-extras";
import { LIVROS, VERSAO_LIVRE, totalCapitulos } from "@/lib/biblia";
import { cookies } from "next/headers";
import { EscolhaModoBiblia, type ModoBiblia } from "@/components/modo-biblia";
import Image from "next/image";
import { Icone } from "@/components/icone";
import { BIBLIOTECA } from "@/conteudo/biblioteca";

export const metadata: Metadata = { title: "Bíblia online para ler e ouvir", description: "Leia e ouça a Bíblia online e grátis, livro por livro. Marque versículos favoritos e continue de onde parou." };

const statusLicenca: Record<string, [string, "verde" | "amarelo" | "zinc"]> = {
  verificada: ["Disponível", "verde"],
  pendente: ["Aguardando licença", "amarelo"],
  recusada: ["Indisponível", "zinc"],
};

/** Grupos de livros na ordem da Bíblia (quantos livros cada um tem). */
const GRUPOS: [string, number, string][] = [
  ["Lei", 5, "bg-amarelo-claro"],
  ["Históricos", 12, "bg-vermelho-claro"],
  ["Poéticos", 5, "bg-roxo-claro"],
  ["Profetas maiores", 5, "bg-azul-claro"],
  ["Profetas menores", 12, "bg-verde-claro"],
  ["Evangelhos", 4, "bg-amarelo-claro"],
  ["Histórico", 1, "bg-vermelho-claro"],
  ["Cartas de Paulo", 13, "bg-roxo-claro"],
  ["Cartas gerais", 8, "bg-azul-claro"],
  ["Profecia", 1, "bg-verde-claro"],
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
            <p className="mb-2 font-bold">{g.nome}</p>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {g.livros.map((l) => (
                <li key={l.codigo}>
                  <Link href={`/estudar/biblia/${l.slug}`} className={`flex min-h-11 items-center justify-center rounded-2xl px-2 py-2 text-center text-sm font-bold leading-tight text-texto transition active:scale-95 ${g.cor}`}>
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
      <TopoPagina titulo="Bíblia" voltar={{ href: "/estudar", rotulo: "Estudar" }} cor="amarelo" icone="biblia" estreito>
        <form action="/estudar/biblia/ir" className="mt-4 flex gap-2">
          <label className="sr-only" htmlFor="ref">Ir para</label>
          <input id="ref" name="ref" placeholder="João 3:16, Salmos 23, Gn 1" className="min-h-12 min-w-0 flex-1 rounded-full bg-white px-5 text-base text-zinc-900 placeholder:text-zinc-500" />
          <button className="min-h-12 shrink-0 rounded-full bg-zinc-900 px-6 font-bold text-white">Abrir</button>
        </form>
        {typeof nao === "string" && <p role="alert" className="mt-3 font-bold">Não encontrei “{nao}”. Tente o nome do livro e o capítulo, ex.: Romanos 8.</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <a href="#livros" className={PASTILHA_TOPO}>
            <Icone nome="biblia" className="h-5 w-5" /> Escolher o livro
          </a>
          <Link href="/estudar/planos" className={PASTILHA_TOPO}>
            <Icone nome="marcador" className="h-5 w-5" /> {BIBLIOTECA.length} planos de leitura
          </Link>
          <Link href="/estudar/biblia/favoritos" className={PASTILHA_TOPO}>
            <Icone nome="estrela" className="h-5 w-5" /> Favoritos e anotações
          </Link>
        </div>
        <ContinuarLendo />
      </TopoPagina>
      <Container className="max-w-5xl py-4 sm:py-8">
        <section className="mt-2">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-titulo text-3xl leading-none tracking-wide sm:text-4xl">Planos de leitura</h2>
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
        <ul className="mt-3 divide-y divide-linha border-y border-linha">
          {versoes?.map((v) => {
            const [rotulo, cor] = statusLicenca[v.licenca_status] ?? [v.licenca_status, "zinc"];
            return (
              <li key={v.sigla} className="flex items-center justify-between gap-4 py-4">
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
