import { notFound } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { FluxoDevocional } from "@/components/devocional/fluxo";
import { ehPasso, hojeIgreja, lerTrecho } from "@/lib/devocional";
import { devocionalPorSlug } from "@/lib/devocional-dia";

async function carregar(slug: string) {
  const supabase = await criarClienteServidor();
  // Dias futuros ficam guardados até chegar a data (a equipe consegue ver antes)
  const dev = await devocionalPorSlug(slug, async () => !!(await supabase.rpc("e_equipe")).data, hojeIgreja());
  return { supabase, dev };
}

export async function generateMetadata({ params }: PageProps<"/devocional/[slug]">) {
  const { slug } = await params;
  const { dev } = await carregar(slug);
  return { title: dev ? `${dev.titulo} · Devocional` : "Devocional", description: dev?.pensamento ?? dev?.frase };
}

export default async function PaginaDevocionalDia({ params, searchParams }: PageProps<"/devocional/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const { supabase, dev: d } = await carregar(slug);
  if (!d) notFound();

  const [trecho, pregacao] = await Promise.all([
    lerTrecho(d.passagem),
    d.pregacao_id ? supabase.from("pregacoes").select("slug, titulo").eq("id", d.pregacao_id).maybeSingle().then((r) => r.data) : null,
  ]);

  return (
    <FluxoDevocional
      dev={{ ...d, pregacao: pregacao ?? null }}
      versiculos={trecho?.versiculos ?? [[0, d.passagem]]}
      tituloPassagem={trecho?.titulo ?? d.passagem}
      inicial={ehPasso(sp.passo) ? sp.passo : "frase"}
    />
  );
}
