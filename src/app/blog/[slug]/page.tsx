import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { COLUNAS_RESUMO, categoriaNoticia, dataNoticia, minutosDeLeitura, type NoticiaResumo } from "@/lib/noticias";
import { CartaoNoticia } from "@/components/blog/cartoes";
import { BotaoCompartilhar } from "@/components/compartilhar";
import { DadosGoogle } from "@/components/dados-google";
import { igreja } from "@/config/igreja";
import { siteUrl } from "@/lib/dados";
import { Markdown } from "@/components/markdown";
import { Container } from "@/components/ui";

async function ler(slug: string) {
  const db = await criarClienteServidor();
  const { data } = await db.from("noticias").select("*").eq("slug", slug).maybeSingle();
  return data;
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const n = await ler((await params).slug);
  if (!n) return { title: "Notícia" };
  return {
    title: n.titulo,
    description: n.linha_fina ?? undefined,
    openGraph: { type: "article", title: n.titulo, description: n.linha_fina ?? undefined, images: n.capa_url ? [n.capa_url] : undefined, publishedTime: n.publicado_em ?? undefined },
  };
}

export default async function Noticia({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const n = await ler(slug);
  if (!n) notFound();
  const [, nomeCat, corCat] = categoriaNoticia(n.categoria);
  const db = await criarClienteServidor();
  const { data: outras } = await db.from("noticias").select(COLUNAS_RESUMO).eq("status", "publicado").neq("slug", slug).order("publicado_em", { ascending: false }).limit(3);
  const rascunho = n.status !== "publicado";

  return (
    <article>
      {!rascunho && (
        <DadosGoogle
          dados={{
            "@type": "BlogPosting",
            headline: n.titulo,
            description: n.linha_fina ?? undefined,
            image: n.capa_url ?? undefined,
            datePublished: n.publicado_em ?? n.criado_em,
            url: `${siteUrl()}/blog/${n.slug}`,
            inLanguage: "pt-BR",
            author: n.autor_nome ? { "@type": "Person", name: n.autor_nome } : { "@type": "Church", name: igreja.nome, url: siteUrl() },
            publisher: { "@type": "Church", "@id": `${siteUrl()}/#igreja`, name: igreja.nome, url: siteUrl() },
          }}
        />
      )}
      {rascunho && <p className="bg-amarelo-claro py-2 text-center text-sm font-semibold text-zinc-900">Prévia: esta notícia ainda não está publicada ({n.status}).</p>}
      <Container className="max-w-3xl pt-6 sm:pt-10">
        <nav className="flex items-center gap-2 text-sm font-bold">
          <Link href="/blog" className="text-apagado hover:underline">Notícias</Link>
          <span className="text-apagado">/</span>
          <Link href={`/blog?categoria=${n.categoria}`} className={`${corCat} hover:underline`}>{nomeCat}</Link>
        </nav>
        <h1 className="mt-3 text-3xl font-black leading-[1.1] tracking-tight sm:text-5xl">{n.titulo}</h1>
        {n.linha_fina && <p className="mt-3 text-lg leading-snug text-apagado sm:text-xl">{n.linha_fina}</p>}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-linha py-3">
          <p className="text-sm">
            {n.autor_nome && <strong className="block">{n.autor_nome}</strong>}
            <span className="text-apagado">
              {dataNoticia(n.publicado_em ?? n.criado_em, true)} · {minutosDeLeitura(n.corpo)} min de leitura
            </span>
          </p>
          <BotaoCompartilhar titulo={n.titulo} caminho={`/blog/${n.slug}`} texto={n.linha_fina ?? undefined} />
        </div>
      </Container>

      {n.capa_url && (
        <Container className="mt-6 max-w-5xl">
          <figure>
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-suave">
              <Image src={n.capa_url} alt="" fill priority sizes="(min-width: 1024px) 1000px, 100vw" className="object-cover" />
            </div>
            {n.capa_credito && <figcaption className="mt-2 text-xs text-apagado">{n.capa_credito}</figcaption>}
          </figure>
        </Container>
      )}

      <Container className="max-w-3xl py-8">
        <Markdown texto={n.corpo} className="materia text-[17px] sm:text-lg" />
        <div className="mt-10 flex flex-wrap items-center gap-3 rounded-2xl bg-suave p-4">
          <span className="font-semibold">Gostou? Mande para alguém:</span>
          <BotaoCompartilhar titulo={n.titulo} caminho={`/blog/${n.slug}`} texto={n.linha_fina ?? undefined} />
        </div>
      </Container>

      {!!outras?.length && (
        <section className="border-t border-linha bg-suave/50">
          <Container className="py-10">
            <h2 className="border-b-4 border-texto pb-1 text-sm font-black">Leia também</h2>
            <div className="mt-5 grid gap-6 sm:grid-cols-3">
              {(outras as NoticiaResumo[]).map((o) => (
                <CartaoNoticia key={o.slug} n={o} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </article>
  );
}
