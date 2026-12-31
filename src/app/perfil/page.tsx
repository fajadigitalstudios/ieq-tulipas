import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { NOME_COMPLETO } from "@/lib/nome";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { sair, salvarAniversario, salvarPerfil } from "@/lib/acoes/conta";
import { Container, Selo, botaoForm, campo } from "@/components/ui";
import { MeusFavoritos } from "@/components/favoritos";
import { MusicasPerfil } from "@/components/musicas-perfil";
import { MaisUsados } from "@/components/mais-usados";
import { Aviso } from "@/components/aviso";
import { Icone, Selo as SeloIcone, type NomeIcone, type Tom } from "@/components/icone";
import { lerCapitulo, LIVROS } from "@/lib/biblia";
import { dataCurta, hora, partesData } from "@/lib/tempo";

export const metadata: Metadata = { title: "Meu perfil" };

/** "JHN.3.16" vira nome, endereço e, se pedir, o texto (Bíblia Livre). */
async function versiculo(referencia: string, versao: string | null, comTexto: boolean) {
  const [usfm, c, v] = referencia.split(".");
  const livro = LIVROS.find((l) => l.usfm === usfm);
  if (!livro) return null;
  const texto = comTexto ? (await lerCapitulo(livro, Number(c)))?.find(([n]) => n === Number(v))?.[1] : null;
  return { nome: `${livro.nome} ${c}:${v}`, href: `/estudar/biblia/${livro.slug}/${c}${versao && versao !== "NVI" ? `?v=${versao}` : ""}#v${v}`, texto };
}

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

const ESTADO_PEDIDO: Record<string, [string, "verde" | "amarelo" | "zinc"]> = {
  aprovado: ["No mural", "verde"],
  pendente: ["Em revisão", "amarelo"],
};

