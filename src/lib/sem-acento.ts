/** "Oração" e "oracao" viram a mesma coisa: para buscas. */
export const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
