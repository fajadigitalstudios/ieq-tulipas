"use client";

import { useState } from "react";

/** Campo de senha com botão para mostrar ou ocultar o que está sendo digitado. */
export function CampoSenha({ className, autoComplete, minLength }: { className: string; autoComplete: "current-password" | "new-password"; minLength?: number }) {
  const [visivel, setVisivel] = useState(false);
  return (
    <span className="relative mt-1 block">
      <input name="senha" type={visivel ? "text" : "password"} autoComplete={autoComplete} minLength={minLength} required className={`${className} pr-24`} />
      <button
        type="button"
        onClick={() => setVisivel((v) => !v)}
        aria-pressed={visivel}
        aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
        className="absolute inset-y-0 right-2 my-auto h-9 rounded-full px-3 text-sm font-semibold text-apagado hover:bg-suave hover:text-texto"
      >
        {visivel ? "Ocultar" : "Mostrar"}
      </button>
    </span>
  );
}
