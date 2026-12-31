import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "@/components/link";
import { SeloComunidade } from "@/components/selo-comunidade";
import { criarClienteServidor } from "@/lib/supabase/server";
import { noAr } from "@/lib/mensagens";
import { usuarioAtual } from "@/lib/auth";
import { areaTrilha } from "@/lib/trilhas";
import { demonstrarInteresse } from "@/lib/acoes/participacao";
import { AvisoDemo, Botao, Container, botaoForm, campo } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import { Aviso } from "@/components/aviso";
import { Icone } from "@/components/icone";
import { ItemEvento } from "@/components/item-evento";
import { Miniatura } from "@/components/miniatura-mensagem";
import { CartaoCurso } from "@/components/cartao-curso";
import { BotaoTocar, type Midia } from "@/components/player";
import { capaYoutube } from "@/lib/youtube";
import { diasSemana } from "@/config/igreja";
import { horasAtras } from "@/lib/tempo";
import { configuracao, linkWhatsapp, proximosEventos, type ConfigIgreja, type Horario } from "@/lib/dados";
import { eventoDoCulto, proximoCulto } from "@/lib/horarios";
import { linkEmail, mensagemDaPagina } from "@/lib/whatsapp";
import { MolduraInstagram } from "@/components/moldura-instagram";
import { fotosDoDrive } from "@/lib/fotos";
import { CartaoCelula } from "@/components/cartao-celula";
import { celulasNoAr } from "@/lib/celulas";
import { TIPOS_GRUPO, corDoGrupo, embedInstagram, iconeDoGrupo, type COR_GRUPO } from "@/lib/grupos";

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

type Cor = (typeof COR_GRUPO)["roxo"];
type Pessoa = { id: string; nome: string; funcao: string | null; foto_url: string | null };

function Rosto({ p, cor, className }: { p: Pessoa; cor: Cor; className: string }) {
  return p.foto_url ? (
    <Image src={p.foto_url} alt="" width={224} height={224} className={`${className} shrink-0 rounded-full object-cover`} />
  ) : (
    <span className={`${className} flex shrink-0 items-center justify-center rounded-full ${cor.claro} ${cor.texto}`}>
      <Icone nome="usuario" className="h-2/5 w-2/5" />
    </span>
  );
}

function Pessoas({ lista, cor }: { lista: Pessoa[]; cor: Cor }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4">
      {lista.map((p) => (
        <li key={p.id} className="flex flex-col items-center text-center">
          <Rosto p={p} cor={cor} className="h-20 w-20" />
          <strong className="mt-2 leading-tight">{p.nome}</strong>
          {p.funcao && <span className="text-sm text-apagado">{p.funcao}</span>}
        </li>
      ))}
    </ul>
  );
}

/** Parte ainda sem conteúdo: avisa a visita e dá o atalho para quem cuida preencher. */
function EmBreve({ texto, editar }: { texto: string; editar: string | null }) {
  return (
    <p className="rounded-3xl rounded-br-lg bg-suave p-5 text-apagado">
      {texto}
      {editar && (
        <Link href={editar} className="mt-2 block font-semibold text-texto underline underline-offset-4">
          Preencher no painel
        </Link>
      )}
    </p>
  );
}

