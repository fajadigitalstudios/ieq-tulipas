import type { Metadata } from "next";
import Link from "next/link";
import { Container, Subtitulo, TopoPagina } from "@/components/ui";
import { Icone, type NomeIcone } from "@/components/icone";
import { ListaLouvores } from "@/components/lista-louvores";
import { louvoresPublicados } from "@/lib/louvores";

export const metadata: Metadata = { title: "Aprenda a tocar e cantar", description: "Aulas em vídeo de cada instrumento e 100 louvores com a letra para cantar junto." };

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

export default async function Tocar() {
  const louvores = (await louvoresPublicados()).filter((l) => l.genius_id || l.tem_cifra);
  return (
    <>
      <TopoPagina cor="azul" icone="violao" titulo="Aprenda a tocar e cantar" resumo="Escolha um instrumento para aprender ou um louvor para cantar." voltar={{ href: "/", rotulo: "Início" }} />
      <Container className="py-8 sm:py-10">
        <section aria-labelledby="tocar">
          <Subtitulo>
            <span id="tocar">Aulas em vídeo</span>
          </Subtitulo>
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
        <section id="louvores" aria-labelledby="cantar" className="mt-10 scroll-mt-20">
          <Subtitulo>
            <span id="cantar">{louvores.length} louvores para cantar</span>
          </Subtitulo>
          <p className="mb-4 mt-1 text-apagado">Toque no nome para ler a letra. Toque no botão redondo para ouvir.</p>
          <ListaLouvores louvores={louvores} />
        </section>
      </Container>
    </>
  );
}
