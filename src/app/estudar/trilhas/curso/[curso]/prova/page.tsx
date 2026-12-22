import { notFound, redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { emitirCertificado } from "@/lib/acoes/estudo";
import { Botao, Container, TopoPagina, botaoForm } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { Quiz } from "@/components/quiz";

export const metadata = { title: "Prova final" };

export default async function Prova({ params, searchParams }: PageProps<"/estudar/trilhas/curso/[curso]/prova">) {
  const [{ curso: slug }, sp] = await Promise.all([params, searchParams]);
  const usuario = await usuarioAtual();
  if (!usuario) redirect(`/entrar?voltar=/estudar/trilhas/curso/${slug}/prova`);
  const supabase = await criarClienteServidor();
  const { data: c } = await supabase.from("cursos").select("id, slug, titulo, nota_minima").eq("slug", slug).maybeSingle();
  if (!c) notFound();
  const base = `/estudar/trilhas/curso/${c.slug}`;

  const [{ data: quiz }, { count: total }, { count: feitas }, { data: cert }] = await Promise.all([
    supabase.from("quizzes").select("id, titulo, descricao").eq("curso_id", c.id).maybeSingle(),
    supabase.from("aulas").select("id", { count: "exact", head: true }).eq("curso_id", c.id),
    supabase.from("progresso_aulas").select("aula_id", { count: "exact", head: true }).eq("curso_id", c.id).eq("user_id", usuario.id).eq("concluida", true),
    supabase.from("certificados").select("codigo").eq("curso_id", c.id).eq("user_id", usuario.id).maybeSingle(),
  ]);
  if (!quiz) notFound();
  if (cert) redirect(`/certificado/${cert.codigo}`);
  const { data: perguntas } = await supabase.from("quiz_perguntas").select("id, enunciado, opcoes, ordem").eq("quiz_id", quiz.id).order("ordem");
  const faltam = (total ?? 0) - (feitas ?? 0);

  return (
    <>
      <TopoPagina cor="roxo" titulo={quiz.titulo} resumo={quiz.descricao} voltar={{ href: base, rotulo: c.titulo }} />
      <Container className="max-w-2xl py-10">
        {typeof sp.erro === "string" && <Aviso tipo="erro">{sp.erro}</Aviso>}
        {faltam > 0 ? (
          <div className="rounded-3xl bg-suave p-8 text-center">
            <p className="font-titulo text-3xl tracking-wide">Quase lá!</p>
            <p className="mt-2 text-apagado">
              Faltam {faltam} {faltam === 1 ? "aula" : "aulas"} para liberar a prova. Marque cada aula como concluída ao terminar de assistir.
            </p>
            <div className="mt-4">
              <Botao href={base}>Voltar ao curso</Botao>
            </div>
          </div>
        ) : (
          <Quiz
            quizId={quiz.id}
            minimo={c.nota_minima}
            perguntas={(perguntas ?? []).map((p) => ({ id: p.id, enunciado: p.enunciado, opcoes: p.opcoes as string[] }))}
            depois={
              <form action={emitirCertificado} className="rounded-2xl border-2 border-amarelo bg-amarelo-claro p-6 text-center">
                <p className="font-titulo text-3xl tracking-wide">Parabéns, você foi aprovado(a)!</p>
                <input type="hidden" name="curso_id" value={c.id} />
                <input type="hidden" name="slug" value={c.slug} />
                <button className={`${botaoForm} mt-4`}>Emitir meu certificado</button>
                <p className="mt-2 text-xs text-apagado">O certificado sai com o nome do seu perfil. Confira em Perfil antes de emitir.</p>
              </form>
            }
          />
        )}
      </Container>
    </>
  );
}
