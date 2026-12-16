import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { AvisoDemo, Container } from "@/components/ui";

export const metadata: Metadata = { title: "Planos de leitura" };

const cores = ["bg-sky-100", "bg-amber-100", "bg-emerald-100", "bg-violet-100", "bg-rose-100", "bg-lime-100"];
const emojis = ["📘", "🎶", "👑", "🔥", "🌿", "✨"];

export default async function Planos() {
  const supabase = await criarClienteServidor();
  const usuario = await usuarioAtual();
  const [{ data: planos }, { data: feitos }] = await Promise.all([
    supabase.from("planos_leitura").select("id, slug, titulo, descricao, dias, livro, demo").order("ordem"),
    usuario ? supabase.from("plano_progresso").select("plano_id").eq("user_id", usuario.id) : Promise.resolve({ data: [] as { plano_id: string }[] }),
  ]);
  const lidos = new Map<string, number>();
  for (const f of feitos ?? []) lidos.set(f.plano_id, (lidos.get(f.plano_id) ?? 0) + 1);

  return (
    <>
      <AvisoDemo mostrar={(planos ?? []).some((p) => p.demo)} />
      <header className="bg-gradient-to-br from-sky-900 via-sky-800 to-cyan-700 text-white">
        <Container className="py-8 sm:py-12">
          <Link href="/estudar" className="text-sm font-medium text-white/70 hover:text-white">
            ← Estudar
          </Link>
          <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Planos de leitura</h1>
          <p className="mt-2 max-w-xl text-white/80">Um pouco por dia. {usuario ? "Seu progresso fica salvo." : "Entre na sua conta para salvar o progresso."}</p>
        </Container>
      </header>
      <Container className="py-6 sm:py-10">
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {planos?.map((p, i) => {
            const feito = Math.min(lidos.get(p.id) ?? 0, p.dias);
            const pct = p.dias ? Math.round((feito / p.dias) * 100) : 0;
            return (
              <li key={p.slug}>
                <Link href={`/estudar/planos/${p.slug}`} className="flex h-full gap-4 rounded-2xl border border-linha p-4 transition hover:border-texto">
                  <span className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl ${cores[i % cores.length]}`}>
                    <span className="text-2xl leading-none" aria-hidden>
                      {emojis[i % emojis.length]}
                    </span>
                    <span className="mt-0.5 text-[10px] font-bold uppercase">{p.dias} dias</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    {p.livro && <span className="text-xs font-bold uppercase tracking-widest text-apagado">{p.livro}</span>}
                    <span className="block font-bold leading-snug">{p.titulo}</span>
                    {p.descricao && <span className="mt-0.5 line-clamp-2 block text-sm text-apagado">{p.descricao}</span>}
                    {feito > 0 && (
                      <span className="mt-2 block">
                        <span className="block h-2 overflow-hidden rounded-full bg-suave">
                          <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                        </span>
                        <span className="mt-1 block text-xs font-semibold text-emerald-700">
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
