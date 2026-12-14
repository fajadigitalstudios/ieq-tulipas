import { notFound } from "next/navigation";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { concluirAula } from "@/lib/acoes/estudo";
import { Botao, Container, TopoPagina, botaoForm } from "@/components/ui";
import { Markdown } from "@/components/markdown";

export default async function Aula({ params }: PageProps<"/estudar/faculdade/[curso]/[aula]">) {
  const { curso: cursoSlug, aula: aulaSlug } = await params;
  const supabase = await criarClienteServidor();
  const { data: curso } = await supabase.from("cursos").select("id, slug, titulo").eq("slug", cursoSlug).maybeSingle();
  if (!curso) notFound();

  // Lista pública (só títulos); o conteúdo vem da função que checa matrícula
  const { data: aulas } = await supabase.from("aulas").select("id, slug, titulo, ordem, modulo_id, modulos(ordem)").eq("curso_id", curso.id);
  const ordenadas = (aulas ?? []).sort((a, b) => (a.modulos?.ordem ?? 0) - (b.modulos?.ordem ?? 0) || a.ordem - b.ordem);
  const i = ordenadas.findIndex((a) => a.slug === aulaSlug);
  if (i < 0) notFound();
  const atual = ordenadas[i];
  const proxima = ordenadas[i + 1];

  const [{ data: conteudo }, usuario] = await Promise.all([supabase.rpc("conteudo_aula", { p_aula: atual.id }).maybeSingle(), usuarioAtual()]);
  const base = `/estudar/faculdade/${curso.slug}`;

  return (
    <>
      <TopoPagina titulo={atual.titulo} resumo={curso.titulo} voltar={{ href: base, rotulo: curso.titulo }} />
      <Container className="max-w-3xl py-10">
        {!conteudo ? (
          <div className="rounded-3xl bg-suave p-8 text-center">
            <p className="font-titulo text-3xl tracking-wide">Aula para alunos matriculados</p>
            <p className="mt-2 text-apagado">Faça a matrícula para liberar todas as aulas.</p>
            <div className="mt-4">
              <Botao href={base}>Ver o curso</Botao>
            </div>
          </div>
        ) : (
          <>
            {conteudo.midia_provedor === "youtube" && conteudo.midia_id && (
              <div className="mb-6 aspect-video overflow-hidden rounded-2xl bg-texto">
                <iframe src={`https://www.youtube-nocookie.com/embed/${conteudo.midia_id}?rel=0`} title={conteudo.titulo} allow="encrypted-media; picture-in-picture; fullscreen" className="h-full w-full" />
              </div>
            )}
            <Markdown texto={conteudo.texto} />
            {!!conteudo.referencias?.length && <p className="mt-6 text-sm text-apagado">Leituras: {conteudo.referencias.join(" · ")}</p>}
            {conteudo.atividade && (
              <div className="mt-6 rounded-2xl border border-linha p-5">
                <p className="font-bold">Atividade</p>
                <Markdown texto={conteudo.atividade} />
              </div>
            )}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-linha pt-6">
              {usuario ? (
                <form action={concluirAula}>
                  <input type="hidden" name="aula_id" value={atual.id} />
                  <input type="hidden" name="curso_id" value={curso.id} />
                  <input type="hidden" name="voltar" value={`${base}/${atual.slug}`} />
                  <input type="hidden" name="proxima" value={proxima ? `${base}/${proxima.slug}` : base} />
                  <button className={botaoForm}>{proxima ? "Concluir e ir para a próxima" : "Concluir curso"}</button>
                </form>
              ) : (
                <Botao href={`/entrar?voltar=${base}/${atual.slug}`}>Entrar para salvar progresso</Botao>
              )}
              {proxima && (
                <Link href={`${base}/${proxima.slug}`} className="font-semibold underline underline-offset-4">
                  Próxima: {proxima.titulo}
                </Link>
              )}
            </div>
          </>
        )}
      </Container>
    </>
  );
}
