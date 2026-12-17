import Image from "next/image";
import Link from "next/link";
import { Icone } from "@/components/icone";
import { planoBiblioteca } from "@/conteudo/biblioteca";

export const ID_AVANTE = "avante-e-sem-parar";

/** Dia do cronograma anual (1 a 365) para a data "AAAA-MM-DD". O 29 de fevereiro repete o dia 28. */
export function diaDoAno(data: string) {
  const [a, m, d] = data.split("-").map(Number);
  const n = Math.round((Date.UTC(a, m - 1, d) - Date.UTC(a, 0, 1)) / 86400000) + 1;
  const bissexto = (a % 4 === 0 && a % 100 !== 0) || a % 400 === 0;
  return Math.min(365, bissexto && m > 2 ? n - 1 : n);
}

/** Banner grande da campanha Avante e Sem Parar, com as artes oficiais, levando ao plano de leitura anual. */
export function BannerAvante({ hoje }: { hoje: string }) {
  const plano = planoBiblioteca(ID_AVANTE);
  if (!plano) return null;
  const dia = diaDoAno(hoje);
  const leitura = plano.days[dia - 1];
  return (
    <section aria-label="Avante e Sem Parar" className="overflow-hidden rounded-3xl bg-gradient-to-b from-[#2c3fd1] via-[#3b2fb8] to-[#5b2bb5] text-white shadow-lg">
      <Link href={`/estudar/planos/b/${ID_AVANTE}`} className="relative block">
        <Image src="/planos/capas/avante-e-sem-parar.jpg" alt="Avante e Sem Parar: pessoa subindo uma montanha nevada sob um céu azul e roxo" width={900} height={600} priority sizes="(min-width: 1024px) 1000px, 100vw" className="aspect-[3/2] w-full object-cover" />
        <span className="absolute bottom-3 left-3 rounded-full bg-amarelo px-3 py-1 text-xs font-bold uppercase tracking-widest text-zinc-900">Plano de leitura da igreja</span>
      </Link>
      <div className="space-y-2 p-4 sm:p-5">
        <p className="text-center text-sm text-white/90 sm:text-base">A Bíblia inteira em um ano, de Gênesis a Apocalipse. Um dia por vez, avante e sem parar.</p>
        {leitura && (
          <p className="rounded-2xl bg-black/30 px-4 py-2.5 text-center text-sm">
            <span className="font-semibold text-amarelo">Leitura de hoje · {leitura.title}</span>
            <br />
            {leitura.references.join(" · ")}
          </p>
        )}
        <Link href={`/estudar/planos/b/${ID_AVANTE}?dia=${dia}`} className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-white text-lg font-semibold text-zinc-900 hover:bg-amarelo">
          <Icone nome="livro" className="h-5 w-5" /> Ler a leitura de hoje
        </Link>
        <Link href={`/estudar/planos/b/${ID_AVANTE}`} className="flex min-h-12 items-center justify-center rounded-full border border-white/60 font-semibold hover:bg-white/10">
          Ver o cronograma · 365 dias
        </Link>
      </div>
    </section>
  );
}
