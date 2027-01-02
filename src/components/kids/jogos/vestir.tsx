"use client";

import { porLogo } from "@/lib/logo-tela";
import { chaveDaCrianca } from "@/lib/criancas-kids";
import { useState } from "react";
import { Icone } from "@/components/icone";
import { MoldeJogo, comemorar, falar, fogos, som } from "../kit";
import { comRodadas, type PropsJogo } from "./rodadas";
import { Crianca, LUGARES, Miniatura, PECAS, pecaDe, type Corpo, type Lugar, type Peca, type Vestido } from "./roupas";

type Missao = { id: string; nome: string; fala: string; fundo: string; pede: { nome: string; ids: string[] }[] };
const MISSOES: Missao[] = [
  { id: "culto", nome: "Dia de culto", fala: "Hoje é domingo! Vista a roupa para ir ao culto.", fundo: "from-amber-200 to-orange-100", pede: [{ nome: "Roupa bonita", ids: ["vestido", "camisa"] }, { nome: "Sapato", ids: ["sapato", "tenis", "sandalia"] }, { nome: "Bíblia", ids: ["biblia"] }] },
  { id: "chuva", nome: "Dia de chuva", fala: "Está chovendo! Vista a roupa de chuva.", fundo: "from-slate-400 to-sky-200", pede: [{ nome: "Capa", ids: ["capa"] }, { nome: "Botas", ids: ["botas"] }, { nome: "Guarda-chuva", ids: ["guarda-chuva"] }] },
  { id: "frio", nome: "Dia de frio", fala: "Que frio! Vista uma roupa bem quentinha.", fundo: "from-cyan-200 to-slate-100", pede: [{ nome: "Casaco", ids: ["moletom"] }, { nome: "Calça", ids: ["calca", "calca-pijama"] }, { nome: "Touca", ids: ["touca"] }, { nome: "Cachecol", ids: ["cachecol"] }] },
  { id: "dormir", nome: "Hora de dormir", fala: "Hora de dormir! Vista o pijama.", fundo: "from-indigo-800 to-indigo-400", pede: [{ nome: "Pijama", ids: ["pijama"] }, { nome: "Calça de pijama", ids: ["calca-pijama"] }, { nome: "Pantufa", ids: ["pantufa"] }, { nome: "Ursinho", ids: ["ursinho"] }] },
  { id: "davi", nome: "Davi, o pastor", fala: "Vista como Davi, o pastorzinho de ovelhas.", fundo: "from-sky-300 to-lime-200", pede: [{ nome: "Túnica", ids: ["tunica"] }, { nome: "Lenço", ids: ["lenco"] }, { nome: "Sandália", ids: ["sandalia"] }, { nome: "Cajado", ids: ["cajado"] }] },
  { id: "ester", nome: "Rainha Ester", fala: "Vista como a rainha Ester.", fundo: "from-fuchsia-300 to-amber-100", pede: [{ nome: "Roupa de rainha", ids: ["realeza"] }, { nome: "Coroa", ids: ["coroa"] }, { nome: "Colar", ids: ["colar"] }, { nome: "Sapato", ids: ["sapato", "sandalia"] }] },
  { id: "armadura", nome: "Armadura de Deus", fala: "Vista a armadura de Deus!", fundo: "from-red-300 to-amber-200", pede: [{ nome: "Capacete da salvação", ids: ["capacete"] }, { nome: "Couraça da justiça", ids: ["couraca"] }, { nome: "Cinto da verdade", ids: ["cinto"] }, { nome: "Pés prontos", ids: ["sandalia", "botas", "sapato", "tenis"] }, { nome: "Escudo da fé e espada do Espírito", ids: ["espada"] }] },
];
const LIVRE: Missao = { id: "livre", nome: "Do meu jeito", fala: "Vista do jeito que você quiser!", fundo: "from-emerald-200 to-sky-200", pede: [] };

