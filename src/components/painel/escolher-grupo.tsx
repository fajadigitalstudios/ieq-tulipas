"use client";

import { useRouter } from "next/navigation";
import { campo } from "@/components/ui";

/** Trocar de grupo na escala: escolheu, abriu. */
export function EscolherGrupo({ grupos, atual, mes }: { grupos: { id: string; nome: string }[]; atual: string; mes: string }) {
  const router = useRouter();
  return (
    <label className="mt-4 block text-sm font-semibold">
      Grupo
      <select key={atual} defaultValue={atual} onChange={(e) => router.push(`/painel/escalas?grupo=${e.target.value}&mes=${mes}`)} className={`${campo} mt-1`}>
        {grupos.map((x) => (
          <option key={x.id} value={x.id}>
            {x.nome}
          </option>
        ))}
      </select>
    </label>
  );
}
