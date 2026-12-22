import type { Metadata } from "next";
import Form from "next/form";
import Link from "@/components/link";
import { CaixaBusca } from "@/components/campo-busca";
import { Icone } from "@/components/icone";
import { Container, Titulo } from "@/components/ui";
import { buscarNoSite } from "@/lib/busca";

export const metadata: Metadata = { title: "Buscar", robots: { index: false } };

const SUGESTOES = ["Oração", "Agenda", "Violão", "Cursos", "Kids", "Endereço", "Oferta"];

export default async function Buscar({ searchParams }: PageProps<"/buscar">) {
  const { q } = await searchParams;
  const pergunta = typeof q === "string" ? q.trim().slice(0, 80) : "";
  const grupos = pergunta ? await buscarNoSite(pergunta) : [];
  return (
    <Container className="max-w-3xl py-6 sm:py-10">
      <Titulo>Buscar</Titulo>
      <Form key={pergunta} action="/buscar" role="search" className="mt-4 flex items-center gap-2">
        <CaixaBusca valor={pergunta} />
      </Form>
      {!grupos.length ? (
        <div className="mt-8">
          <p role="status" className="text-lg">{pergunta ? `Não achei nada com “${pergunta}”. Tente uma palavra só, ou toque numa destas:` : "Escreva o que procura ou toque numa destas:"}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {SUGESTOES.map((s) => (
              <li key={s}>
                <Link href={`/buscar?q=${encodeURIComponent(s)}`} className="flex min-h-11 items-center rounded-full bg-suave px-5 font-semibold">
                  {s}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {grupos.map((g) => (
            <section key={g.titulo}>
              <h2 className="flex items-center gap-2 font-titulo text-3xl tracking-wide">
                <Icone nome={g.icone} className="h-6 w-6" /> {g.titulo}
              </h2>
              <ul className="mt-1">
                {g.itens.map((i) => (
                  <li key={i.href} className="border-b border-linha">
                    <Link href={i.href} className="flex min-h-14 items-center justify-between gap-3 py-2 hover:bg-suave">
                      <span>
                        <span className="block font-bold leading-tight">{i.titulo}</span>
                        {i.detalhe && <span className="block text-sm text-apagado">{i.detalhe}</span>}
                      </span>
                      <span aria-hidden className="text-2xl text-apagado">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Container>
  );
}
