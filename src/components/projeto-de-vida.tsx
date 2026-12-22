"use client";

import { useEffect, useState } from "react";
import Link from "@/components/link";
import { Icone, type NomeIcone } from "@/components/icone";

const AREAS: { id: string; icone: NomeIcone; nome: string; pergunta: string; versiculo: string }[] = [
  { id: "deus", icone: "pomba", nome: "Vida com Deus", pergunta: "Como quero estar na oração, na Palavra e na igreja?", versiculo: "Buscai primeiro o Reino de Deus — Mateus 6:33" },
  { id: "familia", icone: "casa", nome: "Família", pergunta: "Que lar eu quero construir? O que quero viver com os meus?", versiculo: "Eu e a minha casa serviremos ao Senhor — Josué 24:15" },
  { id: "saude", icone: "coracao", nome: "Saúde e corpo", pergunta: "Sono, alimentação, exercício: o que vou mudar?", versiculo: "O corpo é santuário do Espírito Santo — 1 Coríntios 6:19" },
  { id: "estudos", icone: "capelo", nome: "Estudos", pergunta: "O que quero aprender? Que curso ou formação quero fazer?", versiculo: "Adquire a sabedoria, adquire o entendimento — Provérbios 4:5" },
  { id: "trabalho", icone: "maos", nome: "Trabalho e carreira", pergunta: "Onde quero estar no trabalho? Que passos vou dar?", versiculo: "Tudo o que fizerem, façam de todo o coração — Colossenses 3:23" },
  { id: "financas", icone: "chave", nome: "Finanças", pergunta: "Dívidas, reserva, dízimo, sonhos: qual é o plano?", versiculo: "Os planos do diligente tendem à abundância — Provérbios 21:5" },
  { id: "ministerio", icone: "igreja", nome: "Ministério e serviço", pergunta: "Como quero servir a Deus e às pessoas?", versiculo: "Sirvam uns aos outros com o dom que receberam — 1 Pedro 4:10" },
  { id: "amizades", icone: "pessoas", nome: "Amizades e emoções", pergunta: "Quem quero perto de mim? O que preciso curar?", versiculo: "Em todo tempo ama o amigo — Provérbios 17:17" },
];
const PRAZOS = [
  ["ano1", "Em 1 ano"],
  ["ano3", "Em 3 anos"],
  ["ano5", "Em 5 anos"],
] as const;
const CHAVE = "ieq-projeto-de-vida";

type Dados = Record<string, string>;

/** Projeto de vida: a pessoa preenche (fica salvo só no aparelho dela) e salva em PDF pela impressão. */
export function ProjetoDeVida() {
  const [d, setD] = useState<Dados>({});
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lê o rascunho guardado no aparelho uma vez
      if (salvo) setD(JSON.parse(salvo));
    } catch {}
    setPronto(true);
  }, []);
  useEffect(() => {
    if (pronto) localStorage.setItem(CHAVE, JSON.stringify(d));
  }, [d, pronto]);

  const campo = (k: string, linhas = 3, placeholder = "") => (
    <textarea
      value={d[k] ?? ""}
      onChange={(e) => setD((v) => ({ ...v, [k]: e.target.value }))}
      rows={linhas}
      placeholder={placeholder}
      className="w-full resize-y rounded-xl border border-linha bg-fundo p-3 text-[15px] leading-relaxed print:border-zinc-400 print:bg-white print:text-black"
    />
  );

  return (
    <div className="projeto-vida mx-auto max-w-3xl px-4 py-8 print:max-w-none print:p-0">
      <style>{`@media print { header, footer, nav, .sem-imprimir { display: none !important } body { background: white !important; color: black !important } .area-pv { break-inside: avoid } textarea { min-height: 5rem } }`}</style>
      <div className="sem-imprimir mb-4">
        <Link href="/downloads" className="text-sm font-semibold text-apagado">← Downloads</Link>
      </div>
      <div className="rounded-3xl bg-linear-to-br from-amarelo-claro to-fundo p-6 print:p-0">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-apagado">IEQ Tulipas</p>
        <h1 className="mt-1 font-titulo text-5xl leading-none tracking-wide">Meu projeto de vida</h1>
        <p className="mt-2 text-apagado print:text-zinc-700">“Consagre ao Senhor tudo o que você faz, e os seus planos serão bem-sucedidos.” Provérbios 16:3</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            Nome
            <input value={d.nome ?? ""} onChange={(e) => setD((v) => ({ ...v, nome: e.target.value }))} className="mt-1 w-full rounded-xl border border-linha bg-fundo p-3 font-normal print:bg-white" />
          </label>
          <label className="block text-sm font-semibold">
            Data
            <input type="date" value={d.data ?? ""} onChange={(e) => setD((v) => ({ ...v, data: e.target.value }))} className="mt-1 w-full rounded-xl border border-linha bg-fundo p-3 font-normal print:bg-white" />
          </label>
        </div>
      </div>

      <p className="sem-imprimir mt-4 rounded-xl bg-suave p-3 text-sm text-apagado">
        O que você escreve fica guardado só neste aparelho. Ninguém da igreja vê. Quando terminar, toque em “Salvar em PDF”.
      </p>

      <section className="area-pv mt-8">
        <h2 className="font-titulo text-3xl tracking-wide">Quem eu sou em Deus</h2>
        <p className="mb-2 text-sm text-apagado">Meus dons, o que me move, o que Deus já falou comigo.</p>
        {campo("identidade", 4)}
      </section>

      {AREAS.map((a, i) => (
        <section key={a.id} className="area-pv mt-8 rounded-2xl border border-linha p-4 print:border-zinc-300">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-texto text-fundo print:bg-black print:text-white">
              <Icone nome={a.icone} className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-bold leading-tight">
                {i + 1}. {a.nome}
              </h2>
              <p className="text-xs text-apagado">{a.versiculo}</p>
            </div>
          </div>
          <p className="mt-3 text-sm font-semibold">{a.pergunta}</p>
          <div className="mt-2">{campo(`${a.id}-hoje`, 2, "Como está hoje…")}</div>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {PRAZOS.map(([p, rotulo]) => (
              <label key={p} className="block text-xs font-bold uppercase tracking-widest text-apagado">
                {rotulo}
                <div className="mt-1 font-normal normal-case tracking-normal">{campo(`${a.id}-${p}`, 3)}</div>
              </label>
            ))}
          </div>
          <label className="mt-2 block text-xs font-bold uppercase tracking-widest text-apagado">
            Primeiro passo (esta semana)
            <div className="mt-1 font-normal normal-case tracking-normal">{campo(`${a.id}-passo`, 1)}</div>
          </label>
        </section>
      ))}

      <section className="area-pv mt-8">
        <h2 className="font-titulo text-3xl tracking-wide">Minha oração</h2>
        {campo("oracao", 5, "Senhor, entrego em tuas mãos…")}
      </section>

      <div className="sem-imprimir sticky bottom-4 mt-8 flex flex-wrap justify-center gap-3">
        <button onClick={() => window.print()} className="flex min-h-12 items-center gap-2 rounded-full bg-texto px-6 font-semibold text-fundo shadow-lg">
          <Icone nome="baixar" className="h-5 w-5" /> Salvar em PDF
        </button>
        <button
          onClick={() => confirm("Apagar tudo o que você escreveu neste aparelho?") && setD({})}
          className="min-h-12 rounded-full border border-linha bg-fundo px-5 text-sm font-semibold"
        >
          Começar de novo
        </button>
      </div>
    </div>
  );
}
