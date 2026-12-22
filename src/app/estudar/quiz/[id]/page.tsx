import { notFound } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Container, TopoPagina } from "@/components/ui";
import { Quiz } from "@/components/quiz";

export default async function PaginaQuiz({ params }: PageProps<"/estudar/quiz/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await criarClienteServidor();
  const { data: quiz } = await supabase.from("quizzes").select("id, titulo, descricao, demo").eq("id", id).maybeSingle();
  if (!quiz) notFound();
  // A resposta certa não é lida aqui: o banco esconde a coluna e corrige pela função.
  const { data: perguntas } = await supabase.from("quiz_perguntas").select("id, enunciado, opcoes, ordem").eq("quiz_id", id).order("ordem");

  return (
    <>
      <AvisoDemo mostrar={quiz.demo} />
      <TopoPagina cor="roxo" titulo={quiz.titulo} resumo={quiz.descricao} voltar={{ href: "/estudar/jogos", rotulo: "Jogos" }} />
      <Container className="max-w-2xl py-10">
        <Quiz quizId={quiz.id} perguntas={(perguntas ?? []).map((p) => ({ id: p.id, enunciado: p.enunciado, opcoes: p.opcoes as string[] }))} />
      </Container>
    </>
  );
}
