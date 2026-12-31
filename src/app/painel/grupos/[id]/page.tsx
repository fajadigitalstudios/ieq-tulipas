import type { Metadata } from "next";
import Link from "@/components/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { decidirConteudo, tirarConteudo } from "@/lib/acoes/grupo-midias";
import { salvarEndereco } from "@/lib/acoes/celulas";
import { alterarColaborador } from "@/lib/acoes/pessoas";
import { ConteudoGrupo } from "@/components/painel/conteudo-grupo";
import { BotaoConfirmar } from "@/components/painel/botao-confirmar";
import { Aviso } from "@/components/aviso";
import { Container, PASTILHA_TOPO, Vazio, botaoForm, campo } from "@/components/ui";
import { Icone, type NomeIcone } from "@/components/icone";
import { capaYoutube, codigoYoutube } from "@/lib/youtube";
import { TopoPainel } from "@/components/painel/topo";
import { iconeDoGrupo, type CorGrupo } from "@/lib/grupos";

export const metadata: Metadata = { title: "Página do líder" };

const NOMES: Record<string, string> = { foto: "Foto", youtube: "Vídeo", instagram: "Instagram", material: "Material", devocional: "Devocional" };

export default async function PaginaDoLider({ params, searchParams }: PageProps<"/painel/grupos/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const u = await usuarioAtual();
  if (!u) redirect(`/entrar?voltar=/painel/grupos/${id}`);
  const cuida = u.eEditor || u.gruposLiderados.includes(id);
  const colaborador = !cuida && u.gruposColaborados.includes(id);
  if (!cuida && !colaborador) redirect("/painel?sem_permissao=1");

  const db = await criarClienteServidor();
  const { data: g } = await db.from("grupos").select("id, slug, nome, tipo, status, cor, icone, trilhas(id, categoria)").eq("id", id).maybeSingle();
  if (!g) notFound();
  const escola = g.trilhas.find((t) => t.categoria === "grupos");
  const [{ data: todos }, { count: eventos }, { count: cursos }, { data: membros }, { data: casa }] = await Promise.all([
    db.from("grupo_midias").select("id, tipo, titulo, url, criado_em, status, criado_por").eq("grupo_id", id).neq("status", "recusado").order("criado_em", { ascending: false }).limit(150),
    db.from("eventos").select("id", { count: "exact", head: true }).eq("grupo_id", id).gte("inicio", new Date().toISOString()),
    escola ? db.from("cursos").select("id", { count: "exact", head: true }).eq("trilha_id", escola.id) : Promise.resolve({ count: 0 }),
    cuida ? db.rpc("membros_do_grupo", { p_grupo: id }) : Promise.resolve({ data: [] }),
    db.from("grupo_enderecos").select("endereco").eq("grupo_id", id).maybeSingle(),
  ]);
  const itens = (todos ?? []).filter((i) => i.status === "publicado");
  // O colaborador vê só o que ele mesmo mandou e ainda espera aprovação
  const pendentes = (todos ?? []).filter((i) => i.status === "pendente" && (cuida || i.criado_por === u.id));

  const atalhos: { href: string; icone: NomeIcone; titulo: string; texto: string }[] = colaborador
    ? [{ href: `/igreja/grupos/${g.slug}`, icone: "externo", titulo: "Ver no site", texto: "Como as pessoas veem" }, { href: "/painel/material", icone: "documento", titulo: "Material de apoio", texto: "Para colaboradores" }]
    : [
    { href: `/igreja/grupos/${g.slug}`, icone: "externo", titulo: "Ver no site", texto: g.status === "publicado" ? "Como as pessoas veem" : "Escondido no momento" },
    ...(u.eAdmin || u.gruposEscala.includes(id) ? [{ href: `/painel/escalas?grupo=${g.id}`, icone: "check" as NomeIcone, titulo: "Escala", texto: "Quem serve em cada dia" }] : []),
    { href: `/painel/conteudo/grupos/${g.id}`, icone: "editar", titulo: "Dados do grupo", texto: "Texto, foto de capa, dia, horário, Instagram" },
    { href: `/painel/conteudo/eventos?f=${encodeURIComponent(`grupo_id:${g.id}`)}`, icone: "calendario", titulo: "Agenda do grupo", texto: eventos === 1 ? "1 evento pela frente" : `${eventos ?? 0} eventos pela frente` },
    ...(escola
      ? [{ href: `/painel/conteudo/cursos?f=${encodeURIComponent(`trilha_id:${escola.id}`)}`, icone: "capelo" as NomeIcone, titulo: "Trilha do ministério", texto: `${cursos ?? 0} curso(s)` }]
      : []),
    { href: "/painel/mensagens", icone: "envelope", titulo: "Mensagens", texto: "Quem escreveu para o líder" },
    { href: "/painel/interessados", icone: "ola", titulo: "Interessados", texto: "Quem quer participar" },
  ];

  return (
    <Container className="py-6 sm:py-10">
      <TopoPainel titulo={g.nome} resumo={colaborador ? "Você colabora com este grupo" : "Página do líder"} voltar={{ href: "/painel/grupos", rotulo: "Grupos" }} cor={(g.cor as CorGrupo) ?? "roxo"} icone={iconeDoGrupo(g)}>
        <nav aria-label="Nesta página" className="mt-4 flex flex-wrap gap-2">
          {cuida && !!pendentes.length && <a href="#aprovar" className={PASTILHA_TOPO}>Para aprovar ({pendentes.length})</a>}
          <a href="#adicionar" className={PASTILHA_TOPO}>{colaborador ? "Mandar" : "Adicionar"}</a>
          {cuida && <a href="#equipe" className={PASTILHA_TOPO}>Colaboradores</a>}
          <a href="#na-pagina" className={PASTILHA_TOPO}>Já está na página</a>
        </nav>
      </TopoPainel>

      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {atalhos.map((a) => (
          <li key={a.href}>
            <Link href={a.href} className="flex h-full flex-col rounded-3xl rounded-br-lg bg-suave p-4 transition hover:bg-linha active:scale-[0.98]">
              <Icone nome={a.icone} className="h-8 w-8" />
              <span className="mt-3 text-lg font-bold leading-tight">{a.titulo}</span>
              <span className="mt-1 text-sm leading-snug">{a.texto}</span>
            </Link>
          </li>
        ))}
      </ul>

      {cuida && g.tipo === "celula" && (
        <form id="endereco" action={salvarEndereco} className="mt-8 rounded-3xl rounded-br-lg bg-areia p-5 text-texto">
          <h2 className="font-titulo text-3xl leading-none tracking-wide">Endereço da casa</h2>
          <p id="ajuda-endereco" className="mt-1">Só vê quem você confirmar na célula. No site aparece apenas o bairro, que fica em “Dados do grupo”.</p>
          {sp.endereco === "ok" && <Aviso tipo="ok">Endereço salvo.</Aviso>}
          {sp.endereco === "erro" && <Aviso tipo="erro">Não foi possível salvar. Tente de novo.</Aviso>}
          <input type="hidden" name="grupo" value={g.id} />
          <label className="mt-3 block font-semibold">
            Rua, número e complemento
            <input name="endereco" defaultValue={casa?.endereco ?? ""} maxLength={300} autoComplete="off" aria-describedby="ajuda-endereco" className={`${campo} mt-1`} />
          </label>
          <button className={`${botaoForm} mt-3`}>Salvar endereço</button>
        </form>
      )}

      {!!pendentes.length && (
        <>
          <h2 id="aprovar" className="mt-10 mb-3 flex scroll-mt-36 items-center gap-2 font-titulo text-3xl tracking-wide">
            <span className="h-3 w-3 animate-pulse rounded-full bg-vermelho" aria-hidden /> {cuida ? "Para aprovar" : "Esperando aprovação"} ({pendentes.length})
          </h2>
          <ul className="divide-y divide-linha rounded-3xl rounded-br-lg border-2 border-amarelo">
            {pendentes.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center gap-3 p-3">
                {i.tipo === "foto" && i.url ? (
                  <Image src={i.url} alt="" width={64} height={48} className="h-12 w-16 shrink-0 rounded-lg object-cover" />
                ) : (
                  <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-suave">
                    <Icone nome={i.tipo === "youtube" ? "play" : i.tipo === "instagram" ? "instagram" : "documento"} className="h-5 w-5" />
                  </span>
                )}
                <span className="min-w-[10rem] flex-1">
                  <span className="block text-sm text-apagado">{NOMES[i.tipo] ?? i.tipo}</span>
                  {i.url && /^https?:/.test(i.url) ? (
                    <a href={i.url} target="_blank" rel="noopener noreferrer" className="line-clamp-2 block text-sm font-semibold underline underline-offset-2">{i.titulo || i.url}</a>
                  ) : (
                    <span className="line-clamp-2 block text-sm font-semibold">{i.titulo || i.url}</span>
                  )}
                </span>
                {cuida ? (
                  <span className="flex gap-2">
                    <form action={decidirConteudo}>
                      <input type="hidden" name="id" value={i.id} />
                      <input type="hidden" name="grupo_id" value={g.id} />
                      <input type="hidden" name="aprovar" value="1" />
                      <button className="min-h-11 rounded-full bg-texto px-4 text-sm font-semibold text-fundo">Aprovar</button>
                    </form>
                    <form action={decidirConteudo}>
                      <input type="hidden" name="id" value={i.id} />
                      <input type="hidden" name="grupo_id" value={g.id} />
                      <input type="hidden" name="aprovar" value="0" />
                      <button className="min-h-11 rounded-full border border-linha px-4 text-sm font-semibold">Recusar</button>
                    </form>
                  </span>
                ) : (
                  <form action={tirarConteudo}>
                    <input type="hidden" name="id" value={i.id} />
                    <input type="hidden" name="grupo_id" value={g.id} />
                    <button className="min-h-11 rounded-full border border-linha px-4 text-sm font-semibold">Desistir</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      <h2 id="adicionar" className="mt-10 mb-3 scroll-mt-36 font-titulo text-3xl tracking-wide">{colaborador ? "Mandar para a página do grupo" : "Adicionar na página do grupo"}</h2>
      {colaborador && <p className="mb-3 rounded-xl border-l-4 border-roxo bg-roxo-claro p-3 text-sm text-zinc-900">O que você mandar fica esperando o líder do grupo (ou o super admin) aprovar. Depois de aprovado, aparece no site.</p>}
      <ConteudoGrupo grupoId={g.id} />

      {cuida && (
        <>
          <h2 id="equipe" className="mt-10 mb-1 scroll-mt-36 font-titulo text-3xl tracking-wide">Colaboradores</h2>
          <p className="mb-3 text-sm text-apagado">Integrantes que ajudam a alimentar a página. Eles mandam fotos, vídeos e materiais, e você aprova antes de aparecer.</p>
          {!membros?.length ? (
            <Vazio>Ainda não há integrantes com conta ligados a este grupo.</Vazio>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {membros.map((m) => {
                const nome = m.nome;
                const eColab = m.funcao === "colaborador";
                return (
                  <li key={m.user_id}>
                    <form action={alterarColaborador}>
                      <input type="hidden" name="alvo" value={m.user_id} />
                      <input type="hidden" name="grupo" value={g.id} />
                      <input type="hidden" name="conceder" value={eColab ? "0" : "1"} />
                      <input type="hidden" name="voltar" value={`/painel/grupos/${g.id}?`} />
                      <button aria-pressed={eColab} className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${eColab ? "border-roxo bg-roxo-claro text-roxo" : "border-linha text-apagado hover:border-texto"}`}>
                        {eColab ? "✓ " : "+ "}
                        {nome}
                      </button>
                    </form>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      <h2 id="na-pagina" className="mt-10 mb-3 scroll-mt-36 font-titulo text-3xl tracking-wide">O que já está na página</h2>
      {!itens?.length ? (
        <Vazio>Nada ainda. Comece pelas fotos ou por um vídeo.</Vazio>
      ) : (
        <ul className="divide-y divide-linha rounded-3xl rounded-br-lg bg-suave">
          {itens.map((i) => {
            const miniatura = i.tipo === "foto" ? i.url : i.tipo === "youtube" && i.url ? capaYoutube(codigoYoutube(i.url) ?? "") : null;
            return (
              <li key={i.id} className="flex items-center gap-3 p-3">
                {miniatura ? (
                  <Image src={miniatura} alt="" width={64} height={48} className="h-12 w-16 shrink-0 rounded-lg object-cover" />
                ) : (
                  <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-suave">
                    <Icone nome={i.tipo === "instagram" ? "instagram" : i.tipo === "material" ? "documento" : "livro"} className="h-5 w-5" />
                  </span>
                )}
                <span className="min-w-[10rem] flex-1">
                  <span className="block text-sm text-apagado">{NOMES[i.tipo] ?? i.tipo}</span>
                  <span className="line-clamp-2 block text-sm font-semibold">{i.titulo || i.url}</span>
                </span>
                <form action={tirarConteudo}>
                  <input type="hidden" name="id" value={i.id} />
                  <input type="hidden" name="grupo_id" value={g.id} />
                  <BotaoConfirmar pergunta="Tirar este item da página do grupo?" className="flex h-11 w-11 items-center justify-center rounded-full border border-linha">
                    <Icone nome="fechar" className="h-4 w-4" />
                    <span className="sr-only">Tirar</span>
                  </BotaoConfirmar>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </Container>
  );
}
