import { CampoForm } from "@/components/painel/campo-form";
import { PuxarInstagram } from "@/components/painel/puxar-instagram";
import { Quando } from "@/components/painel/quando";
import { botaoForm } from "@/components/ui";
import { ehAvancado, type Campo, type Entidade } from "@/config/painel";
import { hojeChave } from "@/lib/calendario";
import { isoParaLocal, type Registro } from "@/lib/painel";
import { salvarRegistro } from "@/lib/acoes/editor";

type Props = {
  e: Entidade;
  id: string;
  voltar: string;
  campos: Campo[];
  registro: Registro | null;
  opcoes: Record<string, [string, string][]>;
  fixo?: { coluna: string; valor: string } | null;
  /** Secretaria: o que ela marca vai para o super admin aprovar. */
  pedeAprovacao?: boolean;
};

/** Formulário do painel: em cima só o essencial; o resto fica em "Mais opções". A situação é escolhida pelo botão de salvar. */
export function FormularioPainel({ e, id, voltar, campos, registro, opcoes, fixo, pedeAprovacao }: Props) {
  const novo = id === "novo";
  const hoje = hojeChave();
  const temSituacao = campos.some((c) => c.nome === "status");
  const noAr = !novo && (registro?.status === "publicado" || registro?.status === "agendado");
  const visiveis = campos.filter((c) => c.nome !== "status");
  const essenciais = visiveis.filter((c) => !ehAvancado(e, c));
  const avancados = visiveis.filter((c) => ehAvancado(e, c));

  const desenhar = (c: Campo) => {
    if (fixo && c.nome === fixo.coluna && novo) return <input key={c.nome} type="hidden" name={c.nome} value={fixo.valor} />;
    if (c.nome === "instagram_url") return <PuxarInstagram key={c.nome} nome={c.nome} valor={String(registro?.[c.nome] ?? "")} hoje={hoje} />;
    if (e.slug === "eventos" && c.nome === "inicio") {
      const valor = registro ? isoParaLocal(registro.inicio) : "";
      return <Quando key={`${c.nome}${valor}`} nome={c.nome} rotulo={c.rotulo} valor={valor} obrigatorio={c.obrigatorio} hoje={hoje} />;
    }
    return <CampoForm key={c.nome} c={c} registro={registro} opcoes={opcoes[c.nome]} />;
  };
  const contorno = "min-h-12 rounded-full border border-linha bg-fundo px-5 font-semibold";

  return (
    <form action={salvarRegistro} className="mt-6 space-y-6">
      <input type="hidden" name="__entidade" value={e.slug} />
      <input type="hidden" name="__id" value={id} />
      <input type="hidden" name="__voltar" value={voltar} />
      {essenciais.map(desenhar)}
      {!!avancados.length && (
        <details className="group rounded-2xl border border-linha">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0">
              <span className="block font-semibold">Mais opções</span>
              <span className="block truncate text-sm text-apagado">{avancados.map((c) => c.rotulo.replace(/ \(.*\)/, "")).join(", ")}</span>
            </span>
            <span aria-hidden className="text-xl transition group-open:rotate-90">
              ›
            </span>
          </summary>
          <div className="space-y-5 border-t border-linha p-4">{avancados.map(desenhar)}</div>
        </details>
      )}
      <div className="sticky bottom-20 z-10 flex flex-wrap gap-2 rounded-2xl bg-fundo/95 py-3 backdrop-blur md:bottom-4">
        {!temSituacao ? (
          <button className={`${botaoForm} flex-1 sm:flex-none`}>{novo ? "Criar" : "Salvar"}</button>
        ) : pedeAprovacao ? (
          <button name="__situacao" value="rascunho" className={`${botaoForm} flex-1 sm:flex-none`}>
            Enviar para aprovação
          </button>
        ) : (
          <>
            <button name="__situacao" value="publicado" className={`${botaoForm} flex-1 sm:flex-none`}>
              {noAr ? "Salvar" : "Publicar"}
            </button>
            <button name="__situacao" value="rascunho" className={contorno}>
              {noAr ? "Tirar do site" : "Deixar rascunho"}
            </button>
          </>
        )}
      </div>
    </form>
  );
}
