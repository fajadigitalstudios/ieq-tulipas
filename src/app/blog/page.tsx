import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { CATEGORIAS_NOTICIA, COLUNAS_RESUMO, categoriaNoticia, type NoticiaResumo } from "@/lib/noticias";
import { CartaoNoticia, LinhaNoticia, Manchete } from "@/components/blog/cartoes";
import { Container } from "@/components/ui";
import { Icone, type NomeIcone } from "@/components/icone";

export const metadata: Metadata = { title: "Blog e notícias", description: "Notícias, novidades e histórias da IEQ Tulipas." };
export const revalidate = 300;

/** Atalhos do site para a coluna lateral (conteúdo de verdade, não notícia inventada). */
const NO_SITE: [string, NomeIcone, string][] = [
  ["/devocional", "livro", "Devocional do dia"],
  ["/agenda", "calendario", "Agenda da semana"],
  ["/estudar/trilhas", "capelo", "Trilhas de estudo"],
  ["/assistir", "tela", "Mensagens"],
  ["/fotos", "camera", "Fotos da igreja"],
  ["/oracoes", "pomba", "Pedidos de oração"],
];

export default async function Blog({ searchParams }: PageProps<"/blog">) {
  const { categoria } = await searchParams;
  const cat = typeof categoria === "string" && CATEGORIAS_NOTICIA.some(([c]) => c === categoria) ? categoria : null;
  const db = await criarClienteServidor();
  let q = db.from("noticias").select(COLUNAS_RESUMO).eq("status", "publicado").order("destaque", { ascending: false }).order("publicado_em", { ascending: false }).limit(40);
  if (cat) q = q.eq("categoria", cat);
  const { data } = await q;
  const todas = (data ?? []) as NoticiaResumo[];
  const [manchete, ...resto] = todas;
  const laterais = resto.slice(0, 4);
  const grade = resto.slice(4, 12);
  const mais = resto.slice(12);
  const usadas = new Set(todas.map((n) => n.categoria));

  return (
    <>
      {/* Barra de editorias, como num portal de notícias */}
      <div className="border-b border-linha bg-fundo">
        <Container className="flex items-end justify-between gap-4 pt-6 pb-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-vermelho">IEQ Tulipas</p>
            <h1 className="font-titulo text-5xl leading-none tracking-wide sm:text-6xl">{cat ? categoriaNoticia(cat)[1] : "Notícias"}</h1>
          </div>
          <p className="hidden text-sm text-apagado sm:block">{new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "numeric", month: "long" }).format(new Date())}</p>
        </Container>
        <nav aria-label="Editorias" className="border-t border-linha">
          <Container className="flex gap-1 overflow-x-auto py-2 [scrollbar-width:none]">
            <Link href="/blog" className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-bold ${!cat ? "bg-texto text-fundo" : "hover:bg-suave"}`}>
              Últimas
            </Link>
            {CATEGORIAS_NOTICIA.filter(([c]) => usadas.has(c) || c === cat).map(([c, nome]) => (
              <Link key={c} href={`/blog?categoria=${c}`} className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-bold ${cat === c ? "bg-texto text-fundo" : "hover:bg-suave"}`}>
                {nome}
              </Link>
            ))}
          </Container>
        </nav>
      </div>

      <Container className="py-6 sm:py-8">
        {!manchete ? (
          <p className="rounded-2xl bg-suave p-6 text-apagado">Ainda não há notícias {cat ? "nesta editoria" : ""}. Volte em breve.</p>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="min-w-0">
              <Manchete n={manchete} />
              {!!grade.length && (
                <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3">
                  {grade.map((n) => (
                    <CartaoNoticia key={n.slug} n={n} />
                  ))}
                </div>
              )}
              {!!mais.length && (
                <section className="mt-10">
                  <h2 className="border-b-4 border-texto pb-1 text-sm font-black uppercase tracking-widest">Mais notícias</h2>
                  <ul className="divide-y divide-linha">
                    {mais.map((n) => (
                      <li key={n.slug}>
                        <LinhaNoticia n={n} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            <aside className="min-w-0 space-y-8">
              {!!laterais.length && (
                <section>
                  <h2 className="border-b-4 border-vermelho pb-1 text-sm font-black uppercase tracking-widest">Destaques</h2>
                  <ul className="divide-y divide-linha">
                    {laterais.map((n) => (
                      <li key={n.slug}>
                        <LinhaNoticia n={n} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {todas.length > 1 && (
                <section>
                  <h2 className="border-b-4 border-texto pb-1 text-sm font-black uppercase tracking-widest">Mais recentes</h2>
                  <ol className="mt-2 space-y-3">
                    {todas.slice(0, 5).map((n, i) => (
                      <li key={n.slug} className="flex gap-3">
                        <span className="font-titulo text-4xl leading-none text-vermelho">{i + 1}</span>
                        <Link href={`/blog/${n.slug}`} className="font-semibold leading-snug hover:underline">
                          {n.titulo}
                        </Link>
                      </li>
                    ))}
                  </ol>
                </section>
              )}
              <section className="rounded-2xl bg-suave p-4">
                <h2 className="text-sm font-black uppercase tracking-widest">Também no site</h2>
                <ul className="mt-3 grid grid-cols-2 gap-2">
                  {NO_SITE.map(([href, icone, nome]) => (
                    <li key={href}>
                      <Link href={href} className="flex min-h-11 items-center gap-2 rounded-xl bg-fundo px-3 text-sm font-semibold">
                        <Icone nome={icone} className="h-4 w-4 shrink-0" /> {nome}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </aside>
          </div>
        )}
      </Container>
    </>
  );
}
