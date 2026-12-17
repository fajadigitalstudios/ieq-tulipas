"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { bancoLivre, exigirEditor } from "@/lib/painel";
import { usuarioAtual } from "@/lib/auth";

const t = (f: FormData, k: string, max = 500) => {
  const v = String(f.get(k) ?? "").trim().slice(0, max);
  return v === "" ? null : v;
};

async function gravar(chave: string, valor: unknown, demo: boolean, publico = true) {
  const db = await bancoLivre();
  const u = await usuarioAtual();
  const { error } = await db.from("configuracoes").upsert({ chave, valor, demo, publico, atualizado_por: u?.id ?? null }, { onConflict: "chave" });
  revalidatePath("/", "layout");
  redirect(`/painel/configuracoes?${error ? `erro=${encodeURIComponent(error.message)}` : `salvo=${chave}`}#${chave}`);
}

export async function salvarIgreja(f: FormData) {
  await exigirEditor();
  await gravar(
    "igreja",
    {
      nome: t(f, "nome", 80),
      nome_completo: t(f, "nome_completo", 160),
      cidade: t(f, "cidade", 80),
      endereco: t(f, "endereco", 200),
      mapa_url: t(f, "mapa_url"),
      whatsapp: t(f, "whatsapp", 30),
      whatsapp_mensagem: t(f, "whatsapp_mensagem", 300),
      email: t(f, "email", 120),
      instagram: t(f, "instagram"),
      youtube: t(f, "youtube"),
      spotify: t(f, "spotify"),
      grupo_boas_vindas_url: t(f, "grupo_boas_vindas_url"),
    },
    f.get("demo") === "on",
  );
}

export async function salvarHorarios(f: FormData) {
  await exigirEditor();
  const dias = f.getAll("dia").map(String);
  const horas = f.getAll("hora").map(String);
  const nomes = f.getAll("nome").map(String);
  const lista = dias
    .map((d, i) => ({ dia: Number(d), hora: horas[i]?.trim(), nome: nomes[i]?.trim() || "Culto" }))
    .filter((h) => !Number.isNaN(h.dia) && h.hora && /^\d{2}:\d{2}$/.test(h.hora));
  await gravar("horarios", lista, f.get("demo") === "on");
}

/** Pix: só admin muda (é dinheiro). Fica registrado no histórico. */
export async function salvarPix(f: FormData) {
  const u = await usuarioAtual();
  if (!u?.eAdmin) redirect("/painel/configuracoes?erro=" + encodeURIComponent("Só administradores alteram o Pix.") + "#pix");
  const chave = t(f, "chave", 120);
  const recebedor = t(f, "recebedor", 120);
  const ativo = f.get("ativo") === "on";
  if (ativo && (!chave || !recebedor)) redirect("/painel/configuracoes?erro=" + encodeURIComponent("Para ativar o Pix, preencha recebedor e chave.") + "#pix");
  await gravar("pix", { ativo, recebedor, chave, cidade: t(f, "cidade", 80), copia_e_cola: t(f, "copia_e_cola", 600) }, f.get("demo") === "on");
}

/** Campanhas nacionais (datas de início e fim) e temas anuais da Quadrangular. */
export async function salvarCalendarioIgreja(f: FormData) {
  await exigirEditor();
  const { CAMPANHAS_PADRAO } = await import("@/conteudo/campanhas");
  const data = (k: string) => {
    const v = t(f, k, 10);
    return v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
  };
  const campanhas = CAMPANHAS_PADRAO.map((c) => ({ ...c, inicio: data(`${c.id}:inicio`), fim: data(`${c.id}:fim`), material: t(f, `${c.id}:material`, 300) ?? c.material }));
  const ruim = campanhas.find((c) => (c.inicio && !c.fim) || (!c.inicio && c.fim) || (c.inicio && c.fim && c.fim < c.inicio));
  if (ruim) redirect("/painel/configuracoes?erro=" + encodeURIComponent(`Confira as datas de ${ruim.titulo} ${ruim.edicao}: preencha início e fim, com o fim depois do início.`) + "#calendario_igreja");
  const temas = Object.fromEntries(
    ["2026", "2027", "2028"].map((a) => [a, { titulo: t(f, `tema:${a}:titulo`, 120) ?? "", versiculo: t(f, `tema:${a}:versiculo`, 60) ?? "", link: t(f, `tema:${a}:link`, 300) ?? "" }]),
  );
  await gravar("calendario_igreja", { campanhas, temas }, false);
}
