import type { Metadata } from "next";
import Link from "next/link";
import { Acordes } from "@/components/acordes";
import { Container, Subtitulo, TopoPagina } from "@/components/ui";
import { Icone, type NomeIcone } from "@/components/icone";
import { ListaLouvores } from "@/components/lista-louvores";
import { louvoresPublicados } from "@/lib/louvores";

export const metadata: Metadata = { title: "Aprenda a tocar e cantar", description: "As 100 músicas evangélicas mais tocadas no Brasil, com a letra e os acordes na tela, e cursos em vídeo de cada instrumento." };

// Os cursos em vídeo do ministério de louvor, um por instrumento
const INSTRUMENTOS: [curso: string, icone: NomeIcone, nome: string, cor: string][] = [
  ["violao", "violao", "Violão", "bg-vermelho text-white [--icone-corte:var(--vermelho)]"],
  ["teclado", "teclado", "Teclado", "bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]"],
  ["voz", "microfone", "Canto", "bg-azul text-white [--icone-corte:var(--azul)]"],
  ["guitarra", "guitarra", "Guitarra", "bg-roxo text-white [--icone-corte:var(--roxo)]"],
  ["bateria", "bateria", "Bateria", "bg-vermelho text-white [--icone-corte:var(--vermelho)]"],
  ["baixo", "baixo", "Baixo", "bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]"],
  ["percussao", "pandeiro", "Percussão", "bg-azul text-white [--icone-corte:var(--azul)]"],
  ["saxofone", "saxofone", "Saxofone", "bg-roxo text-white [--icone-corte:var(--roxo)]"],
  ["violino", "violino", "Violino", "bg-vermelho text-white [--icone-corte:var(--vermelho)]"],
  ["teoria-musical", "musica", "Ler música", "bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]"],
];

const aba = (ativa: boolean) => `flex min-h-14 items-center justify-center rounded-[1.25rem] px-3 text-center font-bold leading-tight transition active:scale-[0.98] ${ativa ? "bg-azul text-white" : "hover:bg-linha"}`;

export default async function Tocar({ searchParams }: PageProps<"/tocar">) {
  const { aba: escolhida } = await searchParams;
  const cursos = escolhida === "cursos";
  const treino = escolhida === "acordes";
  const louvores = (await louvoresPublicados()).filter((l) => l.genius_id || l.tem_cifra);
  return (
    <>
      <TopoPagina cor="azul" icone="violao" titulo="Aprenda a tocar e cantar" resumo="Escolha um louvor: a letra e os acordes aparecem na mesma tela." voltar={{ href: "/", rotulo: "Início" }} />
      <Container className="py-8 sm:py-10">
        <nav aria-label="Tocar e cantar" className="mb-8 grid max-w-3xl grid-cols-3 gap-1 max-sm:text-sm rounded-3xl bg-suave p-1">
          <Link href="/tocar" aria-current={cursos || treino ? undefined : "page"} className={aba(!cursos && !treino)}>
            Letra e acordes
          </Link>
          <Link href="/tocar?aba=acordes" aria-current={treino ? "page" : undefined} className={aba(treino)}>
            Treinar acordes
          </Link>
          <Link href="/tocar?aba=cursos" aria-current={cursos ? "page" : undefined} className={aba(cursos)}>
            Aprender com cursos
          </Link>
        </nav>
        {treino ? (
        <div className="max-w-3xl">
          <Acordes />
        </div>
        ) : cursos ? (
        <section aria-labelledby="tocar">
          <Subtitulo>
            <span id="tocar">Escolha o instrumento</span>
          </Subtitulo>
          <p className="mt-1 text-apagado">Cada um abre um curso em vídeo, do começo.</p>
          <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(calc(5.5rem*var(--escala-letra)),1fr))] gap-3 sm:grid-cols-5 lg:grid-cols-10">
            {INSTRUMENTOS.map(([curso, icone, nome, cor]) => (
              <li key={curso} className="max-sm:last:col-span-full">
                <Link href={`/estudar/trilhas/curso/${curso}-no-louvor`} className={`flex h-full min-h-28 flex-col items-center justify-center gap-2 rounded-[1.75rem] rounded-br-lg px-1 py-4 text-center text-sm font-bold leading-tight transition active:scale-95 ${cor}`}>
                  <Icone nome={icone} className="h-11 w-11" />
                  {nome}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        ) : (
        <section id="louvores" aria-labelledby="cantar" className="scroll-mt-20">
          <Subtitulo>
            <span id="cantar">As 100 mais tocadas no Brasil</span>
          </Subtitulo>
          <p className="mb-4 mt-1 text-apagado">Toque no nome para ver a letra e os acordes. Toque no botão redondo para só ouvir.</p>
          <ListaLouvores louvores={louvores} />
        </section>
        )}
      </Container>
    </>
  );
}
