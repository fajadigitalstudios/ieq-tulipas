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

type Evento = { tipo: string; titulo: string; inicio: string; grupo_id: string | null };

/**
 * Próximo culto da igreja. Vale o que está na agenda (assim, culto escondido no painel não é anunciado);
 * a grade semanal só entra quando a agenda não tem nenhum culto marcado.
 */
export function proximoCulto(horarios: Horario[] | null, eventos: Evento[], agora = new Date()) {
  const e = eventos
    .filter((x) => x.tipo === "culto" && !x.grupo_id && Date.parse(x.inicio) + 90 * 60_000 >= agora.getTime())
    .sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio))[0];
  if (e) {
    const inicio = new Date(e.inicio);
    const { dia, minutos } = agoraNoFuso(inicio);
    const chave = (d: Date) => Date.parse(new Intl.DateTimeFormat("en-CA", { timeZone: igreja.fuso }).format(d));
    const dias = Math.round((chave(inicio) - chave(agora)) / 86400_000);
    const aoVivo = inicio <= agora;
    const data = new Intl.DateTimeFormat("pt-BR", { timeZone: igreja.fuso, day: "2-digit", month: "2-digit" }).format(inicio);
    const quando = aoVivo ? "Acontecendo agora" : dias === 0 ? "Hoje" : dias === 1 ? "Amanhã" : dias < 7 ? diasSemana[dia] : `Dia ${data}`;
    const hora = [Math.floor(minutos / 60), minutos % 60].map((n) => String(n).padStart(2, "0")).join(":");
    return { dia, hora, nome: e.titulo, quando, aoVivo };
  }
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

/** O evento da agenda que corresponde ao próximo culto (mesmo dia e hora). */
export function eventoDoCulto<E extends Evento>(eventos: E[], proximo: Horario | null, agora = new Date()) {
  return eventos.find((e) => {
    const ini = new Date(e.inicio);
    if (!proximo || e.tipo !== "culto" || e.grupo_id || ini.getTime() + 90 * 60_000 < agora.getTime()) return false;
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
