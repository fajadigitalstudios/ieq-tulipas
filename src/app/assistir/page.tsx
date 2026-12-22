import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { noAr } from "@/lib/mensagens";
import { AvisoDemo, Container, Vazio, TopoPagina, PASTILHA_TOPO } from "@/components/ui";
import { dataSimples } from "@/lib/tempo";
import { Miniatura } from "@/components/miniatura-mensagem";
import { Icone, type NomeIcone } from "@/components/icone";

export const metadata: Metadata = { title: "Pregações e mensagens", description: "Assista às mensagens da IEQ Tulipas, com os pontos principais e os versículos de cada pregação." };

export default async function Assistir({ searchParams }: PageProps<"/assistir">) {
  const { tema } = await searchParams;
  const supabase = await criarClienteServidor();
  let q = supabase.from("pregacoes").select("slug, titulo, pregador, data, passagem_principal, temas, demo, capa_url, midia_id, midia_provedor, duracao_seg").or(noAr()).not("midia_url", "is", null).order("data", { ascending: false }).limit(48);
  if (typeof tema === "string" && tema) q = q.contains("temas", [tema]);
  const [{ data: pregacoes }, { data: series }] = await Promise.all([q, supabase.from("series").select("id, slug, titulo, descricao").order("criado_em", { ascending: false })]);
  const [destaque, ...resto] = pregacoes ?? [];

  return (
    <>
      <AvisoDemo mostrar={(pregacoes ?? []).some((p) => p.demo)} texto="Os vídeos entram quando a igreja indicar o canal oficial." />
      <TopoPagina titulo="Mensagens e louvores" cor="azul" icone="tela">
        <ul className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
          {(
            [
              ["/assistir/feed", "celular", "Feed vertical"],
              ["/assistir/louvores", "musica", "Playlists"],
              ["/agenda?tipo=culto", "calendario", "Próximos cultos"],
            ] as [string, NomeIcone, string][]
          ).map(([href, icone, r]) => (
            <li key={href} className="shrink-0">
              <Link href={href} className={PASTILHA_TOPO}>
                <Icone nome={icone} className="h-5 w-5" />
                {r}
              </Link>
            </li>
          ))}
        </ul>
      </TopoPagina>

      <Container className="py-6 sm:py-10">
        {!destaque ? (
          <Vazio>Nenhuma mensagem ainda.</Vazio>
        ) : (
          <>
            <Link href={`/assistir/${destaque.slug}`} className="group grid gap-4 md:grid-cols-[1.4fr_1fr] md:items-center">
              <span className="block [&>span]:rounded-[2.25rem] [&>span]:rounded-br-lg"><Miniatura p={destaque} grande /></span>
              <span>
                <span className="font-semibold">Última mensagem</span>
                <span className="mt-1 block font-titulo text-3xl leading-none tracking-wide group-hover:underline sm:text-5xl">{destaque.titulo}</span>
                <span className="mt-2 block text-sm text-apagado">
                  {[destaque.pregador, dataSimples(destaque.data), destaque.passagem_principal].filter(Boolean).join(" · ")}
                </span>
              </span>
            </Link>

            {!!series?.length && (
              <section className="mt-10">
                <h2 className="font-titulo text-3xl tracking-wide">Séries</h2>
                <ul className="-mx-5 mt-3 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0">
                  {series.map((s) => (
                    <li key={s.id} className="w-64 shrink-0 snap-start rounded-3xl rounded-br-lg bg-azul p-5 text-white sm:w-auto">
                                            <span className="mt-1 block font-titulo text-3xl leading-none tracking-wide">{s.titulo}</span>
                      {s.descricao && <span className="mt-2 line-clamp-2 block text-sm">{s.descricao}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {!!resto.length && (
              <section className="mt-10">
                <h2 className="font-titulo text-3xl tracking-wide">Mensagens anteriores</h2>
                <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {resto.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/assistir/${p.slug}`} className="group grid grid-cols-[42%_1fr] gap-3 sm:block">
                        <Miniatura p={p} />
                        <span className="min-w-0 sm:mt-2 sm:block">
                          <span className="line-clamp-2 block font-bold leading-snug group-hover:underline">{p.titulo}</span>
                          <span className="mt-1 block text-xs text-apagado">{[p.pregador, dataSimples(p.data)].filter(Boolean).join(" · ")}</span>
                          {p.passagem_principal && <span className="block text-xs text-apagado">{p.passagem_principal}</span>}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </Container>
    </>
  );
}
