import Link from "next/link";
import { Icone } from "@/components/icone";

/** Duas formas de fazer o devocional: o do dia (igual para toda a igreja) e o personalizado (Como estou). */
export function AbasDevocional({ ativa }: { ativa: "dia" | "personalizado" }) {
  const aba = (on: boolean) => `flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold transition sm:text-base ${on ? "bg-amarelo text-zinc-900" : "text-apagado hover:text-texto"}`;
  return (
    <nav aria-label="Tipo de devocional" className="mt-5 flex gap-1 rounded-full border border-linha p-1">
      <Link href="/devocional" aria-current={ativa === "dia" ? "page" : undefined} className={aba(ativa === "dia")}>
        <Icone nome="calendario" className="h-5 w-5" /> Do dia
      </Link>
      <Link href="/devocional/como-estou" aria-current={ativa === "personalizado" ? "page" : undefined} className={aba(ativa === "personalizado")}>
        <Icone nome="coracao" className="h-5 w-5" /> Personalizado
      </Link>
    </nav>
  );
}
