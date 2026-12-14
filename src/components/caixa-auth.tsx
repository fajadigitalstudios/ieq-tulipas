import Image from "next/image";
import type { ReactNode } from "react";
import { igreja } from "@/config/igreja";

export function CaixaAuth({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-suave px-5 py-12">
      <div className="w-full max-w-md rounded-3xl bg-fundo p-8 shadow-sm">
        <Image src={igreja.marca.simbolo} alt="" width={80} height={56} className="mx-auto h-14 w-auto" />
        <h1 className="mt-4 text-center font-titulo text-4xl tracking-wide">{titulo}</h1>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
