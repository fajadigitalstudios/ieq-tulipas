"use client";

import { useState } from "react";
import Link from "@/components/link";
import { Icone } from "@/components/icone";
import { HORAS } from "@/lib/lembretes";

export const CHAVE_LEMBRETE = "devocional-lembrete";

function linkGoogle(hora: string) {
  const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date()).replaceAll("-", "");
  const [h, m] = hora.split(":").map(Number);
  const fim = h * 60 + m + 10;
  const p = (n: number) => String(n).padStart(2, "0");
  const url = `${window.location.origin}/devocional`;
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: "Devocional do dia",
    details: `Seu momento com Deus: frase, passagem, devocional e oração.\n${url}`,
    dates: `${hoje}T${p(h)}${p(m)}00/${hoje}T${p(Math.floor(fim / 60) % 24)}${p(fim % 60)}00`,
    ctz: "America/Sao_Paulo",
    recur: "RRULE:FREQ=DAILY",
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

/** Escolher o horário e colocar o lembrete diário na agenda do celular. */
export function LembreteDevocional({ aoTerminar, escuro = false }: { aoTerminar?: () => void; escuro?: boolean }) {
  const [hora, setHora] = useState("07:00");
  const salvar = () => {
    try {
      localStorage.setItem(CHAVE_LEMBRETE, hora);
    } catch {}
    aoTerminar?.();
  };
  const botao = escuro ? "bg-white text-zinc-900" : "bg-texto text-fundo";
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-amarelo text-zinc-900">
          <Icone nome="sino" className="h-6 w-6" />
        </span>
        <div>
          <p className="font-titulo text-2xl leading-none tracking-wide">Lembrete diário</p>
          <p className={`text-sm ${escuro ? "text-white/70" : "text-apagado"}`}>Todo dia, na hora que você escolher.</p>
        </div>
      </div>
      <label className="mt-4 flex items-center gap-3 text-sm font-semibold">
        Todo dia às
        <select value={hora} onChange={(e) => setHora(e.target.value)} className="min-h-11 rounded-full border border-current/20 bg-transparent px-4 font-semibold">
          {HORAS.map((h) => (
            <option key={h} value={h} className="text-zinc-900">
              {h}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-4 grid gap-2">
        <button
          type="button"
          onClick={() => {
            window.open(linkGoogle(hora), "_blank", "noopener,noreferrer");
            salvar();
          }}
          className={`flex min-h-12 items-center justify-center rounded-full px-5 font-semibold ${botao}`}
        >
          Colocar na Agenda do Google
        </button>
        <a href={`/devocional/lembrete?hora=${hora}`} onClick={salvar} className="flex min-h-12 items-center justify-center rounded-full border border-current/25 px-5 font-semibold">
          Outra agenda (iPhone e outros)
        </a>
        <Link href="/lembretes" className="flex min-h-11 items-center justify-center font-semibold underline underline-offset-4">
          Lembrar também dos cultos
        </Link>
      </div>
    </div>
  );
}
