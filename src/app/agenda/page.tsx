import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Container, Vazio } from "@/components/ui";
import { ItemEvento } from "@/components/item-evento";
import { TIPOS_EVENTO } from "@/lib/eventos";
import { Icone } from "@/components/icone";
import { chaveDia, horasAtras, rotuloDia } from "@/lib/tempo";
import { Paisagem } from "@/components/paisagem";

export const metadata: Metadata = { title: "Agenda" };

const FILTROS: [string, string][] = [
  ["", "Tudo"],
  ["culto", "Cultos"],
  ["encontro", "Encontros"],
  ["oficina", "Oficinas"],
  ["acao_social", "Ação social"],
  ["lancamento_curso", "Cursos"],
];

export default async function Agenda({ searchParams }: PageProps<"/agenda">) {
  const { tipo } = await searchParams;
  const supabase = await criarClienteServidor();
  let q = supabase.from("eventos").select("*").gte("inicio", horasAtras(6)).order("inicio").limit(60);
  if (typeof tipo === "string" && tipo) q = q.eq("tipo", tipo);
  const { data: eventos } = await q;

  // Agrupa por dia (no fuso da igreja)
  const dias = new Map<string, NonNullable<typeof eventos>>();
  for (const e of eventos ?? []) {
    const k = chaveDia(e.inicio);
    dias.set(k, [...(dias.get(k) ?? []), e]);
  }

  return (
    <>
      <AvisoDemo mostrar={(eventos ?? []).some((e) => e.demo)} />
      <header className="relative isolate overflow-hidden bg-gradient-to-br from-zinc-950 via-zinc-900 to-blue-950 text-white">
        <Paisagem arte={3} />
        <Container className="py-8 sm:py-14">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-300">Agenda</p>
          <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">O que vem por aí</h1>
          <p className="mt-3 text-white/75">Cultos, encontros e eventos · horário de Brasília.</p>
        </Container>
      </header>

      {/* Filtros: deslizam para o lado no celular */}
      <nav aria-label="Filtrar eventos" className="sticky top-16 z-30 border-b border-linha bg-fundo/95 backdrop-blur">
        <Container className="py-3">
          <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
            {FILTROS.map(([v, r]) => {
              const ativo = (tipo ?? "") === v;
              return (
                <li key={v} className="shrink-0">
                  <a href={v ? `?tipo=${v}` : "?"} aria-current={ativo ? "true" : undefined} className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold ${ativo ? "border-texto bg-texto text-fundo" : "border-linha"}`}>
                    {TIPOS_EVENTO[v] && <Icone nome={TIPOS_EVENTO[v].icone} className={`h-4 w-4 ${ativo ? "text-amarelo" : ""}`} />}
                    {r}
                  </a>
                </li>
              );
            })}
          </ul>
        </Container>
      </nav>

      <Container className="py-6 sm:py-10">
        {!dias.size && <Vazio>Nenhum evento por enquanto.</Vazio>}
        <div className="space-y-6 sm:space-y-8">
          {[...dias.values()].map((lista) => (
            <section key={lista[0].id}>
              <h2 className="mb-3 font-titulo text-2xl tracking-wide first-letter:uppercase sm:text-3xl">{rotuloDia(lista[0].inicio)}</h2>
              <ul className="grid gap-3 lg:grid-cols-2">
                {lista.map((e) => (
                  <li key={e.id}>
                    <ItemEvento e={e} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}
