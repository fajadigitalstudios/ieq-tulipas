import { salvarDocumento, apagarDocumento } from "@/lib/acoes/estudo";
import { botaoForm, campo } from "@/components/ui";

type Conteudo = { texto?: string; passagem?: string; pontos?: string[]; aplicacao?: string };

const modelos: Record<string, { rotulo: string; dica: string }> = {
  livre: { rotulo: "Livre", dica: "Escreva do seu jeito." },
  conversa: { rotulo: "Conversa", dica: "Para explicar a fé a um amigo, em linguagem simples." },
  grupo: { rotulo: "Grupo", dica: "Para conduzir um encontro: abertura, leitura, perguntas e oração." },
  pregacao: { rotulo: "Pregação", dica: "Introdução, pontos principais e aplicação." },
};

/** Formulário de devocional/esboço. Funciona sem JavaScript. */
export function EditorDocumento({
  doc,
  tipo,
  modelo,
  pregacaoId,
  inicial,
}: {
  doc?: { id: string; titulo: string; conteudo: unknown; modelo: string | null };
  tipo: "devocional" | "esboco";
  modelo: string;
  pregacaoId?: string;
  /** Base pronta (ex.: vinda de "Montar por tema"). */
  inicial?: { titulo: string; conteudo: Conteudo };
}) {
  const c = (doc?.conteudo ?? inicial?.conteudo ?? {}) as Conteudo;
  const m = doc?.modelo ?? modelo;
  return (
    <div>
      <form action={salvarDocumento} className="space-y-4">
        {doc && <input type="hidden" name="id" value={doc.id} />}
        <input type="hidden" name="tipo" value={tipo} />
        {pregacaoId && <input type="hidden" name="pregacao_id" value={pregacaoId} />}
        <label className="block font-semibold">
          Título
          <input name="titulo" defaultValue={doc?.titulo ?? inicial?.titulo ?? ""} className={`${campo} mt-1`} placeholder={tipo === "esboco" ? "Ex.: Nova criação" : "Ex.: Devocional de hoje"} maxLength={160} />
        </label>
        {tipo === "esboco" && (
          <fieldset>
            <legend className="font-semibold">Modelo</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {Object.entries(modelos).map(([k, v]) => (
                <label key={k} className="flex cursor-pointer gap-3 rounded-xl border-2 border-linha p-3 has-[:checked]:border-texto has-[:checked]:bg-amarelo-claro">
                  <input type="radio" name="modelo" value={k} defaultChecked={m === k} />
                  <span>
                    <strong>{v.rotulo}</strong>
                    <span className="block text-sm text-apagado">{v.dica}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <label className="block font-semibold">
          Passagem bíblica
          <input name="passagem" defaultValue={c.passagem ?? ""} className={`${campo} mt-1`} placeholder="Ex.: 2 Coríntios 5:17" maxLength={200} />
        </label>
        {tipo === "esboco" && (
          <label className="block font-semibold">
            Pontos principais (um por linha)
            <textarea name="pontos" rows={4} defaultValue={(c.pontos ?? []).join("\n")} className={`${campo} mt-1`} />
          </label>
        )}
        <label className="block font-semibold">
          {tipo === "esboco" ? "Desenvolvimento" : "O que Deus falou comigo"}
          <textarea name="texto" rows={inicial ? 18 : 10} defaultValue={c.texto ?? ""} className={`${campo} mt-1`} />
        </label>
        <label className="block font-semibold">
          Aplicação
          <textarea name="aplicacao" rows={3} defaultValue={c.aplicacao ?? ""} className={`${campo} mt-1`} />
        </label>
        <div className="sticky bottom-20 z-10 -mx-2 flex justify-end rounded-full border border-linha bg-fundo/95 p-2 shadow-xl backdrop-blur md:bottom-4">
          <button className={`${botaoForm} w-full sm:w-auto`}>Salvar</button>
        </div>
      </form>
      {doc && (
        <form action={apagarDocumento} className="mt-8 border-t border-linha pt-4">
          <input type="hidden" name="id" value={doc.id} />
          <button className="text-sm font-semibold text-vermelho underline underline-offset-4">Apagar este documento</button>
        </form>
      )}
    </div>
  );
}
