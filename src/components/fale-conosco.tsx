"use client";

import { Icone } from "@/components/icone";
import { WhatsContexto } from "@/components/whats-contexto";
import { linkWhats, mensagemDeProblema } from "@/lib/whatsapp";

/** No fim de toda página: falar com a igreja ou avisar um problema do site, os dois pelo WhatsApp. */
export function FaleConosco({ numero, padrao }: { numero: string; padrao?: string | null }) {
  return (
    <section id="fale-conosco" aria-label="Fale com a gente" className="mx-auto mt-10 w-full max-w-6xl scroll-mt-24 px-5 sm:mt-16">
      <div className="flex flex-col gap-4 rounded-3xl bg-suave p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="sm:flex-1">
          <p className="font-titulo text-3xl leading-none tracking-wide">Fale com a gente</p>
          <p className="mt-1 text-sm text-apagado">Dúvida, visita ou algo que não funcionou no site.</p>
        </div>
        <WhatsContexto numero={numero} padrao={padrao} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-verde px-6 font-semibold text-white hover:brightness-110">
          <Icone nome="whatsapp" className="h-6 w-6" /> Chamar no WhatsApp
        </WhatsContexto>
        <a
          href={linkWhats(numero, "Olá! Encontrei um problema no site da IEQ Tulipas.\n\nO que aconteceu: ") ?? "#"}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            // Na hora do toque já dá para dizer em que página e aparelho a pessoa está
            const l = linkWhats(numero, mensagemDeProblema(location.href, document.title, navigator.userAgent));
            if (l) e.currentTarget.href = l;
          }}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-texto px-6 font-semibold hover:bg-texto hover:text-fundo"
        >
          <Icone nome="sino" className="h-5 w-5" /> Avisar um problema
        </a>
      </div>
    </section>
  );
}
