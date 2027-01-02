import Link from "@/components/link";
import { Icone, type NomeIcone } from "@/components/icone";
import { MaisAberto } from "@/components/painel/mais-aberto";
import { CORES_TOPO, FOLHA, type CorTopo } from "@/components/ui";

export type Acao = { href: string; icone: NomeIcone; titulo: string; texto: string; cor: CorTopo };
export type Espera = { href: string; icone: NomeIcone; titulo: string; numero: number };
export type Atalho = { href: string; icone: NomeIcone; titulo: string; area: "Agenda e cultos" | "Pessoas" | "Página e site" | "Equipe" };

const AREAS: Atalho["area"][] = ["Agenda e cultos", "Pessoas", "Página e site", "Equipe"];
const titulo = "mb-3 font-titulo text-3xl leading-none tracking-wide sm:text-4xl";

/** Tela inicial do painel: primeiro o que espera resposta, depois o que se faz toda semana e, por último, o resto separado por assunto. */
export function InicioPainel({ acoes, esperando, resto, pessoa }: { pessoa: string; acoes: Acao[]; esperando: Espera[]; resto: Atalho[] }) {
  // Só o que ainda não está nos destaques
  const livres = resto.filter((r) => !acoes.some((a) => a.href === r.href));
  return (
    <div className="mt-8 space-y-10">
      {!!esperando.length && (
        <section>
          <h2 className={titulo}>Esperando você</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {esperando.map((p) => (
              <li key={p.href + p.titulo}>
                <Link href={p.href} className="flex h-full min-h-16 items-center gap-3 rounded-3xl rounded-br-lg bg-suave py-3 pl-3 pr-4 transition hover:bg-linha active:scale-[0.98]">
                  <span className="grid h-12 min-w-12 shrink-0 place-items-center rounded-2xl rounded-br-md bg-vermelho px-2 font-titulo text-3xl leading-none text-white">{p.numero}</span>
                  <span className="flex-1 font-bold leading-snug">{p.titulo}</span>
                  <Icone nome={p.icone} className="h-6 w-6 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!!acoes.length && (
        <section>
          <h2 className={titulo}>O que você quer fazer?</h2>
          <ul className="grid gap-3 min-[360px]:grid-cols-2 lg:grid-cols-3">
            {acoes.map((a) => (
              <li key={a.href}>
                <Link href={a.href} className={`${FOLHA} ${CORES_TOPO[a.cor]} flex h-full flex-col justify-between gap-5 p-4 transition active:scale-[0.98] sm:min-h-44 sm:p-5`}>
                  <Icone nome={a.icone} className="h-10 w-10 sm:h-12 sm:w-12" />
                  <span>
                    <span className="block text-balance font-titulo text-[1.7rem] leading-[0.95] tracking-wide sm:text-3xl">{a.titulo}</span>
                    <span className="mt-1.5 block text-sm font-medium leading-snug">{a.texto}</span>
                  </span>
                </Link>
              </li>
            ))}
            {!!livres.length && (
              <li>
                <MaisAberto pessoa={pessoa} atalhos={livres} />
              </li>
            )}
          </ul>
        </section>
      )}

      <section>
        <h2 className={titulo}>Todo o painel</h2>
        <div className="grid items-start gap-3 sm:grid-cols-2">
          {AREAS.map((area) => ({ area, itens: resto.filter((r) => r.area === area) })).filter((x) => x.itens.length).map(({ area, itens }) => (
            <section key={area} className={`${FOLHA} bg-suave px-5 pb-3 pt-4`}>
              <h3 className="text-lg font-bold">{area}</h3>
              <ul className="divide-y divide-linha">
                {itens.map((r) => (
                  <li key={r.href}>
                    <Link href={r.href} className="flex min-h-14 items-center gap-3 py-2 underline-offset-4 hover:underline">
                      <Icone nome={r.icone} className="h-6 w-6 shrink-0" />
                      <span className="flex-1 font-semibold leading-snug">{r.titulo}</span>
                      <span aria-hidden className="text-xl">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}
