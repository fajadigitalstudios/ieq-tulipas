import Link from "next/link";
import { Container } from "@/components/ui";
import { EditorDocumento } from "@/components/editor-documento";
import { EditorDevocional } from "@/components/editor-devocional";
import { livrosOpcoes } from "@/lib/livros-opcoes";

export default async function NovoDocumento({ searchParams }: PageProps<"/estudar/meus-documentos/novo">) {
  const sp = await searchParams;
  const tipo = sp.tipo === "esboco" ? "esboco" : "devocional";
  const modelo = typeof sp.modelo === "string" ? sp.modelo : "livre";
  const pregacao = typeof sp.pregacao === "string" ? sp.pregacao : undefined;
  // Vindo da Bíblia: o devocional já começa com o versículo escolhido
  const ref = typeof sp.ref === "string" ? sp.ref.slice(0, 80) : "";
  const texto = typeof sp.texto === "string" ? sp.texto.slice(0, 1500) : "";
  const inicial = ref ? { base: ref, versiculos: [{ ref, texto, nota: "" }] } : undefined;
  return (
    <>
      <header className={tipo === "esboco" ? "bg-azul-claro" : "bg-amarelo"}>
        <Container className="max-w-3xl py-6 sm:py-10">
          <Link href="/estudar/meus-documentos" className="text-sm font-medium text-texto/70 hover:text-texto">
            ← Meus textos
          </Link>
          <h1 className="mt-1 font-titulo text-4xl leading-none tracking-wide sm:text-6xl">{tipo === "esboco" ? "Montar meu esboço" : "Montar meu devocional"}</h1>
          <p className="mt-2 text-sm text-texto/75">{tipo === "esboco" ? "Organize a ideia, a passagem e os pontos principais." : "4 passos: tema, versículos, anotações e oração. Depois é só salvar em PDF."}</p>
        </Container>
      </header>
      <Container className="max-w-3xl py-6 sm:py-10">
        {tipo === "devocional" ? <EditorDevocional livros={livrosOpcoes()} inicial={inicial} /> : <EditorDocumento tipo={tipo} modelo={modelo} pregacaoId={pregacao} />}
      </Container>
    </>
  );
}
