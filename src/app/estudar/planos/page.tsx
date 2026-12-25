import type { Metadata } from "next";
import Link from "@/components/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { AvisoDemo, Container } from "@/components/ui";
import { Icone, type NomeIcone } from "@/components/icone";
import { FileiraPlanos } from "@/components/planos-tema";
import { Biblioteca } from "@/components/biblioteca-planos";
import { BIBLIOTECA, CATEGORIAS, planoBiblioteca } from "@/conteudo/biblioteca";
import { CapaPlano } from "@/components/biblioteca-planos";
import { BannerAvante } from "@/components/banner-avante";
import { campanhaDeHoje } from "@/lib/campanhas";
import { PLANOS, TEMAS, diaDoCalendario, type Tema } from "@/conteudo/devocionais";
import { hojeIgreja } from "@/lib/devocional";

const ORDEM_TEMAS: Tema[] = ["novos", "quadrangular", "historias", "profecias", "vida"];

export const metadata: Metadata = { title: "Plano de leitura da Bíblia: 1 ano, 100 dias e temas", description: "Planos de leitura bíblica grátis: a Bíblia em 365 ou 100 dias, Novo Testamento em 90, Salmos, Provérbios e temas como ansiedade, família e perdão." };

// Alterna os quatro quadrantes, com o ícone do símbolo de cada um
const cores = ["bg-vermelho text-white", "bg-amarelo text-zinc-900", "bg-azul text-white", "bg-roxo text-white"];
const icones: NomeIcone[] = ["cruz", "pomba", "calice", "coroa"];

/** Plano em destaque: a campanha em andamento, o Natal em dezembro, a Páscoa em março/abril ou a Bíblia em um ano. */
function destaqueDoDia(hoje: string, campanha: string | null) {
  const mes = Number(hoje.slice(5, 7));
  const id = campanha ?? (mes === 12 ? "natal" : mes === 3 || mes === 4 ? "pascoa" : mes === 1 ? "biblia-em-365-dias" : "quatro-evangelhos");
  return planoBiblioteca(id) ?? BIBLIOTECA[1];
}

function Atalho({ href, icone, nome, cor }: { href: string; icone: NomeIcone; nome: string; cor: string }) {
  return (
    <Link href={href} className="flex flex-col items-center gap-2 text-center active:scale-95">
      <span className={`grid h-14 w-14 place-items-center rounded-2xl ${cor}`}>
        <Icone nome={icone} className="h-6 w-6" />
      </span>
      <span className="text-xs font-semibold leading-tight">{nome}</span>
    </Link>
  );
}

