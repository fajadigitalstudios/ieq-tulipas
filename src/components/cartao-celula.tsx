import Link from "@/components/link";
import { Icone } from "@/components/icone";
import { diasSemana } from "@/config/igreja";
import { FOLHA } from "@/components/ui";
import type { Celula } from "@/lib/celulas";

// relative: segura o texto só para leitor de tela dentro do botão (senão alarga a página)
const BOTAO = "relative inline-flex min-h-12 flex-1 items-center justify-center rounded-full px-4 text-center font-bold leading-tight transition active:scale-95";

/** Quando e onde é a célula, em letra grande, e os dois passos: ir ou perguntar ao líder. */
export function CartaoCelula({ c }: { c: Celula }) {
  const lider = c.grupo_lideres.filter((l) => l.papel === "lider").map((l) => l.nome).join(" e ");
  return (
    <article className={`flex h-full flex-col gap-4 bg-areia p-5 text-texto [--icone-corte:var(--areia)] sm:p-6 ${FOLHA}`}>
      <div>
        <h3 className="text-lg font-bold leading-snug">
          <Link href={`/igreja/grupos/${c.slug}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
            {c.nome}
          </Link>
        </h3>
        <p className="font-titulo text-5xl leading-[0.95] tracking-wide">{c.dia_semana == null ? "Dia a combinar" : [diasSemana[c.dia_semana], c.horario].filter(Boolean).join(", ")}</p>
        <p className="mt-3 flex items-start gap-2 text-lg font-semibold leading-snug">
          <Icone nome="pino" className="mt-0.5 h-6 w-6 shrink-0" /> {c.local ?? "Pergunte o lugar ao líder"}
        </p>
        {lider && (
          <p className="mt-1.5 flex items-start gap-2">
            <Icone nome="usuario" className="h-6 w-6 shrink-0" /> Com {lider}
          </p>
        )}
      </div>
      <p className="mt-auto flex flex-wrap gap-2">
        <Link href={`/igreja/grupos/${c.slug}#participar`} className={`${BOTAO} bg-texto text-fundo`}>
          Quero ir<span className="sr-only">: {c.nome}</span>
        </Link>
        <Link href={`/contato/mensagens/nova?tipo=lider&grupo=${c.id}`} className={`${BOTAO} border-2 border-texto`}>
          Falar com o líder<span className="sr-only">: {c.nome}</span>
        </Link>
      </p>
    </article>
  );
}
