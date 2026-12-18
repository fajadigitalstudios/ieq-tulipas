import { igreja, diasSemana } from "@/config/igreja";
import type { Horario } from "@/lib/dados";

/** Dia da semana e hora atuais no fuso da igreja. */
function agoraNoFuso(agora = new Date()) {
  const partes = new Intl.DateTimeFormat("en-US", { timeZone: igreja.fuso, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(agora);
  const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(partes.find((p) => p.type === "weekday")!.value);
  const h = Number(partes.find((p) => p.type === "hour")!.value);
  const m = Number(partes.find((p) => p.type === "minute")!.value);
  return { dia, minutos: h * 60 + m };
}

/** Próximo culto a partir da grade semanal de horários. */
export function proximoCulto(horarios: Horario[] | null, agora = new Date()) {
  if (!horarios?.length) return null;
  const { dia, minutos } = agoraNoFuso(agora);
  let melhor: { h: Horario; distancia: number } | null = null;
  for (const h of horarios) {
    const [hh, mm] = h.hora.split(":").map(Number);
    let distancia = ((h.dia - dia + 7) % 7) * 1440 + (hh * 60 + mm - minutos);
    if (distancia < -90) distancia += 7 * 1440; // até 1h30 depois do início ainda conta como "agora"
    if (!melhor || distancia < melhor.distancia) melhor = { h, distancia };
  }
  if (!melhor) return null;
  const { h, distancia } = melhor;
  const quando = distancia <= 0 ? "Acontecendo agora" : distancia < 1440 && (h.dia === dia) ? "Hoje" : distancia < 2880 && h.dia === (dia + 1) % 7 ? "Amanhã" : diasSemana[h.dia];
  return { ...h, quando, aoVivo: distancia <= 0 };
}

/** O evento da agenda que corresponde ao próximo culto da grade (mesmo dia e hora, nos próximos 7 dias). */
export function eventoDoCulto<E extends { tipo: string; inicio: string }>(eventos: E[], proximo: Horario | null, agora = new Date()) {
  return eventos.find((e) => {
    const ini = new Date(e.inicio);
    if (!proximo || e.tipo !== "culto" || ini.getTime() - agora.getTime() > 7 * 86400_000) return false;
    const { dia, minutos } = agoraNoFuso(ini);
    const [h, m] = proximo.hora.split(":").map(Number);
    return dia === proximo.dia && minutos === h * 60 + m;
  });
}

export function agruparHorarios(horarios: Horario[] | null) {
  const mapa = new Map<number, Horario[]>();
  for (const h of horarios ?? []) mapa.set(h.dia, [...(mapa.get(h.dia) ?? []), h]);
  // Ordem: quarta, ..., sábado, domingo
  return [...mapa.entries()].sort((a, b) => ((a[0] + 6) % 7) - ((b[0] + 6) % 7)).map(([d, hs]) => ({ dia: diasSemana[d], horas: hs.map((h) => h.hora.replace(":", "h")) }));
}
