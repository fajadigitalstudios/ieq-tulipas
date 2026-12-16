import { notFound } from "next/navigation";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container, Vazio } from "@/components/ui";
import { CartaoCurso } from "@/components/cartao-curso";
import { Icone } from "@/components/icone";
import { corDoGrupo, iconeDoGrupo } from "@/lib/grupos";

export async function generateMetadata({ params }: PageProps<"/estudar/faculdade/escola/[slug]">) {
  const { slug } = await params;
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("trilhas").select("titulo").eq("slug", slug).maybeSingle();
  return { title: data ? `Escola: ${data.titulo}` : "Escola" };
}

/** A "faculdade" de um grupo: os cursos que a liderança preparou. */
export default async function Escola({ params }: PageProps<"/estudar/faculdade/escola/[slug]">) {
  const { slug } = await params;
  const supabase = await criarClienteServidor();
  const { data: e } = await supabase
    .from("trilhas")
    .select("titulo, descricao, grupos(slug, nome, cor, icone), cursos(slug, titulo, subtitulo, capa_url, categoria_comunidade, fonte_nome, carga_horaria_min, ordem)")
    .eq("slug", slug)
    .eq("categoria", "grupos")
    .maybeSingle();
  if (!e) notFound();
  const cor = corDoGrupo(e.grupos ?? {});
  const cursos = e.cursos.sort((a, b) => a.ordem - b.ordem);

  return (
    <>
      <header className={cor.forte}>
        <Container className="py-10">
          <Link href="/estudar/faculdade" className="text-sm font-semibold opacity-80">
            ← Faculdade
          </Link>
          <div className="mt-4 flex items-center gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/90">
              <Icone nome={iconeDoGrupo(e.grupos ?? {})} className={`h-9 w-9 ${cor.texto}`} />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest opacity-80">Escola da Faculdade</p>
              <h1 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">{e.titulo}</h1>
            </div>
          </div>
          {e.descricao && <p className="mt-4 max-w-2xl text-lg opacity-95">{e.descricao}</p>}
        </Container>
      </header>
      <Container className="py-10">
        {!cursos.length ? (
          <Vazio>Os cursos desta escola estão em preparação.</Vazio>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {cursos.map((c) => (
              <li key={c.slug}>
                <CartaoCurso c={c} />
              </li>
            ))}
          </ul>
        )}
        {e.grupos && (
          <Link href={`/igreja/grupos/${e.grupos.slug}`} className="mt-8 inline-flex items-center gap-2 font-semibold underline">
            Conheça o grupo {e.grupos.nome}
          </Link>
        )}
      </Container>
    </>
  );
}
