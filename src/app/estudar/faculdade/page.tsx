import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Cartao, Grade, Secao, TopoPagina, Vazio } from "@/components/ui";
import { duracao } from "@/lib/tempo";

export const metadata: Metadata = { title: "Faculdade IEQ Tulipas" };

const formatos: Record<string, string> = { sob_demanda: "No seu ritmo", presencial: "Presencial", hibrido: "Híbrido" };

export default async function Faculdade() {
  const supabase = await criarClienteServidor();
  const { data: trilhas } = await supabase.from("trilhas").select("id, slug, titulo, descricao, demo, cursos(slug, titulo, subtitulo, formato, carga_horaria_min, ordem)").order("ordem");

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
          <p className="-mt-3 mb-5 max-w-2xl text-apagado">{t.descricao}</p>
          {t.cursos.length ? (
            <Grade>
              {t.cursos
                .sort((a, b) => a.ordem - b.ordem)
                .map((c) => (
                  <Cartao key={c.slug} href={`/estudar/faculdade/${c.slug}`} rotulo={[formatos[c.formato], duracao((c.carga_horaria_min ?? 0) * 60)].filter(Boolean).join(" · ")} titulo={c.titulo} texto={c.subtitulo} />
                ))}
            </Grade>
          ) : (
            <Vazio>Cursos em preparação.</Vazio>
          )}
        </Secao>
      ))}
    </>
  );
}
