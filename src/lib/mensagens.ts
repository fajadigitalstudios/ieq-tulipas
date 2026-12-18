/**
 * Filtro das mensagens no site: publicada (ou agendada que já entrou no ar).
 * A equipe enxerga rascunhos pelo banco; sem este filtro eles apareciam no site para quem está logado.
 * Use junto com .not("midia_url", "is", null): mensagem sem vídeo não aparece.
 */
export const noAr = () => `status.eq.publicado,and(status.eq.agendado,publicar_em.lte.${new Date().toISOString()})`;
