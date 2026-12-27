/** O que a pessoa escolheu receber. Tudo começa desligado. */
export type Lembretes = { devocional: boolean; devocional_hora: string; cultos: boolean; cultos_minutos: number; escalas: boolean };
export const SEM_LEMBRETES: Lembretes = { devocional: false, devocional_hora: "07:00", cultos: false, cultos_minutos: 60, escalas: false };

export const HORAS = Array.from({ length: 36 }, (_, i) => {
  const t = 5 * 60 + i * 30;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
});
export const ANTES: [minutos: number, nome: string][] = [
  [30, "30 minutos antes"],
  [60, "1 hora antes"],
  [120, "2 horas antes"],
  [1440, "1 dia antes"],
];
export const horaValida = (h: string | null) => (h && /^([01]\d|2[0-3]):[0-5]\d$/.test(h) ? h : null);
export const antesValido = (n: number) => ANTES.some(([m]) => m === n);

/** Endereço da agenda do celular com o que está ligado. */
export function caminhoAgenda(l: Lembretes, token: string | null) {
  const q = new URLSearchParams();
  if (l.devocional) q.set("d", l.devocional_hora);
  if (l.cultos) q.set("c", String(l.cultos_minutos));
  if (l.escalas && token) q.set("p", token);
  return q.size ? `/lembretes/agenda?${q}` : null;
}
