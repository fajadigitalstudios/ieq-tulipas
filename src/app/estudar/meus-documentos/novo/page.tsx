import { Container, TopoPagina } from "@/components/ui";
import { EditorDocumento } from "@/components/editor-documento";
import { EditorDevocional } from "@/components/editor-devocional";
import { livrosOpcoes } from "@/lib/livros-opcoes";

export default async function NovoDocumento({ searchParams }: PageProps<"/estudar/meus-documentos/novo">) {
  const sp = await searchParams;
  const tipo = sp.tipo === "esboco" ? "esboco" : "devocional";
  const modelo = typeof sp.modelo === "string" ? sp.modelo : "livre";
  const pregacao = typeof sp.pregacao === "string" ? sp.pregacao : undefined;
  return (
    <>
      <TopoPagina titulo={tipo === "esboco" ? "Montar meu esboço" : "Montar meu devocional"} voltar={{ href: "/estudar/meus-documentos", rotulo: "Meus documentos" }} />
      <Container className="max-w-3xl py-10">
        {tipo === "devocional" ? <EditorDevocional livros={livrosOpcoes()} /> : <EditorDocumento tipo={tipo} modelo={modelo} pregacaoId={pregacao} />}
      </Container>
    </>
  );
}
