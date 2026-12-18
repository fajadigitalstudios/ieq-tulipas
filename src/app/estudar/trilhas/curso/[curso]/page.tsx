import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ICONE_CURSO, corCurso, tituloAula } from "@/lib/cursos";
import { Icone } from "@/components/icone";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { matricular } from "@/lib/acoes/estudo";
import { inscrever } from "@/lib/acoes/participacao";
import { AvisoDemo, Botao, Container, Selo, botaoForm } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import { Aviso } from "@/components/aviso";
import { CreditoCanal } from "@/components/credito-canal";
import { dataLonga, duracao, hora } from "@/lib/tempo";
import { montarTrilhas, ondeFica } from "@/lib/trilhas";

export async function generateMetadata({ params }: PageProps<"/estudar/trilhas/curso/[curso]">) {
  const { curso } = await params;
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("cursos").select("titulo, subtitulo").eq("slug", curso).maybeSingle();
  return { title: data?.titulo ?? "Curso", description: data?.subtitulo ?? undefined };
}

export default async function Curso({ params, searchParams }: PageProps<"/estudar/trilhas/curso/[curso]">) {
  const [{ curso: slug }, sp] = await Promise.all([params, searchParams]);
  const supabase = await criarClienteServidor();
  const { data: c } = await supabase.from("cursos").select("*").eq("slug", slug).maybeSingle();
  if (!c) notFound();

  const usuario = await usuarioAtual();
  const [onde, { data: modulos }, { data: turmas }, matricula, progresso, { data: prova }, certificado] = await Promise.all([
    montarTrilhas().then((areas) => ondeFica(areas, slug)),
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
  const voltar = `/estudar/trilhas/curso/${c.slug}`;
  const segundos = todas.reduce((n, a) => n + (a.duracao_seg ?? 0), 0) || (c.carga_horaria_min ?? 0) * 60;
  const tempo = segundos ? duracao(segundos) : null;
  const quem = c.instrutor_nome || c.fonte_nome || "IEQ Tulipas";
  // "O que você vai aprender": os módulos (ou as primeiras aulas, quando o curso tem um módulo só)
  const aprender = ((modulos?.length ?? 0) > 1 ? (modulos ?? []).map((m) => m.titulo) : todas.map((a) => tituloAula(a.titulo))).slice(0, 8);
  const icone = ICONE_CURSO[c.categoria_comunidade ?? ""] ?? "capelo";
  const capa = (
    <div className={`relative aspect-video overflow-hidden bg-gradient-to-br ${corCurso(c.slug)}`}>
      {c.capa_url ? (
        <Image src={c.capa_url} alt="" fill priority sizes="(min-width: 1024px) 340px, 100vw" className="object-cover" />
      ) : (
        <span className="absolute inset-0 grid place-items-center text-amarelo" aria-hidden>
          <Icone nome={icone} className="h-16 w-16" />
        </span>
      )}
    </div>
  );
  const podeMatricular = !matricula && c.formato === "sob_demanda";

  return (
    <>
      <AvisoDemo mostrar={c.demo} />
      {/* Abertura no estilo landing: grande, escura, com os temas do curso */}
      <header className={`relative overflow-hidden bg-gradient-to-br ${onde?.area.cor ?? "from-roxo to-zinc-950"} text-white`}>
        <span className="pointer-events-none absolute -right-16 -top-10 opacity-10" aria-hidden>
          <Icone nome={onde?.sub.icone ?? icone} className="h-80 w-80" />
        </span>
        <Container className="relative grid gap-8 py-8 sm:py-14 lg:grid-cols-[1fr_400px] lg:items-center">
          <div className="min-w-0">
            <nav className="flex flex-wrap items-center gap-x-1.5 text-sm font-semibold text-white/70" aria-label="Caminho">
              <Link href="/estudar/trilhas" className="hover:text-white">Trilhas</Link>
              {onde && (
                <>
                  <span aria-hidden>›</span>
                  <Link href={`/estudar/trilhas/${onde.area.id}`} className="hover:text-white">{onde.area.nome}</Link>
                  <span aria-hidden>›</span>
                  <Link href={`/estudar/trilhas/${onde.area.id}/${onde.sub.id}`} className="hover:text-white">{onde.sub.titulo}</Link>
                </>
              )}
            </nav>
            <h1 className="mt-6 break-words text-4xl font-light leading-[1.05] tracking-tight sm:text-6xl">{c.titulo}</h1>
            {c.subtitulo && <p className="mt-4 max-w-xl text-lg font-semibold leading-snug text-white/90 sm:text-xl">{c.subtitulo}</p>}
            {aprender.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2">
                {aprender.slice(0, 5).map((t, i) => (
                  <li key={`${i}-${t}`} className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-white/25 px-3 py-1.5 text-xs text-white/85 sm:text-sm">
                    <Icone nome="check" className="h-3.5 w-3.5 shrink-0 text-amarelo" />
                    <span className="truncate">{t}</span>
                  </li>
                ))}
              </ul>
            )}
            {sp.matricula === "ok" && (
              <div className="mt-5 max-w-md">
                <Aviso tipo="ok">Matrícula feita. Bons estudos!</Aviso>
              </div>
            )}
            {matricula ? (
              <div className="mt-7 max-w-md rounded-2xl bg-white/10 p-4 backdrop-blur">
                <p className="flex justify-between text-sm font-semibold">
                  <span>Seu progresso</span>
                  <span>{feitas.size} de {total} aulas</span>
                </p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full bg-amarelo" style={{ width: `${total ? (feitas.size / total) * 100 : 0}%` }} />
                </div>
                {continuar && (
                  <Link href={`${voltar}/${continuar.slug}`} className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amarelo px-6 font-bold text-zinc-900">
                    <Icone nome="play" className="h-4 w-4" /> {feitas.size || progresso.length ? "Continuar de onde parei" : "Começar a primeira aula"}
                  </Link>
                )}
              </div>
            ) : (
              <div className="mt-7">
                <a href="#inscricao" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-amarelo px-8 font-bold text-zinc-900 hover:brightness-95">
                  Quero fazer este curso
                </a>
                <p className="mt-2 text-sm text-white/70">{["Grátis", "no seu ritmo", `${total} aulas`, tempo].filter(Boolean).join(" · ")}</p>
              </div>
            )}
          </div>
          <div className="hidden overflow-hidden rounded-3xl shadow-2xl ring-1 ring-white/20 lg:block">{capa}</div>
        </Container>
      </header>

      {/* Atalhos da página */}
      <nav className="sticky top-14 z-20 border-b border-linha bg-fundo/95 backdrop-blur sm:top-16" aria-label="Nesta página">
        <Container>
          <ul className="-mx-5 flex gap-1 overflow-x-auto px-5 text-sm font-semibold [scrollbar-width:none] sm:mx-0 sm:px-0">
            {[
              ["#sobre-o-curso", "Sobre o curso"],
              ["#conteudo", "Conteúdo"],
              ["#formato", "Formato"],
              ["#perguntas", "Perguntas"],
            ].map(([h, t]) => (
              <li key={h} className="shrink-0">
                <a href={h} className="inline-flex min-h-12 items-center border-b-2 border-transparent px-3 text-apagado hover:border-texto hover:text-texto">
                  {t}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </nav>

      {/* Sobre o curso */}
      <section id="sobre-o-curso" className="scroll-mt-32 py-10 sm:py-16">
        <Container className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="overflow-hidden rounded-2xl lg:hidden">{capa}</div>
            <h2 className="mt-6 text-3xl font-light leading-tight tracking-tight sm:text-4xl lg:mt-0">{c.subtitulo ?? c.titulo}</h2>
            {c.descricao && (
              <div className="mt-4 text-apagado">
                <Markdown texto={c.descricao} />
              </div>
            )}
          </div>
          <div className="space-y-6">
            <div className="border-l-4 border-amarelo pl-4">
              <h3 className="text-xl font-light">Para quem é esse curso</h3>
              <p className="mt-1 text-sm text-apagado">
                {onde ? `${onde.area.texto} Faz parte da trilha ${onde.area.nome}, em ${onde.sub.titulo}.` : "Para toda a comunidade: membros, visitantes e quem quiser aprender."}
              </p>
            </div>
            <div className="border-l-4 border-linha pl-4">
              <h3 className="text-xl font-light">Antes de começar</h3>
              {c.pre_requisitos ? (
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-apagado">
                  {c.pre_requisitos
                    .split(/\n|;/)
                    .map((r) => r.trim())
                    .filter(Boolean)
                    .map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-apagado">Nenhum requisito: é só ter vontade de aprender.</p>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* O que você vai aprender: cartões que deslizam */}
      {aprender.length > 0 && (
        <section className="bg-zinc-950 py-10 text-white sm:py-16">
          <Container>
            <h2 className="text-3xl font-light tracking-tight sm:text-4xl">O que você vai aprender</h2>
            <p className="mt-2 max-w-xl text-white/70">Passo a passo, do básico ao que você vai usar no dia a dia.</p>
            <ul className="-mx-5 mt-6 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
              {aprender.map((t, i) => (
                <li key={`${i}-${t}`} className="flex min-h-44 w-[75%] shrink-0 snap-start flex-col rounded-2xl border border-white/15 bg-white/5 p-5 sm:w-auto">
                  <span className="text-sm font-bold text-amarelo">{String(i + 1).padStart(2, "0")}</span>
                  <span className="mt-auto text-lg font-light leading-snug">{t}</span>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* Conteúdo: módulo por módulo */}
      <section id="conteudo" className="scroll-mt-32 py-10 sm:py-16">
        <Container className="max-w-4xl">
          <h2 className="text-3xl font-light tracking-tight sm:text-4xl">Conteúdo</h2>
          <p className="mt-2 text-apagado">
            {modulos?.length ?? 0} {(modulos?.length ?? 0) === 1 ? "módulo" : "módulos"} · {total} aulas{tempo ? ` · ${tempo} no total` : ""}
          </p>
          <div className="mt-6 space-y-3">
            {modulos?.map((m, mi) => {
              const doModulo = [...m.aulas].sort((a, b) => a.ordem - b.ordem);
              const seg = doModulo.reduce((n, a) => n + (a.duracao_seg ?? 0), 0);
              return (
                <details key={m.id} open={mi === 0} className="group overflow-hidden rounded-2xl border border-linha">
                  <summary className="flex cursor-pointer list-none items-start gap-4 p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
                    <span className="font-titulo text-3xl leading-none text-apagado">{String(mi + 1).padStart(2, "0")}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg font-semibold leading-snug">{(modulos?.length ?? 0) > 1 ? m.titulo : c.titulo}</span>
                      <span className="mt-0.5 block text-xs font-semibold uppercase tracking-wider text-apagado">
                        Módulo {mi + 1} · {doModulo.length} aulas{seg ? ` · ${duracao(seg)}` : ""}
                      </span>
                    </span>
                    <Icone nome="mais" className="mt-1 h-5 w-5 shrink-0 transition group-open:rotate-45" />
                  </summary>
                  <ul className="divide-y divide-linha border-t border-linha">
                    {doModulo.map((a) => {
                      const pode = a.aberta || matricula;
                      const n = todas.findIndex((x) => x.id === a.id) + 1;
                      const feita = feitas.has(a.id);
                      const corpo = (
                        <>
                          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${feita ? "bg-texto text-amarelo" : pode ? "bg-suave" : "bg-suave text-apagado"}`}>
                            {feita ? <Icone nome="check" className="h-4 w-4" /> : pode ? n : <Icone nome="cadeado" className="h-3.5 w-3.5" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="line-clamp-2 text-sm font-semibold leading-snug">{tituloAula(a.titulo)}</span>
                            <span className="mt-0.5 flex items-center gap-2 text-xs text-apagado">
                              <Icone nome="play" className="h-3 w-3" /> {duracao(a.duracao_seg)}
                              {a.aberta && !matricula && <Selo cor="verde">Aula grátis</Selo>}
                            </span>
                          </span>
                        </>
                      );
                      return (
                        <li key={a.id}>
                          {pode ? (
                            <Link href={`${voltar}/${a.slug}`} className="flex items-center gap-3 px-4 py-3 hover:bg-suave sm:px-5">
                              {corpo}
                            </Link>
                          ) : (
                            <span className="flex items-center gap-3 px-4 py-3 text-apagado sm:px-5">{corpo}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </details>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Com quem você vai aprender */}
      <section className="border-t border-linha py-10 sm:py-16">
        <Container className="grid gap-6 sm:grid-cols-[1fr_2fr] sm:items-center">
          <h2 className="text-3xl font-light leading-tight tracking-tight sm:text-4xl">
            Com quem
            <br className="hidden sm:block" /> você vai aprender
          </h2>
          <div className="flex items-start gap-4 rounded-3xl bg-suave p-5 sm:p-6">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-texto text-amarelo" aria-hidden>
              <Icone nome="usuario" className="h-8 w-8" />
            </span>
            <div className="min-w-0">
              <p className="text-xl font-semibold">{quem}</p>
              {onde && <p className="text-sm text-apagado">{onde.area.nome} · {onde.sub.titulo}</p>}
              <CreditoCanal canal={c.fonte_nome} canalUrl={c.fonte_url} />
            </div>
          </div>
        </Container>
      </section>

      {/* Inscrição: tudo o que vem no curso */}
      <section id="inscricao" className="scroll-mt-32 bg-zinc-950 py-10 text-white sm:py-16">
        <Container className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-3xl font-light tracking-tight sm:text-4xl">Comece hoje, no seu tempo</h2>
            <p className="mt-2 text-white/70">Um presente da IEQ Tulipas para você e para a comunidade.</p>
            <ul className="mt-6 space-y-2.5">
              {[
                `${total} aulas em vídeo${tempo ? ` · ${tempo}` : ""}`,
                "Assista pelo celular ou pelo computador",
                "Seu progresso fica salvo, pare e volte quando quiser",
                prova ? "Prova final e certificado da IEQ Tulipas" : "Material para estudar e revisar",
                "100% grátis, sem pegadinha",
              ].map((t) => (
                <li key={t} className="flex gap-2.5">
                  <Icone nome="check" className="mt-0.5 h-5 w-5 shrink-0 text-amarelo" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-fundo p-6 text-texto shadow-2xl sm:p-8">
            {matricula ? (
              <>
                <p className="text-sm font-semibold uppercase tracking-widest text-apagado">Você já está matriculado</p>
                <p className="mt-1 font-titulo text-4xl tracking-wide">{total ? Math.round((feitas.size / total) * 100) : 0}% concluído</p>
                {continuar && (
                  <Botao href={`${voltar}/${continuar.slug}`} className="mt-4 w-full">
                    <Icone nome="play" className="h-4 w-4" /> {feitas.size ? "Continuar de onde parei" : "Começar a primeira aula"}
                  </Botao>
                )}
                {prova && (
                  <div className="mt-4 border-t border-linha pt-4">
                    {certificado ? (
                      <Botao href={`/certificado/${certificado.codigo}`} className="w-full"><Icone nome="medalha" className="h-5 w-5" /> Ver meu certificado</Botao>
                    ) : feitas.size >= total ? (
                      <Botao href={`${voltar}/prova`} className="w-full"><Icone nome="documento" className="h-5 w-5" /> Fazer a prova final</Botao>
                    ) : (
                      <p className="flex gap-2 text-sm text-apagado"><Icone nome="cadeado" className="mt-0.5 h-4 w-4" /> A prova final e o certificado são liberados quando você concluir todas as aulas.</p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <>
                <p className="text-sm font-semibold uppercase tracking-widest text-apagado">Investimento</p>
                <p className="mt-1 font-titulo text-6xl leading-none tracking-wide">Grátis</p>
                <p className="mt-1 text-sm text-apagado">Só precisa entrar com a sua conta do site.</p>
                <div className="mt-5">
                  {c.formato === "sob_demanda" ? (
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
              </>
            )}
            {!!turmas?.length && (
              <div className="mt-6 border-t border-linha pt-5">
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
          </div>
        </Container>
      </section>

      {/* Formato */}
      <section id="formato" className="scroll-mt-32 py-10 sm:py-16">
        <Container>
          <h2 className="text-3xl font-light tracking-tight sm:text-4xl">Formato</h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {(
              [
                ["tela", c.formato === "presencial" ? "Encontros presenciais" : "100% online"],
                ["relogio", c.formato === "sob_demanda" ? "No seu ritmo" : "Em turma"],
                ["celular", "Feito para o celular"],
                ["medalha", prova ? "Certificado ao concluir" : "Progresso salvo"],
                ["biblia", "Com base na Palavra"],
                ["pessoas", "Feito pela igreja local"],
              ] as const
            ).map(([i, t]) => (
              <li key={t} className="flex flex-col gap-3 rounded-2xl border border-linha p-4 sm:p-5">
                <Icone nome={i} className="h-7 w-7" />
                <span className="font-semibold leading-snug">{t}</span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Perguntas frequentes */}
      <section id="perguntas" className="scroll-mt-32 border-t border-linha py-10 sm:py-16">
        <Container className="max-w-4xl">
          <h2 className="text-3xl font-light tracking-tight sm:text-4xl">Perguntas frequentes</h2>
          <div className="mt-6 divide-y divide-linha border-y border-linha">
            {[
              ["Quanto custa?", "Nada. Todos os cursos das Trilhas são gratuitos, para membros, visitantes e toda a comunidade."],
              ["Preciso ser membro da igreja?", "Não. Qualquer pessoa pode fazer. Só pedimos que entre com uma conta do site para guardar o seu progresso."],
              ["Posso parar e continuar depois?", "Pode. O site lembra a última aula que você assistiu, no celular ou no computador."],
              ["Vou receber certificado?", prova ? "Sim. Ao terminar todas as aulas, você faz a prova final e recebe o certificado da IEQ Tulipas." : "Este curso ainda não tem prova final. Os cursos com certificado mostram isso na página."],
              ["Qual a próxima etapa?", onde ? `Continue em ${onde.sub.titulo}, dentro da trilha ${onde.area.nome}, ou conheça as outras trilhas.` : "Conheça as outras trilhas e escolha o seu próximo passo."],
            ].map(([p, r], i) => (
              <details key={p} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center gap-4 py-4 [&::-webkit-details-marker]:hidden">
                  <span className="text-sm font-bold text-apagado">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1 text-lg font-semibold leading-snug">{p}</span>
                  <Icone nome="mais" className="h-5 w-5 shrink-0 transition group-open:rotate-45" />
                </summary>
                <p className="pb-4 pl-9 text-apagado">{r}</p>
              </details>
            ))}
          </div>
          {onde && (
            <Link href={`/estudar/trilhas/${onde.area.id}/${onde.sub.id}`} className="mt-8 inline-flex items-center gap-2 font-semibold underline underline-offset-4">
              Ver os outros cursos de {onde.sub.titulo} <Icone nome="seta" className="h-4 w-4" />
            </Link>
          )}
        </Container>
      </section>
      {podeMatricular && (
        <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-linha bg-fundo/95 px-4 py-3 backdrop-blur md:bottom-0 lg:hidden">
          {usuario ? (
            <form action={matricular} className="mx-auto max-w-xl">
              <input type="hidden" name="curso_id" value={c.id} />
              <input type="hidden" name="slug" value={c.slug} />
              <button className={`${botaoForm} w-full`}>Começar curso grátis</button>
            </form>
          ) : (
            <Botao href={`/entrar?voltar=${voltar}`} className="mx-auto w-full max-w-xl">Entrar para começar grátis</Botao>
          )}
        </div>
      )}
    </>
  );
}
