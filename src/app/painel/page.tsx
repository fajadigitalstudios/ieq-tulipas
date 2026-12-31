import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { Container } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { TopoPainel } from "@/components/painel/topo";
import { InicioPainel, type Acao, type Atalho, type Espera } from "@/components/painel/inicio";

export const metadata: Metadata = { title: "Painel" };

export default async function Painel({ searchParams }: PageProps<"/painel">) {
  const sp = await searchParams;
  const supabase = await criarClienteServidor();
  const usuario = await usuarioAtual();
  let qConversas = supabase.from("conversas").select("id", { count: "exact", head: true }).eq("nova_para_igreja", true).neq("status", "encerrada");
  if (!usuario?.eSecretaria) qConversas = qConversas.in("grupo_id", usuario?.gruposLiderados ?? []);
  const [{ data: fila }, { count: interesses }, { count: agendaPendente }, { count: conversasNovas }, { count: empresasPendentes }] = await Promise.all([
    supabase.rpc("fila_moderacao"),
    supabase.from("grupo_interesses").select("id", { count: "exact", head: true }).eq("atendido", false),
    supabase.from("eventos").select("id", { count: "exact", head: true }).eq("aguardando_aprovacao", true),
    qConversas,
    supabase.from("empresas").select("id", { count: "exact", head: true }).eq("status", "pendente"),
  ]);
  // Conteúdo que colaboradores mandaram e espera o líder (ou o super admin)
  const cuidados = usuario?.eEditor ? null : usuario?.gruposLiderados ?? [];
  let qPend = supabase.from("grupo_midias").select("grupo_id").eq("status", "pendente");
  if (cuidados) qPend = qPend.in("grupo_id", cuidados.length ? cuidados : ["00000000-0000-0000-0000-000000000000"]);
  const { data: pendGrupos } = usuario?.eEditor || usuario?.eLider ? await qPend : { data: [] };
  const grupoPend = pendGrupos?.[0]?.grupo_id;
  const { count: noticiasPend } = usuario?.eEditor ? await supabase.from("noticias").select("id", { count: "exact", head: true }).eq("status", "pendente") : { count: 0 };
  const { count: visitantes } = usuario?.eSecretaria ? await supabase.from("visitantes").select("id", { count: "exact", head: true }).eq("atendido", false) : { count: 0 };
  const { data: ajudas } = usuario?.eSecretaria ? await supabase.rpc("ajudas_da_equipe") : { data: [] };
  const { data: pedidas } = usuario?.eEditor ? await supabase.rpc("musicas_a_colocar") : { data: [] };
  const { data: perguntas } = usuario?.ePerguntas ? await supabase.rpc("perguntas_para_o_pastor") : { data: [] };
  const pendentes = (fila ?? []).filter((f) => f.status === "pendente" || f.pedido_retirada).length;
  const editor = !!usuario?.eEditor;
  // Quem disse "sou deste grupo" e espera a liderança
  let qPedidos = supabase.from("grupo_membros").select("grupo_id").eq("status", "pendente");
  if (!usuario?.eAdmin) qPedidos = qPedidos.in("grupo_id", usuario?.gruposEscala ?? []);
  const { data: pedidos } = usuario?.eAdmin || usuario?.gruposEscala.length ? await qPedidos : { data: [] };
  const agenda = editor || !!usuario?.eSecretaria || !!usuario?.eLider;
  const moderador = !!usuario?.eAdmin || !!usuario?.papeis.includes("moderador");
  const papeisTexto = [
    usuario?.eAdmin && "Super admin",
    editor && !usuario?.eAdmin && "Editor do site",
    usuario?.papeis.includes("secretaria") && !usuario?.eAdmin && "Secretaria",
    usuario?.eLider && `Líder de ${usuario.gruposLiderados.length > 1 ? `${usuario.gruposLiderados.length} grupos` : "grupo"}`,
    usuario?.eVice && "Vice-líder",
    usuario?.papeis.includes("instrutor") && "Professor",
    usuario?.eColaborador && "Colaborador de grupo",
    usuario?.papeis.includes("blog") && "Editor do blog",
  ]
    .filter(Boolean)
    .join(" · ");

  const agendaLivre = editor || !!usuario?.eSecretaria;
  const varios = (n?: number) => (n ?? 0) > 1;

  // O que se faz toda semana: um toque e já abre a tela de criar
  const acoes: Acao[] = [
    ...(usuario?.eAdmin ? [{ href: "/painel/resumo", icone: "lista" as const, titulo: "Resumo da semana", texto: "Visitantes, pedidos e escalas com falta", cor: "areia" as const }] : []),
    ...(usuario?.eRoteiro ? [{ href: "/painel/roteiro", icone: "relogio" as const, titulo: "Roteiro do culto", texto: "A ordem e quem faz cada parte", cor: "amarelo" as const }] : []),
    ...(usuario?.eTelao && !usuario.eAdmin ? [{ href: "/painel/telao", icone: "tela" as const, titulo: "Telão do culto", texto: "Artes, avisos e visitantes para o Holyrics", cor: "azul" as const }] : []),
    ...(usuario?.ePerguntas && !usuario.eAdmin ? [{ href: "/painel/perguntas", icone: "ola" as const, titulo: "Perguntas para o pastor", texto: "Escolha a que vai para o telão", cor: "vermelho" as const }] : []),
    ...(!usuario?.eAdmin && usuario?.gruposEscala.length ? [{ href: "/painel/escalas", icone: "check" as const, titulo: "Monte a sua escala", texto: "Quem serve em cada dia", cor: "amarelo" as const }] : []),
    ...(agenda ? [{ href: "/painel/conteudo/eventos/novo", icone: "calendario" as const, titulo: "Anunciar culto ou evento", texto: "Cole o link do Instagram", cor: "roxo" as const }] : []),
    ...(editor ? [{ href: "/painel/conteudo/pregacoes", icone: "tela" as const, titulo: "Mensagens do culto", texto: "O YouTube entra sozinho", cor: "azul" as const }] : []),
    ...(editor ? [{ href: "/painel/playlists", icone: "musica" as const, titulo: "Subir playlist", texto: "Só o link e a foto", cor: "vermelho" as const }] : []),
    ...(agendaLivre ? [{ href: "/painel/conteudo/galerias", icone: "camera" as const, titulo: "Colocar fotos", texto: "Álbuns de cultos e eventos", cor: "amarelo" as const }] : []),
    ...(editor ? [{ href: "/painel/conteudo/anuario", icone: "pessoas" as const, titulo: "Anuário dos líderes", texto: "Foto, cargos e frase", cor: "areia" as const }] : []),
    ...(!editor && (usuario?.eLider || usuario?.eColaborador)
      ? [{ href: "/painel/grupos", icone: "pessoas" as const, titulo: varios([...usuario.gruposLiderados, ...usuario.gruposColaborados].length) ? "Meus grupos" : "Meu grupo", texto: usuario.eLider ? "Fotos, vídeos, agenda e cursos" : "Mandar fotos, vídeos e materiais", cor: "azul" as const }]
      : []),
    ...(!editor && usuario?.eProfessor ? [{ href: "/painel/conteudo/cursos", icone: "capelo" as const, titulo: "Trilhas e cursos", texto: "Aulas e provas", cor: "roxo" as const }] : []),
    ...(usuario?.eBlog ? [{ href: "/painel/blog", icone: "editar" as const, titulo: "Escrever notícia", texto: editor ? "Blog da igreja" : "Vai para aprovação", cor: "vermelho" as const }] : []),
    ...(usuario?.eAdmin ? [{ href: "/painel/acessos", icone: "ondas" as const, titulo: "Dashboard do site", texto: "Acessos, páginas, cursos e aulas", cor: "roxo" as const }] : []),
  ];

  const esperando: Espera[] = [
    { href: "/painel/visitantes", icone: "coracao" as const, titulo: "Visitantes para chamar no WhatsApp", numero: visitantes ?? 0 },
    { href: "/painel/ajuda", icone: "maos" as const, titulo: "Pedidos de ajuda para ler", numero: ajudas?.filter((a) => a.situacao === "nova").length ?? 0 },
    { href: `/painel/escalas?grupo=${pedidos?.[0]?.grupo_id}#pessoas`, icone: "ola" as const, titulo: "Pessoas dizendo que são do grupo", numero: pedidos?.length ?? 0 },
    ...(usuario?.eSecretaria || usuario?.eLider ? [{ href: "/painel/mensagens", icone: "envelope" as const, titulo: usuario.eSecretaria ? "Mensagens da linha privada" : "Pessoas que escreveram para você", numero: conversasNovas ?? 0 }] : []),
    ...(usuario?.eAdmin ? [{ href: "/painel/calendario", icone: "calendario" as const, titulo: "Datas da agenda para aprovar", numero: agendaPendente ?? 0 }] : []),
    ...(moderador ? [{ href: "/painel/moderacao", icone: "check" as const, titulo: "Orações e testemunhos para aprovar", numero: pendentes }] : []),
    { href: grupoPend ? `/painel/grupos/${grupoPend}` : "/painel/grupos", icone: "pessoas" as const, titulo: "Fotos e materiais de grupos para aprovar", numero: pendGrupos?.length ?? 0 },
    ...(editor || usuario?.eLider ? [{ href: "/painel/interessados", icone: "ola" as const, titulo: "Pessoas querendo entrar num grupo", numero: interesses ?? 0 }] : []),
    ...(editor ? [{ href: "/painel/blog", icone: "editar" as const, titulo: "Notícias para aprovar", numero: noticiasPend ?? 0 }] : []),
    ...(agendaLivre ? [{ href: "/painel/empresarios", icone: "caixa" as const, titulo: "Empresários para aprovar", numero: empresasPendentes ?? 0 }] : []),
    { href: "/painel/musicas", icone: "musica" as const, titulo: "Músicas pedidas para a playlist", numero: pedidas?.length ?? 0 },
    { href: "/painel/perguntas", icone: "ola" as const, titulo: "Perguntas para o pastor", numero: perguntas?.filter((p) => !p.respondida).length ?? 0 },
  ].filter((x) => x.numero > 0);

  const resto: Atalho[] = [
    ...(agenda ? [{ href: "/painel/conteudo/eventos", icone: "lista" as const, titulo: "Cultos e eventos marcados", area: "Agenda e cultos" as const }] : []),
    ...(agendaLivre ? [{ href: "/painel/calendario", icone: "calendario" as const, titulo: "Calendário do ano", area: "Agenda e cultos" as const }] : []),
    ...(editor ? [{ href: "/painel/conteudo", icone: "editar" as const, titulo: "Mudar o conteúdo do site", area: "Página e site" as const }, { href: "/painel/grupos", icone: "pessoas" as const, titulo: "Grupos e ministérios", area: "Página e site" as const }] : []),
    ...(usuario?.eAdmin ? [{ href: "/painel/escalas", icone: "check" as const, titulo: "Escalas dos grupos", area: "Agenda e cultos" as const }] : []),
    ...(editor ? [{ href: "/painel/configuracoes", icone: "igreja" as const, titulo: "Dados da igreja e horários", area: "Página e site" as const }, { href: "/painel/qr", icone: "celular" as const, titulo: "QR Code do culto", area: "Agenda e cultos" as const }] : []),
    ...(agendaLivre ? [{ href: "/painel/empresarios", icone: "caixa" as const, titulo: "Guia de empresários", area: "Página e site" as const }] : []),
    ...(usuario?.eSecretaria || usuario?.eLider ? [{ href: "/painel/mensagens", icone: "envelope" as const, titulo: usuario.eSecretaria ? "Linha privada" : "Mensagens para o líder", area: "Pessoas" as const }] : []),
    ...(moderador ? [{ href: "/painel/moderacao", icone: "check" as const, titulo: "Orações e testemunhos", area: "Pessoas" as const }] : []),
    ...(editor || usuario?.eLider ? [{ href: "/painel/interessados", icone: "ola" as const, titulo: "Interessados nos grupos", area: "Pessoas" as const }] : []),
    ...(usuario?.eSecretaria ? [{ href: "/painel/visitantes", icone: "coracao" as const, titulo: "Visitantes e novos convertidos", area: "Pessoas" as const }, { href: "/painel/ajuda", icone: "maos" as const, titulo: "Mural de ajuda", area: "Pessoas" as const }] : []),
    ...(editor ? [{ href: "/painel/musicas", icone: "musica" as const, titulo: "Músicas pedidas para a playlist", area: "Página e site" as const }] : []),
    ...(usuario?.eAdmin ? [{ href: "/painel/telao", icone: "tela" as const, titulo: "Telão do culto", area: "Agenda e cultos" as const }, { href: "/painel/perguntas", icone: "ola" as const, titulo: "Perguntas para o pastor", area: "Pessoas" as const }] : []),
    { href: "/painel/material", icone: "documento" as const, titulo: "Guias e material de apoio", area: "Equipe" as const },
    ...(usuario?.eAdmin ? [{ href: "/painel/pessoas", icone: "usuario" as const, titulo: "Pessoas e acessos", area: "Equipe" as const }, { href: "/painel/historico", icone: "relogio" as const, titulo: "Histórico de mudanças", area: "Equipe" as const }] : []),
  ];

  const total = esperando.reduce((t, x) => t + x.numero, 0);

  return (
    <Container className="max-w-4xl py-6 sm:py-10">
      <TopoPainel titulo={`Olá, ${usuario?.perfil?.nome?.split(" ")[0] ?? "equipe"}`} resumo={papeisTexto} icone="tulipa">
        <p className="mt-4 text-lg font-bold">{total ? (total === 1 ? "1 coisa espera você" : `${total} coisas esperam você`) : "Tudo em dia por aqui"}</p>
      </TopoPainel>
      {sp.editor && editor && (
        <div className="mt-4">
          <Aviso tipo="ok">Pronto! Agora você é editor do site. Toque no que quer fazer.</Aviso>
        </div>
      )}
      {sp.sem_permissao && (
        <div className="mt-4">
          <Aviso tipo="erro">Sua conta não tem permissão para essa tela. Peça a um administrador.</Aviso>
        </div>
      )}
      <InicioPainel acoes={acoes} esperando={esperando} resto={resto} />
    </Container>
  );
}
