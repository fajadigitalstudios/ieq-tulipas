"use client";

import { useState } from "react";
import { campo as estiloCampo } from "@/components/ui";
import { diaCurto, proximos, somarDias } from "@/lib/quando";
import { useAoPreencher } from "@/lib/preencher";

/** O que a leitura do post descobriu. Só `data` e `hora` entram sozinhas; `dias` viram botões para a pessoa tocar. */
export type Descoberto = { data?: string; hora?: string; dias?: string[]; horas?: string[] };

const pilula = (ativo: boolean) => `min-h-11 rounded-full border px-4 text-sm font-semibold ${ativo ? "border-texto bg-texto text-fundo" : "border-linha bg-fundo hover:border-texto"}`;

/** Dia e hora com botões prontos, para não precisar abrir o calendário do celular. */
export function Quando({ nome, rotulo, valor, obrigatorio, hoje }: { nome: string; rotulo: string; valor: string; obrigatorio?: boolean; hoje: string }) {
  const [dia, setDia] = useState(valor.slice(0, 10));
  const [hora, setHora] = useState(valor.slice(11, 16));
  const [achado, setAchado] = useState<Descoberto>({});
  useAoPreencher<Descoberto>(nome, (d) => {
    setAchado(d);
    if (d.data) setDia(d.data);
    if (d.hora) setHora(d.hora);
  });

  const amanha = somarDias(hoje, 1);
  const daArte = !!achado.dias?.length;
  const dias = daArte ? achado.dias! : [...new Set([hoje, amanha, ...proximos(0, hoje, 2)])];
  const horas = [...new Set([...(achado.horas ?? []), "08:30", "19:00", "19:30"])].slice(0, 5);
  const nomeDia = (d: string) => (daArte ? diaCurto(d) : d === hoje ? "Hoje" : d === amanha ? "Amanhã" : diaCurto(d));

  return (
    <fieldset className="rounded-2xl bg-suave p-4">
      <legend className="sr-only">{rotulo}</legend>
      <input type="hidden" name={nome} value={dia && hora ? `${dia}T${hora}` : ""} />
      <p className="text-sm font-semibold">
        Que dia?{obrigatorio && <span className="text-red-700"> *</span>}
      </p>
      {daArte && !dia && <p className="mt-1 text-sm">Confira na arte e toque na data certa:</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {dias.map((d) => (
          <button key={d} type="button" aria-pressed={d === dia} onClick={() => setDia(d)} className={pilula(d === dia)}>
            {nomeDia(d)}
          </button>
        ))}
      </div>
      <input type="date" aria-label="Dia" value={dia} required={obrigatorio} onChange={(e) => setDia(e.target.value)} className={`${estiloCampo} mt-2 sm:max-w-xs`} />
      <p className="mt-4 text-sm font-semibold">
        Que horas?{obrigatorio && <span className="text-red-700"> *</span>}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {horas.map((h) => (
          <button key={h} type="button" aria-pressed={h === hora} onClick={() => setHora(h)} className={pilula(h === hora)}>
            {h}
          </button>
        ))}
      </div>
      <input type="time" aria-label="Hora" value={hora} required={obrigatorio} onChange={(e) => setHora(e.target.value)} className={`${estiloCampo} mt-2 sm:max-w-xs`} />
    </fieldset>
  );
}
