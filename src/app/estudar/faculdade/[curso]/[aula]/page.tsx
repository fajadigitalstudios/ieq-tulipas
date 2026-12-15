import { notFound } from "next/navigation";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { concluirAula } from "@/lib/acoes/estudo";
import { Botao, Container, TopoPagina, botaoForm } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import { PlayerYoutube } from "@/components/player-youtube";
import { CreditoCanal } from "@/components/credito-canal";

export default async function Aula({ params }: PageProps<"/estudar/faculdade/[curso]/[aula]">) {
  const { curso: cursoSlug, aula: aulaSlug } = await params;
  const supabase = await criarClienteServidor();
  const { data: curso } = await supabase.from("cursos").select("id, slug, titulo, fonte_nome, fonte_url").eq("slug", cursoSlug).maybeSingle();
  if (!curso) notFound();

  // Lista pública (só títulos); o conteúdo vem da função que checa matrícula
  const { data: aulas } = await supabase.from("aulas").select("id, slug, titulo, ordem, modulo_id, modulos(ordem)").eq("curso_id", curso.id);
  const ordenadas = (aulas ?? []).sort((a, b) => (a.modulos?.ordem ?? 0) - (b.modulos?.ordem ?? 0) || a.ordem - b.ordem);
  const i = ordenadas.findIndex((a) => a.slug === aulaSlug);
  if (i < 0) notFound();
  const atual = ordenadas[i];
  const proxima = ordenadas[i + 1];

  const [{ data: conteudo }, usuario, { count: temProva }] = await Promise.all([
    supabase.rpc("conteudo_aula", { p_aula: atual.id }).maybeSingle(),
    usuarioAtual(),
    supabase.from("quizzes").select("id", { count: "exact", head: true }).eq("curso_id", curso.id),
  ]);
  const [matricula, progresso] = usuario
    ? await Promise.all([
        supabase.from("matriculas").select("curso_id").eq("curso_id", curso.id).eq("user_id", usuario.id).maybeSingle().then((r) => r.data),
        supabase.from("progresso_aulas").select("posicao_seg, concluida").eq("aula_id", atual.id).eq("user_id", usuario.id).maybeSingle().then((r) => r.data),
      ])
    : [null, null];
  const base = `/estudar/faculdade/${curso.slug}`;
  const depois = proxima ? `${base}/${proxima.slug}` : temProva ? `${base}/prova` : base;

  return (
    <>
      <TopoPagina titulo={atual.titulo} resumo={`${curso.titulo} · Aula ${i + 1} de ${ordenadas.length}`} voltar={{ href: base, rotulo: curso.titulo }} />
      <Container className="max-w-4xl py-10">
        {!conteudo ? (
          <div className="rounded-3xl bg-suave p-8 text-center">
            <p className="font-titulo text-3xl tracking-wide">Aula para alunos matriculados</p>
            <p className="mt-2 text-apagado">Faça a matrícula (é grátis) para liberar todas as aulas.</p>
            <div className="mt-4">
              <Botao href={base}>Ver o curso</Botao>
            </div>
          </div>
        ) : (
          <>
            {conteudo.midia_provedor === "youtube" && conteudo.midia_id && (
              <div className="mb-4">
                <PlayerYoutube videoId={conteudo.midia_id} titulo={conteudo.titulo} aulaId={atual.id} inicio={progresso?.concluida ? 0 : (progresso?.posicao_seg ?? 0)} salvar={!!matricula} />
                <CreditoCanal canal={curso.fonte_nome} canalUrl={curso.fonte_url} videoId={conteudo.midia_id} />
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
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-linha pt-6">
              {usuario && matricula ? (
                <form action={concluirAula}>
                  <input type="hidden" name="aula_id" value={atual.id} />
                  <input type="hidden" name="curso_id" value={curso.id} />
                  <input type="hidden" name="voltar" value={`${base}/${atual.slug}`} />
                  <input type="hidden" name="proxima" value={depois} />
                  <button className={botaoForm}>
                    {progresso?.concluida ? "✓ Concluída · " : "✓ Marcar como concluída e "}
                    {proxima ? "ir para a próxima aula" : temProva ? "ir para a prova" : "terminar o curso"}
                  </button>
                </form>
              ) : usuario ? (
                <Botao href={base}>Matricular-se para salvar o progresso</Botao>
              ) : (
                <Botao href={`/entrar?voltar=${base}/${atual.slug}`}>Entrar para salvar o progresso</Botao>
              )}
              <div className="flex gap-4 text-sm font-semibold">
                {i > 0 && (
                  <Link href={`${base}/${ordenadas[i - 1].slug}`} className="underline underline-offset-4">
                    ← Anterior
                  </Link>
                )}
                {proxima && (
                  <Link href={`${base}/${proxima.slug}`} className="underline underline-offset-4">
                    Próxima →
                  </Link>
                )}
              </div>
            </div>
          </>
        )}
      </Container>
    </>
  );
}
