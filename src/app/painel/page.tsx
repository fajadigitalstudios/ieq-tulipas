import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { Container } from "@/components/ui";
import { Aviso } from "@/components/aviso";

export const metadata: Metadata = { title: "Painel" };

type Bloco = { href: string; emoji: string; titulo: string; texto: string; cor: string; numero?: number; alerta?: boolean };

export default async function Painel({ searchParams }: PageProps<"/painel">) {
  const sp = await searchParams;
  const supabase = await criarClienteServidor();
  const usuario = await usuarioAtual();
  const [{ data: fila }, { count: eventos }, { count: interesses }] = await Promise.all([
    supabase.rpc("fila_moderacao"),
    supabase.from("eventos").select("id", { count: "exact", head: true }).gte("inicio", new Date().toISOString()),
    supabase.from("grupo_interesses").select("id", { count: "exact", head: true }).eq("atendido", false),
  ]);
  const pendentes = (fila ?? []).filter((f) => f.status === "pendente" || f.pedido_retirada).length;
  const editor = !!usuario?.eEditor;
  const agenda = editor || !!usuario?.eSecretaria || !!usuario?.eLider;
  const moderador = !!usuario?.eAdmin || !!usuario?.papeis.includes("moderador");
  const papeisTexto = [
    usuario?.eAdmin && "Super admin",
    usuario?.papeis.includes("secretaria") && !usuario?.eAdmin && "Secretaria",
    usuario?.eLider && `Líder de ${usuario.gruposLiderados.length > 1 ? `${usuario.gruposLiderados.length} grupos` : "grupo"}`,
  ]
    .filter(Boolean)
    .join(" · ");

  // O que precisa de alguém agora
  const atencao: Bloco[] = [
    ...(moderador ? [{ href: "/painel/moderacao", emoji: "✅", titulo: "Para aprovar", texto: "Orações e testemunhos", cor: "bg-red-50 border-red-200", numero: pendentes, alerta: pendentes > 0 }] : []),
    ...(editor || usuario?.eLider ? [{ href: "/painel/interessados", emoji: "🙋", titulo: "Interessados", texto: "Querem entrar num grupo", cor: "bg-violet-50 border-violet-200", numero: interesses ?? 0, alerta: (interesses ?? 0) > 0 }] : []),
    ...(agenda ? [{ href: "/painel/conteudo/eventos", emoji: "📅", titulo: "Eventos futuros", texto: editor || usuario?.eSecretaria ? "Cultos e eventos" : "Dos seus grupos", cor: "bg-blue-50 border-blue-200", numero: eventos ?? 0 }] : []),
  ];

  const atalhos: Bloco[] = [
    ...(editor ? [{ href: "/painel/conteudo", emoji: "✏️", titulo: "Editar o site", texto: "Pastores, agenda, mensagens, cursos, kids e páginas", cor: "bg-amber-100" }] : []),
    ...(editor ? [{ href: "/painel/configuracoes", emoji: "⛪", titulo: "Dados da igreja", texto: "Endereço, WhatsApp, redes, horários e Pix", cor: "bg-emerald-100" }] : []),
    ...(!editor && usuario?.eLider ? [{ href: "/painel/conteudo/grupos", emoji: "🤝", titulo: usuario.gruposLiderados.length > 1 ? "Meus grupos" : "Meu grupo", texto: "Texto, fotos, dia, horário e local", cor: "bg-violet-100" }] : []),
    ...(editor ? [{ href: "/painel/conteudo/pregacoes/novo", emoji: "📺", titulo: "Nova mensagem", texto: "Publicar a pregação do culto", cor: "bg-red-100" }] : []),
    ...(editor ? [{ href: "/painel/qr", emoji: "📱", titulo: "QR Code do culto", texto: "Página Hoje, conteúdo trocado aqui", cor: "bg-sky-100" }] : []),
    ...(usuario?.eAdmin ? [{ href: "/painel/pessoas", emoji: "👥", titulo: "Pessoas e acessos", texto: "Admins, secretaria e líderes", cor: "bg-zinc-100" }] : []),
    ...(usuario?.eAdmin ? [{ href: "/painel/historico", emoji: "🕓", titulo: "Histórico", texto: "Quem mudou o quê", cor: "bg-zinc-100" }] : []),
  ];

  return (
    <>
      <header className="bg-gradient-to-br from-zinc-950 to-zinc-800 text-white">
        <Container className="py-6 sm:py-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-300">Painel da equipe</p>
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
              <li key={b.href} className={atencao.length === 3 && i === 2 ? "col-span-2 sm:col-span-1" : ""}>
                <Link href={b.href} className={`relative flex h-full flex-col rounded-2xl border p-4 transition hover:-translate-y-0.5 ${b.cor}`}>
                  {b.alerta && <span className="absolute right-3 top-3 h-3 w-3 animate-pulse rounded-full bg-red-600" aria-label="Precisa de atenção" />}
                  <span className="text-2xl" aria-hidden>{b.emoji}</span>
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
                    <span className="text-3xl" aria-hidden>{b.emoji}</span>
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