const PELES = ["#fde0c5", "#f1c27d", "#c68642", "#8d5524", "#5c3317"];
const CABELOS = ["#1c1917", "#6b3f1d", "#b45309", "#facc15", "#dc2626"];
const TINTAS = ["#ef4444", "#f97316", "#facc15", "#16a34a", "#38bdf8", "#2563eb", "#8b5cf6", "#ec4899", "#f8fafc", "#78350f"];
const CHAVE = "kids:vestir";

const lerFeitas = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(chaveDaCrianca(CHAVE)) ?? "[]");
  } catch {
    return [];
  }
};
const guardarFeitas = (f: string[]) => {
  try {
    localStorage.setItem(chaveDaCrianca(CHAVE), JSON.stringify(f));
  } catch {
    // sem espaço no aparelho: só não lembra depois
  }
};
const tem = (v: Vestido, ids: string[]) => Object.values(v).some((x) => x && ids.includes(x.id));

function roupaSurpresa() {
  const v: Vestido = {};
  for (const l of LUGARES) {
    const op = PECAS.filter((p) => p.lugar === l.id);
    const p = op[Math.floor(Math.random() * op.length)];
    if (["extra", "cabeca", "mao"].includes(l.id) && Math.random() < 0.3) continue;
    if (l.id === "baixo" && v.cima && pecaDe(v.cima.id).inteiro) continue;
    v[l.id] = { id: p.id, cor: TINTAS[Math.floor(Math.random() * TINTAS.length)] };
  }
  return v;
}