export default async function Perfil({ searchParams }: PageProps<"/perfil">) {
  const sp = await searchParams;
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/entrar?voltar=/perfil");

  const supabase = await criarClienteServidor();
  const [{ data: inscricoes }, { data: matriculas }, { data: pedidos }, { data: favoritos }, { data: marcados }, { data: curtidas, count: totalMusicas }, { data: aniversario }] = await Promise.all([
    supabase
      .from("inscricoes")
      .select("id, status, eventos(slug, titulo, inicio), turmas(nome, inicio, cursos(slug, titulo))")
      .eq("user_id", usuario.id)
      .neq("status", "cancelada")
      .order("criado_em", { ascending: false })
      .limit(10),
    supabase.from("matriculas").select("curso_id, concluido_em").eq("user_id", usuario.id),
    supabase.rpc("meus_pedidos_de_oracao"),
    supabase.from("favoritos").select("caminho, titulo").order("criado_em").limit(60),
    supabase.from("biblia_favoritos").select("referencia, versao").order("criado_em", { ascending: false }).limit(1000),
    supabase.from("musicas_curtidas").select("midia_id, titulo, artista", { count: "exact" }).order("criado_em", { ascending: false }).limit(50),
    supabase.from("aniversarios").select("dia, mes").eq("user_id", usuario.id).maybeSingle(),
  ]);

  const nome = usuario.perfil?.apelido || usuario.perfil?.nome?.split(" ")[0] || "bem-vindo";
  const inicial = (usuario.perfil?.nome || usuario.email || "?").trim().charAt(0).toUpperCase();
  const cursosAtivos = (matriculas ?? []).filter((m) => !m.concluido_em).length;
  const cursosFeitos = (matriculas ?? []).length - cursosAtivos;

  // O mesmo versículo pode ter cor e anotação separadas: conta uma vez só
  const refs = [...new Map((marcados ?? []).map((m) => [m.referencia, m.versao])).entries()];
  const versiculos = (await Promise.all(refs.slice(0, 3).map(([ref, versao], i) => versiculo(ref, versao, i === 0)))).filter((v) => v !== null);

  const atalhos: [string, NomeIcone, string, string, Tom][] = [
    ["/perfil/cursos", "capelo", "Meus cursos", [cursosAtivos && `${cursosAtivos} em andamento`, cursosFeitos && `${cursosFeitos} ${cursosFeitos === 1 ? "concluído" : "concluídos"}`].filter(Boolean).join(", ") || "Progresso e certificados", "azul"],
    ["/estudar/meus-documentos", "documento", "Devocionais e anotações", "Só você vê", "amarelo"],
    ["/estudar/biblia", "biblia", "Bíblia", "Ler e ouvir, livro por livro", "vermelho"],
    ["/estudar/planos", "folha", "Planos de leitura", "Um pouco por dia", "amarelo"],
    ["/oracoes", "pomba", "Quarto de Guerra", "Orar pelos pedidos", "vermelho"],
    ["/perfil/escalas", "calendario", "Minhas escalas", "Os dias em que você serve", "neutro"],
    ["/perfil/grupos", "pessoas", "Meus grupos", "Onde você serve ou participa", "neutro"],
    ["/avisos", "envelope", "Avisos e novidades", "O que a igreja mandou para você", "amarelo"],
    ["/lembretes", "sino", "Avisos no celular", "Ligar, desligar e lembretes", "amarelo"],
    ["/estudar/jogos", "controle", "Jogos", "Aprender brincando", "azul"],
  ];

  return (
    <>
      <header className="rounded-b-[2.25rem] rounded-br-lg bg-areia">
        <Container className="flex items-center gap-4 py-4 sm:py-10">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-amarelo font-titulo text-4xl text-zinc-900 sm:h-20 sm:w-20 sm:text-5xl" aria-hidden>
            {inicial}
          </span>
          <div className="min-w-0">
            <h1 className="truncate font-titulo text-4xl leading-none tracking-wide sm:text-6xl">Olá, {nome}</h1>
            <p className="mt-1 truncate text-sm">{usuario.email}</p>
            {usuario.eEquipe && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {usuario.papeis.map((p) => (
                  <Selo key={p} cor="azul">{p}</Selo>
                ))}
              </div>
            )}
          </div>
        </Container>
      </header>

      <Container className="grid gap-8 py-4 sm:py-10 lg:grid-cols-[1fr_340px] lg:gap-10">
        <div className="min-w-0 space-y-8">
          {sp.senha && <Aviso tipo="ok">Senha alterada.</Aviso>}
          {sp.salvo && <Aviso tipo="ok">Dados salvos.</Aviso>}
          {sp.erro === "aniversario" && <Aviso tipo="erro">Confira o dia, o mês e a autorização do aniversário.</Aviso>}
          {sp.erro === "nome" && <Aviso tipo="erro">Escreva o seu nome completo: nome e sobrenome.</Aviso>}

          {/* O que a pessoa mais procura aqui: o versículo e a música */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <section aria-labelledby="meus-versiculos" className="flex flex-col rounded-[2.25rem] rounded-br-lg bg-amarelo p-5 text-zinc-900 [--icone-corte:var(--amarelo)]">
              <h2 id="meus-versiculos" className="flex items-center gap-3 font-titulo text-3xl leading-none tracking-wide">
                <Icone nome="marcador" className="h-8 w-8" /> Meus versículos
              </h2>
              {versiculos.length ? (
                <div className="my-3 flex-1 md:my-4">
                  <Link href={versiculos[0].href} className="block">
                    {versiculos[0].texto && <span className="line-clamp-2 text-lg md:line-clamp-4 font-semibold leading-snug">“{versiculos[0].texto}”</span>}
                    <span className="mt-1 block font-bold underline underline-offset-4">{versiculos[0].nome}</span>
                  </Link>
                  {versiculos.length > 1 && (
                    <ul className="mt-3 hidden flex-wrap gap-2 md:flex">
                      {versiculos.slice(1).map((v) => (
                        <li key={v.nome}>
                          <Link href={v.href} className="inline-flex min-h-11 items-center rounded-full border-2 border-zinc-900 px-4 font-bold">{v.nome}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <p className="my-4 flex-1">Na Bíblia, toque num versículo e guarde. Ele aparece aqui.</p>
              )}
              <Link href={versiculos.length ? "/estudar/biblia/favoritos" : "/estudar/biblia"} className="flex min-h-12 items-center justify-center rounded-full bg-zinc-900 px-5 font-bold text-white">
                {versiculos.length ? (refs.length > 3 ? `Ver os ${refs.length} versículos` : "Ver versículos e anotações") : "Abrir a Bíblia"}
              </Link>
            </section>
            <MusicasPerfil total={totalMusicas ?? 0} musicas={(curtidas ?? []).map((m) => ({ provedor: "youtube", id: m.midia_id, titulo: m.titulo, subtitulo: m.artista ?? undefined }))} />
          </div>

          <MaisUsados />

          {usuario.eEquipe && (
            <Link href="/painel" className="flex items-center gap-4 rounded-3xl rounded-br-lg bg-zinc-900 p-4 text-white [--icone-corte:var(--color-zinc-900)]">
              <Icone nome="engrenagem" className="h-8 w-8 text-amarelo" />
              <span className="min-w-0 flex-1">
                <span className="block font-bold">Painel da equipe</span>
                <span className="text-sm text-white/80">Moderação, conteúdo e QR Code</span>
              </span>
              <span className="text-2xl" aria-hidden>›</span>
            </Link>
          )}

          <MeusFavoritos iniciais={favoritos ?? []} />

          <section>
            <h2 className="mb-3 font-titulo text-3xl tracking-wide">Meu espaço</h2>
            <ul className="grid gap-x-8 md:grid-cols-2">
              {atalhos.map(([href, icone, titulo, texto, tom]) => (
                <li key={href} className="border-b border-linha">
                  <Link href={href} className="flex min-h-16 items-center gap-4 py-2 transition active:scale-[0.98]">
                    <SeloIcone nome={icone} tom={tom} tamanho="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold leading-tight">{titulo}</span>
                      <span className="block text-sm leading-snug text-apagado">{texto}</span>
                    </span>
                    <span className="text-2xl text-apagado" aria-hidden>›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-3 font-titulo text-3xl tracking-wide">Minhas inscrições</h2>
            {!inscricoes?.length ? (
              <p className="rounded-3xl rounded-br-lg bg-suave p-5 text-apagado">
                Nenhuma inscrição ainda. <Link href="/agenda" className="font-semibold text-texto underline">Ver a agenda</Link>
              </p>
            ) : (
              <ul className="space-y-3">
                {inscricoes.map((i) => {
                  const ev = i.eventos;
                  const tu = i.turmas;
                  const quando = ev?.inicio ?? tu?.inicio;
                  const d = quando ? partesData(quando) : null;
                  return (
                    <li key={i.id}>
                      <Link href={ev ? `/agenda/${ev.slug}` : `/estudar/trilhas/curso/${tu?.cursos?.slug}`} className="flex items-center gap-3 rounded-3xl bg-suave p-3 transition hover:bg-linha">
                        <span className="grid h-16 w-16 shrink-0 content-center justify-items-center rounded-2xl bg-vermelho text-center text-white [--icone-corte:var(--vermelho)]">
                          {d ? (
                            <>
                              <span className="font-titulo text-3xl leading-none">{d.dia}</span>
                              <span className="text-xs font-bold uppercase">{d.mes}</span>
                            </>
                          ) : (
                            <Icone nome="capelo" className="h-9 w-9" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-bold leading-snug">{ev ? ev.titulo : `${tu?.cursos?.titulo} — ${tu?.nome}`}</span>
                          {quando && <span className="block text-sm text-apagado">{hora(quando)}</span>}
                          <span className="mt-1 inline-block">
                            <Selo cor={i.status === "confirmada" ? "verde" : "amarelo"}>{i.status === "confirmada" ? "Confirmada" : "Lista de espera"}</Selo>
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section id="pedidos" className="scroll-mt-24">
            <div className="mb-3 flex items-end justify-between gap-3">
              <h2 className="font-titulo text-3xl tracking-wide">Meus pedidos de oração</h2>
              <Link href="/oracoes#enviar" className="shrink-0 text-sm font-semibold underline-offset-4 hover:underline">+ Novo</Link>
            </div>
            {!pedidos?.length ? (
              <p className="rounded-3xl rounded-br-lg bg-suave p-5 text-apagado">
                Você ainda não fez pedidos. <Link href="/oracoes#enviar" className="font-semibold text-texto underline">Pedir oração</Link>
              </p>
            ) : (
              <ul className="space-y-3">
                {pedidos.map((p) => {
                  const [rotulo, cor] = ESTADO_PEDIDO[p.status] ?? ["Não publicado", "zinc"];
                  return (
                    <li key={p.id} className="border-b border-linha pb-4">
                      <p className="line-clamp-3 whitespace-pre-line">{p.texto}</p>
                      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-apagado">
                        <Selo cor={p.visibilidade === "publicacao" ? cor : "zinc"}>{p.visibilidade === "publicacao" ? rotulo : "Só a equipe"}</Selo>
                        {dataCurta(p.criado_em)}
                      </p>
                      {p.oramos > 0 && <p className="mt-1 font-bold">{p.oramos === 1 ? "1 pessoa orou" : `${p.oramos} pessoas oraram`} por você</p>}
                      {p.visibilidade === "equipe" && p.status === "aprovado" && <p className="mt-1 font-bold">A equipe de oração orou por você</p>}
                      {p.nota_moderacao && <p className="mt-1 text-sm">Recado da equipe: {p.nota_moderacao}</p>}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <aside className="h-fit space-y-5 rounded-[2.25rem] rounded-br-lg bg-suave p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="font-titulo text-3xl tracking-wide">Meus dados</h2>
          <form action={salvarPerfil} className="space-y-3">
            <label className="block text-sm font-semibold">
              Nome completo
              <input name="nome" autoComplete="name" required pattern={NOME_COMPLETO} title="Escreva o nome e o sobrenome" defaultValue={usuario.perfil?.nome ?? ""} maxLength={120} className={`${campo} mt-1`} />
            </label>
            <label className="block text-sm font-semibold">
              Apelido <span className="font-normal text-apagado">(aparece em rankings e pedidos)</span>
              <input name="apelido" defaultValue={usuario.perfil?.apelido ?? ""} maxLength={40} className={`${campo} mt-1`} />
            </label>
            <button className={`${botaoForm} w-full`}>Salvar</button>
          </form>
          <form id="aniversario" action={salvarAniversario} className="scroll-mt-24 space-y-3 border-t border-linha pt-4">
            <h3 className="font-bold">Meu aniversário</h3>
            <div className="grid grid-cols-[5rem_1fr] gap-2">
              <label className="text-sm font-semibold">
                Dia
                <input name="dia" type="number" inputMode="numeric" min={1} max={31} required defaultValue={aniversario?.dia} className={`${campo} mt-1`} />
              </label>
              <label className="text-sm font-semibold">
                Mês
                <select name="mes" required defaultValue={aniversario?.mes ?? ""} className={`${campo} mt-1`}>
                  <option value="" disabled>Escolha</option>
                  {MESES.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                </select>
              </label>
            </div>
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" name="aceito" required defaultChecked={!!aniversario} className="mt-0.5 h-5 w-5 shrink-0" />
              <span>Tenho 18 anos ou mais e autorizo a igreja a mostrar meu nome entre os aniversariantes do mês, também no telão.</span>
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button className={botaoForm}>Salvar aniversário</button>
              {aniversario && <button name="tirar" value="1" formNoValidate className="min-h-11 font-semibold underline underline-offset-4">Tirar</button>}
            </div>
          </form>
          <div className="grid grid-cols-2 gap-2 border-t border-linha pt-4 text-sm">
            <Link href="/redefinir-senha" className="flex min-h-11 items-center justify-center rounded-full border border-linha bg-fundo gap-2 font-semibold">
              <Icone nome="chave" className="h-4 w-4" /> Trocar senha
            </Link>
            <form action={sair}>
              <button className="flex min-h-11 w-full items-center justify-center rounded-full border border-linha bg-fundo font-semibold text-vermelho">Sair da conta</button>
            </form>
          </div>
        </aside>
      </Container>
    </>
  );
}
