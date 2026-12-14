import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Cartao, Container, Grade, TopoPagina } from "@/components/ui";

export const metadata: Metadata = { title: "Planos de leitura" };

export default async function Planos() {
  const supabase = await criarClienteServidor();
  const { data: planos } = await supabase.from("planos_leitura").select("slug, titulo, descricao, dias, livro, demo").order("ordem");
  return (
    <>
      <AvisoDemo mostrar={(planos ?? []).some((p) => p.demo)} />
      <TopoPagina titulo="Planos de leitura" resumo="Um pouco por dia. Seu progresso fica salvo." voltar={{ href: "/estudar", rotulo: "Estudar" }} />
      <Container className="py-10">
        <Grade>
          {planos?.map((p) => (
            <Cartao key={p.slug} href={`/estudar/planos/${p.slug}`} rotulo={`${p.dias} dias${p.livro ? " · " + p.livro : ""}`} titulo={p.titulo} texto={p.descricao} />
          ))}
        </Grade>
      </Container>
    </>
  );
}
