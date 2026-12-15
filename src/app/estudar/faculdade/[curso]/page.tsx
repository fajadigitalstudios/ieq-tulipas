import { notFound } from "next/navigation";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { matricular } from "@/lib/acoes/estudo";
import { inscrever } from "@/lib/acoes/participacao";
import { AvisoDemo, Botao, Container, Selo, TopoPagina, botaoForm } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import { Aviso } from "@/components/aviso";
import { CreditoCanal } from "@/components/credito-canal";
import { dataLonga, duracao, hora } from "@/lib/tempo";

export async function generateMetadata({ params }: PageProps<"/estudar/faculdade/[curso]">) {
  const { curso } = await params;
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("cursos").select("titulo, subtitulo").eq("slug", curso).maybeSingle();
  return { title: data?.titulo ?? "Curso", description: data?.subtitulo ?? undefined };
}

export default async function Curso({ params, searchParams }: PageProps<"/estudar/faculdade/[curso]">) {
  const [{ curso: slug }, sp] = await Promise.all([params, searchParams]);
  const supabase = await criarClienteServidor();
  const { data: c } = await supabase.from("cursos").select("*").eq("slug", slug).maybeSingle();
  if (!c) notFound();

  const usuario = await usuarioAtual();
  const [{ data: modulos }, { data: turmas }, matricula, progresso, { data: prova }, certificado] = await Promise.all([
    supabase.from("modulos").select("id, titulo, ordem, aulas(id, slug, titulo, duracao_seg, aberta, ordem)").eq("curso_id", c.id).order("ordem"),
    supabase.from("turmas").select("*").eq("curso_id", c.id).order("inicio"),
    usuario ? supabase.from("matriculas").select("curso_id").eq("curso_id", c.id).eq("user_id", usuario.id).maybeSingle().then((r) => r.data) : null,
    usuario ? supabase.from("progresso_aulas").select("aula_id, concluida, atualizado_em").eq("curso_id", c.id).eq("user_id", usuario.id).order("atualizado_em", { ascending: false }).then((r) => r.data ?? []) : [],
    supabase.from("quizzes").select("id").eq("curso_id", c.id).maybeSingle(),
    usuario ? supabase.from("certificados").select("codigo").eq("curso_id", c.id).eq("user_id", usuario.id).maybeSingle().then((r) => r.data) : null,
  ]);
  const feitas = new Set(progresso.filter((p) => p.concluida).map((p) => p.aula_id));
  const todas = (modulos ?? []).flatMap((m) => [...m.aulas].sort((a, b) => a.ordem - b.ordem));
  // Continuar: a última aula aberta que ainda não foi concluída; senão, a primeira pendente
  const ultima = progresso.find((p) => !p.concluida)?.aula_id;
  const continuar = todas.find((a) => a.id === ultima) ?? todas.find((a) => !feitas.has(a.id));
  const total = (modulos ?? []).reduce((n, m) => n + m.aulas.length, 0);
  const voltar = `/estudar/faculdade/${c.slug}`;

  return (
    <>
      <AvisoDemo mostrar={c.demo} />
      <TopoPagina titulo={c.titulo} resumo={c.subtitulo} voltar={{ href: "/estudar/faculdade", rotulo: "Faculdade" }}>
        <p className="mt-3 text-sm font-semibold text-apagado">
          {total} aulas · {duracao((c.carga_horaria_min ?? 0) * 60)} {c.instrutor_nome && `· ${c.instrutor_nome}`}
        </p>
      </TopoPagina>
      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_340px]">
        <div>
          <Markdown texto={c.descricao} />
          <CreditoCanal canal={c.fonte_nome} canalUrl={c.fonte_url} />
          {c.pre_requisitos && <p className="mt-4 text-sm text-apagado">Pré-requisitos: {c.pre_requisitos}</p>}

          <h2 className="mt-8 font-titulo text-3xl tracking-wide">Conteúdo</h2>
          <div className="mt-3 space-y-4">
            {modulos?.map((m) => (
              <section key={m.id} className="rounded-2xl border border-linha">
                <h3 className="border-b border-linha p-4 font-bold">{m.titulo}</h3>
                <ul className="divide-y divide-linha">
                  {m.aulas
                    .sort((a, b) => a.ordem - b.ordem)
                    .map((a) => {
                      const pode = a.aberta || matricula;
                      return (
                        <li key={a.id}>
                          {pode ? (
                            <Link href={`${voltar}/${a.slug}`} className="flex items-center justify-between gap-3 p-4 hover:bg-suave">
                              <span>{feitas.has(a.id) ? "✓ " : ""}{a.titulo}</span>
                              <span className="flex items-center gap-2 text-sm text-apagado">
                                {a.aberta && !matricula && <Selo cor="verde">Grátis</Selo>}
                                {duracao(a.duracao_seg)}
                              </span>
                            </Link>
                          ) : (
                            <span className="flex items-center justify-between gap-3 p-4 text-apagado">
                              <span>🔒 {a.titulo}</span>
                              <span className="text-sm">{duracao(a.duracao_seg)}</span>
                            </span>
                          )}
                        </li>
                      );
                    })}
                </ul>
              </section>
            ))}
          </div>
        </div>

        <aside className="h-fit space-y-4">
          <div className="rounded-3xl bg-suave p-6">
            {sp.matricula === "ok" && <Aviso tipo="ok">Matrícula feita. Bons estudos!</Aviso>}
            {matricula ? (
              <>
                <p className="font-titulo text-3xl tracking-wide">Seu progresso</p>
                <p className="text-apagado">
                  {feitas.size} de {total} aulas
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-linha">
                  <div className="h-full bg-texto" style={{ width: `${total ? (feitas.size / total) * 100 : 0}%` }} />
                </div>
                {continuar && (
                  <Botao href={`${voltar}/${continuar.slug}`} className="mt-4 w-full">
                    {feitas.size || progresso.length ? "▶ Continuar de onde parei" : "▶ Começar a primeira aula"}
                  </Botao>
                )}
                {prova && (
                  <div className="mt-4 border-t border-linha pt-4">
                    {certificado ? (
                      <Botao href={`/certificado/${certificado.codigo}`} className="w-full">🎓 Ver meu certificado</Botao>
                    ) : feitas.size >= total ? (
                      <Botao href={`${voltar}/prova`} className="w-full">📝 Fazer a prova final</Botao>
                    ) : (
                      <p className="text-sm text-apagado">📝 A prova final e o certificado são liberados quando você concluir todas as aulas.</p>
                    )}
                  </div>
                )}
              </>
            ) : c.formato === "sob_demanda" ? (
              usuario ? (
                <form action={matricular}>
                  <input type="hidden" name="curso_id" value={c.id} />
                  <input type="hidden" name="slug" value={c.slug} />
                  <button className={`${botaoForm} w-full`}>Começar curso grátis</button>
                </form>
              ) : (
                <Botao href={`/entrar?voltar=${voltar}`} className="w-full">Entrar para começar</Botao>
              )
            ) : (
              <p className="text-apagado">Curso com turmas: escolha uma abaixo.</p>
            )}
          </div>

          {!!turmas?.length && (
            <div className="rounded-3xl border border-linha p-6">
              <p className="font-titulo text-3xl tracking-wide">Turmas</p>
              {typeof sp.inscricao === "string" && (
                <div className="mt-2">
                  <Aviso tipo={sp.inscricao === "erro" ? "erro" : "ok"}>{sp.inscricao === "espera" ? "Turma cheia: você está na lista de espera." : sp.inscricao === "erro" ? "Não foi possível concluir." : "Inscrição registrada."}</Aviso>
                </div>
              )}
              <ul className="mt-3 space-y-4">
                {turmas.map((t) => (
                  <li key={t.id}>
                    <p className="font-semibold">{t.nome}</p>
                    <p className="text-sm first-letter:uppercase text-apagado">
                      {t.inicio ? `${dataLonga(t.inicio)} · ${hora(t.inicio)}` : "Data a definir"} · {t.local ?? t.formato} · {t.vagas} vagas
                    </p>
                    {usuario && t.inscricao_aberta && (
                      <form action={inscrever} className="mt-2">
                        <input type="hidden" name="turma_id" value={t.id} />
                        <input type="hidden" name="voltar" value={voltar} />
                        <input type="hidden" name="chave" value={`${usuario.id}:${t.id}`} />
                        <button className="text-sm font-semibold underline underline-offset-4">Inscrever-me</button>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </Container>
    </>
  );
}
