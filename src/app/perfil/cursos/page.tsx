import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Botao, Container, TopoPagina, Vazio } from "@/components/ui";
import { CartaoCurso } from "@/components/cartao-curso";

export const metadata: Metadata = { title: "Meus cursos" };

export default async function MeusCursos() {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/entrar?voltar=/perfil/cursos");
  const supabase = await criarClienteServidor();
  const [{ data: matriculas }, { data: progresso }, { data: certificados }] = await Promise.all([
    supabase.from("matriculas").select("curso_id, concluido_em, cursos(slug, titulo, subtitulo, capa_url, carga_horaria_min, categoria_comunidade, fonte_nome, quizzes(id), aulas(count))").eq("user_id", usuario.id),
    supabase.from("progresso_aulas").select("curso_id").eq("user_id", usuario.id).eq("concluida", true),
    supabase.from("certificados").select("codigo, curso_id").eq("user_id", usuario.id),
  ]);
  const certs = new Map((certificados ?? []).map((c) => [c.curso_id, c.codigo]));
  const feitas = new Map<string, number>();
  for (const p of progresso ?? []) feitas.set(p.curso_id, (feitas.get(p.curso_id) ?? 0) + 1);

  return (
    <>
      <TopoPagina cor="roxo" icone="capelo" titulo="Meus cursos" voltar={{ href: "/perfil", rotulo: "Perfil" }} />
      <Container className="py-6 sm:py-10">
        {!matriculas?.length ? (
          <div className="space-y-4">
            <Vazio>Você ainda não começou nenhum curso.</Vazio>
            <Botao href="/estudar/trilhas">Ver as Trilhas</Botao>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {matriculas.map((m) => {
              const total = (m.cursos?.aulas as unknown as { count: number }[] | undefined)?.[0]?.count ?? 0;
              const f = feitas.get(m.curso_id) ?? 0;
              if (!m.cursos) return null;
              return (
                <li key={m.curso_id} className="flex flex-col gap-2">
                  <CartaoCurso c={{ ...m.cursos, aulas: undefined }} progresso={m.concluido_em ? 100 : total ? Math.round((f / total) * 100) : 0} />
                  <p className="px-1 text-xs font-semibold text-apagado">
                    {m.concluido_em ? "✓ Concluído" : `${f} de ${total} aulas`}
                    {certs.get(m.curso_id) && " · Certificado"}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </Container>
    </>
  );
}
