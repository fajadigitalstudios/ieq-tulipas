import type { Metadata } from "next";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import { AULAS_KIDS, aulaDe } from "@/config/aulas-kids";
import { DesenhoLinha, Roteiro } from "@/components/kids/professor/folhas";
import { MolduraProfessor } from "@/components/kids/professor/moldura";
import { Icone, type NomeIcone } from "@/components/icone";

export const generateStaticParams = () => AULAS_KIDS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/kids/professor/[slug]">): Promise<Metadata> {
  const aula = aulaDe((await params).slug);
  return { title: `${aula?.titulo ?? "Aula"} · Aula bíblica infantil`, description: aula && `Aula bíblica infantil pronta: ${aula.titulo} (${aula.texto}). Roteiro de 40 minutos, desenho para pintar e atividade para imprimir. Grátis.` };
}

const FOLHAS: [string, NomeIcone, string][] = [
  ["tudo", "documento", "Imprimir tudo (aula, desenho e atividade)"],
  ["aula", "lista", "Só a folha do professor"],
  ["desenho", "lapis", "Só o desenho"],
  ["atividade", "quebraCabeca", "Só a folha de atividades"],
];

export default async function AulaDoKids({ params }: PageProps<"/kids/professor/[slug]">) {
  const aula = aulaDe((await params).slug);
  if (!aula) notFound();
  const proxima = AULAS_KIDS[(AULAS_KIDS.indexOf(aula) + 1) % AULAS_KIDS.length];

  return (
    <MolduraProfessor voltar="/kids/professor" nomeVoltar="Todas as aulas" titulo={aula.titulo} texto={aula.texto}>
      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_18rem]">
        <aside className="md:order-2">
          <DesenhoLinha slug={aula.desenho} className="mx-auto max-w-72 overflow-hidden rounded-2xl border border-linha bg-white p-2" />
          <div className="mt-4 grid gap-2">
            {FOLHAS.map(([folha, icone, nome]) => (
              <Link key={folha} href={`/kids/professor/imprimir?aula=${aula.slug}&folha=${folha}`} className={`flex min-h-12 items-center gap-3 rounded-2xl px-4 py-2 font-semibold leading-tight ${folha === "tudo" ? "bg-vermelho text-white" : "border border-linha"}`}>
                <Icone nome={icone} className="h-5 w-5" /> {nome}
              </Link>
            ))}
          </div>
          {aula.extra && (
            <Link href={aula.extra.href} className="mt-4 flex items-center gap-3 rounded-2xl bg-amarelo p-4 font-semibold leading-tight text-zinc-900">
              <Icone nome="controle" className="h-6 w-6" /> Jogo da aula: {aula.extra.nome}
            </Link>
          )}
        </aside>
        <article className="text-lg">
          <Roteiro aula={aula} />
          <Link href={`/kids/professor/${proxima.slug}`} className="mt-8 inline-block font-semibold underline underline-offset-4">
            Próxima aula: {proxima.titulo} →
          </Link>
        </article>
      </div>
    </MolduraProfessor>
  );
}
