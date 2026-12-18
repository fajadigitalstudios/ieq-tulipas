import { cancelarConvite, criarConvite } from "@/lib/acoes/convites";
import { EnviarConvite } from "@/components/painel/enviar-convite";
import { botaoForm, campo } from "@/components/ui";

export type ConviteAberto = { id: string; nome: string; token: string; vence_em: string };

/** Convidar alguém para ser Editor do site e ver os convites que ainda não foram aceitos. */
export function ConvitesEditor({ abertos, site }: { abertos: ConviteAberto[]; site: string }) {
  return (
    <section id="convites" className="mt-6 scroll-mt-24 rounded-3xl bg-amarelo-claro p-5 sm:p-6">
      <h2 className="font-titulo text-3xl tracking-wide">Convidar um editor do site</h2>
      <p className="mt-1 text-sm">A pessoa publica cultos, pregações, playlists, fotos e notícias. Ela não mexe no Pix nem nos acessos das pessoas. Escreva o nome, crie o convite e mande o link para ela.</p>
      <form action={criarConvite} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input name="nome" required minLength={2} maxLength={80} placeholder="Nome da pessoa" aria-label="Nome da pessoa" autoComplete="off" className={`${campo} sm:flex-1`} />
        <button className={botaoForm}>Criar convite</button>
      </form>
      {!!abertos.length && (
        <ul className="mt-5 space-y-3">
          {abertos.map((c) => (
            <li key={c.id} className="rounded-2xl bg-fundo p-4">
              <p className="font-semibold">{c.nome}</p>
              <p className="text-sm text-apagado">Esperando aceitar. Vale até {new Date(c.vence_em).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit" })}.</p>
              <EnviarConvite nome={c.nome} url={`${site}/convite/${c.token}`} />
              <form action={cancelarConvite} className="mt-2">
                <input type="hidden" name="id" value={c.id} />
                <button className="min-h-10 text-sm font-semibold underline underline-offset-4">Cancelar convite</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
