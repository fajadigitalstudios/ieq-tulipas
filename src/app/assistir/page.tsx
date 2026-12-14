import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Cartao, Grade, Secao, TopoPagina, Vazio } from "@/components/ui";
import { dataSimples } from "@/lib/tempo";

export const metadata: Metadata = { title: "Assistir" };

export default async function Assistir({ searchParams }: PageProps<"/assistir">) {
  const { tema } = await searchParams;
  const supabase = await criarClienteServidor();
  let q = supabase.from("pregacoes").select("slug, titulo, pregador, data, passagem_principal, temas, demo, serie_id").order("data", { ascending: false }).limit(48);
  if (typeof tema === "string" && tema) q = q.contains("temas", [tema]);
  const [{ data: pregacoes }, { data: series }] = await Promise.all([q, supabase.from("series").select("id, slug, titulo, descricao").order("criado_em", { ascending: false })]);

  return (
    <>
      <AvisoDemo mostrar={(pregacoes ?? []).some((p) => p.demo)} texto="Os vídeos entram quando a igreja indicar o canal oficial." />
      <TopoPagina titulo="Assistir" resumo="Mensagens, séries e louvores.">
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/assistir/feed" className="rounded-full bg-texto px-5 py-2.5 text-sm font-semibold text-fundo">Feed vertical</Link>
          <Link href="/assistir/louvores" className="rounded-full border border-texto px-5 py-2.5 text-sm font-semibold">Louvores</Link>
          <Link href="/agenda?tipo=culto" className="rounded-full border border-texto px-5 py-2.5 text-sm font-semibold">Próximos cultos</Link>
        </div>
      </TopoPagina>

      {!!series?.length && (
        <Secao titulo="Séries">
          <Grade>
            {series.map((s) => (
              <Cartao key={s.id} rotulo="Série" titulo={s.titulo} texto={s.descricao} />
            ))}
          </Grade>
        </Secao>
      )}

      <Secao titulo="Mensagens" className="bg-suave">
        {!pregacoes?.length ? (
          <Vazio>Nenhuma mensagem ainda.</Vazio>
        ) : (
          <Grade>
            {pregacoes.map((p) => (
              <Cartao key={p.slug} href={`/assistir/${p.slug}`} rotulo={dataSimples(p.data)} titulo={p.titulo} texto={[p.pregador, p.passagem_principal].filter(Boolean).join(" · ")} />
            ))}
          </Grade>
        )}
      </Secao>
    </>
  );
}
