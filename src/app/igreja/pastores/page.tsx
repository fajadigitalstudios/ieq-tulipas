import type { Metadata } from "next";
import Image from "next/image";
import { Icone } from "@/components/icone";
import Link from "next/link";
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

      {/* Casal pastoral em destaque */}
      <section className="relative overflow-hidden bg-texto text-fundo">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(242,183,5,0.35),transparent_65%)]" aria-hidden />
        <Container className="relative grid items-end gap-6 pt-8 md:grid-cols-[1fr_1fr] md:pt-12">
          <div className="md:pb-14">
            <Image src={igreja.marca.oficialBranco} alt="" width={1000} height={383} className="h-10 w-auto opacity-90 sm:h-12" />
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.25em] text-amarelo">Casal pastoral</p>
            <h2 className="notranslate mt-2 font-titulo text-5xl leading-[0.95] tracking-wide sm:text-6xl" translate="no">
              {igreja.pastor.casal}
            </h2>
            <p className="mt-3 max-w-md text-zinc-300">Cuidando da família {igreja.sigla} em {igreja.cidade}.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/assistir" className="rounded-full bg-amarelo px-4 py-2.5 text-sm font-bold text-texto">
                Assistir mensagens
              </Link>
              <Link href="/oracoes" className="rounded-full border-2 border-fundo px-4 py-2 text-sm font-bold">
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
            className="mx-auto h-auto w-full max-w-sm drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)] md:max-w-md"
          />
        </Container>
        <div className="faixa-quadrantes h-1.5" />
      </section>
      <Container className="space-y-5 py-6 sm:space-y-10 sm:py-10">
        {!pastores?.length && <Vazio>Em breve.</Vazio>}
        {pastores?.map((p) => (
          <article key={p.id} className="grid gap-4 rounded-3xl border border-linha p-5 sm:grid-cols-[200px_1fr] sm:gap-6 sm:p-8">
            <div className="relative aspect-square w-28 overflow-hidden rounded-2xl bg-suave sm:w-auto">
              {(() => {
                const foto = p.foto_url ?? (p.nome === igreja.pastor.nome ? igreja.pastor.fotos[0].src : null);
                return <Image src={foto ?? igreja.marca.simbolo} alt={foto ? p.nome : ""} fill sizes="200px" className={foto ? "object-cover object-top" : "object-contain p-10 opacity-20"} />;
              })()}
            </div>
            <div>
              <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">{p.nome}</h2>
              {p.funcao && <p className="font-semibold text-apagado">{p.funcao}</p>}
              <Markdown texto={p.bio} className="mt-3" />
              <Markdown texto={p.trajetoria} />
              {p.instagram && (
                <a
                  href={p.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-tr from-amarelo via-vermelho to-roxo px-4 py-2 font-semibold text-white transition hover:opacity-90"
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
