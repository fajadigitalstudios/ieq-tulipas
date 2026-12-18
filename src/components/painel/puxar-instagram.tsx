"use client";

import { useRef, useState, useTransition } from "react";
import { Icone } from "@/components/icone";
import { campo as estiloCampo } from "@/components/ui";
import { puxarInstagram } from "@/lib/acoes/instagram";

type Entrada = HTMLInputElement | HTMLTextAreaElement;

/** Cola o link do post: preenche a arte, a descrição e (se estiver vazio) o título do formulário. Nada é salvo até tocar em Salvar. */
export function PuxarInstagram({ nome, valor }: { nome: string; valor: string }) {
  const link = useRef<HTMLInputElement>(null);
  const [buscando, iniciar] = useTransition();
  const [aviso, setAviso] = useState<{ erro?: string; arte?: string | null; textoGuardado?: string; texto?: boolean } | null>(null);

  const campoDe = (n: string) => link.current?.form?.elements.namedItem(n) as Entrada | null;
  const preencher = (n: string, v: string) => {
    const c = campoDe(n);
    if (c) c.value = v;
  };

  const puxar = () =>
    iniciar(async () => {
      setAviso(null);
      const r = await puxarInstagram(link.current?.value ?? "").catch(() => ({ erro: "Não deu para buscar agora. Confira a internet e tente de novo." }) as const);
      if (r.erro !== undefined) return setAviso({ erro: r.erro });
      if (r.arte) {
        preencher("arte_url", r.arte);
        preencher("arte_url__arquivo", "");
      }
      if (r.titulo && !campoDe("titulo")?.value.trim()) preencher("titulo", r.titulo);
      // Não apaga um texto que a pessoa já escreveu
      const jaTem = !!campoDe("descricao")?.value.trim();
      if (r.descricao && !jaTem) preencher("descricao", r.descricao);
      setAviso({ arte: r.arte, texto: !!r.descricao && !jaTem, textoGuardado: jaTem ? r.descricao : undefined });
    });

  return (
    <div className="rounded-2xl border-2 border-roxo bg-roxo-claro p-4">
      <label className="block font-semibold">
        <span className="flex items-center gap-2">
          <Icone nome="instagram" className="h-5 w-5" /> Já postou no Instagram? Cole o link do post
        </span>
        <input
          ref={link}
          name={nome}
          defaultValue={valor}
          inputMode="url"
          placeholder="https://www.instagram.com/p/..."
          className={`${estiloCampo} mt-2 font-normal`}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            puxar();
          }}
        />
      </label>
      <button type="button" onClick={puxar} disabled={buscando} className="mt-3 min-h-12 w-full rounded-full bg-roxo px-5 font-semibold text-fundo disabled:opacity-60 sm:w-auto">
        {buscando ? "Buscando no Instagram…" : "Puxar a arte e a descrição"}
      </button>
      <div role="status">
        {aviso?.erro && <p className="mt-3 text-sm font-semibold text-vermelho">{aviso.erro}</p>}
        {aviso && !aviso.erro && (
          <div className="mt-3 flex items-start gap-3 text-sm">
            {aviso.arte && (
              // eslint-disable-next-line @next/next/no-img-element -- prévia da arte que acabou de chegar
              <img src={aviso.arte} alt="Arte puxada do Instagram" className="w-28 shrink-0 rounded-xl" />
            )}
            <div className="space-y-2">
              <p className="font-semibold">{aviso.arte ? "Arte pronta." : "A arte não veio: envie no campo abaixo."}</p>
              {aviso.texto && <p>A descrição foi preenchida.</p>}
              {aviso.textoGuardado && (
                <button
                  type="button"
                  className="min-h-11 rounded-full border border-texto px-4 font-semibold"
                  onClick={() => {
                    preencher("descricao", aviso.textoGuardado!);
                    setAviso({ ...aviso, textoGuardado: undefined, texto: true });
                  }}
                >
                  Trocar a descrição pela legenda
                </button>
              )}
              <p>Confira os textos, escolha o dia e a hora e toque em Criar ou Salvar.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
