import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import Link from "next/link";
import { AvisoDemo, Container, TopoPagina, Vazio } from "@/components/ui";
import { diasSemana } from "@/config/igreja";
import { Icone } from "@/components/icone";
import { SECOES_GRUPO, corDoGrupo, iconeDoGrupo } from "@/lib/grupos";

export const metadata: Metadata = { title: "Grupos e ministérios" };

export default async function Grupos({ searchParams }: PageProps<"/igreja/grupos">) {
  const { publico } = await searchParams;
  const supabase = await criarClienteServidor();
  let q = supabase.from("grupos").select("slug, nome, tipo, proposito, publico, dia_semana, horario, demo, cor, icone").order("ordem");
  if (typeof publico === "string") q = q.contains("publico", [publico]);
  const { data: grupos } = await q;

  const filtros = [
    ["", "Todos"],
    ["mulheres", "Mulheres"],
    ["casais", "Casais"],
    ["jovens", "Jovens"],
    ["criancas", "Crianças"],
    ["adolescentes", "Adolescentes"],
    ["homens", "Homens"],
  ];

  return (
    <>
      <AvisoDemo mostrar={(grupos ?? []).some((g) => g.demo)} />
      <TopoPagina titulo="Grupos e ministérios" resumo="Encontre um lugar para servir, crescer e fazer amigos." voltar={{ href: "/igreja", rotulo: "Igreja" }} />
      <Container className="py-8">
        <div className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]" role="list" aria-label="Filtrar por público">
          {filtros.map(([v, r]) => {
            const ativo = (publico ?? "") === v;
            return (
              <a key={v} role="listitem" href={v ? `?publico=${v}` : "?"} aria-current={ativo ? "true" : undefined} className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold ${ativo ? "border-texto bg-texto text-fundo" : "border-linha"}`}>
                {r}
              </a>
            );
          })}
        </div>
        {!grupos?.length ? (
          <Vazio>Nenhum grupo encontrado.</Vazio>
        ) : (
          SECOES_GRUPO.map(([tipo, titulo]) => {
            const lista = grupos.filter((g) => g.tipo === tipo);
            if (!lista.length) return null;
            return (
              <section key={tipo} className="mb-10">
                <h2 className="mb-3 font-titulo text-3xl tracking-wide">{titulo}</h2>
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {lista.map((g) => {
                    const cor = corDoGrupo(g);
                    return (
                      <li key={g.slug}>
                        <Link href={`/igreja/grupos/${g.slug}`} className="flex h-full items-start gap-3 rounded-2xl border border-linha p-4 transition hover:border-texto">
                          <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${cor.claro} ${cor.texto}`} aria-hidden>
                            <Icone nome={iconeDoGrupo(g)} className="h-6 w-6" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-bold leading-snug">{g.nome}</span>
                            {g.proposito && <span className="mt-0.5 line-clamp-2 block text-sm text-apagado">{g.proposito}</span>}
                            {g.dia_semana != null && (
                              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-suave px-2.5 py-0.5 text-xs font-semibold">
                                <Icone nome="calendario" className="h-3.5 w-3.5" /> {diasSemana[g.dia_semana]}
                                {g.horario ? ` · ${g.horario}` : ""}
                              </span>
                            )}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })
        )}
      </Container>
    </>
  );
}
