import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { Container } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { Icone, type NomeIcone } from "@/components/icone";

export const metadata: Metadata = { title: "Painel" };

type Bloco = { href: string; emoji: string; titulo: string; texto: string; cor: string; numero?: number; alerta?: boolean };

export default async function Painel({ searchParams }: PageProps<"/painel">) {
  const sp = await searchParams;
  const supabase = await criarClienteServidor();
  const usuario = await usuarioAtual();
  const [{ data: fila }, { count: eventos }, { count: interesses }, { count: agendaPendente }, { count: conversasNovas }, { count: empresasPendentes }] = await Promise.all([
    supabase.rpc("fila_moderacao"),
    supabase.from("eventos").select("id", { count: "exact", head: true }).gte("inicio", new Date().toISOString()),
    supabase.from("grupo_interesses").select("id", { count: "exact", head: true }).eq("atendido", false),
    supabase.from("eventos").select("id", { count: "exact", head: true }).eq("aguardando_aprovacao", true),
    supabase.from("conversas").select("id", { count: "exact", head: true }).eq("nova_para_igreja", true).neq("status", "encerrada"),
    supabase.from("empresas").select("id", { count: "exact", head: true }).eq("status", "pendente"),
  ]);
  // Conteúdo que colaboradores mandaram e espera o líder (ou o super admin)
  const cuidados = usuario?.eEditor ? null : usuario?.gruposLiderados ?? [];
  let qPend = supabase.from("grupo_midias").select("grupo_id").eq("status", "pendente");
  if (cuidados) qPend = qPend.in("grupo_id", cuidados.length ? cuidados : ["00000000-0000-0000-0000-000000000000"]);
  const { data: pendGrupos } = usuario?.eEditor || usuario?.eLider ? await qPend : { data: [] };
  const grupoPend = pendGrupos?.[0]?.grupo_id;
  const { count: noticiasPend } = usuario?.eEditor ? await supabase.from("noticias").select("id", { count: "exact", head: true }).eq("status", "pendente") : { count: 0 };
  const pendentes = (fila ?? []).filter((f) => f.status === "pendente" || f.pedido_retirada).length;
  const editor = !!usuario?.eEditor;
  const agenda = editor || !!usuario?.eSecretaria || !!usuario?.eLider;
  const moderador = !!usuario?.eAdmin || !!usuario?.papeis.includes("moderador");
  const papeisTexto = [
    usuario?.eAdmin && "Super admin",
    usuario?.papeis.includes("secretaria") && !usuario?.eAdmin && "Secretaria",
    usuario?.eLider && `Líder de ${usuario.gruposLiderados.length > 1 ? `${usuario.gruposLiderados.length} grupos` : "grupo"}`,
    usuario?.papeis.includes("instrutor") && "Professor",
    usuario?.eColaborador && "Colaborador de grupo",
    usuario?.papeis.includes("blog") && "Editor do blog",
  ]
    .filter(Boolean)
    .join(" · ");

  // O que precisa de alguém agora
  const atencao: Bloco[] = [
    ...(usuario?.eAdmin || usuario?.eSecretaria ? [{ href: "/painel/mensagens", emoji: "envelope", titulo: "Linha privada", texto: "Mensagens e pedidos", cor: "bg-amarelo-claro border-amarelo/30", numero: conversasNovas ?? 0, alerta: (conversasNovas ?? 0) > 0 }] : []),
    ...(usuario?.eAdmin ? [{ href: "/painel/calendario", emoji: "calendario", titulo: "Agenda para aprovar", texto: "Marcada pela secretaria", cor: "bg-amarelo-claro border-amarelo/30", numero: agendaPendente ?? 0, alerta: (agendaPendente ?? 0) > 0 }] : []),
    ...(pendGrupos?.length ? [{ href: grupoPend ? `/painel/grupos/${grupoPend}` : "/painel/grupos", emoji: "pessoas", titulo: "Grupos para aprovar", texto: "Enviado por colaboradores", cor: "bg-roxo-claro border-roxo/20", numero: pendGrupos.length, alerta: true }] : []),
    ...(moderador ? [{ href: "/painel/moderacao", emoji: "check", titulo: "Para aprovar", texto: "Orações e testemunhos", cor: "bg-vermelho-claro border-vermelho/20", numero: pendentes, alerta: pendentes > 0 }] : []),
    ...(editor || usuario?.eLider ? [{ href: "/painel/interessados", emoji: "ola", titulo: "Interessados", texto: "Querem entrar num grupo", cor: "bg-roxo-claro border-roxo/20", numero: interesses ?? 0, alerta: (interesses ?? 0) > 0 }] : []),
    ...(agenda ? [{ href: "/painel/conteudo/eventos", emoji: "calendario", titulo: "Eventos futuros", texto: editor || usuario?.eSecretaria ? "Cultos e eventos" : "Dos seus grupos", cor: "bg-azul-claro border-azul/20", numero: eventos ?? 0 }] : []),
  ];

  const atalhos: Bloco[] = [
    ...(editor || usuario?.eSecretaria ? [{ href: "/painel/empresarios", emoji: "caixa", titulo: (empresasPendentes ?? 0) > 0 ? `Empresários (${empresasPendentes} para aprovar)` : "Empresários", texto: "Aprovar o guia e dar o selo de membro", cor: "bg-vermelho-claro" }] : []),
    ...(editor || usuario?.eSecretaria ? [{ href: "/painel/calendario", emoji: "calendario", titulo: "Calendário", texto: "Marcar cultos e eventos de 2026 a 2028", cor: "bg-azul-claro" }] : []),
    ...(editor ? [{ href: "/painel/conteudo", emoji: "editar", titulo: "Editar o site", texto: "Pastores, agenda, mensagens, cursos, kids e páginas", cor: "bg-amarelo-claro" }] : []),
    ...(editor ? [{ href: "/painel/grupos", emoji: "pessoas", titulo: "Grupos", texto: "Página de cada grupo, mostrar ou esconder", cor: "bg-roxo-claro" }] : []),
    ...(editor ? [{ href: "/painel/configuracoes", emoji: "igreja", titulo: "Dados da igreja", texto: "Endereço, WhatsApp, redes, horários e Pix", cor: "bg-suave" }] : []),
    ...(!editor && usuario?.eLider ? [{ href: "/painel/grupos", emoji: "pessoas", titulo: usuario.gruposLiderados.length > 1 ? "Meus grupos" : "Meu grupo", texto: "Fotos, vídeos, materiais, agenda e cursos", cor: "bg-roxo-claro" }] : []),
    ...(!editor && usuario?.eColaborador ? [{ href: "/painel/grupos", emoji: "pessoas", titulo: usuario.gruposColaborados.length > 1 ? "Grupos que ajudo" : "Grupo que ajudo", texto: "Mandar fotos, vídeos e materiais para aprovação", cor: "bg-roxo-claro" }] : []),
    ...(!editor && usuario?.eProfessor ? [{ href: "/painel/conteudo/cursos", emoji: "capelo", titulo: "Trilhas e cursos", texto: "Criar cursos, aulas e provas", cor: "bg-azul-claro" }] : []),
    ...(usuario?.eBlog ? [{ href: "/painel/blog", emoji: "editar", titulo: "Blog e notícias", texto: usuario.eEditor ? "Aprovar e publicar notícias" : "Escrever notícia para aprovação", cor: "bg-vermelho-claro", ...(usuario.eEditor && noticiasPend ? { numero: noticiasPend, alerta: true } : {}) }] : []),
    { href: "/painel/material", emoji: "documento", titulo: "Material de apoio", texto: "Guias, modelos e treinamentos da sua função", cor: "bg-amarelo-claro" },
    ...(editor ? [{ href: "/painel/conteudo/pregacoes/novo", emoji: "tela", titulo: "Nova mensagem", texto: "Publicar a pregação do culto", cor: "bg-vermelho-claro" }] : []),
    ...(editor ? [{ href: "/painel/qr", emoji: "celular", titulo: "QR Code do culto", texto: "Página Hoje, conteúdo trocado aqui", cor: "bg-azul-claro" }] : []),
    ...(usuario?.eAdmin ? [{ href: "/painel/pessoas", emoji: "usuario", titulo: "Pessoas e acessos", texto: "Admins, secretaria e líderes", cor: "bg-suave" }] : []),
    ...(usuario?.eAdmin ? [{ href: "/painel/historico", emoji: "relogio", titulo: "Histórico", texto: "Quem mudou o quê", cor: "bg-suave" }] : []),
  ];

  return (
    <>
      <header className="bg-gradient-to-br from-zinc-950 to-zinc-800 text-white">
        <Container className="py-6 sm:py-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-amarelo">Painel da equipe</p>
          <h1 className="mt-1 font-titulo text-4xl leading-none tracking-wide sm:text-6xl">Olá, {usuario?.perfil?.nome?.split(" ")[0] ?? "equipe"}</h1>
          {papeisTexto && <p className="mt-2 text-sm text-white/70">Seu acesso: {papeisTexto}</p>}
        </Container>
      </header>
      <Container className="py-6 sm:py-10">
        {sp.sem_permissao && (
          <div className="mb-4">
            <Aviso tipo="erro">Sua conta não tem permissão para essa tela. Peça a um administrador.</Aviso>
          </div>
        )}

        {!!atencao.length && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {atencao.map((b, i) => (
              <li key={b.href} className={atencao.length % 2 === 1 && i === atencao.length - 1 ? "col-span-2 sm:col-span-1" : ""}>
                <Link href={b.href} className={`relative flex h-full flex-col rounded-2xl border p-4 transition hover:-translate-y-0.5 ${b.cor}`}>
                  {b.alerta && <span className="absolute right-3 top-3 h-3 w-3 animate-pulse rounded-full bg-vermelho" aria-label="Precisa de atenção" />}
                  <Icone nome={b.emoji as NomeIcone} className="h-6 w-6" />
                  <span className="mt-1 font-titulo text-4xl leading-none text-zinc-900">{b.numero}</span>
                  <span className="mt-1 font-bold leading-tight text-zinc-900">{b.titulo}</span>
                  <span className="text-xs text-zinc-600">{b.texto}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {!!atalhos.length && (
          <section className="mt-8">
            <h2 className="mb-3 font-titulo text-3xl tracking-wide">O que você quer fazer?</h2>
            <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              {atalhos.map((b) => (
                <li key={b.href}>
                  <Link href={b.href} className={`flex h-full flex-col gap-2 rounded-2xl p-4 transition hover:-translate-y-0.5 sm:p-5 ${b.cor}`}>
                    <Icone nome={b.emoji as NomeIcone} className="h-7 w-7" />
                    <span>
                      <span className="block font-bold leading-tight text-zinc-900">{b.titulo}</span>
                      <span className="mt-0.5 block text-xs text-zinc-600 sm:text-sm">{b.texto}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Container>
    </>
  );
}
