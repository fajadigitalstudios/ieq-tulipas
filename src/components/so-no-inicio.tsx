"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Mostra o conteúdo só na página inicial (o rodapé é o mesmo no site inteiro). */
export function SoNoInicio({ children }: { children: ReactNode }) {
  return usePathname() === "/" ? children : null;
}
