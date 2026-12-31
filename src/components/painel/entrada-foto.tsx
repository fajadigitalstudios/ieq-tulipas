"use client";

import { useState } from "react";
import { reduzirImagem } from "@/lib/reduzir-imagem";

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

/** Campo de arquivo que diminui a foto no aparelho antes de enviar (o formulário recebe a versão leve). */
export function EntradaFoto({ nome, lado }: { nome: string; lado?: number }) {
  const [info, setInfo] = useState<{ previa: string; antes: number; depois: number } | null>(null);
  const [trabalhando, setTrabalhando] = useState(false);

  return (
    <div>
      <input
        type="file"
        name={nome}
        accept="image/jpeg,image/png,image/webp,image/avif,image/heic"
        className="mt-1 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-texto file:px-4 file:py-2 file:font-semibold file:text-fundo"
        onChange={async (e) => {
          const input = e.currentTarget;
          const original = input.files?.[0];
          if (!original) return setInfo(null);
          setTrabalhando(true);
          const { arquivo } = await reduzirImagem(original, lado);
          if (arquivo !== original) {
            const dt = new DataTransfer();
            dt.items.add(arquivo);
            input.files = dt.files;
          }
          setInfo({ previa: URL.createObjectURL(arquivo), antes: original.size, depois: arquivo.size });
          setTrabalhando(false);
        }}
      />
      {trabalhando && <p className="mt-2 text-sm text-apagado">Preparando a foto…</p>}
      {info && !trabalhando && (
        <div className="mt-3 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- prévia local (blob:) */}
          <img src={info.previa} alt="" className="h-20 w-20 rounded-lg border border-linha object-cover" />
          <p className="text-sm text-apagado">
            ✓ Foto pronta: {kb(info.depois)}
            {info.depois < info.antes && <span className="block text-xs">(era {kb(info.antes)}, ficou mais leve para o site)</span>}
          </p>
        </div>
      )}
    </div>
  );
}
