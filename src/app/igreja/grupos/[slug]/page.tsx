import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { SeloComunidade } from "@/components/selo-comunidade";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { demonstrarInteresse } from "@/lib/acoes/participacao";
import { AvisoDemo, Botao, Container, botaoForm, campo } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import { Aviso } from "@/components/aviso";
import { Icone } from "@/components/icone";
import { ItemEvento } from "@/components/item-evento";
import { Miniatura } from "@/components/miniatura-mensagem";
import { CartaoCurso } from "@/components/cartao-curso";
import { BotaoTocar, capaYoutube, type Midia } from "@/components/player";
import { diasSemana } from "@/config/igreja";
import { horasAtras } from "@/lib/tempo";
import { configuracao, linkWhatsapp, type ConfigIgreja } from "@/lib/dados";
import { linkEmail, mensagemDaPagina } from "@/lib/whatsapp";
import { TIPOS_GRUPO, corDoGrupo, embedInstagram, iconeDoGrupo } from "@/lib/grupos";

export async function generateMetadata({ params }: PageProps<"/igreja/grupos/[slug]">) {
  const { slug } = await params;
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("grupos").select("nome, proposito").eq("slug", slug).maybeSingle();
  return { title: data?.nome ?? "Grupo", description: data?.proposito ?? undefined };
}

function Bloco({ titulo, children, id }: { titulo: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="mb-4 font-titulo text-3xl tracking-wide">{titulo}</h2>
      {children}
    </section>
  );
}

