import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { tirarConteudo } from "@/lib/acoes/grupo-midias";
import { ConteudoGrupo } from "@/components/painel/conteudo-grupo";
import { BotaoConfirmar } from "@/components/painel/botao-confirmar";
import { Container, Vazio } from "@/components/ui";
import { Icone, type NomeIcone } from "@/components/icone";
import { capaYoutube } from "@/components/player";
import { corDoGrupo, iconeDoGrupo } from "@/lib/grupos";

export const metadata: Metadata = { title: "Página do líder" };

const NOMES: Record<string, string> = { foto: "Foto", youtube: "Vídeo", instagram: "Instagram", material: "Material", devocional: "Devocional" };

export default async function PaginaDoLider({ params }: PageProps<"/painel/grupos/[id]">) {
  const { id } = await params;
  const u = await usuarioAtual();
  if (!u) redirect(`/entrar?voltar=/painel/grupos/${id}`);
  if (!(u.eEditor || u.gruposLiderados.includes(id))) redirect("/painel?sem_permissao=1");

  const db = await criarClienteServidor();
  const { data: g } = await db.from("grupos").select("id, slug, nome, status, cor, icone, trilhas(id, categoria)").eq("id", id).maybeSingle();
  if (!g) notFound();
  const escola = g.trilhas.find((t) => t.categoria === "grupos");
  const [{ data: itens }, { count: eventos }, { count: cursos }] = await Promise.all([
    db.from("grupo_midias").select("id, tipo, titulo, url, criado_em").eq("grupo_id", id).order("criado_em", { ascending: false }).limit(120),
    db.from("eventos").select("id", { count: "exact", head: true }).eq("grupo_id", id).gte("inicio", new Date().toISOString()),
    escola ? db.from("cursos").select("id", { count: "exact", head: true }).eq("trilha_id", escola.id) : Promise.resolve({ count: 0 }),
  ]);
  const cor = corDoGrupo(g);

  const atalhos: { href: string; icone: NomeIcone; titulo: string; texto: string }[] = [
    { href: `/igreja/grupos/${g.slug}`, icone: "externo", titulo: "Ver no site", texto: g.status === "publicado" ? "Como as pessoas veem" : "Escondido no momento" },
    { href: `/painel/conteudo/grupos/${g.id}`, icone: "editar", titulo: "Dados do grupo", texto: "Texto, foto de capa, dia, horário, Instagram" },
    { href: `/painel/conteudo/eventos?f=${encodeURIComponent(`grupo_id:${g.id}`)}`, icone: "calendario", titulo: "Agenda do grupo", texto: `${eventos ?? 0} evento(s) pela frente` },
    ...(escola
      ? [{ href: `/painel/conteudo/cursos?f=${encodeURIComponent(`trilha_id:${escola.id}`)}`, icone: "capelo" as NomeIcone, titulo: "Trilha do ministério", texto: `${cursos ?? 0} curso(s)` }]
      : []),
    { href: "/painel/interessados", icone: "ola", titulo: "Interessados", texto: "Quem quer participar" },
  ];

  return (
    <Container className="py-10">
      <Link href="/painel/grupos" className="text-sm font-semibold text-apagado">
        ← Grupos
      </Link>
      <div className="mt-3 flex items-center gap-3">
        <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${cor.forte}`}>
          <Icone nome={iconeDoGrupo(g)} className="h-7 w-7" />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-apagado">Página do líder</p>
          <h1 className="font-titulo text-4xl leading-none tracking-wide">{g.nome}</h1>
        </div>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {atalhos.map((a) => (
          <li key={a.href}>
            <Link href={a.href} className="flex h-full flex-col gap-1 rounded-2xl border border-linha p-3 transition hover:border-texto">
              <Icone nome={a.icone} className={`h-5 w-5 ${cor.texto}`} />
              <span className="font-semibold leading-tight">{a.titulo}</span>
              <span className="text-xs text-apagado">{a.texto}</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 mb-3 font-titulo text-3xl tracking-wide">Adicionar na página do grupo</h2>
      <ConteudoGrupo grupoId={g.id} />

      <h2 className="mt-10 mb-3 font-titulo text-3xl tracking-wide">O que já está na página</h2>
      {!itens?.length ? (
        <Vazio>Nada ainda. Comece pelas fotos ou por um vídeo.</Vazio>
      ) : (
        <ul className="divide-y divide-linha rounded-2xl border border-linha">
          {itens.map((i) => {
            const miniatura = i.tipo === "foto" ? i.url : i.tipo === "youtube" && i.url ? capaYoutube(i.url) : null;
            return (
              <li key={i.id} className="flex items-center gap-3 p-3">
                {miniatura ? (
                  <Image src={miniatura} alt="" width={64} height={48} className="h-12 w-16 shrink-0 rounded-lg object-cover" />
                ) : (
                  <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-suave">
                    <Icone nome={i.tipo === "instagram" ? "instagram" : i.tipo === "material" ? "documento" : "livro"} className="h-5 w-5" />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-bold uppercase tracking-widest text-apagado">{NOMES[i.tipo] ?? i.tipo}</span>
                  <span className="line-clamp-2 block text-sm font-semibold">{i.titulo || i.url}</span>
                </span>
                <form action={tirarConteudo}>
                  <input type="hidden" name="id" value={i.id} />
                  <input type="hidden" name="grupo_id" value={g.id} />
                  <BotaoConfirmar pergunta="Tirar este item da página do grupo?" className="flex h-10 w-10 items-center justify-center rounded-full border border-linha">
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
