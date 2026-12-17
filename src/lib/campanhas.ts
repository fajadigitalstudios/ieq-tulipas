import { configuracao } from "@/lib/dados";
import { CAMPANHAS_PADRAO, TEMAS_ANUAIS_PADRAO, campanhaDaData, type Campanha, type TemaAnual } from "@/conteudo/campanhas";
import { planoBiblioteca } from "@/conteudo/biblioteca";

export type ConfigCalendario = { campanhas?: Campanha[]; temas?: Record<string, TemaAnual> };

/** Campanhas e temas, com o que o painel salvou por cima dos valores padrão. */
export async function calendarioIgreja() {
  const { valor } = await configuracao<ConfigCalendario>("calendario_igreja").catch(() => ({ valor: null }));
  const salvas = new Map((valor?.campanhas ?? []).map((c) => [c.id, c]));
  const campanhas = CAMPANHAS_PADRAO.map((c) => ({ ...c, ...(salvas.get(c.id) ?? {}) }));
  const temas = { ...TEMAS_ANUAIS_PADRAO, ...(valor?.temas ?? {}) };
  return { campanhas, temas };
}

export async function campanhaDeHoje(data: string) {
  const { campanhas } = await calendarioIgreja();
  return campanhaDaData(data, campanhas, (id) => planoBiblioteca(id)?.days.length ?? 0);
}

export async function temaDoAno(data: string) {
  const { temas } = await calendarioIgreja();
  const t = temas[data.slice(0, 4)];
  return t?.titulo ? t : null;
}
