import { semAcento } from "@/lib/sem-acento";
import { criarClienteServidor } from "@/lib/supabase/server";

/**
 * Filtro das mensagens no site: publicada (ou agendada que já entrou no ar).
 * A equipe enxerga rascunhos pelo banco; sem este filtro eles apareciam no site para quem está logado.
 * Use junto com .not("midia_url", "is", null): mensagem sem vídeo não aparece.
 */
export const noAr = () => `status.eq.publicado,and(status.eq.agendado,publicar_em.lte.${new Date().toISOString()})`;

export type Mensagem = Awaited<ReturnType<typeof todasMensagens>>[number];

/** Todas as mensagens no ar, da mais nova para a mais antiga. Os vídeos do canal entram sozinhos pelo banco (migração mensagens_youtube). */
export async function todasMensagens() {
  const db = await criarClienteServidor();
  const { data } = await db.from("pregacoes").select("slug, titulo, pregador, data, passagem_principal, temas, estilo, demo, capa_url, midia_id, midia_provedor, duracao_seg").or(noAr()).not("midia_url", "is", null).order("data", { ascending: false });
  return data ?? [];
}

export type FiltroMensagens = { q: string; estilo: string; tema: string; ano: string; mes: string };

export function filtrarMensagens(lista: Mensagem[], f: FiltroMensagens) {
  const palavras = semAcento(f.q).split(/\s+/).filter(Boolean);
  return lista.filter((m) => {
    const texto = semAcento([m.titulo, m.pregador, m.passagem_principal, ...m.temas].filter(Boolean).join(" "));
    return (
      palavras.every((p) => texto.includes(p)) &&
      (!f.estilo || m.estilo === f.estilo) &&
      (!f.tema || m.temas.some((t) => semAcento(t) === semAcento(f.tema))) &&
      (!f.ano || m.data.slice(0, 4) === f.ano) &&
      (!f.mes || m.data.slice(5, 7) === f.mes)
    );
  });
}