export default async function Grupo({ params, searchParams }: PageProps<"/igreja/grupos/[slug]">) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const supabase = await criarClienteServidor();
  const { data: g } = await supabase.from("grupos").select("*").eq("slug", slug).maybeSingle();
  if (!g) notFound();

  const [{ data: lideres }, { data: midias }, { data: eventos }, { data: pregacoes }, { data: escola }, usuario] = await Promise.all([
    supabase.from("grupo_lideres").select("nome, funcao, foto_url").eq("grupo_id", g.id).eq("autorizado", true).order("ordem"),
    supabase.from("grupo_midias").select("id, tipo, titulo, url, texto, criado_em").eq("grupo_id", g.id).eq("status", "publicado").order("criado_em", { ascending: false }).limit(150),
    supabase.from("eventos").select("*").neq("visibilidade", "interno").eq("grupo_id", g.id).gte("inicio", horasAtras(6)).order("inicio").limit(6),
    supabase.from("pregacoes").select("slug, titulo, pregador, data, capa_url, midia_id, midia_provedor, duracao_seg").eq("grupo_id", g.id).order("data", { ascending: false }).limit(4),
    supabase.from("trilhas").select("slug, titulo, cursos(slug, titulo, subtitulo, capa_url, categoria_comunidade, fonte_nome, carga_horaria_min, ordem)").eq("grupo_id", g.id).eq("categoria", "grupos").maybeSingle(),
    usuarioAtual(),
  ]);

  const de = (t: string) => (midias ?? []).filter((m) => m.tipo === t);
  const fotos = de("foto");
  const videos: Midia[] = de("youtube").map((v) => ({ titulo: v.titulo ?? "Vídeo", subtitulo: g.nome, provedor: "youtube", id: v.url }));
  const posts = de("instagram").slice(0, 6);
  const materiais = de("material");
  const devocionais = de("devocional").slice(0, 6);
  const cursos = (escola?.cursos ?? []).sort((a, b) => a.ordem - b.ordem);
  const cor = corDoGrupo(g);
  const { valor: cfgIgreja } = await configuracao<ConfigIgreja>("igreja");
  const email = linkEmail(cfgIgreja?.email, `/igreja/grupos/${g.slug}`, g.nome, `Quero participar · ${g.nome}`);
  const whats = linkWhatsapp(cfgIgreja?.whatsapp, mensagemDaPagina(`/igreja/grupos/${g.slug}`, g.nome));
  const ehLider = !!usuario && (usuario.eEditor || usuario.gruposLiderados.includes(g.id));

  const menu = (
    [
      [!!eventos?.length, "agenda", "Agenda"],
      [!!pregacoes?.length || !!videos.length, "videos", "Vídeos"],
      [!!fotos.length, "fotos", "Fotos"],
      [!!devocionais.length, "devocionais", "Devocionais"],
      [!!materiais.length, "materiais", "Materiais"],
      [!!cursos.length, "cursos", "Cursos"],
    ] as [boolean, string, string][]
  ).filter(([tem]) => tem);

  return (
    <>
      <AvisoDemo mostrar={g.demo} />
      <header className={`relative overflow-hidden ${g.foto_url ? "bg-texto text-white" : cor.forte}`}>
        {g.foto_url && <Image src={g.foto_url} alt="" fill priority sizes="100vw" className="object-cover opacity-45" />}
        <Container className="relative py-10 sm:py-14">
          <Link href="/igreja/grupos" className="text-sm font-semibold opacity-80">
            ← Grupos
          </Link>
          <div className="mt-4 flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/90 sm:h-20 sm:w-20">
              <Icone nome={iconeDoGrupo(g)} className={`h-9 w-9 sm:h-11 sm:w-11 ${cor.texto}`} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-widest opacity-80">{TIPOS_GRUPO[g.tipo] ?? "Grupo"}</p>
              <h1 className="font-titulo text-4xl leading-none tracking-wide sm:text-6xl">{g.nome}</h1>
            </div>
          </div>
          {g.proposito && <p className="mt-4 max-w-2xl text-lg opacity-95">{g.proposito}</p>}
          <div className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
            {g.dia_semana != null && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-texto">
                <Icone nome="calendario" className="h-4 w-4" /> {diasSemana[g.dia_semana]} {g.horario}
              </span>
            )}
            {g.local && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-texto">
                <Icone nome="pino" className="h-4 w-4" /> {g.local}
              </span>
            )}
            {g.instagram && (
              <a href={g.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-texto">
                <Icone nome="instagram" className="h-4 w-4" /> Instagram
              </a>
            )}
            {ehLider && (
              <Link href={`/painel/grupos/${g.id}`} className="inline-flex items-center gap-1.5 rounded-full bg-texto px-3 py-1.5 text-fundo">
                <Icone nome="editar" className="h-4 w-4" /> Página do líder
              </Link>
            )}
          </div>
        </Container>
      </header>

      {menu.length > 1 && (
        <nav className="sticky top-0 z-10 border-b border-linha bg-fundo/95 backdrop-blur" aria-label="Partes da página">
          <Container className="flex gap-2 overflow-x-auto py-2 [scrollbar-width:none]">
            {menu.map(([, id, r]) => (
              <a key={id} href={`#${id}`} className="shrink-0 whitespace-nowrap rounded-full border border-linha px-3.5 py-1.5 text-sm font-semibold">
                {r}
              </a>
            ))}
          </Container>
        </nav>
      )}

      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-12">
          {g.slug === "chomneq" && (
            <Link href="/igreja/empresarios" className="flex items-center gap-4 rounded-3xl bg-texto p-5 text-fundo transition hover:-translate-y-0.5">
              <SeloComunidade tamanho={64} className="text-amarelo" />
              <span>
                <span className="block font-titulo text-3xl tracking-wide">Guia de empresários</span>
                <span className="text-sm text-fundo/75">Conheça e contrate os negócios da nossa comunidade →</span>
              </span>
            </Link>
          )}
          {(g.historia || !!g.atividades?.length) && (
            <section>
              <Markdown texto={g.historia} />
              {!!g.atividades?.length && (
                <>
                  <h2 className="mt-6 font-titulo text-3xl tracking-wide">O que fazemos</h2>
                  <ul className="mt-2 list-disc pl-5">
                    {g.atividades.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          )}

          {!!eventos?.length && (
            <Bloco titulo="Próximos encontros" id="agenda">
              <ul className="space-y-2">
                {eventos.map((e) => (
                  <li key={e.id}>
                    <ItemEvento e={e} />
                  </li>
                ))}
              </ul>
            </Bloco>
          )}

          {(!!pregacoes?.length || !!videos.length) && (
            <Bloco titulo="Vídeos e mensagens" id="videos">
              {!!pregacoes?.length && (
                <ul className="mb-6 grid gap-4 sm:grid-cols-2">
                  {pregacoes.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/assistir/${p.slug}`} className="block">
                        <Miniatura p={p} />
                        <span className="mt-2 block font-semibold leading-snug">{p.titulo}</span>
                        <span className="text-sm text-apagado">{p.pregador}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {!!videos.length && (
                <>
                  <BotaoTocar lista={videos} className={`${botaoForm} mb-4 inline-flex items-center gap-2`}>
                    <Icone nome="play" className="h-4 w-4" /> Tocar todos
                  </BotaoTocar>
                  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {videos.map((v, i) => (
                      <li key={`${v.id}-${i}`}>
                        <BotaoTocar lista={videos} inicio={i} className="block w-full text-left" rotulo={`Tocar ${v.titulo}`}>
                          <span className="relative block aspect-video overflow-hidden rounded-xl bg-zinc-900">
                            {v.id && <Image src={capaYoutube(v.id)} alt="" fill sizes="(min-width: 640px) 33vw, 50vw" className="object-cover" />}
                            <span className="absolute inset-0 flex items-center justify-center">
                              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90">
                                <Icone nome="play" className="h-4 w-4" />
                              </span>
                            </span>
                          </span>
                          <span className="mt-1.5 line-clamp-2 block text-sm font-semibold leading-snug">{v.titulo}</span>
                        </BotaoTocar>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Bloco>
          )}

          {!!fotos.length && (
            <Bloco titulo="Fotos" id="fotos">
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {fotos.map((f) => (
                  <li key={f.id}>
                    <a href={f.url ?? "#"} target="_blank" rel="noopener noreferrer" className="relative block aspect-square overflow-hidden rounded-xl bg-suave">
                      {f.url && <Image src={f.url} alt={f.titulo ?? `Foto de ${g.nome}`} fill sizes="(min-width: 640px) 33vw, 50vw" className="object-cover transition hover:scale-105" />}
                    </a>
                  </li>
                ))}
              </ul>
            </Bloco>
          )}

          {!!posts.length && (
            <Bloco titulo="No Instagram">
              <ul className="grid gap-4 sm:grid-cols-2">
                {posts.map((p) => (
                  <li key={p.id} className="overflow-hidden rounded-2xl border border-linha">
                    <iframe src={embedInstagram(p.url) ?? undefined} title={p.titulo ?? "Post do Instagram"} loading="lazy" className="h-[540px] w-full" />
                  </li>
                ))}
              </ul>
            </Bloco>
          )}

          {!!devocionais.length && (
            <Bloco titulo="Devocionais" id="devocionais">
              <div className="space-y-3">
                {devocionais.map((d, i) => (
                  <details key={d.id} open={i === 0} className="rounded-2xl border border-linha p-4 open:bg-suave">
                    <summary className="cursor-pointer font-bold">{d.titulo}</summary>
                    <Markdown texto={d.texto} className="mt-3" />
                  </details>
                ))}
              </div>
            </Bloco>
          )}

          {!!materiais.length && (
            <Bloco titulo="Materiais para baixar" id="materiais">
              <ul className="grid gap-2 sm:grid-cols-2">
                {materiais.map((m) => (
                  <li key={m.id}>
                    <a href={m.url ?? "#"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-2xl border border-linha p-3 transition hover:border-texto">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cor.claro} ${cor.texto}`}>
                        <Icone nome="baixar" className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 font-semibold leading-snug">{m.titulo ?? "Material"}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </Bloco>
          )}

          {!!cursos.length && escola && (
            <Bloco titulo="Cursos do grupo" id="cursos">
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {cursos.map((c) => (
                  <li key={c.slug}>
                    <CartaoCurso c={c} />
                  </li>
                ))}
              </ul>
              <Link href={`/estudar/trilhas/ministerios/${escola.slug}`} className="mt-3 inline-block text-sm font-semibold underline">
                Ver a trilha deste ministério
              </Link>
            </Bloco>
          )}

          {!!lideres?.length && (
            <Bloco titulo="Liderança">
              <ul className="grid gap-3 sm:grid-cols-2">
                {lideres.map((l) => (
                  <li key={l.nome} className="flex items-center gap-3 rounded-2xl border border-linha p-3">
                    {l.foto_url ? (
                      <Image src={l.foto_url} alt="" width={56} height={56} className="h-14 w-14 rounded-full object-cover" />
                    ) : (
                      <span className={`flex h-14 w-14 items-center justify-center rounded-full ${cor.claro} ${cor.texto}`}>
                        <Icone nome="usuario" className="h-6 w-6" />
                      </span>
                    )}
                    <span>
                      <strong>{l.nome}</strong>
                      {l.funcao && <span className="block text-sm text-apagado">{l.funcao}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </Bloco>
          )}
        </div>

        <aside id="participar" className="h-fit scroll-mt-24 rounded-3xl bg-suave p-6 lg:sticky lg:top-16">
          <h2 className="font-titulo text-3xl tracking-wide">Quero participar</h2>
          {whats && (
            <a href={whats} target="_blank" rel="noopener noreferrer" className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 font-semibold text-texto">
              <Icone nome="whatsapp" className="h-5 w-5" /> Chamar no WhatsApp
            </a>
          )}
          {email && (
            <a href={email} className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-linha bg-fundo px-5 text-sm font-semibold">
              <Icone nome="envelope" className="h-4 w-4" /> Mandar e-mail
            </a>
          )}
          {whats && <p className="mt-2 text-center text-xs text-apagado">WhatsApp e e-mail já vão com a mensagem: “quero participar do grupo {g.nome}”.</p>}
          {sp.ok && <Aviso tipo="ok">Recebemos! A liderança vai falar com você.</Aviso>}
          {sp.erro && <Aviso tipo="erro">Não foi possível enviar. Tente de novo.</Aviso>}
          {usuario ? (
            <form action={demonstrarInteresse} className="mt-4 space-y-3">
              <input type="hidden" name="grupo_id" value={g.id} />
              <input type="hidden" name="slug" value={g.slug} />
              <label className="block text-sm font-semibold">
                Como falar com você? (WhatsApp ou e-mail)
                <input name="contato" className={`${campo} mt-1`} maxLength={200} />
              </label>
              <label className="block text-sm font-semibold">
                Mensagem (opcional)
                <textarea name="mensagem" rows={3} className={`${campo} mt-1`} maxLength={1000} />
              </label>
              <button className={`${botaoForm} w-full`}>Enviar</button>
            </form>
          ) : (
            <div className="mt-4">
              <p className="mb-3 text-apagado">Entre na sua conta para avisar a liderança.</p>
              <Botao href={`/entrar?voltar=/igreja/grupos/${g.slug}`}>Entrar</Botao>
            </div>
          )}
        </aside>
      </Container>
    </>
  );
}
