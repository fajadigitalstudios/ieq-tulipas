import { imagemDoInstagram } from "@/lib/instagram";

/** Endereço para mostrar a imagem no painel: as do Instagram passam pelo nosso servidor. */
export const previaImagem = (url: string) => (imagemDoInstagram(url) ? `/api/painel/arte?u=${encodeURIComponent(url)}` : url);
