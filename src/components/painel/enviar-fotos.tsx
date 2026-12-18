"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { reduzirImagem } from "@/lib/reduzir-imagem";
import { enviarFotos } from "@/lib/acoes/fotos";

const LOTE = 4;

/** Escolhe várias fotos, diminui cada uma no aparelho e envia em lotes pequenos. */
export function EnviarFotos({ galeriaId, jaTem, limite }: { galeriaId: string; jaTem: number; limite: number }) {
  const router = useRouter();
  const entrada = useRef<HTMLInputElement>(null);
  const [estado, setEstado] = useState<{ feitas: number; total: number } | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const restam = Math.max(0, limite - jaTem);

  const enviar = async (lista: FileList | null) => {
    if (!lista?.length) return;
    const arquivos = [...lista].slice(0, restam);
    setAviso(null);
    setEstado({ feitas: 0, total: arquivos.length });
    let enviadas = 0;
    for (let i = 0; i < arquivos.length; i += LOTE) {
      const fd = new FormData();
      fd.set("galeria_id", galeriaId);
      const medidas: [number, number][] = [];
      for (const a of arquivos.slice(i, i + LOTE)) {
        const r = await reduzirImagem(a);
        fd.append("fotos", r.arquivo);
        medidas.push([r.largura, r.altura]);
      }
      fd.set("medidas", JSON.stringify(medidas));
      const r = await enviarFotos(fd);
      enviadas += r.ok;
      setEstado({ feitas: Math.min(arquivos.length, i + LOTE), total: arquivos.length });
      if (r.erro) {
        setAviso({ tipo: "erro", texto: r.erro });
        break;
      }
    }
    setEstado(null);
    if (entrada.current) entrada.current.value = "";
    setAviso((a) => a ?? { tipo: "ok", texto: `✓ ${enviadas} ${enviadas === 1 ? "foto enviada" : "fotos enviadas"}.${lista.length > restam ? ` Só cabiam ${restam}.` : ""}` });
    router.refresh();
  };

  return (
    <div>
      <label className={`flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed p-5 text-center ${estado || !restam ? "pointer-events-none opacity-60" : "border-texto hover:bg-suave"}`}>
        <span className="text-3xl" aria-hidden>
                  </span>
        <span className="font-semibold">{estado ? `Enviando ${estado.feitas} de ${estado.total}…` : restam ? "Escolher fotos" : "Álbum cheio"}</span>
        <span className="text-xs text-apagado">{restam ? `Pode escolher várias de uma vez (cabem mais ${restam}). Tamanho ideal: 1600 px no lado maior. Elas ficam leves sozinhas.` : "Tire alguma foto para colocar outra."}</span>
        <input ref={entrada} type="file" multiple accept="image/*" className="sr-only" disabled={!!estado || !restam} onChange={(e) => enviar(e.currentTarget.files)} />
      </label>
      {estado && (
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-suave" role="progressbar" aria-valuenow={estado.feitas} aria-valuemax={estado.total}>
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(estado.feitas / estado.total) * 100}%` }} />
        </div>
      )}
      {aviso && <p className={`mt-3 rounded-xl p-3 text-sm font-semibold ${aviso.tipo === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}>{aviso.texto}</p>}
    </div>
  );
}
