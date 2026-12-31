import { notFound } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import Link from "@/components/link";
import { Container, TopoPagina } from "@/components/ui";
import { Icone } from "@/components/icone";
import { EditorDocumento } from "@/components/editor-documento";
import { LimparAnotacao } from "@/components/anotar-pregacao";
import { Aviso } from "@/components/aviso";
import { EditorDevocional } from "@/components/editor-devocional";
import { livrosOpcoes } from "@/lib/livros-opcoes";
import type { Devocional } from "@/lib/acoes/estudo";

export default async function Documento({ params, searchParams }: PageProps<"/estudar/meus-documentos/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await criarClienteServidor();
  const { data: doc } = await supabase.from("documentos").select("*").eq("id", id).maybeSingle();
  if (!doc) notFound();
  return (
    <>
      <TopoPagina titulo={doc.titulo} resumo={doc.tipo === "esboco" ? "Esboço" : "Devocional"} voltar={{ href: "/estudar/meus-documentos", rotulo: "Meus textos" }} cor="amarelo" estreito>
        <Link href={`/estudar/meus-documentos/${doc.id}/imprimir`} className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-zinc-900 px-6 font-bold text-white [--icone-corte:var(--color-zinc-900)] sm:inline-flex">
          <Icone nome="baixar" className="h-5 w-5" /> Ver e salvar em PDF
        </Link>
      </TopoPagina>
      <Container className="max-w-3xl py-6 sm:py-10">
        {sp.salvo && (
          <div className="mb-6">
            <LimparAnotacao />
            <Aviso tipo="ok">✓ Salvo! Toque em “Ver e salvar em PDF” para imprimir ou compartilhar.</Aviso>
          </div>
        )}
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
