import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Container, Selo, TopoPagina, Vazio } from "@/components/ui";
import { dataLonga, estadoEvento, hora, horasAtras, rotuloEstado } from "@/lib/tempo";

export const metadata: Metadata = { title: "Agenda" };

const tipos: Record<string, string> = { culto: "Culto", encontro: "Encontro", acao_social: "Ação social", oficina: "Oficina", lancamento_curso: "Curso", estreia: "Estreia", outro: "Evento" };

export default async function Agenda({ searchParams }: PageProps<"/agenda">) {
  const { tipo } = await searchParams;
  const supabase = await criarClienteServidor();
  let q = supabase.from("eventos").select("*").gte("inicio", horasAtras(6)).order("inicio").limit(60);
  if (typeof tipo === "string" && tipo) q = q.eq("tipo", tipo);
  const { data: eventos } = await q;

  // Agrupa por dia
  const dias = new Map<string, NonNullable<typeof eventos>>();
  for (const e of eventos ?? []) {
    const d = dataLonga(e.inicio);
    dias.set(d, [...(dias.get(d) ?? []), e]);
  }

  return (
    <>
      <AvisoDemo mostrar={(eventos ?? []).some((e) => e.demo)} />
      <TopoPagina titulo="Agenda" resumo="Horários de Brasília." />
      <Container className="py-8">
        <div className="mb-6 flex flex-wrap gap-2">
          {[["", "Tudo"], ["culto", "Cultos"], ["oficina", "Oficinas"], ["encontro", "Encontros"], ["acao_social", "Ação social"]].map(([v, r]) => (
            <a key={v} href={v ? `?tipo=${v}` : "?"} className={`rounded-full border px-4 py-2 text-sm font-semibold ${(tipo ?? "") === v ? "border-texto bg-texto text-fundo" : "border-linha"}`}>
              {r}
            </a>
          ))}
        </div>
        {!dias.size && <Vazio>Nenhum evento por enquanto.</Vazio>}
        <div className="space-y-8">
          {[...dias.entries()].map(([dia, lista]) => (
            <section key={dia}>
              <h2 className="mb-3 font-titulo text-3xl first-letter:uppercase tracking-wide">{dia}</h2>
              <ul className="divide-y divide-linha rounded-2xl border border-linha">
                {lista.map((e) => {
                  const est = estadoEvento(e);
                  return (
                    <li key={e.id}>
                      <Link href={`/agenda/${e.slug}`} className="flex items-center gap-4 p-4 hover:bg-suave">
                        <span className="w-16 shrink-0 font-titulo text-3xl">{hora(e.inicio)}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">{e.titulo}</span>
                          <span className="block text-sm text-apagado">
                            {tipos[e.tipo] ?? e.tipo}
                            {e.local && ` · ${e.local}`}
                            {e.vagas != null && ` · ${e.vagas} vagas`}
                          </span>
                        </span>
                        {est !== "em_breve" && <Selo cor={est === "ao_vivo" ? "vermelho" : "zinc"}>{rotuloEstado[est]}</Selo>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}
