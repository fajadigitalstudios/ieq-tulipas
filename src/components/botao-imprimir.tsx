"use client";

export function BotaoImprimir({ rotulo = "⬇ Salvar em PDF / Imprimir" }: { rotulo?: string }) {
  return (
    <button onClick={() => window.print()} className="min-h-11 rounded-full bg-texto px-5 font-semibold text-fundo">
      {rotulo}
    </button>
  );
}
