"use client";

import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { Selo } from "@/components/icone";
import { areaDoCaminho, TODAS_AS_AREAS } from "@/config/areas";

const CHAVE = "areas-mais-usadas";
// Enquanto a pessoa ainda não usou quatro áreas, estas completam a fileira
const PADRAO = ["/devocional", "/estudar/biblia", "/agenda", "/oracoes"];

const ler = () => {
  try {
    return localStorage.getItem(CHAVE) ?? "{}";
  } catch {
    return "{}";
  }
};
export function contagem(texto: string): Record<string, number> {
  try {
    const v = JSON.parse(texto);
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

/** Conta, só neste aparelho, em quais áreas a pessoa mais entra. Nada disso vai para o servidor. */
export function MarcarUso() {
  const area = areaDoCaminho(usePathname())?.[0];
  useEffect(() => {
    if (!area) return;
    try {
      const c = contagem(ler());
      c[area] = (Number(c[area]) || 0) + 1;
      localStorage.setItem(CHAVE, JSON.stringify(c));
    } catch {}
  }, [area]);
  return null;
}

/** As quatro áreas mais usadas, sempre em dia. */
export function MaisUsados() {
  const texto = useSyncExternalStore(() => () => {}, ler, () => "{}");
  const c = contagem(texto);
  const usadas = TODAS_AS_AREAS.filter(([h]) => c[h] > 0).sort((a, b) => c[b[0]] - c[a[0]]);
  const quatro = [...new Set([...usadas.map(([h]) => h), ...PADRAO])].slice(0, 4).map((h) => TODAS_AS_AREAS.find((a) => a[0] === h)!);
  return (
    <section>
      <h2 className="font-titulo text-3xl tracking-wide">Você mais usa</h2>
      <ul className="mt-3 grid grid-cols-4 gap-2">
        {quatro.map(([href, icone, rotulo, tom]) => (
          <li key={href}>
            <Link href={href} className="flex flex-col items-center gap-1.5 text-center text-xs font-semibold leading-tight sm:text-sm">
              <Selo nome={icone} tom={tom} />
              {rotulo}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
