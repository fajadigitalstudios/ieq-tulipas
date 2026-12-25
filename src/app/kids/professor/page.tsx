import type { Metadata } from "next";
import Link from "@/components/link";
import { AULAS_KIDS } from "@/config/aulas-kids";
import { DESENHOS } from "@/components/kids/jogos/desenhos-pintar";
import { DesenhoLinha } from "@/components/kids/professor/folhas";
import { MolduraProfessor } from "@/components/kids/professor/moldura";
import { Icone } from "@/components/icone";

export const metadata: Metadata = { title: "Aulas bíblicas infantis prontas para imprimir", description: "Aulas de 40 minutos para o ministério infantil e a escola bíblica, com roteiro, desenho para pintar e folha de atividades. Grátis para imprimir." };

export default function ProfessorKids() {
  const paraPintar = DESENHOS.filter((d) => d.slug !== "livre");
  return (
    <MolduraProfessor voltar="/kids" nomeVoltar="Área Kids" titulo="Professor do Kids" texto="Aulas prontas de 40 minutos, desenhos para pintar e atividades. É só escolher e imprimir.">
      <section className="mt-8">
        <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">{AULAS_KIDS.length} aulas prontas</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {AULAS_KIDS.map((a, i) => (
            <li key={a.slug}>
              <Link href={`/kids/professor/${a.slug}`} className="flex h-full items-center gap-4 rounded-2xl border border-linha p-3 transition hover:border-texto">
                <DesenhoLinha slug={a.desenho} className="w-24 shrink-0 overflow-hidden rounded-xl bg-white" />
                <span>
                  <span className="block text-xs font-bold uppercase tracking-wider text-apagado">Aula {i + 1}</span>
                  <strong className="block text-lg leading-snug">{a.titulo}</strong>
                  <span className="block text-sm text-apagado">{a.texto}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <form action="/kids/professor/imprimir" className="mt-12">
        <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">Desenhos para imprimir e pintar</h2>
        <p className="mt-1 text-apagado">Marque os que você quer e toque em imprimir. Sai um por folha.</p>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {paraPintar.map((d) => (
            <li key={d.slug}>
              <label className="block cursor-pointer rounded-2xl border-2 border-linha p-2 has-[:checked]:border-vermelho has-[:checked]:bg-vermelho-claro">
                <DesenhoLinha slug={d.slug} className="overflow-hidden rounded-xl bg-white" />
                <span className="mt-2 flex min-h-11 items-center gap-2 px-1 font-semibold leading-tight">
                  <input type="checkbox" name="d" value={d.slug} className="h-5 w-5 shrink-0 accent-vermelho" /> {d.nome}
                </span>
              </label>
            </li>
          ))}
        </ul>
        <div className="sticky bottom-4 mt-5 flex justify-center">
          <button className="flex min-h-14 items-center gap-2 rounded-full bg-vermelho px-8 text-lg font-bold text-white shadow-xl">
            <Icone nome="documento" className="h-6 w-6" /> Imprimir os marcados
          </button>
        </div>
      </form>

      <section className="mt-12 rounded-2xl bg-suave p-5">
        <h2 className="font-titulo text-3xl tracking-wide">Antes de começar</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Leia a passagem na sua Bíblia e ore pelas crianças pelo nome.</li>
          <li>Conte a história com as suas palavras, olhando para elas. Não precisa ler.</li>
          <li>Até 5 anos: história mais curta e o desenho. De 6 anos para cima: use também a folha de atividades.</li>
          <li>Tenha sempre mais de um adulto na sala e pergunte aos pais sobre alergias antes do lanche.</li>
        </ul>
        <p className="mt-3 text-sm text-apagado">Estas aulas são sugestões. Adapte à sua turma e combine com a liderança do Kids.</p>
      </section>
    </MolduraProfessor>
  );
}
