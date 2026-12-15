import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Botao, Cartao, Container, Grade, TopoPagina, Vazio } from "@/components/ui";

export const metadata: Metadata = { title: "Meus cursos" };

export default async function MeusCursos() {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/entrar?voltar=/perfil/cursos");
  const supabase = await criarClienteServidor();
  const [{ data: matriculas }, { data: progresso }, { data: certificados }] = await Promise.all([
    supabase.from("matriculas").select("curso_id, concluido_em, cursos(slug, titulo, subtitulo, aulas(count))").eq("user_id", usuario.id),
    supabase.from("progresso_aulas").select("curso_id").eq("user_id", usuario.id).eq("concluida", true),
    supabase.from("certificados").select("codigo, curso_id").eq("user_id", usuario.id),
  ]);
  const certs = new Map((certificados ?? []).map((c) => [c.curso_id, c.codigo]));
  const feitas = new Map<string, number>();
  for (const p of progresso ?? []) feitas.set(p.curso_id, (feitas.get(p.curso_id) ?? 0) + 1);

  return (
    <>
      <TopoPagina titulo="Meus cursos" voltar={{ href: "/perfil", rotulo: "Perfil" }} />
      <Container className="py-10">
        {!matriculas?.length ? (
          <div className="space-y-4">
            <Vazio>Você ainda não começou nenhum curso.</Vazio>
            <Botao href="/estudar/faculdade">Ver a Faculdade</Botao>
          </div>
        ) : (
          <Grade>
            {matriculas.map((m) => {
              const total = (m.cursos?.aulas as unknown as { count: number }[] | undefined)?.[0]?.count ?? 0;
              const f = feitas.get(m.curso_id) ?? 0;
              return (
                <Cartao key={m.curso_id} href={`/estudar/faculdade/${m.cursos?.slug}`} rotulo={m.concluido_em ? "Concluído" : `${f} de ${total} aulas`} titulo={m.cursos?.titulo ?? ""} texto={m.cursos?.subtitulo}>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-linha">
                    <div className="h-full bg-texto" style={{ width: `${total ? (f / total) * 100 : 0}%` }} />
                  </div>
                  {certs.get(m.curso_id) && (
                    <p className="mt-3 text-sm font-semibold">🎓 Certificado emitido</p>
                  )}
                </Cartao>
              );
            })}
          </Grade>
        )}
      </Container>
    </>
  );
}