async function guardarFoto() {
  const svg = document.getElementById("crianca-kids")!;
  const im = new Image();
  im.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg).replace("<svg", '<svg width="630" height="1050"'))}`;
  await im.decode();
  const c = document.createElement("canvas");
  c.width = 800;
  c.height = 1220;
  const x = c.getContext("2d")!;
  x.fillStyle = "#fef3c7";
  x.fillRect(0, 0, 800, 1100);
  x.drawImage(im, 85, 25);
  await porLogo(c, 1100);
  const a = document.createElement("a");
  a.href = c.toDataURL("image/png");
  a.download = "minha-roupa.png";
  a.click();
}

type PropsProvador = { missao: Missao; corpo: Corpo; setCorpo: (c: Corpo) => void; aoTerminar: () => void; voltar: () => void; proxima: () => void };

function Provador({ missao, corpo, setCorpo, aoTerminar, voltar, proxima }: PropsProvador) {
  const [veste, setVeste] = useState<Vestido>({});
  const [aba, setAba] = useState<Lugar | "corpo">("cima");
  const [pronta, setPronta] = useState(false);

  function usar(p: Peca) {
    if (pronta) return;
    som.toque();
    const v: Vestido = { ...veste };
    if (v[p.lugar]?.id === p.id) delete v[p.lugar];
    else {
      v[p.lugar] = { id: p.id, cor: p.cor };
      if (p.inteiro) delete v.baixo;
      if (p.lugar === "baixo" && v.cima && pecaDe(v.cima.id).inteiro) delete v.cima;
    }
    setVeste(v);
    if (missao.pede.length && missao.pede.every((x) => tem(v, x.ids))) {
      setPronta(true);
      aoTerminar();
      setTimeout(() => {
        comemorar();
        falar("Ficou lindo!");
      }, 400);
    } else if (missao.pede.some((x) => x.ids.includes(p.id) && tem(v, x.ids))) som.acerto();
  }
  function pintar(cor: string) {
    if (aba === "corpo") return;
    const x = veste[aba];
    if (x) setVeste({ ...veste, [aba]: { ...x, cor } });
  }

  const botaoAba = (on: boolean) => `flex min-h-16 min-w-14 flex-1 flex-col items-center justify-center rounded-2xl p-1 text-xs font-bold ${on ? "bg-roxo text-white" : "bg-stone-100 text-zinc-800"}`;
  const bola = (on: boolean) => `h-12 w-12 rounded-full border-2 border-zinc-300 ${on ? "ring-4 ring-zinc-900" : ""}`;
  const usando = aba === "corpo" ? undefined : veste[aba];

  return (
    <div className="text-zinc-900">
      <div className="mb-3 flex items-center justify-between gap-2">
        <button onClick={voltar} className="min-h-12 shrink-0 rounded-full bg-amarelo px-5 font-bold text-zinc-900">
          Outra
        </button>
        <span className="text-center text-lg font-bold">{missao.nome}</span>
        <button onClick={() => void guardarFoto()} aria-label="Guardar a foto" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-azul text-white">
          <Icone nome="camera" className="h-6 w-6" />
        </button>
      </div>

      <div className={`relative flex gap-2 rounded-3xl bg-linear-to-b p-2 ${missao.fundo}`}>
        <div className={`h-80 flex-1 sm:h-96 ${pronta ? "kids-pular" : ""}`}>
          <Crianca id="crianca-kids" corpo={corpo} veste={veste} feliz={pronta} />
        </div>
        {missao.pede.length > 0 && (
          <ul className="flex w-24 flex-col justify-center gap-2 sm:w-32" aria-label="O que falta vestir">
            {missao.pede.map((x) => {
              const ok = tem(veste, x.ids);
              return (
                <li key={x.nome} className={`relative rounded-2xl p-1 text-center text-[11px] font-bold leading-tight ${ok ? "bg-emerald-600 text-white" : "bg-white/90"}`}>
                  <Miniatura peca={pecaDe(x.ids[0])} className="mx-auto h-9 w-12" />
                  {x.nome}
                  {ok && <Icone nome="check" className="absolute -right-1 -top-1 h-6 w-6 rounded-full bg-white p-0.5 text-emerald-600" />}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {pronta ? (
        <button onClick={proxima} className="mt-4 min-h-16 w-full rounded-full bg-emerald-600 text-2xl font-bold text-white shadow-lg">
          Próxima →
        </button>
      ) : (
        <>
          <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="tablist" aria-label="O que vestir">
            {LUGARES.map((l) => (
              <button key={l.id} role="tab" aria-selected={aba === l.id} onClick={() => setAba(l.id)} className={botaoAba(aba === l.id)}>
                <Miniatura peca={pecaDe(l.modelo)} className="h-8 w-9" />
                {l.nome}
              </button>
            ))}
            <button role="tab" aria-selected={aba === "corpo"} onClick={() => setAba("corpo")} className={botaoAba(aba === "corpo")}>
              <Icone nome="sorriso" className="h-8 w-8" />
              Criança
            </button>
          </div>

          {aba === "corpo" ? (
            <div className="mt-3 space-y-3">
              <div className="flex justify-center gap-3">
                {[true, false].map((m) => (
                  <button key={String(m)} onClick={() => setCorpo({ ...corpo, menina: m })} aria-label={m ? "Menina" : "Menino"} aria-pressed={corpo.menina === m} className={`h-32 w-24 rounded-3xl bg-stone-100 p-2 ${corpo.menina === m ? "ring-4 ring-zinc-900" : ""}`}>
                    <Crianca corpo={{ ...corpo, menina: m }} veste={{}} />
                  </button>
                ))}
              </div>
              <div className="flex justify-center gap-2">
                {PELES.map((c) => (
                  <button key={c} aria-label="Cor da pele" onClick={() => setCorpo({ ...corpo, pele: c })} className={bola(corpo.pele === c)} style={{ backgroundColor: c }} />
                ))}
              </div>
              <div className="flex justify-center gap-2">
                {CABELOS.map((c) => (
                  <button key={c} aria-label="Cor do cabelo" onClick={() => setCorpo({ ...corpo, cabelo: c })} className={bola(corpo.cabelo === c)} style={{ backgroundColor: c }} />
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                {PECAS.filter((p) => p.lugar === aba).map((p) => {
                  const on = usando?.id === p.id;
                  return (
                    <button key={p.id} onClick={() => usar(p)} aria-label={p.nome} aria-pressed={on} className={`aspect-square rounded-2xl p-1.5 transition active:scale-95 ${on ? "bg-amarelo ring-4 ring-zinc-900" : "bg-stone-100"}`}>
                      <Miniatura peca={p} cor={on ? usando?.cor : undefined} className="h-full w-full" />
                    </button>
                  );
                })}
              </div>
              {usando && (
                <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
                  {TINTAS.map((c) => (
                    <button key={c} onClick={() => pintar(c)} aria-label="Mudar a cor" className={`h-11 rounded-2xl border-2 border-zinc-300 ${usando.cor === c ? "ring-4 ring-zinc-900" : ""}`} style={{ backgroundColor: c }} />
                  ))}
                </div>
              )}
            </>
          )}
          {!missao.pede.length && (
            <div className="mt-4 flex justify-center gap-2 font-bold">
              <button
                onClick={() => {
                  som.acerto();
                  setVeste(roupaSurpresa());
                }}
                className="min-h-14 rounded-full bg-amarelo px-6"
              >
                Surpresa!
              </button>
              <button
                onClick={() => {
                  som.vitoria();
                  fogos("final");
                  falar("Ficou lindo!");
                }}
                className="min-h-14 rounded-full bg-emerald-600 px-6 text-white"
              >
                Pronto!
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

const modelo = (m: Missao): Vestido =>
  Object.fromEntries((m.pede.length ? m.pede.map((x) => x.ids[0]) : ["camiseta", "saia", "tenis", "laco", "flor"]).map(pecaDe).map((p) => [p.lugar, { id: p.id, cor: p.cor }]));

function Vestir({ onReiniciar }: PropsJogo) {
  const [feitas, setFeitas] = useState(lerFeitas);
  const [missao, setMissao] = useState<Missao | null>(null);
  const [venceu, setVenceu] = useState(false);
  const [corpo, setCorpo] = useState<Corpo>({ menina: true, pele: PELES[2], cabelo: CABELOS[1] });

  function terminar() {
    if (!missao || feitas.includes(missao.id)) return;
    const novas = [...feitas, missao.id];
    setFeitas(novas);
    guardarFeitas(novas);
  }
  function proxima() {
    const falta = MISSOES.find((m) => !feitas.includes(m.id));
    setMissao(falta ?? null);
    if (!falta) {
      setVenceu(true);
      guardarFeitas([]);
    }
  }

  return (
    <MoldeJogo titulo="Hora de se Vestir" instrucao={(missao ?? LIVRE).fala} chaveInstrucao={missao?.id} venceu={venceu} mensagemVitoria="Deus te ama do jeitinho que você é!" onReiniciar={onReiniciar}>
      {missao ? (
        <Provador key={missao.id} missao={missao} corpo={corpo} setCorpo={setCorpo} aoTerminar={terminar} voltar={() => setMissao(null)} proxima={proxima} />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[...MISSOES, LIVRE].map((m) => (
            <li key={m.id}>
              <button onClick={() => setMissao(m)} className={`relative w-full rounded-3xl bg-linear-to-b p-2 font-bold text-zinc-900 shadow-md transition active:scale-95 ${m.fundo}`}>
                <span className="block h-36">
                  <Crianca corpo={corpo} veste={modelo(m)} />
                </span>
                <span className="mt-1 block rounded-full bg-white/90 px-2 py-1 text-sm leading-tight">{m.nome}</span>
                {feitas.includes(m.id) && <Icone nome="estrela" className="absolute right-2 top-2 h-8 w-8 fill-amarelo text-amarelo-escuro" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </MoldeJogo>
  );
}

export default comRodadas(Vestir);
