"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { entidadePorSlug, chaveDe, idDoRegistro, type Campo } from "@/config/painel";
import { bancoLivre, exigirEditor, filtrarPorChave, localParaIso } from "@/lib/painel";

const slugificar = async (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

const linhas = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);

/** Converte o valor do formulário para o tipo da coluna. */
async function converter(c: Campo, f: FormData, tabela: string): Promise<unknown> {
  const bruto = f.get(c.nome);
  const v = typeof bruto === "string" ? bruto.trim() : "";
  switch (c.tipo) {
    case "booleano":
      return f.get(c.nome) === "on";
    case "numero":
      return v === "" ? null : Number(v.replace(",", "."));
    case "opcaoCerta":
      return v === "" ? null : Math.max(0, Number(v) - 1);
    case "lista":
      return linhas(v);
    case "listaJson":
      return linhas(v);
    case "tags":
      return v.split(",").map((t) => t.trim()).filter(Boolean);
    case "dataHora":
      return localParaIso(v);
    case "data":
    case "relacao":
    case "selecao":
      return v === "" ? null : v;
    case "imagem": {
      const arquivo = f.get(`${c.nome}__arquivo`);
      if (arquivo instanceof File && arquivo.size > 0) {
        const db = await bancoLivre();
        const ext = (arquivo.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
        const caminho = `${tabela}/${crypto.randomUUID()}.${ext}`;
        const { error } = await db.storage.from("publico").upload(caminho, arquivo, { contentType: arquivo.type, upsert: false });
        if (error) throw new Error(`Não foi possível enviar a imagem: ${error.message}`);
        return db.storage.from("publico").getPublicUrl(caminho).data.publicUrl;
      }
      return v === "" ? null : v;
    }
    default:
      return v === "" ? null : v;
  }
}

export async function salvarRegistro(formData: FormData) {
  const e = entidadePorSlug(String(formData.get("__entidade")));
  if (!e) redirect("/painel/conteudo");
  await exigirEditor(e);
  const id = String(formData.get("__id") ?? "novo");
  const novo = id === "novo";
  const voltar = String(formData.get("__voltar") ?? "");
  const base = `/painel/conteudo/${e.slug}`;

  const dados: Record<string, unknown> = {};
  try {
    for (const c of e.campos) {
      if (!novo && c.soAoCriar) continue;
      dados[c.nome] = await converter(c, formData, e.tabela);
    }
  } catch (err) {
    redirect(`${base}/${id}?erro=${encodeURIComponent((err as Error).message)}`);
  }

  // Endereço automático a partir do título
  const campoSlug = e.campos.find((c) => c.tipo === "slug");
  if (campoSlug && !dados[campoSlug.nome]) {
    dados[campoSlug.nome] = await slugificar(String(dados.titulo ?? dados.nome ?? "")) || crypto.randomUUID().slice(0, 8);
  }

  const faltando = e.campos.filter((c) => c.obrigatorio && (novo || !c.soAoCriar) && (dados[c.nome] == null || dados[c.nome] === "" || (Array.isArray(dados[c.nome]) && !(dados[c.nome] as unknown[]).length)));
  if (faltando.length) {
    redirect(`${base}/${id}?erro=${encodeURIComponent("Preencha: " + faltando.map((c) => c.rotulo).join(", "))}${voltar ? `&voltar=${encodeURIComponent(voltar)}` : ""}`);
  }

  const db = await bancoLivre();
  let novoId = id;
  if (novo) {
    const { data, error } = await db.from(e.tabela).insert(dados).select(chaveDe(e).join(", ")).single();
    if (error) redirect(`${base}/novo?erro=${encodeURIComponent(traduzirErro(error.message))}`);
    novoId = idDoRegistro(e, data as unknown as Record<string, unknown>);
  } else {
    const { error } = await filtrarPorChave(db.from(e.tabela).update(dados), e, id);
    if (error) redirect(`${base}/${id}?erro=${encodeURIComponent(traduzirErro(error.message))}`);
  }

  revalidatePath("/", "layout");
  redirect(`${base}/${novoId}?salvo=1${voltar ? `&voltar=${encodeURIComponent(voltar)}` : ""}`);
}

export async function apagarRegistro(formData: FormData) {
  const e = entidadePorSlug(String(formData.get("__entidade")));
  if (!e || e.podeApagar === false) redirect("/painel/conteudo");
  await exigirEditor(e);
  const id = String(formData.get("__id"));
  const voltar = String(formData.get("__voltar") ?? "") || `/painel/conteudo/${e.slug}`;
  if (formData.get("confirmar") !== "on") redirect(`/painel/conteudo/${e.slug}/${id}?erro=${encodeURIComponent("Marque a confirmação para apagar.")}`);
  const db = await bancoLivre();
  const { error } = await filtrarPorChave(db.from(e.tabela).delete(), e, id);
  if (error) redirect(`/painel/conteudo/${e.slug}/${id}?erro=${encodeURIComponent(traduzirErro(error.message))}`);
  revalidatePath("/", "layout");
  redirect(voltar.startsWith("/painel") ? voltar : `/painel/conteudo/${e.slug}`);
}

function traduzirErro(m: string) {
  if (/duplicate key|unique/i.test(m)) return "Já existe um item com esse endereço (slug) ou chave. Troque e tente de novo.";
  if (/row-level security|permission denied/i.test(m)) return "Sua conta não tem permissão para isso.";
  if (/foreign key/i.test(m)) return "Este item está ligado a outros (ex.: aulas, inscrições). Apague ou mude esses primeiro.";
  if (/check constraint/i.test(m)) return "Algum valor está fora do permitido. Confira os campos.";
  return m;
}
