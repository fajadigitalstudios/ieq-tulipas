import Image from "next/image";
import { igreja } from "@/config/igreja";
import type { AulaKids } from "@/config/aulas-kids";
import { cacaPalavras } from "@/lib/caca-palavras";
import { DESENHOS, svgDe } from "@/components/kids/jogos/desenhos-pintar";

/** Folhas A4 para imprimir: desenho, atividades e roteiro da aula. */
export function DesenhoLinha({ slug, className = "" }: { slug: string; className?: string }) {
  const d = DESENHOS.find((x) => x.slug === slug);
  if (!d) return null;
  return <div className={`[&>svg]:h-auto [&>svg]:w-full ${className}`} role="img" aria-label={d.nome} dangerouslySetInnerHTML={{ __html: svgDe(d, {}) }} />;
}

export const Logo = () => <Image src={igreja.marca.oficial} alt={igreja.sigla} width={1000} height={382} loading="eager" sizes="200px" className="h-12 w-auto" />;

function Topo() {
  return (
    <div className="flex items-end justify-between gap-6 text-sm">
      <p className="flex-1 border-b-2 border-zinc-400 pb-1">Nome:</p>
      <p className="w-32 border-b-2 border-zinc-400 pb-1">Data:</p>
      <Logo />
    </div>
  );
}

export function FolhaDesenho({ slug, aula }: { slug: string; aula?: AulaKids }) {
  const d = DESENHOS.find((x) => x.slug === slug);
  if (!d) return null;
  return (
    <section className="folha">
      <Topo />
      <h2 className="mt-4 text-center font-titulo text-5xl tracking-wide">{aula?.titulo ?? d.nome}</h2>
      <DesenhoLinha slug={slug} className="mx-auto mt-4 max-w-[175mm]" />
      {aula && <p className="mt-4 text-center text-xl font-semibold">{aula.versiculo}</p>}
    </section>
  );
}

/** No caça-palavras as letras vão sem acento; na lista e no traçado, com a grafia certa. */
const GRAFIA: Record<string, string> = { NOE: "NOÉ", JOSE: "JOSÉ", BELEM: "BELÉM", LEAO: "LEÃO", NINIVE: "NÍNIVE", PERDAO: "PERDÃO", PAES: "PÃES", JUSTICA: "JUSTIÇA", ABRACO: "ABRAÇO", FAMILIA: "FAMÍLIA" };
const escrever = (p: string) => GRAFIA[p] ?? p;

const VAZIO = "__________";
function comEspacos(a: AulaKids) {
  return a.esconder.reduce((t, p) => t.replace(p, VAZIO), a.versiculo);
}

export function FolhaAtividade({ aula }: { aula: AulaKids }) {
  const grade = cacaPalavras(aula.palavras, aula.slug);
  const tema = escrever(aula.palavras[0]);
  return (
    <section className="folha">
      <Topo />
      <h2 className="mt-4 text-center font-titulo text-4xl tracking-wide">{aula.titulo}</h2>

      <h3 className="mt-4 text-lg font-bold">1. Passe o lápis por cima das letras</h3>
      <svg viewBox="0 0 600 116" className="w-full" role="img" aria-label={tema}>
        <text x="300" y="98" textAnchor="middle" fontSize="88" fontFamily="Arial, sans-serif" fontWeight="bold" letterSpacing="10" fill="none" stroke="#52525b" strokeWidth="2" strokeDasharray="5 5">
          {tema}
        </text>
      </svg>

      <h3 className="mt-3 text-lg font-bold">2. Encontre as palavras</h3>
      <div className="mt-2 flex gap-6">
        <table className="border-2 border-zinc-900 text-center font-mono text-xl font-bold">
          <tbody>
            {grade.map((linha, y) => (
              <tr key={y}>
                {linha.map((l, x) => (
                  <td key={x} className="h-8 w-8 border border-zinc-300 p-0">
                    {l}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="space-y-2 text-lg font-semibold">
          {aula.palavras.map((p) => (
            <li key={p} className="flex items-center gap-2">
              <span className="h-4 w-4 border-2 border-zinc-900" /> {escrever(p)}
            </li>
          ))}
        </ul>
      </div>

      <h3 className="mt-4 text-lg font-bold">3. Complete o versículo</h3>
      <p className="mt-1 text-xl leading-loose">{comEspacos(aula)}</p>
      <p className="text-sm">
        Palavras: {[...aula.esconder].sort().join(" · ")}
      </p>

      <h3 className="mt-4 text-lg font-bold">4. Desenhe a parte da história de que você mais gostou</h3>
      <div className="mt-2 h-[44mm] rounded-xl border-2 border-zinc-900" />
    </section>
  );
}

const TEMPOS = ["5 min", "10 min", "5 min", "15 min", "5 min"];

/** O roteiro da aula: aparece na tela e também na folha do professor. */
export function Roteiro({ aula }: { aula: AulaKids }) {
  const passos: [string, React.ReactNode][] = [
    ["Chegada", <p key="c">{aula.chegada}</p>],
    ["História", aula.historia.map((p) => <p key={p}>{p}</p>)],
    ["Conversa", <ul key="p" className="list-disc pl-5">{aula.perguntas.map((p) => <li key={p}>{p}</li>)}</ul>],
    ["Mão na massa", <p key="a">{aula.atividade}</p>],
    ["Oração", <p key="o">“{aula.oracao}”</p>],
  ];
  return (
    <>
      <p className="text-lg font-semibold">{aula.ideia}</p>
      <p className="mt-2">
        <strong>Para decorar:</strong> {aula.versiculo}
      </p>
      <p className="mt-2">
        <strong>Separe antes:</strong> {aula.materiais.join("; ")}.
      </p>
      <ol className="mt-4 space-y-4">
        {passos.map(([nome, corpo], i) => (
          <li key={nome}>
            <h3 className="font-titulo text-2xl tracking-wide">
              {i + 1}. {nome} <span className="font-sans text-sm font-semibold opacity-70">({TEMPOS[i]})</span>
            </h3>
            <div className="mt-1 space-y-2 leading-relaxed">{corpo}</div>
          </li>
        ))}
      </ol>
      <p className="mt-4 rounded-xl border-2 border-dashed border-current p-3">
        <strong>Recado para a família:</strong> {aula.emCasa}
      </p>
    </>
  );
}

export function FolhaAula({ aula }: { aula: AulaKids }) {
  return (
    <section className="folha text-[15px]">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-semibold">Folha do professor · {aula.texto}</p>
        <Logo />
      </div>
      <h2 className="mb-2 font-titulo text-4xl tracking-wide">{aula.titulo}</h2>
      <Roteiro aula={aula} />
    </section>
  );
}
