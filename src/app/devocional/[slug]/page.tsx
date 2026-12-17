import { notFound } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { FluxoDevocional } from "@/components/devocional/fluxo";
import { ehPasso, hojeIgreja, lerTrecho } from "@/lib/devocional";

export async function generateMetadata({ params }: PageProps<"/devocional/[slug]">) {
  const { slug } = await params;
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("devocionais").select("titulo, frase").eq("slug", slug).maybeSingle();
  return { title: data ? `${data.titulo} · Devocional` : "Devocional", description: data?.frase };
}

export default async function PaginaDevocionalDia({ params, searchParams }: PageProps<"/devocional/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const supabase = await criarClienteServidor();
  const { data: d } = await supabase
    .from("devocionais")
    .select("id, slug, titulo, data, frase, frase_autor, passagem, texto, oracao, capa_url, pregacao_id, status")
    .eq("slug", slug)
    .maybeSingle();
  // Dias futuros ficam guardados até chegar a data (a equipe consegue ver antes)
  if (!d || (d.status === "publicado" && d.data > hojeIgreja() && !(await supabase.rpc("e_equipe")).data)) notFound();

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
