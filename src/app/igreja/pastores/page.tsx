import type { Metadata } from "next";
import Image from "next/image";
import { criarClienteServidor } from "@/lib/supabase/server";
import { igreja } from "@/config/igreja";
import { AvisoDemo, Container, TopoPagina, Vazio } from "@/components/ui";
import { Markdown } from "@/components/markdown";

export const metadata: Metadata = { title: "Pastores" };

export default async function Pastores() {
  const supabase = await criarClienteServidor();
  const { data: pastores } = await supabase.from("pastores").select("*").order("ordem");
  const demo = (pastores ?? []).some((p) => p.demo);

  return (
    <>
      <AvisoDemo mostrar={demo} texto="Bios e fotos só são publicadas com autorização de cada pastor." />
      <TopoPagina titulo="Nossos pastores" voltar={{ href: "/igreja", rotulo: "Igreja" }} />
      <Container className="space-y-5 py-6 sm:space-y-10 sm:py-10">
        {!pastores?.length && <Vazio>Em breve.</Vazio>}
        {pastores?.map((p) => (
          <article key={p.id} className="grid gap-4 rounded-3xl border border-linha p-5 sm:grid-cols-[200px_1fr] sm:gap-6 sm:p-8">
            <div className="relative aspect-square w-28 overflow-hidden rounded-2xl bg-suave sm:w-auto">
              <Image src={p.foto_url ?? igreja.marca.simbolo} alt={p.foto_url ? p.nome : ""} fill sizes="200px" className={p.foto_url ? "object-cover" : "object-contain p-10 opacity-20"} />
            </div>
            <div>
              <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">{p.nome}</h2>
              {p.funcao && <p className="font-semibold text-apagado">{p.funcao}</p>}
              <Markdown texto={p.bio} className="mt-3" />
              <Markdown texto={p.trajetoria} />
              {p.instagram && (
                <a href={p.instagram} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-semibold underline underline-offset-4">
                  Instagram
                </a>
              )}
            </div>
          </article>
        ))}
      </Container>
    </>
  );
}
