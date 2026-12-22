"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { localParaIso } from "@/lib/painel";
import { TIPOS_EVENTO } from "@/lib/eventos";
import { ULTIMO_MES, datasRepetidas } from "@/lib/calendario";

const paraSlug = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50) || "evento";

function atualizar() {
  revalidatePath("/painel/calendario");
  revalidatePath("/agenda");
  revalidatePath("/");
}

/** Marca um evento (ou uma série dele) no calendário. Secretaria: fica esperando o super admin. */
export async function marcarEvento(formData: FormData) {
  const u = await usuarioAtual();
  if (!u || !(u.eSecretaria || u.eEditor)) redirect("/painel?sem_permissao=1");
  const dia = String(formData.get("dia") ?? "");
  const volta = `/painel/calendario?mes=${dia.slice(0, 7)}&dia=${dia}`;
  const titulo = String(formData.get("titulo") ?? "").trim().slice(0, 140);
  const tipo = String(formData.get("tipo") ?? "outro");
  const hora = String(formData.get("hora") ?? "");
  const horaFim = String(formData.get("hora_fim") ?? "");
  const local = String(formData.get("local") ?? "").trim().slice(0, 200) || null;
  const endereco = String(formData.get("endereco") ?? "").trim().slice(0, 300) || null;
  const descricao = String(formData.get("descricao") ?? "").trim().slice(0, 4000) || null;
  const repetir = String(formData.get("repetir") ?? "nao");
  const ate = String(formData.get("ate") ?? "") || null;
  const vis = String(formData.get("visibilidade") ?? "publico");
  const visibilidade = ["publico", "grupos", "interno"].includes(vis) ? vis : "publico";
  const gruposVisiveis = visibilidade === "grupos" ? formData.getAll("grupos_visiveis").map(String).filter((g) => /^[0-9a-f-]{36}$/.test(g)) : [];
  if (visibilidade === "grupos" && !gruposVisiveis.length) redirect(`/painel/calendario?mes=${dia.slice(0, 7)}&dia=${dia}&erro=${encodeURIComponent("Marque pelo menos um grupo que vai ver.")}`);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia) || !/^\d{2}:\d{2}$/.test(hora) || !titulo) {
    redirect(`${volta}&erro=${encodeURIComponent("Preencha o nome e o horário.")}`);
  }
  if (horaFim && !/^\d{2}:\d{2}$/.test(horaFim)) redirect(`${volta}&erro=${encodeURIComponent("Horário de término inválido.")}`);

  const limite = ate && ate.slice(0, 7) <= ULTIMO_MES ? ate : `${ULTIMO_MES}-31`;
  const datas = datasRepetidas(dia, ["semanal", "quinzenal", "mensal"].includes(repetir) ? repetir : "nao", repetir === "nao" ? null : limite);
  const base = paraSlug(titulo);
  const linhas = datas.map((d) => ({
    slug: `${base}-${d}-${crypto.randomUUID().slice(0, 4)}`,
    titulo,
    tipo: TIPOS_EVENTO[tipo] ? tipo : "outro",
    inicio: localParaIso(`${d}T${hora}`)!,
    fim: horaFim ? localParaIso(`${d}T${horaFim}`) : null,
    local,
    endereco,
    descricao,
    visibilidade,
    grupos_visiveis: gruposVisiveis,
    status: "publicado" as const,
  }));

  const db = await criarClienteServidor();
  const { error } = await db.from("eventos").insert(linhas);
  if (error) redirect(`${volta}&erro=${encodeURIComponent(`Não foi possível marcar: ${error.message}`)}`);
  atualizar();
  const precisaAprovar = !u.eEditor;
  redirect(`${volta}&ok=${precisaAprovar ? "pendente" : "marcado"}&n=${linhas.length}`);
}

/** Super admin aprova ou recusa um ou vários eventos pedidos pela secretaria (uma série inteira de uma vez). */
export async function decidirEvento(formData: FormData) {
  const u = await usuarioAtual();
  if (!u?.eAdmin) redirect("/painel?sem_permissao=1");
  const ids = formData.getAll("id").map(String).filter(Boolean).slice(0, 200);
  const aprovar = formData.get("aprovar") === "1";
  const db = await criarClienteServidor();
  for (const id of ids) await db.rpc("aprovar_evento", { p_evento: id, p_aprovar: aprovar });
  atualizar();
  const mes = String(formData.get("mes") ?? "");
  redirect(`/painel/calendario${mes ? `?mes=${mes}` : ""}`);
}

/** A estrela: este evento vira o destaque da página inicial, no lugar do anterior. O banco confere quem pode. */
export async function destacarEvento(formData: FormData) {
  const db = await criarClienteServidor();
  const dia = String(formData.get("dia") ?? "");
  const { error } = await db.rpc("destacar_evento", { p_evento: String(formData.get("id") ?? ""), p_destacar: formData.get("destacar") === "1" });
  atualizar();
  const erro = error && (["42501", "P0001"].includes(error.code) ? error.message : "Não consegui mudar o destaque. Tente de novo.");
  redirect(`/painel/calendario?mes=${dia.slice(0, 7)}&dia=${dia}${erro ? `&erro=${encodeURIComponent(erro)}` : ""}#marcar`);
}
