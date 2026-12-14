import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Container, TopoPagina } from "@/components/ui";

export const metadata: Metadata = { title: "Nossa história" };

const cores = ["bg-vermelho", "bg-amarelo", "bg-azul", "bg-roxo", "bg-texto"];

export default async function Historia() {
  const supabase = await criarClienteServidor();
  const { data: niveis } = await supabase.from("historia_niveis").select("nivel, ordem, titulo, subtitulo, demo").order("ordem");

  return (
    <>
      <AvisoDemo mostrar={(niveis ?? []).some((n) => n.demo)} />
      <TopoPagina titulo="Nossa história" resumo="Do nosso bairro ao mundo: cinco níveis da mesma história." voltar={{ href: "/igreja", rotulo: "Igreja" }} />
      <Container className="py-10">
        <ol className="relative space-y-4 border-l-2 border-linha pl-6">
          {niveis?.map((n, i) => (
            <li key={n.nivel} className="relative">
              <span className={`absolute -left-[33px] top-6 h-4 w-4 rounded-full ${cores[i % cores.length]}`} aria-hidden="true" />
              <Link href={`/igreja/historia/${n.nivel}`} className="block rounded-2xl border border-linha p-6 hover:border-texto">
                <span className="text-xs font-bold uppercase tracking-widest text-apagado">Nível {n.ordem}</span>
                <p className="font-titulo text-4xl tracking-wide">{n.titulo}</p>
                <p className="text-apagado">{n.subtitulo}</p>
              </Link>
            </li>
          ))}
        </ol>
      </Container>
    </>
  );
}
