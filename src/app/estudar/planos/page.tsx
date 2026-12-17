import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { AvisoDemo, Container } from "@/components/ui";
import { Icone, type NomeIcone } from "@/components/icone";
import { FileiraPlanos } from "@/components/planos-tema";
import { Biblioteca } from "@/components/biblioteca-planos";
import { BIBLIOTECA, CATEGORIAS } from "@/conteudo/biblioteca";
import { PLANOS, TEMAS, diaDoCalendario, type Tema } from "@/conteudo/devocionais";
import { hojeIgreja } from "@/lib/devocional";

const ORDEM_TEMAS: Tema[] = ["novos", "quadrangular", "historias", "profecias", "vida"];

export const metadata: Metadata = { title: "Planos de leitura" };

// Alterna os quatro quadrantes, com o ícone do símbolo de cada um
const cores = ["bg-vermelho-claro text-vermelho", "bg-amarelo-claro text-amarelo-escuro", "bg-azul-claro text-azul", "bg-roxo-claro text-roxo"];
const icones: NomeIcone[] = ["cruz", "pomba", "calice", "coroa"];

export default async function Planos() {
  const supabase = await criarClienteServidor();
  const usuario = await usuarioAtual();
  const [{ data: planos }, { data: feitos }] = await Promise.all([
    supabase.from("planos_leitura").select("id, slug, titulo, descricao, dias, livro, demo").order("ordem"),
    usuario ? supabase.from("plano_progresso").select("plano_id").eq("user_id", usuario.id) : Promise.resolve({ data: [] as { plano_id: string }[] }),
  ]);
  const hoje = diaDoCalendario(hojeIgreja());
  const porTema = ORDEM_TEMAS.map((tema) => ({
    tema,
    planos: PLANOS.filter((p) => p.tema === tema).map((p) => ({ slug: p.slug, titulo: p.titulo, descricao: p.descricao, dias: p.dias.length, arte: p.arte })),
  }));
  const lidos = new Map<string, number>();
  for (const f of feitos ?? []) lidos.set(f.plano_id, (lidos.get(f.plano_id) ?? 0) + 1);

  return (
    <>
      <AvisoDemo mostrar={(planos ?? []).some((p) => p.demo)} />
      <header className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-amarelo-escuro/60 text-white">
        <Container className="py-8 sm:py-12">
          <Link href="/estudar" className="text-sm font-medium text-white/70 hover:text-white">
            ← Estudar
          </Link>
          <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Planos de leitura</h1>
          <p className="mt-2 max-w-xl text-white/80">Um pouco por dia. {usuario ? "Seu progresso fica salvo." : "Entre na sua conta para salvar o progresso."}</p>
        </Container>
      </header>
      <Container className="space-y-10 py-6 sm:py-10">
        {hoje && (
          <Link href={`/estudar/planos/tema/${hoje.plano.slug}?dia=${hoje.dia.n}`} className="flex items-center gap-4 rounded-3xl bg-amarelo p-5 text-zinc-900 transition hover:-translate-y-0.5">
            <Icone nome="livro" className="h-10 w-10 shrink-0" />
            <span className="min-w-0">
              <span className="block text-xs font-bold uppercase tracking-widest">Leitura de hoje · a mesma do devocional</span>
              <span className="block font-titulo text-3xl leading-none tracking-wide">{hoje.plano.titulo}</span>
              <span className="text-sm">
                Dia {hoje.dia.n} de {hoje.plano.dias.length}: {hoje.dia.passagem}
              </span>
            </span>
          </Link>
        )}
        <Biblioteca planos={BIBLIOTECA.map((p) => ({ id: p.id, title: p.title, category: p.category, description: p.description, durationDays: p.durationDays, cover: p.cover, coverAlt: p.coverAlt, busca: [p.id.replace(/-/g, " "), ...new Set(p.days.map((d) => d.title))].join(" ").slice(0, 600) }))} categorias={CATEGORIAS} />
        <div>
          <h2 className="font-titulo text-4xl tracking-wide sm:text-5xl">Planos do devocional</h2>
          <p className="text-apagado">As séries que o devocional diário segue, com reflexão e oração em cada dia.</p>
        </div>
        {porTema.map(({ tema, planos: lista }) => (
          <section key={tema}>
            <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">{TEMAS[tema].nome}</h2>
            <p className="mb-4 text-apagado">{TEMAS[tema].resumo}</p>
            <FileiraPlanos planos={lista} />
          </section>
        ))}
        {!!planos?.length && <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">Mais planos</h2>}
        <ul className="-mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {planos?.map((p, i) => {
            const feito = Math.min(lidos.get(p.id) ?? 0, p.dias);
            const pct = p.dias ? Math.round((feito / p.dias) * 100) : 0;
            return (
              <li key={p.slug}>
                <Link href={`/estudar/planos/${p.slug}`} className="flex h-full gap-4 rounded-2xl border border-linha p-4 transition hover:border-texto">
                  <span className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl ${cores[i % cores.length]}`}>
                    <Icone nome={icones[i % icones.length]} className="h-6 w-6" />
                    <span className="mt-0.5 text-[10px] font-bold uppercase">{p.dias} dias</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    {p.livro && <span className="text-xs font-bold uppercase tracking-widest text-apagado">{p.livro}</span>}
                    <span className="block font-bold leading-snug">{p.titulo}</span>
                    {p.descricao && <span className="mt-0.5 line-clamp-2 block text-sm text-apagado">{p.descricao}</span>}
                    {feito > 0 && (
                      <span className="mt-2 block">
                        <span className="block h-2 overflow-hidden rounded-full bg-suave">
                          <span className="block h-full rounded-full bg-amarelo" style={{ width: `${pct}%` }} />
                        </span>
                        <span className="mt-1 block text-xs font-semibold text-amarelo-escuro">
                          {feito === p.dias ? "✓ Concluído" : `${feito} de ${p.dias} dias lidos`}
                        </span>
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </>
  );
}
