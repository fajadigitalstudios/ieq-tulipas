import Image from "next/image";
import { Icone } from "@/components/icone";
import type { Campo } from "@/config/painel";
import { campo as estiloCampo } from "@/components/ui";
import { isoParaLocal, type Registro } from "@/lib/painel";
import { EntradaFoto } from "@/components/painel/entrada-foto";

function valorInicial(c: Campo, r: Registro | null): string {
  const v = r ? r[c.nome] : c.padrao;
  if (v == null) return "";
  switch (c.tipo) {
    case "lista":
    case "listaJson":
      return Array.isArray(v) ? v.join("\n") : String(v);
    case "tags":
      return Array.isArray(v) ? v.join(", ") : String(v);
    case "relacaoMulti":
      return Array.isArray(v) ? v.join(",") : String(v);
    case "dataHora":
      return r ? isoParaLocal(v) : "";
    case "opcaoCerta":
      return typeof v === "number" ? String(v + 1) : "";
    default:
      return String(v);
  }
}

/** Um campo do formulário do painel, escolhido pelo tipo. */
export function CampoForm({ c, registro, opcoes, fixo }: { c: Campo; registro: Registro | null; opcoes?: [string, string][]; fixo?: string }) {
  const id = `campo-${c.nome}`;
  const valor = fixo ?? valorInicial(c, registro);
  const rotulo = (
    <span className="mb-1 block text-sm font-semibold">
      {c.rotulo}
      {c.obrigatorio && <span className="text-red-700"> *</span>}
    </span>
  );
  const ajuda = c.ajuda && <span className="mt-1 block text-xs text-apagado">{c.ajuda}</span>;

  if (c.tipo === "booleano") {
    const marcado = registro ? Boolean(registro[c.nome]) : Boolean(c.padrao);
    return (
      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-linha p-4">
        <input type="checkbox" name={c.nome} defaultChecked={marcado} className="mt-1 h-5 w-5" />
        <span>
          <span className="block font-semibold">{c.rotulo}</span>
          {ajuda}
        </span>
      </label>
    );
  }

  if (c.tipo === "relacaoMulti") {
    const marcados = new Set(valor.split(",").filter(Boolean));
    return (
      <fieldset className="block">
        <legend>{rotulo}</legend>
        <div className="flex flex-wrap gap-2">
          {(opcoes ?? []).map(([v, r]) => (
            <label key={v} className="flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-linha px-3 text-sm has-[:checked]:border-texto has-[:checked]:bg-texto has-[:checked]:text-fundo">
              <input type="checkbox" name={c.nome} value={v} defaultChecked={marcados.has(v)} className="h-4 w-4" /> {r}
            </label>
          ))}
        </div>
        {ajuda}
      </fieldset>
    );
  }

  if (c.tipo === "selecao" || c.tipo === "relacao") {
    const lista = c.tipo === "selecao" ? c.opcoes ?? [] : [["", "—"] as [string, string], ...(opcoes ?? [])];
    return (
      <label htmlFor={id} className="block">
        {rotulo}
        <select id={id} name={c.nome} defaultValue={valor} required={c.obrigatorio} className={estiloCampo}>
          {lista.map(([v, r]) => (
            <option key={v} value={v}>
              {r}
            </option>
          ))}
        </select>
        {ajuda}
      </label>
    );
  }

  if (c.tipo === "textoLongo" || c.tipo === "lista" || c.tipo === "listaJson") {
    return (
      <label htmlFor={id} className="block">
        {rotulo}
        <textarea id={id} name={c.nome} defaultValue={valor} rows={c.tipo === "textoLongo" ? 10 : 5} className={`${estiloCampo} font-normal leading-relaxed`} />
        {c.tipo === "textoLongo" && !c.ajuda && <span className="mt-1 block text-xs text-apagado">Dica: “## Título”, “- item de lista”, “**negrito**”. Deixe uma linha em branco entre parágrafos.</span>}
        {ajuda}
      </label>
    );
  }

  if (c.tipo === "imagem") {
    return (
      <div className="rounded-xl border border-linha p-4">
        {rotulo}
        {c.tamanho && (
          <p className="mb-3 flex items-start gap-2 rounded-lg bg-amarelo-claro px-3 py-2 text-sm text-zinc-900">
            <Icone nome="imagem" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>Tamanho ideal:</strong> {c.tamanho}. JPG ou PNG, até 10 MB.
            </span>
          </p>
        )}
        {valor && (
          <Image src={valor} alt="" width={160} height={160} unoptimized className="mb-3 h-32 w-auto rounded-lg border border-linha object-contain" />
        )}
        <div className="block text-sm">
          <span>Enviar foto do celular ou computador</span>
          <EntradaFoto nome={`${c.nome}__arquivo`} />
          <span className="mt-1 block text-xs text-apagado">A foto é diminuída sozinha para o site ficar rápido.</span>
        </div>
        <label className="mt-3 block text-sm">
          ou colar o link da imagem
          <input name={c.nome} defaultValue={valor} className={`${estiloCampo} mt-1`} />
        </label>
        {ajuda}
      </div>
    );
  }

  const tipoInput = { numero: "number", data: "date", dataHora: "datetime-local", opcaoCerta: "number" }[c.tipo as string] ?? "text";
  return (
    <label htmlFor={id} className="block">
      {rotulo}
      <input
        id={id}
        name={c.nome}
        type={tipoInput}
        defaultValue={valor}
        required={c.obrigatorio && c.tipo !== "slug"}
        step={c.tipo === "numero" ? "any" : undefined}
        min={c.tipo === "opcaoCerta" ? 1 : undefined}
        className={estiloCampo}
      />
      {ajuda}
    </label>
  );
}
