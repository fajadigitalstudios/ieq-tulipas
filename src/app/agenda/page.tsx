import Link from "@/components/link";
import { noAr } from "@/lib/mensagens";
import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Container, Vazio, TopoPagina } from "@/components/ui";
import { ItemEvento } from "@/components/item-evento";
import { TIPOS_EVENTO } from "@/lib/eventos";
import { Icone } from "@/components/icone";
import { chaveDia, horasAtras, rotuloDia } from "@/lib/tempo";

export const metadata: Metadata = { title: "Agenda de cultos e eventos em Jundiaí", description: "Dias e horários dos cultos e eventos da Igreja Quadrangular Tulipas, em Jundiaí." };

const FILTROS: [string, string][] = [
  ["", "Tudo"],
  ["culto", "Cultos"],
  ["encontro", "Encontros"],
  ["acao_social", "Ação social"],
  ["lancamento_curso", "Cursos"],
];

export default async function Agenda({ searchParams }: PageProps<"/agenda">) {
  const { tipo } = await searchParams;
  const supabase = await criarClienteServidor();
  let q = supabase.from("eventos").select("*").neq("visibilidade", "interno").or(noAr()).gte("inicio", horasAtras(6)).order("inicio").limit(60);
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
      <TopoPagina titulo="O que vem por aí" resumo="Cultos, encontros e eventos, no horário de Brasília." icone="calendario" />

      {/* Filtros: deslizam para o lado no celular */}
      <nav aria-label="Filtrar eventos" className="sticky top-16 z-30 border-b border-linha bg-fundo/95 backdrop-blur">
        <Container className="py-3">
          <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
            {FILTROS.map(([v, r]) => {
              const ativo = (tipo ?? "") === v;
              return (
                <li key={v} className="shrink-0">
                  <a href={v ? `?tipo=${v}` : "?"} aria-current={ativo ? "true" : undefined} className={`flex items-center gap-1.5 whitespace-nowrap min-h-11 rounded-full px-4 text-sm font-bold ${ativo ? "bg-texto text-fundo" : "bg-suave hover:bg-linha"}`}>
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
        <Link href="/lembretes" className="mb-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-amarelo px-5 font-bold text-zinc-900 transition active:scale-95">
          <Icone nome="sino" className="h-5 w-5" /> Quero ser lembrado dos cultos
        </Link>
        {!dias.size && <Vazio>Nenhum evento por enquanto.</Vazio>}
        <div className="space-y-6 sm:space-y-8">
          {[...dias.values()].map((lista) => (
            <section key={lista[0].id}>
              <h2 className="mb-3 font-titulo text-3xl leading-none tracking-wide first-letter:uppercase sm:text-4xl">{rotuloDia(lista[0].inicio)}</h2>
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