export default async function Grupo({ params, searchParams }: PageProps<"/igreja/grupos/[slug]">) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const supabase = await criarClienteServidor();
  const { data: g } = await supabase.from("grupos").select("*").eq("slug", slug).maybeSingle();
  if (!g) notFound();

  const [{ data: lideres }, { data: midias }, { data: eventos }, { data: pregacoes }, { data: escola }, { data: galerias }, { valor: horarios }, daIgreja, usuario, celulas, { data: casa }] = await Promise.all([
    supabase.from("grupo_lideres").select("id, nome, funcao, foto_url, papel, bio, instagram").eq("grupo_id", g.id).eq("autorizado", true).order("ordem"),
    supabase.from("grupo_midias").select("id, tipo, titulo, url, texto, criado_em").eq("grupo_id", g.id).eq("status", "publicado").order("criado_em", { ascending: false }).limit(150),
    supabase.from("eventos").select("*").neq("visibilidade", "interno").or(noAr()).eq("grupo_id", g.id).gte("inicio", horasAtras(6)).order("inicio").limit(6),
    supabase.from("pregacoes").select("slug, titulo, pregador, data, capa_url, midia_id, midia_provedor, duracao_seg").or(noAr()).not("midia_url", "is", null).eq("grupo_id", g.id).order("data", { ascending: false }).limit(4),
    supabase.from("trilhas").select("slug, titulo, cursos(slug, titulo, subtitulo, capa_url, categoria_comunidade, fonte_nome, carga_horaria_min, ordem, para_quem, quizzes(id))").eq("grupo_id", g.id).eq("categoria", "grupos").maybeSingle(),
    supabase.from("galerias").select("slug, titulo, data, capa_url, drive_pasta_url, primeira:galeria_fotos(url, ordem)").eq("grupo_id", g.id).eq("status", "publicado").order("data", { ascending: false }).order("ordem", { referencedTable: "primeira" }).limit(1, { referencedTable: "primeira" }).limit(6),
    configuracao<Horario[]>("horarios"),
    proximosEventos(8, "culto"),
    usuarioAtual(),
    // O ministério de células mostra todas; os outros, só as suas
    g.tipo === "celula" ? [] : celulasNoAr(g.slug === "celulas" ? undefined : g.id),
    // O banco só entrega o endereço da casa para quem é da célula
    supabase.from("grupo_enderecos").select("endereco").eq("grupo_id", g.id).maybeSingle(),
  ]);
  const eCelula = g.tipo === "celula";

  // A pasta do Drive ainda sem foto não aparece
  const albuns = (await Promise.all((galerias ?? []).map(async (a) => ({ ...a, capa: a.capa_url ?? a.primeira[0]?.url ?? (await fotosDoDrive(a.drive_pasta_url))[0]?.url })))).filter((a) => a.capa || !a.drive_pasta_url);

  const de = (t: string) => (midias ?? []).filter((m) => m.tipo === t);
  const fotos = de("foto");
  const videos: Midia[] = de("youtube").map((v) => ({ titulo: v.titulo ?? "Vídeo", subtitulo: g.nome, provedor: "youtube", id: v.url }));
  const posts = de("instagram").slice(0, 6);
  const materiais = de("material");
  const devocionais = de("devocional").slice(0, 6);
  // Cursos de professor e de líder ficam só nas Trilhas
  const cursos = (escola?.cursos ?? []).filter((c) => c.para_quem !== "lideres").sort((a, b) => a.ordem - b.ordem);
  const cor = corDoGrupo(g);
  const { valor: cfgIgreja } = await configuracao<ConfigIgreja>("igreja");
  const email = linkEmail(cfgIgreja?.email, `/igreja/grupos/${g.slug}`, g.nome, `Quero participar · ${g.nome}`);
  const whats = linkWhatsapp(cfgIgreja?.whatsapp, mensagemDaPagina(`/igreja/grupos/${g.slug}`, g.nome));
  const ehLider = !!usuario && (usuario.eEditor || usuario.gruposLiderados.includes(g.id));

  const pessoas = lideres ?? [];
  const chefes = pessoas.filter((l) => l.papel === "lider");
  const subdiretoria = pessoas.filter((l) => l.papel === "subdiretoria");
  const membros = pessoas.filter((l) => l.papel === "membro");
  // O culto do próprio grupo vale mais; sem ele, o próximo culto da igreja
  const semanal = proximoCulto(horarios, daIgreja);
  const doGrupo = eventos?.find((e) => e.tipo === "culto");
  // A CHOMNEQ tem culto próprio: sem data marcada, mostra "em breve" e não o culto da igreja
  const cultoProprio = g.slug === "chomneq";
  const culto = doGrupo ?? (cultoProprio ? null : eventoDoCulto(daIgreja, semanal));
  const editar = usuario?.eEditor ? `/painel/conteudo/grupos/${g.id}` : null;

  const menu = (
    [
      [true, "sobre", "Sobre"],
      [true, "lider", "Líder"],
      [!!celulas.length, "celulas", "Células"],
      [!eCelula, "culto", "Próximo culto"],
      [!eCelula || !!eventos?.length, "agenda", "Agenda"],
      [!eCelula || !!fotos.length || !!albuns.length, "fotos", "Fotos"],
      [true, "membros", "Membros"],
      [!!pregacoes?.length || !!videos.length, "videos", "Vídeos"],
      [!!devocionais.length, "devocionais", "Devocionais"],
      [!!materiais.length, "materiais", "Materiais"],
      [!!cursos.length, "cursos", "Cursos"],
    ] as [boolean, string, string][]
  ).filter(([tem]) => tem);

  return (
    <>
      <AvisoDemo mostrar={g.demo} />
      <header className={`relative overflow-hidden rounded-b-[2.25rem] rounded-br-lg ${g.foto_url ? "bg-texto text-white" : cor.forte}`}>
        {g.foto_url && <Image src={g.foto_url} alt="" fill priority sizes="100vw" className="object-cover opacity-45" />}
        <Container className="relative pb-8 pt-3 sm:pb-12 sm:pt-6">
          <Link href={eCelula ? "/igreja/celulas" : "/igreja/grupos"} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold underline-offset-4 hover:underline">
            ‹ {eCelula ? "Células" : "Grupos"}
          </Link>
          <div className="mt-2 flex items-end gap-4">
            <Icone nome={iconeDoGrupo(g)} className="order-last ml-auto h-16 w-16 shrink-0 sm:h-32 sm:w-32" />
            <div className="min-w-0">
              <p className="font-semibold">{TIPOS_GRUPO[g.tipo] ?? "Grupo"}</p>
              <h1 className="text-balance break-words font-titulo text-[2.9rem] leading-[0.9] tracking-wide sm:text-7xl">{g.nome}</h1>
            </div>
          </div>
          {g.proposito && <p className="mt-4 max-w-2xl text-lg font-medium leading-snug">{g.proposito}</p>}
          <div className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
            {g.dia_semana != null && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-zinc-900">
                <Icone nome="calendario" className="h-4 w-4" /> {diasSemana[g.dia_semana]} {g.horario}
              </span>
            )}
            {g.local && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-zinc-900">
                <Icone nome="pino" className="h-4 w-4" /> {g.local}
              </span>
            )}
            {g.instagram && (
              <a href={g.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-zinc-900">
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
          {eCelula && (
            <section aria-labelledby="onde" className="rounded-[2.25rem] rounded-br-lg bg-areia p-6 text-texto [--icone-corte:var(--areia)] sm:p-8">
              <h2 id="onde" className="font-bold">Quando e onde</h2>
              <p className="mt-1 font-titulo text-5xl leading-[0.95] tracking-wide sm:text-6xl">{g.dia_semana == null ? "Dia a combinar" : [diasSemana[g.dia_semana], g.horario].filter(Boolean).join(", ")}</p>
              <p className="mt-3 flex items-start gap-2 text-lg font-semibold leading-snug">
                <Icone nome="pino" className="mt-0.5 h-6 w-6 shrink-0" /> <span>{[casa?.endereco, g.local].filter(Boolean).join(" · ") || "Pergunte o lugar ao líder"}</span>
              </p>
              {casa ? (
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${casa.endereco}, Jundiaí`)}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-12 items-center rounded-full bg-texto px-6 font-bold text-fundo">
                  Abrir no mapa
                </a>
              ) : (
                <p className="mt-2">O endereço da casa aparece aqui quando o líder confirmar você na célula.</p>
              )}
            </section>
          )}
          <Bloco titulo={eCelula ? "Sobre a célula" : "Sobre o grupo"} id="sobre">
              <Markdown texto={g.historia ?? g.proposito ?? "A descrição deste grupo chega em breve."} />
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
          </Bloco>

          {!!celulas.length && (
            <Bloco titulo={g.slug === "celulas" ? "Quando e onde" : "Células deste grupo"} id="celulas">
              <ul className="grid gap-3 sm:grid-cols-2">
                {celulas.map((c) => (
                  <li key={c.id}>
                    <CartaoCelula c={c} />
                  </li>
                ))}
              </ul>
            </Bloco>
          )}

          <Bloco titulo={chefes.length > 1 ? "Líderes" : eCelula ? "Líder da célula" : "Líder do grupo"} id="lider">
            {chefes.length ? (
              <ul className="space-y-4">
                {chefes.map((l) => (
                  <li key={l.id} className="flex flex-col gap-4 rounded-3xl bg-suave p-5 sm:flex-row sm:items-center">
                    <Rosto p={l} cor={cor} className="h-28 w-28" />
                    <div className="min-w-0">
                      <p className="text-2xl font-bold leading-tight">{l.nome}</p>
                      <p className="text-apagado">{l.funcao ?? "Líder"}</p>
                      <Markdown texto={l.bio} className="mt-2" />
                      {l.instagram && (
                        <a href={l.instagram} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline underline-offset-4">
                          <Icone nome="instagram" className="h-4 w-4" /> Instagram
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmBreve texto="O perfil do líder chega em breve." editar={editar} />
            )}
            {!!subdiretoria.length && (
              <>
                <h3 className="mb-3 mt-6 font-titulo text-2xl tracking-wide">Subdiretoria</h3>
                <Pessoas lista={subdiretoria} cor={cor} />
              </>
            )}
          </Bloco>

          {!eCelula && <Bloco titulo="Próximo culto" id="culto">
            {culto ? (
              <ItemEvento e={culto} />
            ) : semanal && !cultoProprio ? (
              <Link href="/igreja" className="flex items-center gap-4 rounded-3xl rounded-br-lg bg-suave p-4 transition hover:bg-linha active:scale-[0.98]">
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${cor.claro} ${cor.texto}`}>
                  <Icone nome="igreja" className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block">{semanal.nome}</strong>
                  <span className="text-sm text-apagado">
                    {semanal.quando} · {semanal.hora.replace(":", "h")} · toda a igreja
                  </span>
                </span>
                <span aria-hidden>›</span>
              </Link>
            ) : (
              <EmBreve texto={cultoProprio ? "Em breve. Quando a data for marcada, ela aparece aqui." : "O próximo culto aparece aqui."} editar={null} />
            )}
          </Bloco>}

          {!eCelula && !eventos?.length && (
            <Bloco titulo="Próximas agendas" id="agenda">
              <EmBreve texto="Nenhum encontro marcado por enquanto." editar={null} />
              <Link href="/agenda" className="mt-3 inline-block text-sm font-semibold underline underline-offset-4">
                Ver a agenda da igreja
              </Link>
            </Bloco>
          )}
          {!!eventos?.length && (
            <Bloco titulo="Próximas agendas" id="agenda">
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

          {(!eCelula || !!fotos.length || !!albuns.length) && <Bloco titulo="Galeria de fotos" id="fotos">
            {!!albuns.length && (
              <ul className="mb-4 grid gap-3 sm:grid-cols-2">
                {albuns.map((a) => {
                  const { capa } = a;
                  return (
                    <li key={a.slug}>
                      <Link href={`/fotos/${a.slug}`} className="relative flex aspect-[4/3] items-end overflow-hidden rounded-2xl bg-zinc-900 p-4 text-white">
                        {capa && <Image src={capa} unoptimized={capa.includes("googleusercontent.com")} alt="" fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover opacity-75" />}
                        <span className="relative font-bold drop-shadow">{a.titulo}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
            {!!fotos.length && (
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {fotos.map((f) => (
                  <li key={f.id}>
                    <a href={f.url ?? "#"} target="_blank" rel="noopener noreferrer" className="relative block aspect-square overflow-hidden rounded-xl bg-suave">
                      {f.url && <Image src={f.url} alt={f.titulo ?? `Foto de ${g.nome}`} fill sizes="(min-width: 640px) 33vw, 50vw" className="object-cover transition hover:scale-105" />}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {!fotos.length && !albuns.length && <EmBreve texto="As fotos deste grupo chegam em breve." editar={ehLider ? `/painel/grupos/${g.id}` : null} />}
            <Link href="/fotos" className="mt-3 inline-block text-sm font-semibold underline underline-offset-4">
              Ver todas as fotos e vídeos da igreja
            </Link>
          </Bloco>}

          <Bloco titulo="Quem faz parte" id="membros">
            {membros.length ? <Pessoas lista={membros} cor={cor} /> : <EmBreve texto="Os membros aparecem aqui com a autorização de cada um." editar={editar} />}
            <a href="#participar" className="mt-3 inline-block text-sm font-semibold underline underline-offset-4">
              Quero fazer parte
            </a>
          </Bloco>

          {!!posts.length && (
            <Bloco titulo="No Instagram">
              <ul className="grid gap-4 sm:grid-cols-2">
                {posts.map((p) => (
                  <li key={p.id} className="overflow-hidden rounded-2xl border border-linha">
                    <MolduraInstagram src={embedInstagram(p.url) ?? ""} titulo={p.titulo ?? "Post do Instagram"} className="h-[540px] w-full" />
                  </li>
                ))}
              </ul>
            </Bloco>
          )}

          {!!devocionais.length && (
            <Bloco titulo="Devocionais" id="devocionais">
              <div className="space-y-3">
                {devocionais.map((d, i) => (
                  <details key={d.id} open={i === 0} className="rounded-3xl rounded-br-lg bg-suave p-4">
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
                    <a href={m.url ?? "#"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-3xl rounded-br-lg bg-suave p-3 transition hover:bg-linha active:scale-[0.98]">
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
              <Link href={areaTrilha("vida-com-jesus")?.trilhas?.includes(escola.slug) ? "/estudar/trilhas/vida-com-jesus" : `/estudar/trilhas/ministerios/${escola.slug.replace(/^escola-/, "")}`} className="mt-3 inline-block text-sm font-semibold underline">
                Ver todos os cursos
              </Link>
            </Bloco>
          )}
        </div>

        <aside id="participar" className="h-fit scroll-mt-24 rounded-3xl bg-suave p-6 lg:sticky lg:top-16">
          <h2 className="font-titulo text-3xl tracking-wide">Quero participar</h2>
          {g.tipo !== "igreja" && (
            <Link href={`/contato/mensagens/nova?tipo=lider&grupo=${g.id}`} className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-texto px-5 font-semibold text-fundo [--icone-corte:var(--texto)]">
              <Icone nome="balao" className="h-5 w-5" /> Falar com o líder
            </Link>
          )}
          {g.tipo !== "igreja" && (
            <Link href="/perfil/grupos" className="mt-2 flex min-h-12 w-full items-center justify-center rounded-full border-2 border-texto px-5 font-semibold">
              {eCelula ? "Já sou desta célula" : "Já sou deste grupo"}
            </Link>
          )}
          {whats && (
            <a href={whats} target="_blank" rel="noopener noreferrer" className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#15803d] px-5 font-semibold text-white">
              <Icone nome="whatsapp" className="h-5 w-5" /> Chamar no WhatsApp
            </a>
          )}
          {email && (
            <a href={email} className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-linha bg-fundo px-5 text-sm font-semibold">
              <Icone nome="envelope" className="h-4 w-4" /> Mandar e-mail
            </a>
          )}
          {whats && <p className="mt-2 text-center text-xs text-apagado">WhatsApp e e-mail já vão com a mensagem: “quero participar {/^célula/i.test(g.nome) ? "da" : eCelula ? "da célula" : "do grupo"} {g.nome}”.</p>}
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
                <textarea name="mensagem" rows={3} className={`${campo} mt-1`} maxLength={900} />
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
