import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Container } from "@/components/ui";
import { Icone } from "@/components/icone";
import { dataSimples } from "@/lib/tempo";
import { Paisagem } from "@/components/paisagem";

export const metadata: Metadata = { title: "Fotos" };

export default async function Fotos() {
  const supabase = await criarClienteServidor();
  const { data: albuns } = await supabase
    .from("galerias")
    .select("slug, titulo, data, capa_url, demo, primeira:galeria_fotos(url, ordem), qtd:galeria_fotos(count)")
    .eq("status", "publicado")
    .order("data", { ascending: false, nullsFirst: false })
    .order("ordem", { referencedTable: "primeira" })
    .limit(1, { referencedTable: "primeira" })
    .limit(60);

  return (
    <>
      <AvisoDemo mostrar={(albuns ?? []).some((a) => a.demo)} />
      <header className="relative isolate overflow-hidden bg-gradient-to-br from-zinc-950 via-zinc-900 to-amarelo-escuro/60 text-white">
        <Paisagem arte={11} />
        <Container className="py-8 sm:py-12">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-amarelo">Fotos</p>
          <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Momentos da igreja</h1>
          <p className="mt-2 max-w-xl text-white/75">Cultos, eventos e encontros. Toque num álbum para ver.</p>
        </Container>
      </header>
      <Container className="py-6 sm:py-10">
        {!albuns?.length ? (
          <div className="rounded-3xl border-2 border-dashed border-linha p-10 text-center">
            <Icone nome="camera" className="mx-auto h-12 w-12 text-apagado" />
            <p className="mt-3 font-semibold">Os primeiros álbuns chegam em breve.</p>
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {albuns.map((a, i) => {
              const capa = a.capa_url ?? a.primeira[0]?.url;
              const n = a.qtd[0]?.count ?? 0;
              return (
                <li key={a.slug}>
                  <Link href={`/fotos/${a.slug}`} className="group block">
                    <span className="relative block aspect-[4/3] overflow-hidden rounded-2xl bg-suave">
                      {capa ? (
                        <Image src={capa} alt="" fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 380px" className="object-cover transition duration-300 group-hover:scale-105" priority={i < 2} />
                      ) : (
                        <span className="absolute inset-0 flex items-center justify-center text-apagado" aria-hidden>
                          <Icone nome="camera" className="h-10 w-10" />
                        </span>
                      )}
                      {!!n && <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-xs font-semibold text-white"><Icone nome="camera" className="h-3 w-3" /> {n}</span>}
                    </span>
                    <span className="mt-2 line-clamp-2 block font-bold leading-snug group-hover:underline">{a.titulo}</span>
                    {a.data && <span className="block text-sm text-apagado">{dataSimples(a.data)}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Container>
    </>
  );
}
