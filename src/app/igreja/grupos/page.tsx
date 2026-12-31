import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import Link from "@/components/link";
import { AvisoDemo, Botao, Container, TopoPagina, Vazio } from "@/components/ui";
import { diasSemana } from "@/config/igreja";
import { Icone } from "@/components/icone";
import { CartaoCelula } from "@/components/cartao-celula";
import { celulasNoAr } from "@/lib/celulas";
import { SECOES_GRUPO, corDoGrupo, iconeDoGrupo } from "@/lib/grupos";

export const metadata: Metadata = { title: "Grupos e ministérios", description: "Grupos de crianças, juniores, adolescentes, jovens, homens, mulheres e casais e os ministérios da IEQ Tulipas, em Jundiaí." };

export default async function Grupos({ searchParams }: PageProps<"/igreja/grupos">) {
  const { publico } = await searchParams;
  const supabase = await criarClienteServidor();
  let q = supabase.from("grupos").select("slug, nome, tipo, proposito, publico, dia_semana, horario, demo, cor, icone").order("ordem");
  if (typeof publico === "string") q = q.contains("publico", [publico]);
  const [{ data: grupos }, celulas] = await Promise.all([q, celulasNoAr()]);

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
      <TopoPagina icone="pessoas" titulo="Grupos e ministérios" resumo="Encontre um lugar para servir, crescer e fazer amigos." voltar={{ href: "/igreja", rotulo: "Igreja" }} />
      <Container className="py-8">
        <Botao href="/igreja/servir" className="mb-6 w-full sm:w-auto">Quero servir em um ministério</Botao>
        <div className="-mx-5 mb-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]" role="group" aria-label="Filtrar por público">
          {filtros.map(([v, r]) => {
            const ativo = (publico ?? "") === v;
            return (
              <a key={v} href={v ? `?publico=${v}` : "?"} aria-current={ativo ? "true" : undefined} className={`inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-sm font-bold ${ativo ? "bg-texto text-fundo" : "bg-suave hover:bg-linha"}`}>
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
            if (tipo === "celula")
              return (
                <section key={tipo} className="mb-10">
                  <h2 className="mb-3 font-titulo text-4xl leading-none tracking-wide">{titulo}</h2>
                  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {celulas.filter((c) => lista.some((g) => g.slug === c.slug)).map((c) => (
                      <li key={c.id}>
                        <CartaoCelula c={c} />
                      </li>
                    ))}
                  </ul>
                </section>
              );
            return (
              <section key={tipo} className="mb-10">
                <h2 className="mb-3 font-titulo text-4xl leading-none tracking-wide">{titulo}</h2>
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {lista.map((g) => {
                    const cor = corDoGrupo(g);
                    return (
                      <li key={g.slug}>
                        <Link href={`/igreja/grupos/${g.slug}`} className="flex h-full items-center gap-4 rounded-[1.75rem] rounded-br-lg bg-suave p-3 transition hover:bg-linha active:scale-[0.98]">
                          <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl ${cor.forte}`} aria-hidden>
                            <Icone nome={iconeDoGrupo(g)} className="h-9 w-9" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-bold leading-snug">{g.nome}</span>
                            {g.proposito && <span className="mt-0.5 line-clamp-2 block text-sm text-apagado">{g.proposito}</span>}
                            {g.dia_semana != null && (
                              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-fundo px-2.5 py-0.5 text-xs font-semibold">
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
