import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { decidirNoticia } from "@/lib/acoes/noticias";
import { categoriaNoticia, dataNoticia } from "@/lib/noticias";
import { Container, Vazio } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { Icone } from "@/components/icone";

export const metadata: Metadata = { title: "Blog" };

const SELO: Record<string, [string, string]> = {
  publicado: ["No ar", "bg-azul-claro text-azul"],
  pendente: ["Esperando aprovação", "bg-amarelo-claro text-amarelo-escuro"],
  rascunho: ["Rascunho", "bg-suave text-apagado"],
  recusado: ["Precisa ajustar", "bg-vermelho-claro text-vermelho"],
};
const OK: Record<string, string> = { publicado: "Notícia publicada.", recusado: "Notícia devolvida para ajuste.", apagado: "Notícia apagada." };

export default async function PainelBlog({ searchParams }: PageProps<"/painel/blog">) {
  const sp = await searchParams;
  const u = await usuarioAtual();
  if (!u?.eBlog) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  const { data } = await db.from("noticias").select("id, slug, titulo, status, categoria, destaque, autor_nome, publicado_em, atualizado_em, motivo_recusa").order("atualizado_em", { ascending: false }).limit(200);
  const todas = data ?? [];
  const pendentes = todas.filter((n) => n.status === "pendente");
  const outras = todas.filter((n) => n.status !== "pendente");

  return (
    <Container className="max-w-4xl py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-titulo text-5xl leading-none tracking-wide">Blog e notícias</h1>
          <p className="mt-1 text-apagado">
            {u.eEditor ? "Você aprova o que os editores do blog escrevem e pode publicar direto." : "Escreva a notícia e envie. O super admin aprova antes de ir para o site."}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/blog" className="flex min-h-12 items-center gap-2 rounded-full border border-linha px-4 font-semibold">
            <Icone nome="externo" className="h-4 w-4" /> Ver o blog
          </Link>
          <Link href="/painel/blog/nova" className="flex min-h-12 items-center gap-2 rounded-full bg-texto px-5 font-semibold text-fundo">
            <Icone nome="mais" className="h-4 w-4" /> Escrever notícia
          </Link>
        </div>
      </div>
      {typeof sp.ok === "string" && OK[sp.ok] && <div className="mt-4"><Aviso tipo="ok">{OK[sp.ok]}</Aviso></div>}

      {!!pendentes.length && (
        <section className="mt-8">
          <h2 className="flex items-center gap-2 font-titulo text-3xl tracking-wide">
            <span className="h-3 w-3 animate-pulse rounded-full bg-vermelho" aria-hidden /> {u.eEditor ? "Para aprovar" : "Esperando aprovação"} ({pendentes.length})
          </h2>
          <ul className="mt-3 space-y-3">
            {pendentes.map((n) => (
              <li key={n.id} className="rounded-2xl border-2 border-amarelo p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-apagado">
                  {categoriaNoticia(n.categoria)[1]} · {n.autor_nome ?? "Sem autor"}
                </p>
                <p className="mt-1 text-lg font-bold leading-snug">{n.titulo}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={`/blog/${n.slug}`} target="_blank" className="flex min-h-11 items-center rounded-full border border-linha px-4 text-sm font-semibold">
                    Ler prévia
                  </Link>
                  <Link href={`/painel/blog/${n.id}`} className="flex min-h-11 items-center rounded-full border border-linha px-4 text-sm font-semibold">
                    Abrir e editar
                  </Link>
                  {u.eEditor && (
                    <>
                      <form action={decidirNoticia}>
                        <input type="hidden" name="id" value={n.id} />
                        <input type="hidden" name="aprovar" value="1" />
                        <button className="min-h-11 rounded-full bg-texto px-5 text-sm font-semibold text-fundo">Aprovar e publicar</button>
                      </form>
                      <form action={decidirNoticia} className="flex flex-wrap gap-2">
                        <input type="hidden" name="id" value={n.id} />
                        <input type="hidden" name="aprovar" value="0" />
                        <input name="motivo" placeholder="O que ajustar? (opcional)" className="min-h-11 rounded-full border border-linha bg-fundo px-4 text-sm" />
                        <button className="min-h-11 rounded-full border border-linha px-4 text-sm font-semibold">Devolver</button>
                      </form>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8">
        <h2 className="font-titulo text-3xl tracking-wide">{u.eEditor ? "Todas as notícias" : "Minhas notícias"}</h2>
        {!outras.length ? (
          <div className="mt-3">
            <Vazio>Nenhuma notícia ainda. Toque em “Escrever notícia”.</Vazio>
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-linha rounded-2xl border border-linha">
            {outras.map((n) => {
              const [rotulo, cor] = SELO[n.status] ?? SELO.rascunho;
              return (
                <li key={n.id}>
                  <Link href={`/painel/blog/${n.id}`} className="flex items-center gap-3 p-4 hover:bg-suave/60">
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${cor}`}>{rotulo}</span>
                        {n.destaque && <span className="rounded-full bg-texto px-2 py-0.5 text-[11px] font-bold text-fundo">Manchete</span>}
                        <span className="text-xs text-apagado">{categoriaNoticia(n.categoria)[1]}</span>
                      </span>
                      <span className="mt-1 block font-semibold leading-snug">{n.titulo}</span>
                      <span className="text-xs text-apagado">
                        {n.status === "publicado" ? `Publicada em ${dataNoticia(n.publicado_em)}` : `Mexida em ${dataNoticia(n.atualizado_em)}`}
                        {n.motivo_recusa ? ` · Ajuste: ${n.motivo_recusa}` : ""}
                      </span>
                    </span>
                    <Icone nome="editar" className="h-4 w-4 shrink-0 text-apagado" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </Container>
  );
}
