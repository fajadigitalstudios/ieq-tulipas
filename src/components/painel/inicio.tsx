import Link from "@/components/link";
import { Icone, type NomeIcone } from "@/components/icone";

export type Acao = { href: string; icone: NomeIcone; titulo: string; texto: string; cor: string };
export type Espera = { href: string; icone: NomeIcone; titulo: string; numero: number };
export type Atalho = { href: string; icone: NomeIcone; titulo: string };

/** Tela inicial do painel: primeiro o que se faz toda semana, depois o que espera resposta e, por último, o resto em lista. */
export function InicioPainel({ acoes, esperando, resto }: { acoes: Acao[]; esperando: Espera[]; resto: Atalho[] }) {
  return (
    <div className="space-y-8">
      {!!acoes.length && (
        <section>
          <h2 className="mb-3 font-titulo text-3xl tracking-wide">O que você quer fazer?</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {acoes.map((a) => (
              <li key={a.href}>
                <Link href={a.href} className={`flex h-full min-h-20 items-center gap-4 rounded-2xl p-4 sm:p-5 ${a.cor}`}>
                  <Icone nome={a.icone} className="h-9 w-9 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-bold leading-tight">{a.titulo}</span>
                    <span className="block text-sm">{a.texto}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!!esperando.length && (
        <section>
          <h2 className="mb-3 font-titulo text-3xl tracking-wide">Esperando você</h2>
          <ul className="divide-y divide-linha rounded-2xl border border-linha">
            {esperando.map((p) => (
              <li key={p.href + p.titulo}>
                <Link href={p.href} className="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-suave">
                  <Icone nome={p.icone} className="h-6 w-6 shrink-0" />
                  <span className="flex-1 font-semibold">{p.titulo}</span>
                  <span className="min-w-8 rounded-full bg-vermelho px-2.5 py-1 text-center text-sm font-bold text-white">{p.numero}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!!resto.length && (
        <section>
          <h2 className="mb-3 font-titulo text-3xl tracking-wide">Todo o painel</h2>
          <ul className="grid gap-x-3 sm:grid-cols-2">
            {resto.map((r) => (
              <li key={r.href} className="border-b border-linha">
                <Link href={r.href} className="flex min-h-14 items-center gap-3 px-1 py-2 hover:bg-suave">
                  <Icone nome={r.icone} className="h-6 w-6 shrink-0" />
                  <span className="flex-1 font-semibold">{r.titulo}</span>
                  <span aria-hidden className="text-xl text-apagado">
                    ›
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
