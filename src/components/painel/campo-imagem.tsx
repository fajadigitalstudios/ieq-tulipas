"use client";

import { useRef, useState } from "react";
import { Icone } from "@/components/icone";
import { campo as estiloCampo } from "@/components/ui";
import { previaImagem } from "@/lib/previa-imagem";
import { useAoPreencher } from "@/lib/preencher";
import { reduzirImagem } from "@/lib/reduzir-imagem";

/** Foto do painel: toca no quadro, escolhe e já vê como ficou. A foto é diminuída no aparelho antes de enviar. */
export function CampoImagem({ nome, rotulo, valor, tamanho, ajuda, obrigatorio }: { nome: string; rotulo: string; valor: string; tamanho?: string; ajuda?: string; obrigatorio?: boolean }) {
  const arquivo = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState(valor);
  const [local, setLocal] = useState<string | null>(null);
  const [preparando, setPreparando] = useState(false);
  const semArquivo = () => {
    if (arquivo.current) arquivo.current.value = "";
    setLocal(null);
  };
  useAoPreencher<string>(nome, (v) => {
    semArquivo();
    setLink(v);
  });
  const mostra = local ?? (link ? previaImagem(link) : null);

  return (
    <div>
      <span className="mb-1 block text-sm font-semibold">
        {rotulo}
        {obrigatorio && <span className="text-red-700"> *</span>}
      </span>
      <label className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed border-linha p-3 focus-within:border-texto hover:border-texto ${mostra ? "" : "min-h-24 justify-center"}`}>
        {mostra ? (
          // eslint-disable-next-line @next/next/no-img-element -- prévia local ou de endereço livre
          <img src={mostra} alt="" className="max-h-44 w-28 shrink-0 rounded-xl bg-suave object-contain" />
        ) : (
          <Icone nome="camera" className="h-7 w-7 shrink-0" />
        )}
        <span>
          <span className="block font-semibold">{preparando ? "Preparando a foto…" : mostra ? "Trocar a imagem" : "Escolher a imagem"}</span>
          {tamanho && <span className="block text-xs text-apagado">Ideal: {tamanho}</span>}
        </span>
        <input
          ref={arquivo}
          type="file"
          name={`${nome}__arquivo`}
          accept="image/jpeg,image/png,image/webp,image/avif,image/heic"
          className="sr-only"
          onChange={async (e) => {
            const input = e.currentTarget;
            const original = input.files?.[0];
            if (!original) return setLocal(null);
            setPreparando(true);
            const { arquivo: leve } = await reduzirImagem(original);
            if (leve !== original) {
              const dt = new DataTransfer();
              dt.items.add(leve);
              input.files = dt.files;
            }
            setLocal(URL.createObjectURL(leve));
            setPreparando(false);
          }}
        />
      </label>
      {mostra && (
        <button
          type="button"
          className="mt-1 min-h-10 text-sm font-semibold underline underline-offset-4"
          onClick={() => {
            semArquivo();
            setLink("");
          }}
        >
          Tirar a imagem
        </button>
      )}
      <details className="mt-1 text-sm text-apagado">
        <summary className="cursor-pointer py-1">Usar o link de uma imagem</summary>
        <input name={nome} value={link} onChange={(e) => setLink(e.target.value)} aria-label={`Link: ${rotulo}`} inputMode="url" placeholder="https://..." className={`${estiloCampo} mt-1`} />
      </details>
      {ajuda && <span className="mt-1 block text-xs text-apagado">{ajuda}</span>}
    </div>
  );
}
