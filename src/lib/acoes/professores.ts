"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";
import { aulaDe } from "@/config/aulas-kids";

/** Super admin nomeia ou tira o professor de uma área. O banco confere e registra no histórico. */
export async function alterarProfessorArea(f: FormData) {
  const grupo = String(f.get("grupo") ?? "");
  const base = `/painel/pessoas?q=${encodeURIComponent(String(f.get("q") ?? ""))}`;
  if (!grupo) redirect(`${base}&erro=${encodeURIComponent("Escolha a área.")}`);
  const db = await criarClienteServidor();
  const { error } = await db.rpc("definir_professor_area", { p_alvo: String(f.get("alvo")), p_area: grupo, p_conceder: f.get("conceder") === "1" });
  revalidatePath("/painel", "layout");
  redirect(`${base}&${error ? `erro=${encodeURIComponent(error.message)}` : "ok=1"}`);
}

/** Copia uma aula pronta para as atividades da área, para o professor mudar do jeito dele. A original continua igual. */
export async function copiarAulaPronta(f: FormData) {
  const a = aulaDe(String(f.get("aula") ?? ""));
  const grupo = String(f.get("grupo") ?? "");
  const volta = `/painel/professores?area=${encodeURIComponent(grupo)}`;
  if (!a) redirect(volta);
  const roteiro = [
    a.ideia,
    `**Para decorar:** ${a.versiculo}`,
    `## Chegada\n${a.chegada}`,
    `## História\n${a.historia.join("\n\n")}`,
    `## Conversa\n${a.perguntas.map((p) => `- ${p}`).join("\n")}`,
    `## Mão na massa\n${a.atividade}`,
    `## Oração\n${a.oracao}`,
    `## Recado para a família\n${a.emCasa}`,
  ].join("\n\n");
  const db = await criarClienteServidor();
  const id = crypto.randomUUID();
  const { error } = await db.from("atividades_area").insert({ id, area_id: grupo, titulo: a.titulo, passagem: a.texto, materiais: a.materiais.join("\n"), roteiro });
  if (error) redirect(`${volta}&erro=${encodeURIComponent("Não deu para copiar. Confira se você é professor desta área.")}`);
  redirect(`/painel/conteudo/atividades/${id}?voltar=${encodeURIComponent(volta)}`);
}
