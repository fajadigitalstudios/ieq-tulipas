import type { Metadata } from "next";
import Link from "@/components/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Container, TopoPagina } from "@/components/ui";

export const metadata: Metadata = { title: "História da Igreja Quadrangular", description: "A história da Igreja Quadrangular no mundo, no Brasil e em Jundiaí, até a IEQ Tulipas." };

const cores = ["bg-vermelho text-white", "bg-amarelo text-zinc-900", "bg-azul text-white", "bg-roxo text-white", "bg-zinc-900 text-white"];

export default async function Historia() {
  const supabase = await criarClienteServidor();
  const { data: niveis } = await supabase.from("historia_niveis").select("nivel, ordem, titulo, subtitulo, demo").order("ordem");

  return (
    <>
      <AvisoDemo mostrar={(niveis ?? []).some((n) => n.demo)} />
      <TopoPagina icone="marcador" titulo="Nossa história" resumo="Do nosso bairro ao mundo: cinco níveis da mesma história." voltar={{ href: "/igreja", rotulo: "Igreja" }} />
      <Container className="py-10">
        <ol className="space-y-3">
          {niveis?.map((n, i) => (
            // A escada: cada nível fica um passo mais largo, do bairro ao mundo
            <li key={n.nivel} style={{ width: `${76 + i * 6}%` }}>
              <Link href={`/igreja/historia/${n.nivel}`} className={`flex min-h-28 items-center justify-between gap-4 rounded-[2.25rem] rounded-br-lg p-5 transition active:scale-[0.98] sm:p-8 ${cores[i % cores.length]}`}>
                <span>
                  <span className="block font-titulo text-3xl leading-none tracking-wide sm:text-5xl">{n.titulo}</span>
                  <span className="mt-1 block text-sm font-medium sm:text-lg">{n.subtitulo}</span>
                </span>
                <span className="text-2xl" aria-hidden>
                  ›
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </Container>
    </>
  );
}
