import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Container } from "@/components/ui";
import { HojeDevocional } from "@/components/devocional/hoje";
import { hojeIgreja } from "@/lib/devocional";

export const metadata = { title: "Devocional do dia", description: "Frase, passagem, devocional e oração: seu momento diário com Deus." };

export default async function PaginaDevocional() {
  const hoje = hojeIgreja();
  const supabase = await criarClienteServidor();
  const { data } = await supabase
    .from("devocionais")
    .select("id, slug, titulo, data, passagem, demo")
    .eq("status", "publicado")
    .lte("data", hoje)
    .order("data", { ascending: false })
    .limit(15);
  const lista = data ?? [];
  const atual = lista[0]?.data === hoje ? lista[0] : null;
  const anteriores = atual ? lista.slice(1) : lista;

  return (
    <>
      <AvisoDemo mostrar={lista.some((d) => d.demo)} texto="Devocionais de exemplo, aguardando validação da igreja." />
      <header className="secao-escura">
        <Container className="max-w-2xl py-8 sm:py-12">
          <p className="text-sm font-semibold uppercase tracking-widest text-amarelo">Vida com Deus</p>
          <h1 className="mt-1 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Devocional do dia</h1>
          <p className="mt-3 max-w-lg text-apagado">Poucos minutos por dia: uma frase, a Palavra, uma reflexão e uma oração.</p>
        </Container>
      </header>
      <Container className="max-w-2xl py-8 sm:py-12">
        <HojeDevocional hoje={hoje} atual={atual} anteriores={anteriores} />
        <p className="mt-10 rounded-3xl bg-suave p-5 text-sm">
          Quer escrever o seu próprio estudo?{" "}
          <Link href="/estudar/meus-documentos/novo?tipo=devocional" className="font-semibold underline underline-offset-4">
            Monte seu devocional →
          </Link>
        </p>
      </Container>
    </>
  );
}
