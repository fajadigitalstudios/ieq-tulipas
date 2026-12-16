import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Secao, TopoPagina, Vazio } from "@/components/ui";
import { CartaoCurso } from "@/components/cartao-curso";
import Link from "next/link";
import { Icone } from "@/components/icone";
import { corDoGrupo, iconeDoGrupo } from "@/lib/grupos";
import { AREAS_COMUNIDADE, areaDoCurso } from "@/lib/cursos-comunidade";

export const metadata: Metadata = { title: "Faculdade IEQ Tulipas" };

export default async function Faculdade() {
  const supabase = await criarClienteServidor();
  const { data: todas } = await supabase.from("trilhas").select("id, slug, titulo, descricao, demo, categoria, grupo_id, grupos(cor, icone), cursos(slug, titulo, subtitulo, capa_url, categoria_comunidade, fonte_nome, carga_horaria_min, ordem)").order("ordem");

  const escolas = (todas ?? []).filter((t) => t.categoria === "grupos" && t.grupo_id);
  const trilhas = (todas ?? []).filter((t) => !(t.categoria === "grupos" && t.grupo_id));
  const comCursos = escolas.filter((e) => e.cursos.length);

  return (
    <>
      <AvisoDemo mostrar={(trilhas ?? []).some((t) => t.demo)} texto="Cursos de exemplo, para mostrar como a Faculdade funciona." />
      <TopoPagina titulo="Faculdade IEQ Tulipas" resumo="Formação bíblica e prática para a igreja e para a comunidade." voltar={{ href: "/estudar", rotulo: "Estudar" }} />
      {!trilhas?.length && (
        <Secao>
          <Vazio>Nenhum curso publicado ainda.</Vazio>
        </Secao>
      )}
      {trilhas?.map((t, i) => (
        <Secao key={t.id} titulo={t.titulo} className={i % 2 ? "secao-escura" : ""}>
          <p className="-mt-3 mb-5 max-w-2xl text-sm text-apagado sm:text-base">{t.descricao}</p>
          {t.slug === "comunidade" ? (
            <div id="comunidade" className="scroll-mt-24">
              <nav className="-mx-5 mb-6 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]" aria-label="Áreas">
                {AREAS_COMUNIDADE.map((a) => (
                  <a key={a.id} href={`#${a.id}`} className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-linha bg-fundo px-4 py-2 text-sm font-semibold hover:border-texto">
                    <Icone nome={a.icone} className="h-4 w-4" /> {a.titulo}
                  </a>
                ))}
              </nav>
              <div className="space-y-8">
                {AREAS_COMUNIDADE.map((a) => {
                  const cursos = t.cursos.filter((c) => areaDoCurso(c.categoria_comunidade).id === a.id).sort((x, y) => x.ordem - y.ordem);
                  return (
                    <section key={a.id} id={a.id} className="scroll-mt-24" aria-labelledby={`area-${a.id}`}>
                      <h3 id={`area-${a.id}`} className="flex items-center gap-2 font-titulo text-2xl tracking-wide sm:text-3xl">
                        <Icone nome={a.icone} className="h-6 w-6 text-azul" /> {a.titulo}
                      </h3>
                      <p className="mb-3 text-sm text-apagado">{a.texto}</p>
                      {cursos.length ? (
                        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                          {cursos.map((c) => (
                            <li key={c.slug}>
                              <CartaoCurso c={c} />
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="rounded-2xl border border-dashed border-linha p-4 text-sm text-apagado">Cursos em breve.</p>
                      )}
                    </section>
                  );
                })}
              </div>
            </div>
          ) : t.cursos.length ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {t.cursos
                .sort((a, b) => a.ordem - b.ordem)
                .map((c) => (
                  <li key={c.slug}>
                    <CartaoCurso c={c} />
                  </li>
                ))}
            </ul>
          ) : (
            <Vazio>Cursos em preparação.</Vazio>
          )}
        </Secao>
      ))}
      <Secao titulo="Escolas dos grupos e ministérios" className={(trilhas?.length ?? 0) % 2 ? "secao-escura" : ""}>
        <p className="-mt-3 mb-5 max-w-2xl text-sm text-apagado sm:text-base">Cada grupo tem a sua escola, com cursos preparados pela própria liderança. Escolha uma e faça a sua matrícula nos cursos.</p>
        {!comCursos.length ? (
          <Vazio>Os cursos dos grupos aparecem aqui assim que os líderes publicarem.</Vazio>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {comCursos.map((e) => {
              const cor = corDoGrupo(e.grupos ?? {});
              return (
                <li key={e.id}>
                  <Link href={`/estudar/faculdade/escola/${e.slug}`} className="flex h-full items-center gap-3 rounded-2xl border border-linha bg-fundo p-4 transition hover:border-texto">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${cor.claro} ${cor.texto}`}>
                      <Icone nome={iconeDoGrupo(e.grupos ?? {})} className="h-6 w-6" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-bold leading-snug">{e.titulo}</span>
                      <span className="text-sm text-apagado">{e.cursos.length} curso{e.cursos.length > 1 ? "s" : ""}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Secao>
    </>
  );
}
