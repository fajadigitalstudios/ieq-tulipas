import { notFound } from "next/navigation";
import Link from "@/components/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { concluirAula } from "@/lib/acoes/estudo";
import { Botao, Container, botaoForm } from "@/components/ui";
import { tituloAula } from "@/lib/cursos";
import { Markdown } from "@/components/markdown";
import { PlayerYoutube } from "@/components/player-youtube";
import { ComecarCurso } from "@/components/comecar-curso";
import { CreditoCanal } from "@/components/credito-canal";

export async function generateMetadata({ params }: PageProps<"/estudar/trilhas/curso/[curso]/[aula]">) {
  const { curso, aula } = await params;
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("aulas").select("titulo, cursos!inner(titulo)").eq("slug", aula).eq("cursos.slug", curso).maybeSingle();
  return { title: data ? `${tituloAula(data.titulo)} · ${data.cursos.titulo}` : "Aula", description: data ? `Aula em vídeo do curso online grátis ${data.cursos.titulo}: ${tituloAula(data.titulo)}.` : undefined };
}

export default async function Aula({ params }: PageProps<"/estudar/trilhas/curso/[curso]/[aula]">) {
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
  const { count: concluidas } = usuario
    ? await supabase.from("progresso_aulas").select("aula_id", { count: "exact", head: true }).eq("curso_id", curso.id).eq("user_id", usuario.id).eq("concluida", true)
    : { count: 0 };
  const pct = Math.round(((concluidas ?? 0) / ordenadas.length) * 100);
  const base = `/estudar/trilhas/curso/${curso.slug}`;
  const depois = proxima ? `${base}/${proxima.slug}` : temProva ? `${base}/prova` : base;

  const acoes = (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {usuario && matricula ? (
        <form action={concluirAula} className="w-full sm:w-auto">
          <input type="hidden" name="aula_id" value={atual.id} />
          <input type="hidden" name="curso_id" value={curso.id} />
          <input type="hidden" name="voltar" value={`${base}/${atual.slug}`} />
          <input type="hidden" name="proxima" value={depois} />
          <button className={`${botaoForm} w-full sm:w-auto`}>
            {progresso?.concluida ? "✓ Concluída · " : "✓ Concluir e "}
            {proxima ? "ir para a próxima" : temProva ? "ir para a prova" : "terminar o curso"}
          </button>
        </form>
      ) : usuario ? (
        <ComecarCurso cursoId={curso.id} slug={curso.slug} aula={atual.slug} logado className={`${botaoForm} w-full sm:w-auto`}>Entrar no curso e salvar o progresso</ComecarCurso>
      ) : (
        <Botao href={`/entrar?voltar=${base}/${atual.slug}`} className="w-full sm:w-auto">Entrar para salvar o progresso</Botao>
      )}
      <div className="flex justify-between gap-4 text-sm font-semibold sm:justify-end">
        {i > 0 ? (
          <Link href={`${base}/${ordenadas[i - 1].slug}`} className="rounded-full border border-linha px-4 py-2">
            ← Anterior
          </Link>
        ) : <span />}
        {proxima && (
          <Link href={`${base}/${proxima.slug}`} className="rounded-full border border-linha px-4 py-2">
            Próxima →
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <>
      <div className="border-b border-linha bg-suave">
        <Container className="max-w-4xl py-3 sm:py-5">
          <Link href={base} className="line-clamp-1 text-sm font-semibold text-apagado hover:text-texto">
            ← {curso.titulo}
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <span className="shrink-0 rounded-full bg-texto px-2.5 py-0.5 text-xs font-bold text-fundo">
              Aula {i + 1}/{ordenadas.length}
            </span>
            {usuario && matricula && (
              <span className="flex flex-1 items-center gap-2 text-xs font-semibold text-apagado">
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-linha">
                  <span className="block h-full bg-emerald-500" style={{ width: `${pct}%` }} />
                </span>
                {pct}%
              </span>
            )}
          </div>
          <h1 className="mt-2 text-xl font-bold leading-snug sm:text-3xl">{tituloAula(atual.titulo)}</h1>
        </Container>
      </div>
      <Container className="max-w-4xl py-4 sm:py-8">
        {!conteudo ? (
          <div className="rounded-3xl bg-suave p-8 text-center">
            <p className="font-titulo text-3xl tracking-wide">Falta só um toque</p>
            <p className="mt-2 text-apagado">{usuario ? "Entre no curso, de graça, e todas as aulas abrem." : "Entre com a sua conta, de graça, para abrir todas as aulas."}</p>
            <div className="mt-4">
              <ComecarCurso cursoId={curso.id} slug={curso.slug} aula={atual.slug} logado={!!usuario} aberta={false} className={`${botaoForm} inline-flex items-center justify-center`}>
                {usuario ? "Entrar no curso" : "Entrar com a minha conta"}
              </ComecarCurso>
            </div>
          </div>
        ) : (
          <>
            {conteudo.midia_provedor === "youtube" && conteudo.midia_id && (
              <div className="-mx-5 mb-4 sm:mx-0">
                <PlayerYoutube videoId={conteudo.midia_id} titulo={conteudo.titulo} aulaId={atual.id} inicio={progresso?.concluida ? 0 : (progresso?.posicao_seg ?? 0)} salvar={!!matricula} />
                <div className="px-5 sm:px-0">
                  <CreditoCanal canal={curso.fonte_nome} canalUrl={curso.fonte_url} videoId={conteudo.midia_id} />
                </div>
              </div>
            )}
            {conteudo.midia_provedor === "youtube" && conteudo.midia_id && <div className="mb-6 rounded-2xl border border-linha p-4">{acoes}</div>}
            <Markdown texto={conteudo.texto} />
            {!!conteudo.referencias?.length && <p className="mt-6 text-sm text-apagado">Leituras: {conteudo.referencias.join(" · ")}</p>}
            {conteudo.atividade && (
              <div className="mt-6 rounded-2xl border border-linha p-5">
                <p className="font-bold">Atividade</p>
                <Markdown texto={conteudo.atividade} />
              </div>
            )}
            {!(conteudo.midia_provedor === "youtube" && conteudo.midia_id) && <div className="mt-8 rounded-2xl border border-linha p-4">{acoes}</div>}
          </>
        )}
      </Container>
    </>
  );
}
