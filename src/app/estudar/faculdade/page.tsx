import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Secao, TopoPagina, Vazio } from "@/components/ui";
import { CartaoCurso } from "@/components/cartao-curso";

export const metadata: Metadata = { title: "Faculdade IEQ Tulipas" };

export default async function Faculdade() {
  const supabase = await criarClienteServidor();
  const { data: trilhas } = await supabase.from("trilhas").select("id, slug, titulo, descricao, demo, cursos(slug, titulo, subtitulo, capa_url, categoria_comunidade, fonte_nome, carga_horaria_min, ordem)").order("ordem");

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
        <Secao key={t.id} titulo={t.titulo} className={i % 2 ? "bg-suave" : ""}>
          <p className="-mt-3 mb-5 max-w-2xl text-sm text-apagado sm:text-base">{t.descricao}</p>
          {t.cursos.length ? (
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
    </>
  );
}
