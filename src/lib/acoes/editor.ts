"use server";

import { completarVideo } from "@/lib/youtube";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { entidadePorSlug, chaveDe, idDoRegistro, type Campo } from "@/config/painel";
import { codigoYoutube } from "@/lib/youtube";
import { enviarImagem } from "@/lib/enviar-imagem";
import { baixarImagemInstagram, imagemDoInstagram } from "@/lib/instagram";
import { bancoLivre, exigirAcesso, filtrarPorChave, itemPermitido, lerRegistro, localParaIso } from "@/lib/painel";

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
    case "relacaoMulti":
      return f.getAll(c.nome).map(String).filter(Boolean);
    case "dataHora":
      return localParaIso(v);
    case "data":
    case "relacao":
    case "selecao":
      return v === "" ? null : v;
    case "textoLongo":
      return v === "" ? null : v;
    case "youtube": {
      if (!v) return null;
      const codigo = codigoYoutube(v);
      if (!codigo) throw new Error("Confira o link do YouTube.");
      return codigo;
    }
    case "arquivo": {
      const arquivo = f.get(`${c.nome}__arquivo`);
      if (arquivo instanceof File && arquivo.size > 0) {
        if (!/\.(pdf|docx?|pptx?|xlsx?|jpe?g|png|webp)$/i.test(arquivo.name)) throw new Error("Envie PDF, Word, PowerPoint, Excel ou foto.");
        // A hospedagem recusa envios acima de 4,5 MB
        if (arquivo.size > 4 * 1024 * 1024) throw new Error("O arquivo passa de 4 MB. Coloque no Google Drive e cole o link.");
        return enviarImagem(tabela, arquivo);
      }
      if (v && !/^https:\/\//.test(v)) throw new Error("O link do arquivo precisa começar com https://");
      return v === "" ? null : v;
    }
    case "imagem": {
      const arquivo = f.get(`${c.nome}__arquivo`);
      if (arquivo instanceof File && arquivo.size > 0) return enviarImagem(tabela, arquivo);
      // Arte escolhida de um post: copia para o site, porque o link do Instagram vence em poucos dias
      if (imagemDoInstagram(v)) {
        const img = await baixarImagemInstagram(v);
        if (!img) return null;
        const db = await bancoLivre();
        const caminho = `${tabela}/${crypto.randomUUID()}.${img.ext}`;
        const { error } = await db.storage.from("publico").upload(caminho, img.dados, { contentType: img.tipo, upsert: false, cacheControl: "31536000" });
        return error ? null : db.storage.from("publico").getPublicUrl(caminho).data.publicUrl;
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
  const acesso = await exigirAcesso(e);
  const id = String(formData.get("__id") ?? "novo");
  const novo = id === "novo";
  const voltar = String(formData.get("__voltar") ?? "");
  const base = `/painel/conteudo/${e.slug}`;
  const semPermissao = `${base}?erro=${encodeURIComponent("Sua conta não pode mexer neste item.")}`;
  if (novo && !acesso.podeCriar) redirect(semPermissao);
  if (!novo && !itemPermitido(acesso, await lerRegistro(e, id))) redirect(semPermissao);

  const dados: Record<string, unknown> = {};
  try {
    // Só os campos que esta pessoa vê: os escondidos ficam como estão no banco.
    for (const c of acesso.campos) {
      if (!novo && c.soAoCriar) continue;
      dados[c.nome] = await converter(c, formData, e.tabela);
    }
  } catch (err) {
    redirect(`${base}/${id}?erro=${encodeURIComponent((err as Error).message)}`);
  }

  // A imagem veio do Instagram mas não deu para copiar: salva o resto e avisa
  const semImagem = acesso.campos.some((c) => c.tipo === "imagem" && dados[c.nome] === null && !!imagemDoInstagram(String(formData.get(c.nome) ?? "")));

  // A situação vem do botão: publicar (na hora ou a partir da data escolhida) ou guardar como rascunho
  const situacao = formData.get("__situacao");
  if (acesso.campos.some((c) => c.nome === "status") && (situacao === "publicado" || situacao === "rascunho")) {
    const depois = typeof dados.publicar_em === "string" && new Date(dados.publicar_em) > new Date();
    dados.status = situacao === "publicado" && depois ? "agendado" : situacao;
  }

  // Endereço automático a partir do título
  const campoSlug = e.campos.find((c) => c.tipo === "slug");
  if (campoSlug && !dados[campoSlug.nome]) {
    dados[campoSlug.nome] = await slugificar(String(dados.titulo ?? dados.nome ?? "")) || crypto.randomUUID().slice(0, 8);
  }

  if (acesso.restrito && !acesso.restrito.valores.includes(String(dados[acesso.restrito.coluna] ?? id))) {
    redirect(`${base}/${id}?erro=${encodeURIComponent("Escolha um dos seus grupos.")}${voltar ? `&voltar=${encodeURIComponent(voltar)}` : ""}`);
  }

  const faltando = acesso.campos.filter((c) => c.obrigatorio && (novo || !c.soAoCriar) && (dados[c.nome] == null || dados[c.nome] === "" || (Array.isArray(dados[c.nome]) && !(dados[c.nome] as unknown[]).length)));
  if (faltando.length) {
    redirect(`${base}/${id}?erro=${encodeURIComponent("Preencha: " + faltando.map((c) => c.rotulo).join(", "))}${voltar ? `&voltar=${encodeURIComponent(voltar)}` : ""}`);
  }

  if (e.slug === "perguntas-quiz") {
    const total = (dados.opcoes as string[]).length;
    const problema = total < 2 ? "Escreva pelo menos duas alternativas, uma por linha." : !(Number(dados.correta) < total) ? `A alternativa certa precisa ser um número de 1 a ${total}.` : null;
    if (problema) redirect(`${base}/${id}?erro=${encodeURIComponent(problema)}${voltar ? `&voltar=${encodeURIComponent(voltar)}` : ""}`);
  }

  if ("midia_id" in dados && "midia_url" in dados) {
    const problema = completarVideo(dados);
    if (problema) redirect(`${base}/${id}?erro=${encodeURIComponent(problema)}${voltar ? `&voltar=${encodeURIComponent(voltar)}` : ""}`);
  }

  // Campo vazio em coluna que o banco não aceita vazia (ordem, situação, tipo...):
  // deixa o banco usar o valor padrão em vez de recusar.
  for (const [k, v] of Object.entries(dados)) {
    if (v === null && NAO_NULOS.has(k)) delete dados[k];
  }

  const db = await bancoLivre();
  let novoId = id;
  if (novo) {
    // O id é criado aqui para não precisar pedir a linha de volta ao banco
    // (aulas e perguntas do quiz têm colunas escondidas que não podem ser lidas de volta).
    if (chaveDe(e).length === 1 && chaveDe(e)[0] === "id") dados.id = crypto.randomUUID();
    const { error } = await db.from(e.tabela).insert(dados);
    if (error) redirect(`${base}/novo?erro=${encodeURIComponent(traduzirErro(error.message, e.campos))}${voltar ? `&voltar=${encodeURIComponent(voltar)}` : ""}`);
    novoId = idDoRegistro(e, dados);
  } else {
    const { error } = await filtrarPorChave(db.from(e.tabela).update(dados), e, id);
    if (error) redirect(`${base}/${id}?erro=${encodeURIComponent(traduzirErro(error.message, e.campos))}${voltar ? `&voltar=${encodeURIComponent(voltar)}` : ""}`);
  }

  revalidatePath("/", "layout");
  redirect(`${base}/${novoId}?salvo=1${semImagem ? "&semimagem=1" : ""}${voltar ? `&voltar=${encodeURIComponent(voltar)}` : ""}`);
}

export async function apagarRegistro(formData: FormData) {
  const e = entidadePorSlug(String(formData.get("__entidade")));
  if (!e) redirect("/painel/conteudo");
  const acesso = await exigirAcesso(e);
  const id = String(formData.get("__id"));
  if (!acesso.podeApagar || !itemPermitido(acesso, await lerRegistro(e, id))) redirect(`/painel/conteudo/${e.slug}?erro=${encodeURIComponent("Sua conta não pode apagar este item.")}`);
  const voltar = String(formData.get("__voltar") ?? "") || `/painel/conteudo/${e.slug}`;
  const db = await bancoLivre();
  const res = (await filtrarPorChave(db.from(e.tabela).delete({ count: "exact" }), e, id)) as { error: { message: string } | null; count?: number | null };
  const error = res.error ?? (res.count === 0 ? { message: "Nada foi apagado: o item não foi encontrado ou sua conta não pode apagá-lo." } : null);
  if (error) redirect(`/painel/conteudo/${e.slug}/${encodeURIComponent(id)}?erro=${encodeURIComponent(traduzirErro(error.message, e.campos))}`);
  revalidatePath("/", "layout");
  const destino = voltar.startsWith("/painel") ? voltar : `/painel/conteudo/${e.slug}`;
  redirect(`${destino}${destino.includes("?") ? "&" : "?"}apagado=1`);
}

/** Colunas que o banco não aceita vazias, mas que têm valor padrão. */
const NAO_NULOS = new Set([
  "ordem", "status", "tipo", "formato", "orientacao", "licenca_status", "criterio_conclusao", "idioma",
  "demo", "aberta", "ativa", "autorizado", "revisada", "inscricao_aberta", "destaque_home", "emite_comprovante",
  "atividades", "interesses", "publico", "pontos", "temas", "referencias",
]);

function traduzirErro(m: string, campos: Campo[] = []) {
  const nulo = m.match(/null value in column "([^"]+)"/i);
  if (nulo) return `Preencha o campo “${campos.find((c) => c.nome === nulo[1])?.rotulo ?? nulo[1]}”.`;
  if (/quizzes_um_por_curso/.test(m)) return "Este curso já tem uma prova. Abra a que já existe para mudar as perguntas.";
  if (/duplicate key|unique/i.test(m)) return "Já existe um item com esse endereço (slug) ou chave. Troque e tente de novo.";
  if (/row-level security/i.test(m)) return "Sua conta não tem permissão para isso.";
  if (/permission denied/i.test(m)) return `O banco recusou a operação (${m}). Avise o suporte técnico.`;
  if (/foreign key/i.test(m)) return "Este item está ligado a outros (ex.: aulas, inscrições). Apague ou mude esses primeiro.";
  if (/check constraint/i.test(m)) return "Algum valor está fora do permitido. Confira os campos.";
  return m;
}
