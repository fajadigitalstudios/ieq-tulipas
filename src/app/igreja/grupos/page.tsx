import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Cartao, Container, Grade, TopoPagina, Vazio } from "@/components/ui";
import { diasSemana } from "@/config/igreja";

export const metadata: Metadata = { title: "Grupos e ministérios" };

export default async function Grupos({ searchParams }: PageProps<"/igreja/grupos">) {
  const { publico } = await searchParams;
  const supabase = await criarClienteServidor();
  let q = supabase.from("grupos").select("slug, nome, tipo, proposito, publico, dia_semana, horario, demo").order("ordem");
  if (typeof publico === "string") q = q.contains("publico", [publico]);
  const { data: grupos } = await q;

  const filtros = [
    ["", "Todos"],
    ["mulheres", "Mulheres"],
    ["casais", "Casais"],
    ["jovens", "Jovens"],
    ["criancas", "Crianças"],
  ];

  return (
    <>
      <AvisoDemo mostrar={(grupos ?? []).some((g) => g.demo)} />
      <TopoPagina titulo="Grupos e ministérios" resumo="Encontre um lugar para servir, crescer e fazer amigos." voltar={{ href: "/igreja", rotulo: "Igreja" }} />
      <Container className="py-8">
        <div className="mb-6 flex flex-wrap gap-2" role="list" aria-label="Filtrar por público">
          {filtros.map(([v, r]) => {
            const ativo = (publico ?? "") === v;
            return (
              <a key={v} role="listitem" href={v ? `?publico=${v}` : "?"} aria-current={ativo ? "true" : undefined} className={`rounded-full border px-4 py-2 text-sm font-semibold ${ativo ? "border-texto bg-texto text-fundo" : "border-linha"}`}>
                {r}
              </a>
            );
          })}
        </div>
        {!grupos?.length ? (
          <Vazio>Nenhum grupo encontrado.</Vazio>
        ) : (
          <Grade>
            {grupos.map((g) => (
              <Cartao
                key={g.slug}
                href={`/igreja/grupos/${g.slug}`}
                rotulo={g.tipo === "grupo_missionario" ? "Grupo missionário" : "Ministério"}
                titulo={g.nome}
                texto={[g.proposito, g.dia_semana != null ? `${diasSemana[g.dia_semana]}${g.horario ? " · " + g.horario : ""}` : null].filter(Boolean).join(" — ")}
              />
            ))}
          </Grade>
        )}
      </Container>
    </>
  );
}
