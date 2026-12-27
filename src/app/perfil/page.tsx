import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { NOME_COMPLETO } from "@/lib/nome";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { sair, salvarPerfil } from "@/lib/acoes/conta";
import { Container, Selo, botaoForm, campo } from "@/components/ui";
import { MeusFavoritos } from "@/components/favoritos";
import { MaisUsados } from "@/components/mais-usados";
import { Aviso } from "@/components/aviso";
import { Icone, tons, type NomeIcone, type Tom } from "@/components/icone";
import { dataCurta, hora, partesData } from "@/lib/tempo";

export const metadata: Metadata = { title: "Meu perfil" };

const ESTADO_PEDIDO: Record<string, [string, "verde" | "amarelo" | "zinc"]> = {
  aprovado: ["No mural", "verde"],
  pendente: ["Em revisão", "amarelo"],
};

export default async function Perfil({ searchParams }: PageProps<"/perfil">) {
  const sp = await searchParams;
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/entrar?voltar=/perfil");

  const supabase = await criarClienteServidor();
  const [{ data: inscricoes }, { data: matriculas }, { data: pedidos }, { data: favoritos }] = await Promise.all([
    supabase
      .from("inscricoes")
      .select("id, status, eventos(slug, titulo, inicio), turmas(nome, inicio, cursos(slug, titulo))")
      .eq("user_id", usuario.id)
      .neq("status", "cancelada")
      .order("criado_em", { ascending: false })
      .limit(10),
    supabase.from("matriculas").select("curso_id, concluido_em").eq("user_id", usuario.id),
    supabase.from("oracoes").select("id, texto, status, visibilidade, oramos, criado_em").eq("autor_id", usuario.id).order("criado_em", { ascending: false }).limit(5),
    supabase.from("favoritos").select("caminho, titulo").order("criado_em").limit(60),
  ]);

  const nome = usuario.perfil?.apelido || usuario.perfil?.nome?.split(" ")[0] || "bem-vindo";
  const inicial = (usuario.perfil?.nome || usuario.email || "?").trim().charAt(0).toUpperCase();
  const cursosAtivos = (matriculas ?? []).filter((m) => !m.concluido_em).length;
  const cursosFeitos = (matriculas ?? []).length - cursosAtivos;

  const atalhos: [string, NomeIcone, string, string, Tom][] = [
    ["/perfil/cursos", "capelo", "Meus cursos", cursosAtivos ? `${cursosAtivos} em andamento` : "Progresso e certificados", "azul"],
    ["/estudar/meus-documentos", "documento", "Devocionais e esboços", "Só você vê", "amarelo"],
    ["/estudar/biblia", "biblia", "Bíblia", "Ler e ouvir, livro por livro", "vermelho"],
    ["/estudar/planos", "folha", "Planos de leitura", "Um pouco por dia", "amarelo"],
    ["/perfil/musicas", "musica", "Minhas músicas", "Sua playlist de curtidas", "roxo"],
    ["/estudar/biblia/favoritos", "marcador", "Favoritos da Bíblia", "Versículos e anotações", "vermelho"],
    ["/oracoes", "pomba", "Quarto de Guerra", "Orar pelos pedidos", "vermelho"],
    ["/perfil/escalas", "calendario", "Minhas escalas", "Os dias em que você serve", "neutro"],
    ["/avisos", "envelope", "Avisos", "Recados da igreja para você", "amarelo"],
    ["/lembretes", "sino", "Lembretes", "Devocional, cultos e escalas", "amarelo"],
    ["/estudar/jogos", "controle", "Jogos", "Aprender brincando", "azul"],
  ];

  return (
    <>
      <header className="rounded-b-[2.25rem] rounded-br-lg bg-areia">
        <Container className="flex items-center gap-4 py-6 sm:py-10">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-amarelo font-titulo text-4xl text-zinc-900 sm:h-20 sm:w-20 sm:text-5xl" aria-hidden>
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

      <Container className="grid gap-8 py-6 sm:py-10 lg:grid-cols-[1fr_340px] lg:gap-10">
        <div className="min-w-0 space-y-8">
          {sp.senha && <Aviso tipo="ok">Senha alterada.</Aviso>}
          {sp.salvo && <Aviso tipo="ok">Dados salvos.</Aviso>}
          {sp.erro === "nome" && <Aviso tipo="erro">Escreva o seu nome completo: nome e sobrenome.</Aviso>}

          <MaisUsados />

          {(cursosAtivos > 0 || cursosFeitos > 0) && (
            <dl className="grid grid-cols-2 gap-3">
              <div>
                <dt className="font-semibold text-apagado">Estudando</dt>
                <dd className="font-titulo text-4xl leading-none">{cursosAtivos}</dd>
              </div>
              <div>
                <dt className="font-semibold text-apagado">Concluídos</dt>
                <dd className="flex items-center gap-2 font-titulo text-4xl leading-none"><Icone nome="medalha" className="h-7 w-7 text-amarelo-escuro" /> {cursosFeitos}</dd>
              </div>
            </dl>
          )}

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
            <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              {atalhos.map(([href, icone, titulo, texto, tom]) => (
                <li key={href}>
                  <Link href={href} className={`flex h-full flex-col justify-between gap-3 rounded-[1.75rem] rounded-br-lg p-4 transition active:scale-[0.97] ${tons[tom].cartao}`}>
                    <Icone nome={icone} className={`h-8 w-8 ${tons[tom].destaque}`} />
                    <span>
                      <span className="block font-bold leading-tight">{titulo}</span>
                      <span className="mt-0.5 block text-sm leading-snug">{texto}</span>
                    </span>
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

          <section>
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
                        {p.oramos > 0 && <span>· {p.oramos} {p.oramos === 1 ? "pessoa orou" : "pessoas oraram"}</span>}
                      </p>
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
