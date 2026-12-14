import { notFound } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container, TopoPagina } from "@/components/ui";
import { EditorDocumento } from "@/components/editor-documento";
import { Aviso } from "@/components/aviso";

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
        <EditorDocumento doc={doc} tipo={doc.tipo === "esboco" ? "esboco" : "devocional"} modelo={doc.modelo ?? "livre"} />
      </Container>
    </>
  );
}