export default async function Planos({ searchParams }: PageProps<"/estudar/planos">) {
  const sp = await searchParams;
  const supabase = await criarClienteServidor();
  const usuario = await usuarioAtual();
  const [{ data: planos }, { data: feitos }] = await Promise.all([
    supabase.from("planos_leitura").select("id, slug, titulo, descricao, dias, livro, demo").order("ordem"),
    usuario ? supabase.from("plano_progresso").select("plano_id").eq("user_id", usuario.id) : Promise.resolve({ data: [] as { plano_id: string }[] }),
  ]);
  const dataHoje = hojeIgreja();
  const hoje = diaDoCalendario(dataHoje);
  const campanha = await campanhaDeHoje(dataHoje);
  const destaque = destaqueDoDia(dataHoje, campanha?.campanha.plano ?? null);
  const porTema = ORDEM_TEMAS.map((tema) => ({
    tema,
    planos: PLANOS.filter((p) => p.tema === tema).map((p) => ({ slug: p.slug, titulo: p.titulo, descricao: p.descricao, dias: p.dias.length, arte: p.arte })),
  }));
  const lidos = new Map<string, number>();
  for (const f of feitos ?? []) lidos.set(f.plano_id, (lidos.get(f.plano_id) ?? 0) + 1);

  return (
    <>
      <AvisoDemo mostrar={(planos ?? []).some((p) => p.demo)} />
      <header className="rounded-b-[2.25rem] rounded-br-lg bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]">
        <Container className="pb-7 pt-3 sm:pb-12 sm:pt-6">
          <Link href="/estudar/biblia" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold underline-offset-4 hover:underline">
            ‹ Bíblia
          </Link>
          <div className="mt-3">
            <BannerAvante hoje={dataHoje} />
          </div>
          <h1 className="mt-8 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Planos de leitura</h1>
          <p className="mt-2 font-medium">{usuario ? "Um pouco por dia. Seu progresso fica salvo." : "Um pouco por dia. Entre na conta para salvar o progresso."}</p>

          <Link href={`/estudar/planos/b/${destaque.id}`} className="relative mt-5 block overflow-hidden rounded-3xl active:scale-[0.99]">
            <CapaPlano p={destaque} prioridade />
            <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-sm font-bold text-zinc-900">
              {campanha ? "Campanha agora" : "Em destaque"}
            </span>
          </Link>
          <Link href={`/estudar/planos/b/${destaque.id}`} className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-full bg-zinc-900 font-bold text-white">
            <Icone nome="livro" className="h-5 w-5" /> Ver o plano · {destaque.durationDays} dias
          </Link>
        </Container>
      </header>
      <Container className="space-y-10 py-6 sm:py-10">
        <nav aria-label="Atalhos" className="grid grid-cols-4 gap-2 sm:max-w-xl">
          <Atalho href={hoje ? `/estudar/planos/tema/${hoje.plano.slug}?dia=${hoje.dia.n}` : "/devocional"} icone="calendario" nome="Leitura de hoje" cor="bg-amarelo text-zinc-900" />
          <Atalho href="/estudar/planos/b/biblia-em-365-dias" icone="biblia" nome="Bíblia em 1 ano" cor="bg-azul text-white" />
          <Atalho href={`/estudar/planos?cat=${encodeURIComponent("Campanhas Quadrangular")}#biblioteca`} icone="chama" nome="Campanhas" cor="bg-vermelho text-white" />
          <Atalho href="/devocional" icone="coracao" nome="Devocional" cor="bg-roxo text-white" />
        </nav>
        {hoje && (
          <Link href={`/estudar/planos/tema/${hoje.plano.slug}?dia=${hoje.dia.n}`} className="flex items-center gap-4 rounded-3xl bg-suave p-4 active:scale-[0.99]">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-amarelo text-zinc-900">
              <Icone nome="livro" className="h-6 w-6" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-apagado">Leitura de hoje · a do devocional</span>
              <span className="block truncate font-bold">{hoje.plano.titulo}</span>
              <span className="block truncate text-sm text-apagado">
                Dia {hoje.dia.n} de {hoje.plano.dias.length} · {hoje.dia.passagem}
              </span>
            </span>
            <span className="text-2xl text-apagado" aria-hidden>›</span>
          </Link>
        )}
        <Biblioteca planos={BIBLIOTECA.map((p) => ({ id: p.id, title: p.title, category: p.category, description: p.description, durationDays: p.durationDays, cover: p.cover, coverAlt: p.coverAlt, busca: [p.id.replace(/-/g, " "), ...new Set(p.days.map((d) => d.title))].join(" ").slice(0, 600) }))} categorias={CATEGORIAS} categoriaInicial={typeof sp.cat === "string" ? sp.cat : undefined} />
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
                <Link href={`/estudar/planos/${p.slug}`} className="flex h-full gap-4 rounded-3xl rounded-br-lg bg-suave p-4 transition hover:bg-linha active:scale-[0.98]">
                  <span className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl ${cores[i % cores.length]}`}>
                    <Icone nome={icones[i % icones.length]} className="h-6 w-6" />
                    <span className="mt-0.5 text-xs font-bold">{p.dias} dias</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    {p.livro && <span className="text-sm font-bold text-apagado">{p.livro}</span>}
                    <span className="block font-bold leading-snug">{p.titulo}</span>
                    {p.descricao && <span className="mt-0.5 line-clamp-2 block text-sm text-apagado">{p.descricao}</span>}
                    {feito > 0 && (
                      <span className="mt-2 block">
                        <span className="block h-2 overflow-hidden rounded-full bg-linha">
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
