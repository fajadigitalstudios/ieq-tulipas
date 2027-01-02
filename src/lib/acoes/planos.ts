"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { lerReferencia } from "@/lib/referencia";

/** Guarda de uma vez as leituras de todos os dias. Dia sem leitura sai do plano. */
export async function salvarDiasPlano(f: FormData) {
  const u = await usuarioAtual();
  if (!u?.eEditor) redirect("/painel?sem_permissao=1");
  const plano = String(f.get("plano") ?? "");
  const volta = `/painel/conteudo/planos/${encodeURIComponent(plano)}`;
  const falhou = (m: string): never => redirect(`${volta}?erro=${encodeURIComponent(m)}`);

  let bruto: unknown;
  try {
    bruto = JSON.parse(String(f.get("dias")));
  } catch {}
  if (!Array.isArray(bruto) || bruto.length > 400) return falhou("As leituras não chegaram inteiras. Tente de novo.");
  const dias = bruto.map((d: { leituras?: unknown; reflexao?: unknown }, i) => ({
    plano_id: plano,
    dia: i + 1,
    leituras: (Array.isArray(d?.leituras) ? d.leituras : []).map(String).filter((l) => l.length <= 80),
    reflexao: String(d?.reflexao ?? "").trim().slice(0, 3000) || null,
  }));
  const ruim = dias.find((d) => d.leituras.some((l) => !lerReferencia(l)));
  if (ruim) return falhou(`Confira a leitura do dia ${ruim.dia}.`);

  const db = await criarClienteServidor();
  const cheios = dias.filter((d) => d.leituras.length);
  const vazios = dias.filter((d) => !d.leituras.length).map((d) => d.dia);
  if (cheios.length) {
    const { error } = await db.from("plano_dias").upsert(cheios, { onConflict: "plano_id,dia" });
    if (error) return falhou("Não deu para salvar agora. Tente de novo.");
  }
  if (vazios.length) {
    const { error } = await db.from("plano_dias").delete().eq("plano_id", plano).in("dia", vazios);
    if (error) return falhou("Salvei as leituras, mas não consegui tirar os dias vazios. Tente de novo.");
  }
  revalidatePath("/estudar/planos", "layout");
  redirect(`${volta}?salvo=1`);
}
