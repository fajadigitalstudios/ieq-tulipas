import { notFound } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container, TopoPagina } from "@/components/ui";
import { EditorDocumento } from "@/components/editor-documento";
import { Aviso } from "@/components/aviso";
import { EditorDevocional } from "@/components/editor-devocional";
import { livrosOpcoes } from "@/lib/livros-opcoes";
import { Botao } from "@/components/ui";
import type { Devocional } from "@/lib/acoes/estudo";

export default async function Documento({ params, searchParams }: PageProps<"/estudar/meus-documentos/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await criarClienteServidor();
  const { data: doc } = await supabase.from("documentos").select("*").eq("id", id).maybeSingle();
  if (!doc) notFound();
  return (
    <>
      <TopoPagina titulo={doc.titulo} voltar={{ href: "/estudar/meus-documentos", rotulo: "Meus documentos" }} />
      <Container className="max-w-3xl py-10">
        {sp.salvo && (
          <div className="mb-6">
            <Aviso tipo="ok">Salvo.</Aviso>
          </div>
        )}
        <div className="mb-6 flex flex-wrap gap-3">
          <Botao href={`/estudar/meus-documentos/${doc.id}/imprimir`}>📄 Ver e salvar em PDF</Botao>
        </div>
        {doc.tipo === "devocional" ? (
          <EditorDevocional id={doc.id} livros={livrosOpcoes()} inicial={paraDevocional(doc.titulo, doc.conteudo)} />
        ) : (
          <EditorDocumento doc={doc} tipo="esboco" modelo={doc.modelo ?? "livre"} />
        )}
      </Container>
    </>
  );
}

/** Converte devocionais antigos (texto livre) para o formato com versículos. */
function paraDevocional(titulo: string, conteudo: unknown): Partial<Devocional> {
  const c = (conteudo ?? {}) as Partial<Devocional> & { texto?: string; passagem?: string };
  if (Array.isArray(c.versiculos)) return c;
  return { tema: titulo, base: c.passagem, introducao: c.texto, aplicacao: c.aplicacao, versiculos: [] };
}
