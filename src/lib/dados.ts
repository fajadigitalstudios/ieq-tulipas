import { cache } from "react";
import { noAr } from "@/lib/mensagens";
import { criarClienteServidor } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";

/** Leituras públicas usadas em várias páginas. O RLS já filtra o que não está publicado. */

export type ConfigIgreja = {
  nome?: string;
  nome_completo?: string;
  cidade?: string;
  endereco?: string | null;
  cep?: string | null;
  lat?: number | null;
  lng?: number | null;
  mapa_url?: string | null;
  whatsapp?: string | null;
  whatsapp_mensagem?: string | null;
  email?: string | null;
  instagram?: string | null;
  youtube?: string | null;
  spotify?: string | null;
  grupo_boas_vindas_url?: string | null;
};
export type Horario = { dia: number; hora: string; nome: string };
export type ConfigPix = { ativo: boolean; recebedor: string | null; chave: string | null; cidade: string | null; copia_e_cola: string | null };

// Página e rodapé pedem a mesma configuração: na mesma visita, vai uma vez só ao banco
const lerConfiguracao = cache(async (chave: string) => {
  const supabase = await criarClienteServidor();
  return (await supabase.from("configuracoes").select("valor, demo").eq("chave", chave).maybeSingle()).data;
});
export async function configuracao<T = Json>(chave: string): Promise<{ valor: T | null; demo: boolean }> {
  const data = await lerConfiguracao(chave);
  return { valor: (data?.valor as T) ?? null, demo: data?.demo ?? false };
}

export async function pagina(slug: string) {
  const supabase = await criarClienteServidor();
  const { data } = await supabase.from("paginas").select("*").eq("slug", slug).maybeSingle();
  return data;
}

export async function proximosEventos(limite = 6, tipo?: string) {
  const supabase = await criarClienteServidor();
  let q = supabase
    .from("eventos")
    .select("*")
    .eq("visibilidade", "publico")
    .or(noAr())
    .gte("inicio", new Date(Date.now() - 3 * 3600_000).toISOString())
    .order("inicio")
    .limit(limite);
  if (tipo) q = q.eq("tipo", tipo);
  const { data } = await q;
  return data ?? [];
}

export function linkWhatsapp(numero: string | null | undefined, mensagem?: string | null) {
  if (!numero) return null;
  const d = numero.replace(/\D/g, "");
  const n = d.length <= 11 ? `55${d}` : d;
  return `https://wa.me/${n}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ""}`;
}

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}
