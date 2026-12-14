"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Esconde cabeçalho e rodapé dentro da Área Kids (a criança não sai por engano). */
export function ForaDoKids({ children }: { children: ReactNode }) {
  return usePathname().startsWith("/kids") ? null : <>{children}</>;
}
