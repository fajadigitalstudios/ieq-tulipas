import type { Metadata } from "next";
import Link from "@/components/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { noAr } from "@/lib/mensagens";
import { dataSimples } from "@/lib/tempo";
import { IframeYoutube } from "@/components/iframe-youtube";

export const metadata: Metadata = { title: "Feed" };

/** Feed vertical 9:16 com rolagem que encaixa em cada vídeo. */
export default async function Feed() {
  const supabase = await criarClienteServidor();
  const { data: itens } = await supabase.from("pregacoes").select("slug, titulo, pregador, data, midia_id, midia_provedor, pontos").or(noAr()).not("midia_url", "is", null).order("data", { ascending: false }).limit(20);

  return (
    <div className="h-[calc(100dvh-4rem-4rem)] snap-y snap-mandatory overflow-y-auto bg-texto md:h-[calc(100dvh-4rem)]">
      <h1 className="sr-only">Vídeos das mensagens</h1>
      {(itens ?? []).map((p) => (
        <section key={p.slug} className="relative flex h-full snap-start items-center justify-center">
          <div className="relative aspect-[9/16] h-full max-h-full overflow-hidden bg-zinc-900">
            {p.midia_provedor === "youtube" && p.midia_id ? (
              <IframeYoutube id={p.midia_id} extra="&playsinline=1" titulo={p.titulo} allow="encrypted-media; picture-in-picture" loading="lazy" className="h-full w-full" />
            ) : (
              <div className="flex h-full flex-col justify-center p-8 text-fundo">
                <p className="font-titulo text-5xl leading-none tracking-wide">{p.titulo}</p>
                <ul className="mt-6 space-y-2 text-zinc-300">
                  {p.pontos?.map((pt) => (
                    <li key={pt}>— {pt}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 p-5 text-fundo">
              <p className="font-semibold">{p.titulo}</p>
              <p className="text-sm text-zinc-300">
                {p.pregador} · {dataSimples(p.data)}
              </p>
              <Link href={`/assistir/${p.slug}`} className="pointer-events-auto mt-2 inline-block text-sm font-semibold underline underline-offset-4">
                Ver mensagem completa
              </Link>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
