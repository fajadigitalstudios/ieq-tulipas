import type { Metadata } from "next";
import Link from "@/components/link";
import { Passeio } from "@/components/passeio";
import { Container } from "@/components/ui";
import { AREAS } from "@/config/areas";

export const metadata: Metadata = { title: "Conheça o site: um passeio de um minuto", description: "Veja em um minuto tudo o que o site da IEQ Tulipas tem: devocional, Bíblia, oração, mensagens, cursos grátis, Kids, jogos e a agenda da igreja." };

export default function PaginaPasseio() {
  return (
    <Container className="grid gap-x-14 gap-y-5 py-5 lg:grid-cols-2 lg:items-start lg:py-12">
      <h1 className="font-titulo text-5xl leading-none tracking-wide sm:text-7xl lg:self-end">Conheça o site</h1>
      <div className="lg:col-start-1 lg:row-start-2">
        <Passeio />
      </div>
      <div className="mt-6 lg:col-start-2 lg:row-start-2 lg:mt-0">
        <h2 className="font-titulo text-4xl leading-none tracking-wide">Tudo o que você encontra</h2>
        {AREAS.map((a) => (
          <div key={a.titulo} className="mt-5">
            <h3 className="font-bold">{a.titulo}</h3>
            <ul className="mt-1 flex flex-wrap gap-x-5">
              {a.itens.map(([href, , rotulo]) => (
                <li key={href}><Link href={href} className="inline-flex min-h-11 items-center underline underline-offset-4">{rotulo}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Container>
  );
}
