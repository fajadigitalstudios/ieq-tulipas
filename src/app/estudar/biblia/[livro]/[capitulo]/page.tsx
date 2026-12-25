import type { Metadata } from "next";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { LeitorBiblia } from "@/components/leitor-biblia";
import { OuvirCapitulo } from "@/components/biblia-falada";
import { versiculosYouVersion } from "@/lib/biblia-formato";
import { LembrarLeitura, TamanhoLetra } from "@/components/biblia-extras";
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
  if (!livro) return { title: "Bíblia" };
  // Quem procura escreve "Salmo 91", no singular
  const nome = `${livro.slug === "salmos" ? "Salmo" : livro.nome} ${p.capitulo}`;
  return { title: `${nome} · Bíblia online`, description: `Leia e ouça ${nome} completo na Bíblia online e grátis, com marcação de versículos.` };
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
  // NVI no mesmo formato da Bíblia Livre: um parágrafo por versículo
  const trechos = externo ? versiculosYouVersion(externo.html) : null;
  const versiculos = !yv || falhou ? await lerCapitulo(livro, capitulo) : null;
  const siglaMostrada = falhou ? VERSAO_LIVRE.sigla : sigla;

  const supabase = await criarClienteServidor();
  const { data: claims } = await supabase.auth.getClaims();
  const logado = Boolean(claims?.claims?.sub);
  const marcados: Record<number, { nota: string | null; cor: string | null }> = {};
  if (logado) {
    const { data: favs } = await supabase.from("biblia_favoritos").select("referencia, nota, cor").like("referencia", `${livro.usfm}.${capitulo}.%`);
    for (const f of favs ?? []) {
      const n = Number(f.referencia.split(".")[2]);
      if (n) marcados[n] = { nota: marcados[n]?.nota ?? f.nota, cor: marcados[n]?.cor ?? f.cor };
    }
  }

  const { anterior, proximo } = vizinhos(livro, capitulo);
  const q = siglaMostrada === disponiveis[0].sigla ? "" : `?v=${siglaMostrada}`;
  const link = (x: { livro: { slug: string }; capitulo: number }) => `/estudar/biblia/${x.livro.slug}/${x.capitulo}${q}`;

  const navegacao = (
    <nav className="grid grid-cols-2 gap-3" aria-label="Capítulos">
      {anterior ? (
        <Link href={link(anterior)} className="flex min-h-14 flex-col justify-center rounded-2xl border border-linha px-4 hover:bg-suave">
          <span className="text-xs text-apagado">← Anterior</span>
          <span className="font-semibold">{anterior.livro.nome} {anterior.capitulo}</span>
        </Link>
      ) : <span />}
      {proximo ? (
        <Link href={link(proximo)} className="flex min-h-14 flex-col justify-center rounded-2xl bg-texto px-4 text-right text-fundo hover:opacity-85">
          <span className="text-xs opacity-70">Próximo →</span>
          <span className="font-semibold">{proximo.livro.nome} {proximo.capitulo}</span>
        </Link>
      ) : <span />}
    </nav>
  );
  const seta = "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-suave text-lg font-bold hover:bg-linha";

  return (
    <>
    <LembrarLeitura href={`/estudar/biblia/${livro.slug}/${capitulo}${q}`} rotulo={`${livro.nome} ${capitulo}`} />
    {/* Barra fixa de leitura: capítulo anterior/próximo, versão e tamanho da letra */}
    <div className="sticky top-16 z-30 border-b border-linha bg-fundo/95 backdrop-blur">
      <Container className="flex max-w-3xl items-center gap-2 py-2">
        {anterior ? <Link href={link(anterior)} className={seta} aria-label={`${anterior.livro.nome} ${anterior.capitulo}`}>‹</Link> : <span className="w-9" />}
        <Link href={`/estudar/biblia/${livro.slug}`} className="min-w-0 flex-1 truncate text-center font-bold" title="Escolher capítulo">
          {livro.nome} {capitulo} <span className="text-apagado">▾</span>
        </Link>
        {proximo ? <Link href={link(proximo)} className={seta} aria-label={`${proximo.livro.nome} ${proximo.capitulo}`}>›</Link> : <span className="w-9" />}
        <TamanhoLetra />
      </Container>
    </div>
    <Container className="max-w-3xl pb-48 pt-5 sm:pt-8">
      {/* Só no texto corrido: por versículo, o estilo é o do próprio site */}
      {externo && !trechos?.length && (
        <>
          <link rel="stylesheet" href="https://cdn.youversion.com/platform/1/bible.css" precedence="default" />
          <link rel="stylesheet" href={externo.fonteCss} precedence="default" />
        </>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-medium text-apagado">
        <Link href="/estudar/biblia" className="hover:text-texto">← Bíblia</Link>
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
      <h1 className="mt-3 font-titulo text-5xl tracking-wide">
        {livro.nome} {capitulo}
      </h1>
      <p className="mt-1 text-sm text-apagado">Capítulo {capitulo} de {totalCapitulos(livro)}</p>
      <div className="sticky top-[7.5rem] z-20 mt-3">
        <OuvirCapitulo key={`${livro.slug}-${capitulo}-${siglaMostrada}`} titulo={`${livro.nome}, capítulo ${capitulo}`} />
      </div>
      {falhou && (
        <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm">A {sigla} não carregou agora. Mostrando a {VERSAO_LIVRE.nome}.</p>
      )}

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
        trechos?.length ? (
          <div data-yv-sdk="" className="texto-biblia mt-6 space-y-1">
            {trechos.map((t, i) =>
              t.tipo === "titulo" ? (
                <h2 key={`t${i}`} className="px-2 pb-1 pt-5 font-sans text-base font-bold" dangerouslySetInnerHTML={{ __html: t.html }} />
              ) : (
                <p key={t.n} id={`v${t.n}`} data-v={t.n} className="scroll-mt-24 rounded-lg px-2 py-1">
                  <a href={`#v${t.n}`} className="mr-2 align-super text-xs font-bold text-apagado no-underline hover:text-texto">{t.n}</a>
                  <span dangerouslySetInnerHTML={{ __html: t.html }} />
                </p>
              ),
            )}
          </div>
        ) : (
          <article data-yv-sdk="" data-slot="yv-bible-renderer" className="texto-biblia mt-6" dangerouslySetInnerHTML={{ __html: externo.html }} />
        )
      ) : (
        <div className="texto-biblia mt-6 space-y-1">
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
    </>
  );
}
