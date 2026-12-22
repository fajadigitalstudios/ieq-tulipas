import { BotaoConfirmar } from "@/components/painel/botao-confirmar";
import { EnviarLink } from "@/components/painel/enviar-link";
import { botaoForm } from "@/components/ui";
import { criarConviteGrupo, tirarDoGrupo } from "@/lib/acoes/convites";

type Pessoa = { user_id: string; nome: string; funcao: string };

/** Quem é do grupo e o convite para entrar. São estes nomes que aparecem na hora de montar a escala. */
export function PessoasGrupo({ grupo, pessoas, convite }: { grupo: { id: string; nome: string }; pessoas: Pessoa[]; convite: string | null }) {
  return (
    <section id="pessoas" className="mt-12 scroll-mt-32">
      <h2 className="font-titulo text-3xl tracking-wide">Pessoas do grupo</h2>
      <p className="mt-1 text-apagado">Mande o convite no WhatsApp. Quem entra aparece na sua lista e recebe o aviso quando for escalado. Quem não tem conta, você só escreve o nome na escala.</p>
      {convite && <EnviarLink url={convite} texto={`Paz! Entre no grupo ${grupo.nome} no site da IEQ Tulipas para receber os avisos da escala. O link vale por 30 dias:`} />}
      <form action={criarConviteGrupo} className="mt-3">
        <input type="hidden" name="grupo" value={grupo.id} />
        {convite ? <button className="min-h-11 text-sm font-semibold underline underline-offset-4">Trocar o link (o de agora para de funcionar)</button> : <button className={botaoForm}>Criar convite do grupo</button>}
      </form>
      {pessoas.length ? (
        <ul className="mt-4 divide-y divide-linha">
          {pessoas.map((p) => (
            <li key={p.user_id} className="flex min-h-12 items-center justify-between gap-3">
              <span className="font-semibold">{p.nome}</span>
              {p.funcao === "integrante" ? (
                <form action={tirarDoGrupo}>
                  <input type="hidden" name="grupo" value={grupo.id} />
                  <input type="hidden" name="pessoa" value={p.user_id} />
                  <BotaoConfirmar pergunta={`Tirar ${p.nome} do grupo? O link do convite também para de funcionar.`} className="min-h-11 px-2 text-sm font-semibold underline underline-offset-4">
                    Tirar<span className="sr-only"> {p.nome} do grupo</span>
                  </BotaoConfirmar>
                </form>
              ) : (
                <span className="px-2 text-sm text-apagado">{p.funcao === "vice_lider" ? "Vice-líder" : "Colabora com a página"}</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 font-semibold">Ninguém entrou pelo convite ainda.</p>
      )}
    </section>
  );
}
