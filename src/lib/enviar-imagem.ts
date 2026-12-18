import { bancoLivre } from "@/lib/painel";

/** Guarda no site a foto enviada pelo painel e devolve o endereço dela (o banco confere a permissão). */
export async function enviarImagem(pasta: string, arquivo: File): Promise<string> {
  const db = await bancoLivre();
  const ext = (arquivo.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const caminho = `${pasta}/${crypto.randomUUID()}.${ext}`;
  const { error } = await db.storage.from("publico").upload(caminho, arquivo, { contentType: arquivo.type, upsert: false, cacheControl: "31536000" });
  if (error) throw new Error(`Não foi possível enviar a imagem: ${error.message}`);
  return db.storage.from("publico").getPublicUrl(caminho).data.publicUrl;
}
