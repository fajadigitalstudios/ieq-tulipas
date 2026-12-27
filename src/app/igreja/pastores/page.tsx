import type { Metadata } from "next";
import Image from "next/image";
import { Icone } from "@/components/icone";
import Link from "@/components/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { igreja } from "@/config/igreja";
import { AvisoDemo, Container, TopoPagina, Vazio } from "@/components/ui";
import { Markdown } from "@/components/markdown";

export const metadata: Metadata = { title: "Pastores da Igreja Quadrangular Tulipas", description: "Conheça os pastores da IEQ Tulipas: Pr. Markinhos Luxo e Pra. Milena Martins." };

export default async function Pastores() {
  const supabase = await criarClienteServidor();
  const { data: pastores } = await supabase.from("pastores").select("*").order("ordem");
  const demo = (pastores ?? []).some((p) => p.demo);

  return (
    <>
      <AvisoDemo mostrar={demo} texto="Bios e fotos só são publicadas com autorização de cada pastor." />
      <TopoPagina titulo="Nossos pastores" voltar={{ href: "/igreja", rotulo: "Igreja" }} emenda />

      {/* Casal pastoral em destaque */}
      <section className="overflow-hidden bg-areia">
        <Container className="grid items-end gap-6 pt-2 md:grid-cols-[1fr_1fr]">
          <div className="md:pb-14">
                        <h2 className="notranslate font-titulo text-5xl leading-[0.92] tracking-wide sm:text-7xl" translate="no">
              {igreja.pastor.casal}
            </h2>
            <p className="mt-3 max-w-md text-lg font-medium">Cuidando da família {igreja.sigla} em {igreja.cidade}.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/assistir" className="inline-flex min-h-12 items-center rounded-full bg-zinc-900 px-5 font-bold text-white">
                Assistir mensagens
              </Link>
              <Link href="/oracoes" className="inline-flex min-h-12 items-center rounded-full border-2 border-texto px-5 font-bold">
                Pedir oração
              </Link>
            </div>
          </div>
          <Image
            src={igreja.pastor.fotoCasal.src}
            alt={igreja.pastor.casal}
            width={igreja.pastor.fotoCasal.w}
            height={igreja.pastor.fotoCasal.h}
            sizes="(min-width: 768px) 480px, 90vw"
            priority
            className="mx-auto h-auto w-full max-w-sm md:max-w-md"
          />
        </Container>
      </section>
      <Container className="space-y-10 py-10 sm:space-y-16 sm:py-16">
        {!pastores?.length && <Vazio>Em breve.</Vazio>}
        {pastores?.map((p) => (
          <article key={p.id} className="grid grid-cols-[9rem_1fr] items-center gap-x-4 gap-y-4 sm:grid-cols-[260px_1fr] sm:grid-rows-[auto_1fr] sm:items-start sm:gap-x-10 sm:gap-y-0">
            <div className="relative aspect-square overflow-hidden rounded-[2.25rem] rounded-br-lg bg-areia sm:row-span-2">
              {(() => {
                const foto = p.foto_url ?? (p.nome === igreja.pastor.nome ? igreja.pastor.fotos[0].src : null);
                return <Image src={foto ?? igreja.marca.simbolo} alt={foto ? p.nome : ""} fill sizes="260px" className={foto ? "object-cover object-top" : "object-contain p-10 opacity-20"} />;
              })()}
            </div>
            <div>
              <h2 className="notranslate font-titulo text-4xl leading-none tracking-wide sm:text-6xl" translate="no">{p.nome}</h2>
              {p.funcao && <p className="mt-1 font-semibold leading-snug text-apagado">{p.funcao}</p>}
            </div>
            <div className="col-span-2 sm:col-span-1 sm:col-start-2">
              <Markdown texto={p.bio} className="sm:mt-3" />
              <Markdown texto={p.trajetoria} />
              {p.instagram && (
                <a
                  href={p.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 min-h-12 rounded-full bg-suave px-5 font-bold transition hover:bg-linha"
                >
                  <Icone nome="instagram" className="h-5 w-5" />@{p.instagram.replace(/\/+$/, "").split("/").pop()}
                </a>
              )}
            </div>
          </article>
        ))}
      </Container>
    </>
  );
}
