import Link from "@/components/link";
import { Icone, type NomeIcone } from "@/components/icone";

const BOTOES: [href: string, icone: NomeIcone, nome: string, cor: string][] = [
  ["/devocional", "livro", "Palavra de hoje", "bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]"],
  ["/estudar/biblia", "biblia", "Ler ou ouvir a Bíblia", "bg-vermelho text-white [--icone-corte:var(--vermelho)]"],
  ["/oracoes", "pomba", "Pedir oração", "bg-azul text-white [--icone-corte:var(--azul)]"],
  ["/contato/mensagens/nova?tipo=pastor", "usuario", "Falar com o pastor", "bg-roxo text-white [--icone-corte:var(--roxo)]"],
  ["/assistir", "tela", "Assistir às mensagens", "bg-areia text-texto [--icone-corte:var(--areia)]"],
  ["/assistir/louvores", "musica", "Ouvir louvores", "bg-areia text-texto [--icone-corte:var(--areia)]"],
  ["/agenda", "calendario", "Dias de culto", "bg-areia text-texto [--icone-corte:var(--areia)]"],
  ["/igreja/celulas", "casa", "Células nas casas", "bg-areia text-texto [--icone-corte:var(--areia)]"],
  ["/contato", "pino", "Endereço e telefone", "bg-areia text-texto [--icone-corte:var(--areia)]"],
];

/** Página inicial do Modo Conforto: poucos botões, grandes, um embaixo do outro. */
export function InicioFacil() {
  return (
    <nav aria-label="O que você quer fazer?" className="so-facil so-inicio mx-auto w-full max-w-3xl px-5 pt-8">
      <h2 className="mb-4 font-titulo text-5xl leading-none tracking-wide">O que você quer fazer?</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {BOTOES.map(([href, icone, nome, cor]) => (
          <li key={href}>
            <Link href={href} className={`flex h-full min-h-24 items-center gap-4 rounded-3xl rounded-br-lg px-5 py-3 text-xl font-bold leading-tight ${cor}`}>
              <Icone nome={icone} className="h-12 w-12 shrink-0" /> {nome}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
