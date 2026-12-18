"use client";

import { useRef, useState } from "react";
import { Icone } from "@/components/icone";
import { campo as estiloCampo } from "@/components/ui";
import { puxarInstagram } from "@/lib/acoes/instagram";
import { codigoInstagram, tituloDoPost } from "@/lib/instagram";
import { lerArtes } from "@/lib/ler-arte";
import { previaImagem } from "@/lib/previa-imagem";
import { preencherCampo } from "@/lib/preencher";
import { acharQuando, proximos } from "@/lib/quando";
import type { Descoberto } from "@/components/painel/quando";

type Entrada = HTMLInputElement | HTMLTextAreaElement;

const horaEscrita = (h: string) => (h.endsWith(":00") ? `${h.slice(0, 2)}h` : h.replace(":", "h"));

/** Cola o link do post e o formulário se preenche: arte, título, descrição, dia, hora e local. Nada é salvo até tocar em Publicar. */
export function PuxarInstagram({ nome, valor, hoje }: { nome: string; valor: string; hoje: string }) {
  const link = useRef<HTMLInputElement>(null);
  const vez = useRef(0);
  const [fase, setFase] = useState<"" | "post" | "arte">("");
  const [erro, setErro] = useState("");
  const [imagens, setImagens] = useState<string[]>([]);
  const [escolhida, setEscolhida] = useState("");
  const [veio, setVeio] = useState<string[]>([]);
  const [legendaGuardada, setLegendaGuardada] = useState("");

  const campoDe = (n: string) => link.current?.form?.elements.namedItem(n) as Entrada | null;
  /** Só preenche campo vazio: não apaga o que a pessoa escreveu. */
  const completar = (n: string, v: string) => {
    const c = campoDe(n);
    if (!c || !v || c.value.trim()) return false;
    c.value = v;
    return true;
  };
  const usarArte = (url: string) => {
    setEscolhida(url);
    preencherCampo("arte_url", url);
  };

  async function puxar(endereco: string) {
    const minha = ++vez.current;
    const atual = () => minha === vez.current && !!link.current;
    setErro("");
    setImagens([]);
    setVeio([]);
    setLegendaGuardada("");
    setFase("post");
    const r = await puxarInstagram(endereco).catch(() => ({ erro: "Não deu para buscar agora. Confira a internet e tente de novo." }) as const);
    if (!atual()) return;
    if (r.erro !== undefined) {
      setFase("");
      return setErro(r.erro);
    }

    const tem = new Set<string>();
    const marcar = (n: string, sim: boolean) => {
      if (sim) tem.add(n);
      setVeio([...tem]);
    };
    if (r.imagens.length) {
      setImagens(r.imagens);
      usarArte(r.imagens[0]);
    }
    marcar("arte", !!r.imagens.length);
    marcar("título", completar("titulo", tituloDoPost(r.legenda)));
    marcar("descrição", completar("descricao", r.descricao));
    if (r.descricao && campoDe("descricao")?.value.trim() !== r.descricao) setLegendaGuardada(r.descricao);

    // Dia e hora: primeiro a legenda; o que faltar, procura dentro da arte
    const base = r.postadoEm ?? hoje;
    const q = acharQuando(r.legenda, base);
    const data = q.data && q.data >= hoje ? q.data : undefined;
    const passou = !!q.data && q.data < hoje;
    let dias: string[] | undefined = !data && q.semana !== null ? proximos(q.semana, hoje) : undefined;
    let horas = q.horas;
    const passarQuando = () => {
      preencherCampo("inicio", { data, dias, horas, hora: horas[0] } satisfies Descoberto);
      marcar("dia", !!data);
      marcar("hora", !!horas.length);
    };
    passarQuando();

    if (r.imagens.length && !passou && (!data || !horas.length)) {
      setFase("arte");
      let horasDaArte = false;
      await lerArtes(r.imagens.map(previaImagem), (texto) => {
        if (!atual()) return true;
        const a = acharQuando(texto, base);
        // Na arte uma letra pode sair trocada: o dia vira botão para conferir, nunca entra sozinho
        if (!data && a.data && a.data >= hoje) dias = [a.data];
        else if (!data && !dias && a.semana !== null) dias = proximos(a.semana, hoje);
        if (!horas.length && a.horas.length) {
          horas = a.horas;
          horasDaArte = true;
        }
        if (/adelino\s+martins/i.test(texto)) completar("local", "IEQ Tulipas");
        passarQuando();
        return !!horas.length && (!!data || !!dias);
      }).catch(() => {});
      if (!atual()) return;
      // Dois cultos no mesmo dia: o evento guarda um horário e a descrição conta os dois
      const desc = campoDe("descricao");
      if (horasDaArte && horas.length > 1 && desc && !/hor[áa]rios?:/i.test(desc.value)) desc.value = `${desc.value.trim()}\n\nHorários: ${horas.map(horaEscrita).join(" e ")}`.trim();
    }
    setFase("");
  }

  async function tocar() {
    const i = link.current;
    if (!i) return;
    if (!i.value.trim()) {
      // Campo vazio: tenta pegar o link que a pessoa acabou de copiar
      const copiado = (await navigator.clipboard?.readText().catch(() => ""))?.trim();
      if (copiado && codigoInstagram(copiado)) i.value = copiado;
      else {
        i.focus();
        return setErro("Cole aqui o link do post.");
      }
    }
    puxar(i.value);
  }

  const falta = ["dia", "hora"].filter((x) => !veio.includes(x));

  return (
    <div className="rounded-2xl bg-roxo-claro p-4">
      <label htmlFor="campo-instagram" className="flex items-center gap-2 font-bold">
        <Icone nome="instagram" className="h-6 w-6 shrink-0" /> Já está no Instagram? Cole o link
      </label>
      <p className="mt-1 text-sm">A arte e o texto entram sozinhos. O dia e a hora também, quando dá para ler.</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          id="campo-instagram"
          ref={link}
          name={nome}
          defaultValue={valor}
          inputMode="url"
          autoComplete="off"
          placeholder="https://www.instagram.com/p/..."
          className={estiloCampo}
          onPaste={(e) => {
            const texto = e.clipboardData.getData("text").trim();
            if (!codigoInstagram(texto)) return;
            e.preventDefault();
            e.currentTarget.value = texto;
            puxar(texto);
          }}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            tocar();
          }}
        />
        <button type="button" onClick={tocar} disabled={fase === "post"} className="min-h-12 shrink-0 rounded-full bg-roxo px-6 font-semibold text-white disabled:opacity-60">
          {fase === "post" ? "Buscando…" : "Puxar"}
        </button>
      </div>

      <div role="status">
        {erro && <p className="mt-3 text-sm font-semibold text-vermelho">{erro}</p>}
        {!!veio.length && fase !== "post" && (
          <p className="mt-3 text-sm">
            <strong>Preenchido:</strong> {veio.join(", ")}.
            {fase === "arte" ? " Procurando o dia e a hora dentro da arte…" : falta.length ? ` Falta você escolher: ${falta.join(" e ")}.` : " Confira e publique."}
          </p>
        )}
      </div>

      {imagens.length > 1 && (
        <div className="mt-3">
          <p className="text-sm font-semibold">Toque na imagem que vai para o site:</p>
          <div className="-mx-1 mt-2 flex gap-2 overflow-x-auto p-1">
            {imagens.map((u, i) => (
              <button key={u} type="button" aria-label={`Usar a imagem ${i + 1}`} aria-pressed={u === escolhida} onClick={() => usarArte(u)} className={`shrink-0 overflow-hidden rounded-xl ${u === escolhida ? "ring-4 ring-roxo" : "opacity-70"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- prévia vinda do Instagram */}
                <img src={previaImagem(u)} alt="" className="h-32 w-auto" />
              </button>
            ))}
          </div>
        </div>
      )}
      {legendaGuardada && (
        <button
          type="button"
          className="mt-3 min-h-11 rounded-full border border-texto px-4 text-sm font-semibold"
          onClick={() => {
            const c = campoDe("descricao");
            if (c) c.value = legendaGuardada;
            setLegendaGuardada("");
          }}
        >
          Trocar a descrição pela legenda do post
        </button>
      )}
    </div>
  );
}
