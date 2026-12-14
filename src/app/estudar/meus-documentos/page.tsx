import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Botao, Cartao, Container, Grade, TopoPagina, Vazio } from "@/components/ui";
import { dataCurta } from "@/lib/tempo";

export const metadata: Metadata = { title: "Devocionais e esboços" };

export default async function MeusDocumentos() {
  const supabase = await criarClienteServidor();
  const { data: docs } = await supabase.from("documentos").select("id, titulo, tipo, modelo, atualizado_em").order("atualizado_em", { ascending: false });
  return (
    <>
      <TopoPagina titulo="Devocionais e esboços" resumo="Só você vê o que escreve aqui." voltar={{ href: "/estudar", rotulo: "Estudar" }}>
        <div className="mt-5 flex flex-wrap gap-3">
          <Botao href="/estudar/meus-documentos/novo?tipo=devocional">Novo devocional</Botao>
          <Botao href="/estudar/meus-documentos/novo?tipo=esboco&modelo=conversa" variante="contorno">
            Novo esboço
          </Botao>
        </div>
      </TopoPagina>
      <Container className="py-10">
        {!docs?.length ? (
          <Vazio>Você ainda não escreveu nada. Que tal começar pelo devocional de hoje?</Vazio>
        ) : (
          <Grade>
            {docs.map((d) => (
              <Cartao key={d.id} href={`/estudar/meus-documentos/${d.id}`} rotulo={`${d.tipo === "esboco" ? "Esboço" : "Devocional"} · ${dataCurta(d.atualizado_em)}`} titulo={d.titulo} />
            ))}
          </Grade>
        )}
      </Container>
    </>
  );
}
