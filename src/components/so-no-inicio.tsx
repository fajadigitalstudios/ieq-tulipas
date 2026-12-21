"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Mostra o conteúdo só na página inicial ou, com "fora", em todas as outras (o rodapé é o mesmo no site inteiro). */
export function SoNoInicio({ children, fora = false }: { children: ReactNode; fora?: boolean }) {
  return (usePathname() === "/") !== fora ? children : null;
}
