import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { LeitorBiblia } from "@/components/leitor-biblia";
import { criarClienteServidor } from "@/lib/supabase/server";
import {
  lerCapitulo,
  lerCapituloYouVersion,
  livroPorSlug,
  totalCapitulos,
  VERSAO_LIVRE,
  VERSOES_YOUVERSION,
  versoesDisponiveis,
  vizinhos,
} from "@/lib/biblia";

export async function generateMetadata({ params }: PageProps<"/estudar/biblia/[livro]/[capitulo]">): Promise<Metadata> {
  const p = await params;
  const livro = livroPorSlug(p.livro);
  return { title: livro ? `${livro.nome} ${p.capitulo} · Bíblia` : "Bíblia" };
}

export default async function CapituloBiblia({ params, searchParams }: PageProps<"/estudar/biblia/[livro]/[capitulo]">) {
  const p = await params;
  const sp = await searchParams;
  const livro = livroPorSlug(p.livro);
  if (!livro) notFound();
  const capitulo = Number(p.capitulo);
  if (!Number.isInteger(capitulo) || capitulo < 1 || capitulo > totalCapitulos(livro)) notFound();

  const disponiveis = versoesDisponiveis();
  const pedida = typeof sp.v === "string" ? sp.v.toUpperCase() : null;
  const sigla = disponiveis.find((v) => v.sigla === pedida)?.sigla ?? disponiveis[0].sigla;
  const yv = VERSOES_YOUVERSION.find((v) => v.sigla === sigla);

  const externo = yv ? await lerCapituloYouVersion(yv, livro, capitulo) : null;
  const falhou = Boolean(yv && !externo);
  const versiculos = !yv || falhou ? await lerCapitulo(livro, capitulo) : null;
  const siglaMostrada = falhou ? VERSAO_LIVRE.sigla : sigla;

  const supabase = await criarClienteServidor();
  const { data: claims } = await supabase.auth.getClaims();
  const logado = Boolean(claims?.claims?.sub);
  const marcados: Record<number, { nota: string | null }> = {};
  if (logado) {
    const { data: favs } = await supabase.from("biblia_favoritos").select("referencia, nota").like("referencia", `${livro.usfm}.${capitulo}.%`);
    for (const f of favs ?? []) {
      const n = Number(f.referencia.split(".")[2]);
      if (n) marcados[n] = { nota: marcados[n]?.nota ?? f.nota };
    }
  }

  const { anterior, proximo } = vizinhos(livro, capitulo);
  const q = siglaMostrada === disponiveis[0].sigla ? "" : `?v=${siglaMostrada}`;
  const link = (x: { livro: { slug: string }; capitulo: number }) => `/estudar/biblia/${x.livro.slug}/${x.capitulo}${q}`;

  const navegacao = (
    <nav className="flex items-center justify-between gap-3" aria-label="Capítulos">
      {anterior ? (
        <Link href={link(anterior)} className="rounded-full border-2 border-texto px-4 py-2 text-sm font-semibold hover:bg-suave">← {anterior.livro.nome} {anterior.capitulo}</Link>
      ) : <span />}
      {proximo ? (
        <Link href={link(proximo)} className="rounded-full border-2 border-texto px-4 py-2 text-sm font-semibold hover:bg-suave">{proximo.livro.nome} {proximo.capitulo} →</Link>
      ) : <span />}
    </nav>
  );

  return (
    <Container className="max-w-3xl pb-48 pt-10">
      {externo && (
        <>
          <link rel="stylesheet" href="https://cdn.youversion.com/platform/1/bible.css" precedence="default" />
          <link rel="stylesheet" href={externo.fonteCss} precedence="default" />
        </>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-medium text-apagado">
        <Link href="/estudar/biblia" className="hover:text-texto">Bíblia</Link>
        <span>/</span>
        <Link href={`/estudar/biblia/${livro.slug}`} className="hover:text-texto">{livro.nome}</Link>
        {disponiveis.length > 1 && (
          <span className="ml-auto flex gap-1" role="group" aria-label="Versão">
            {disponiveis.map((v) => (
              <Link
                key={v.sigla}
                href={`/estudar/biblia/${livro.slug}/${capitulo}${v.sigla === disponiveis[0].sigla ? "" : `?v=${v.sigla}`}`}
                title={v.nome}
                aria-current={v.sigla === siglaMostrada ? "true" : undefined}
                className={`rounded-full px-3 py-1 font-semibold ${v.sigla === siglaMostrada ? "bg-texto text-fundo" : "bg-suave hover:text-texto"}`}
              >
                {v.sigla}
              </Link>
            ))}
          </span>
        )}
      </div>
      <h1 className="mt-4 font-titulo text-5xl tracking-wide">
        {livro.nome} {capitulo}
      </h1>
      <p className="mt-1 text-sm text-apagado">Capítulo {capitulo} de {totalCapitulos(livro)}</p>
      {falhou && (
        <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm">A {sigla} não carregou agora. Mostrando a {VERSAO_LIVRE.nome}.</p>
      )}

      <div className="mt-6">{navegacao}</div>

      <LeitorBiblia
        usfm={livro.usfm}
        livroNome={livro.nome}
        capitulo={capitulo}
        versao={siglaMostrada}
        logado={logado}
        iniciais={marcados}
        caminho={`/estudar/biblia/${livro.slug}/${capitulo}${q}`}
      >
      {externo ? (
        <article data-yv-sdk="" data-slot="yv-bible-renderer" className="mt-8" dangerouslySetInnerHTML={{ __html: externo.html }} />
      ) : (
        <div className="mt-8 space-y-1 text-lg leading-relaxed">
          {versiculos?.map(([n, texto]) => (
            <p key={n} id={`v${n}`} data-v={n} className="scroll-mt-24 rounded-lg px-2 py-1">
              <a href={`#v${n}`} className="mr-2 align-super text-xs font-bold text-apagado no-underline hover:text-texto">{n}</a>
              {texto}
            </p>
          ))}
        </div>
      )}
      </LeitorBiblia>

      <div className="mt-10">{navegacao}</div>
      <p className="mt-10 border-t border-linha pt-4 text-xs text-apagado">
        {externo ? (
          externo.atribuicao
        ) : (
          <>
            {VERSAO_LIVRE.atribuicao}{" "}
            <a href={VERSAO_LIVRE.licencaUrl} className="underline" target="_blank" rel="noopener noreferrer">Licença</a>
          </>
        )}
      </p>
    </Container>
  );
}
