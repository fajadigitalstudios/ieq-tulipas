import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container, Selo, TopoPagina, campo } from "@/components/ui";
import { LIVROS, VERSAO_LIVRE } from "@/lib/biblia";

export const metadata: Metadata = { title: "Bíblia" };

const statusLicenca: Record<string, [string, "verde" | "amarelo" | "zinc"]> = {
  verificada: ["Disponível", "verde"],
  pendente: ["Aguardando licença", "amarelo"],
  recusada: ["Indisponível", "zinc"],
};

function Livros({ titulo, testamento }: { titulo: string; testamento: "AT" | "NT" }) {
  return (
    <section className="mt-10">
      <h2 className="font-titulo text-3xl tracking-wide">{titulo}</h2>
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {LIVROS.filter((l) => l.testamento === testamento).map((l) => (
          <li key={l.codigo}>
            <Link href={`/estudar/biblia/${l.slug}`} className="block rounded-xl border border-linha px-4 py-3 font-semibold hover:border-texto hover:bg-suave">
              {l.nome}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function Biblia({ searchParams }: PageProps<"/estudar/biblia">) {
  const nao = (await searchParams).nao;
  const supabase = await criarClienteServidor();
  const { data: versoes } = await supabase.from("biblia_versoes").select("*").order("ordem");

  return (
    <>
      <TopoPagina titulo="Bíblia" resumo="Leia a Bíblia completa na NVI ou na Bíblia Livre. Troque a versão no topo de cada capítulo." voltar={{ href: "/estudar", rotulo: "Estudar" }}>
        <form action="/estudar/biblia/ir" className="mt-6 flex max-w-xl flex-wrap gap-2">
          <label className="sr-only" htmlFor="ref">Ir para</label>
          <input id="ref" name="ref" placeholder="Ex.: João 3:16, Salmos 23, Gn 1" className={`${campo} min-w-0 flex-1`} />
          <button className="min-h-12 rounded-full bg-texto px-6 font-semibold text-fundo hover:bg-zinc-800">Abrir</button>
        </form>
        <Link href="/estudar/biblia/favoritos" className="mt-4 inline-block font-semibold underline">★ Meus favoritos e anotações</Link>
        {typeof nao === "string" && (
          <p className="mt-3 text-sm font-semibold text-red-700">Não encontrei “{nao}”. Tente o nome do livro e o capítulo, ex.: Romanos 8.</p>
        )}
      </TopoPagina>
      <Container className="py-10">
        <Livros titulo="Antigo Testamento" testamento="AT" />
        <Livros titulo="Novo Testamento" testamento="NT" />

        <h2 className="mt-14 font-titulo text-3xl tracking-wide">Versões</h2>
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
