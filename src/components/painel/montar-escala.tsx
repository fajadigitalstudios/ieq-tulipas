"use client";

import Link from "@/components/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { Aviso } from "@/components/aviso";
import { Icone } from "@/components/icone";
import { MateriaisEscala } from "@/components/painel/materiais-escala";
import { EnviarEscala } from "@/components/painel/enviar-escala";
import { botaoForm, campo } from "@/components/ui";
import { salvarEscala, type Resposta } from "@/lib/acoes/escalas";
import { faltando, LIMITE_LINHAS, quandoEscala, type DadosEscala, type Linha } from "@/lib/escalas";

type Pessoa = { user_id: string | null; nome: string };
/** Um período em que a pessoa não pode (sem grupo) ou outra escala em que ela já está. */
type Ocupacao = { user_id: string; de: string; ate: string; hora: string | null; grupo: string | null; escala_id: string | null };
type Editavel = Linha & { email: string };
const editavel = (l: Linha): Editavel => ({ ...l, email: "" });
const simples = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
const ficha = "min-h-12 rounded-full px-4 font-semibold";

/** Montar tocando: toca na função, toca na pessoa e a próxima função vazia já se abre. */
export function MontarEscala({ inicial, id: idInicial, grupoId, pessoas, respostas, ocupacao, copia, site }: { inicial: DadosEscala; id: string | null; grupoId: string; pessoas: Pessoa[]; respostas: Record<string, boolean>; ocupacao: Ocupacao[]; copia: { titulo: string; data: string; linhas: Linha[] } | null; site: string }) {
  const [id, setId] = useState(idInicial);
  const [cab, setCab] = useState({ titulo: inicial.titulo, data: inicial.data, hora: inicial.hora?.slice(0, 5) ?? "", observacao: inicial.observacao ?? "" });
  const [linhas, setLinhas] = useState(() => inicial.linhas.map(editavel));
  const [materiais, setMateriais] = useState(inicial.materiais);
  const [subindo, setSubindo] = useState(false);
  const [salva, setSalva] = useState<DadosEscala | null>(idInicial ? inicial : null);
  const [mudou, setMudou] = useState(false);
  const [aberta, setAberta] = useState<number | null>(null);
  const [mudarCulto, setMudarCulto] = useState(!inicial.titulo);
  const botoes = useRef<(HTMLButtonElement | null)[]>([]);
  const andou = useRef<number | null>(null);

  // Depois do toque numa pessoa, o foco segue para a função que se abriu
  useEffect(() => {
    if (andou.current === null) return;
    const b = botoes.current[andou.current];
    andou.current = null;
    b?.focus({ preventScroll: true });
    b?.scrollIntoView({ block: "center" });
  }, [aberta]);

  const [r, enviar, salvando] = useActionState(async (_: Resposta | null, f: FormData) => {
    const resposta = await salvarEscala(f);
    if ("id" in resposta) {
      setId(resposta.id);
      setLinhas(resposta.linhas.map(editavel));
      setSalva({ ...cab, hora: cab.hora || null, observacao: cab.observacao || null, grupo: inicial.grupo, linhas: resposta.linhas, materiais: resposta.materiais });
      setMateriais(resposta.materiais);
      setMudou(false);
      setAberta(null);
      window.history.replaceState(null, "", `/painel/escalas/montar?id=${resposta.id}`);
    }
    return resposta;
  }, null);

  const trocar = (novas: Editavel[]) => {
    setLinhas(novas);
    setMudou(true);
  };
  const mudar = (i: number, m: Partial<Editavel>) => trocar(linhas.map((l, k) => (k === i ? { ...l, ...m } : l)));
  const seguir = (i: number, atuais: Editavel[]) => {
    const vazia = (l: Editavel, k: number) => k !== i && !l.nome.trim();
    const depois = atuais.findIndex((l, k) => k > i && vazia(l, k));
    const proxima = depois >= 0 ? depois : atuais.findIndex(vazia);
    andou.current = proxima >= 0 ? proxima : i;
    setAberta(proxima >= 0 ? proxima : null);
  };
  const escolher = (i: number, p: Pessoa) => {
    const novas = linhas.map((l, k) => (k === i ? { ...l, nome: p.nome, user_id: p.user_id, email: "" } : l));
    trocar(novas);
    seguir(i, novas);
  };
  // Nome repetido no grupo não liga sozinho: aí precisa do toque ou do e-mail
  const contaDe = (nome: string) => {
    const iguais = pessoas.filter((p) => p.user_id && simples(p.nome) === simples(nome));
    return iguais.length === 1 ? iguais[0].user_id : null;
  };
  const falta = faltando(linhas);
  const naoPodem = [...new Set(linhas.flatMap((l) => (l.user_id && respostas[l.user_id] === false ? [l.nome] : [])))];
  // Só avisa: quem decide é o líder (dá para servir de manhã em um grupo e à noite em outro)
  const conflito = (conta: string | null) => {
    const dela = ocupacao.filter((o) => o.user_id === conta && o.de <= cab.data && cab.data <= o.ate && (!o.escala_id || o.escala_id !== id));
    if (dela.some((o) => !o.grupo)) return "não pode nesse dia";
    return dela.length ? `já serve nesse dia: ${dela.map((o) => `${o.grupo}${o.hora ? ` às ${o.hora.slice(0, 5)}` : ""}`).join(", ")}` : null;
  };
  const conflitos = [...new Map(linhas.flatMap((l) => { const c = conflito(l.user_id); return c && l.user_id && respostas[l.user_id] !== false ? [[l.user_id, `${l.nome} ${c}`] as const] : []; })).values()];
  const situacao = (conta: string) => (respostas[conta] === false ? "Não pode ir" : respostas[conta] ? "Vai" : salva?.linhas.some((l) => l.user_id === conta) ? "Ainda não respondeu" : "Recebe o aviso no site");
  const ninguem = linhas.every((l) => !l.nome.trim());

  return (
    <>
      <form action={enviar} className="mt-5">
        <input type="hidden" name="id" value={id ?? ""} />
        <input type="hidden" name="grupo" value={grupoId} />
        <input type="hidden" name="titulo" value={cab.titulo} />
        <input type="hidden" name="data" value={cab.data} />
        <input type="hidden" name="hora" value={cab.hora} />
        <input type="hidden" name="linhas" value={JSON.stringify(linhas.map(({ funcao, nome, email, user_id }) => ({ funcao, nome, email, user_id })))} />
        <input type="hidden" name="materiais" value={JSON.stringify(materiais)} />

        {mudarCulto ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-[2fr_1fr_1fr]">
            <label className="col-span-2 text-sm font-semibold sm:col-span-1">
              Culto ou evento
              <input required maxLength={120} value={cab.titulo} onChange={(e) => { setCab({ ...cab, titulo: e.target.value }); setMudou(true); }} className={`${campo} mt-1`} />
            </label>
            <label className="text-sm font-semibold">
              Dia
              <input type="date" required value={cab.data} onChange={(e) => { setCab({ ...cab, data: e.target.value }); setMudou(true); }} className={`${campo} mt-1 px-3`} />
            </label>
            <label className="text-sm font-semibold">
              Horário
              <input type="time" value={cab.hora} onChange={(e) => { setCab({ ...cab, hora: e.target.value }); setMudou(true); }} className={`${campo} mt-1 px-3`} />
            </label>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 rounded-3xl rounded-br-lg bg-areia px-5 py-3">
            <p>
              <span className="block text-lg font-bold leading-snug">{cab.titulo}</span>
              <span className="block first-letter:uppercase">{quandoEscala(cab.data, cab.hora || null)}</span>
            </p>
            <button type="button" onClick={() => setMudarCulto(true)} className="min-h-11 shrink-0 font-semibold underline underline-offset-4">
              Mudar
            </button>
          </div>
        )}

        {!id && copia && ninguem && (
          <button type="button" onClick={() => { trocar(copia.linhas.map(editavel)); setAberta(null); }} className="mt-3 flex min-h-16 w-full items-center gap-3 rounded-3xl rounded-br-lg bg-amarelo px-5 py-3 text-left text-zinc-900 transition [--icone-corte:var(--amarelo)] active:scale-[0.98]">
            <Icone nome="lista" className="h-7 w-7 shrink-0" />
            <span>
              <span className="block font-bold">Copiar a última escala</span>
              <span className="block text-sm">{copia.titulo}, {quandoEscala(copia.data, null)}</span>
            </span>
          </button>
        )}

        {!!naoPodem.length && (
          <div className="mt-4">
            <Aviso tipo="erro">{naoPodem.join(", ")} {naoPodem.length === 1 ? "não pode ir" : "não podem ir"}. Toque na função para escolher outra pessoa.</Aviso>
          </div>
        )}
        {!!conflitos.length && (
          <div className="mt-4" role="status">
            <Aviso tipo="info">{conflitos.join(". ")}. Confira antes de salvar.</Aviso>
          </div>
        )}
        <p className="mt-6 font-semibold" role="status">{falta ? `Falta escolher ${falta} ${falta === 1 ? "pessoa" : "pessoas"}. Toque na função.` : linhas.length ? "Todas as funções têm gente." : "Coloque a primeira função."}</p>
        <ol className="mt-2 space-y-2">
          {linhas.map((l, i) => {
            const nome = l.nome.trim();
            const abrir = aberta === i;
            return (
              <li key={i} className={`rounded-3xl rounded-br-lg ${abrir ? "bg-suave ring-2 ring-texto" : "bg-suave"}`}>
                <button type="button" ref={(b) => { botoes.current[i] = b; }} aria-expanded={abrir} onClick={() => setAberta(abrir ? null : i)} className="flex min-h-16 w-full items-center gap-3 px-5 py-2 text-left">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm">{l.funcao || "Função sem nome"}</span>
                    <span className={`block break-words text-lg leading-snug ${nome ? "font-bold" : "font-semibold text-apagado"}`}>{nome || "Escolher pessoa"}</span>
                    {l.user_id && <span className={`block text-sm ${l.user_id in respostas ? "font-bold" : ""}`}>{situacao(l.user_id)}</span>}
                  </span>
                  <Icone nome={nome && !(l.user_id && respostas[l.user_id] === false) ? "check" : "mais"} className="h-6 w-6 shrink-0" />
                </button>
                {abrir && (
                  <div className="space-y-4 px-5 pb-5">
                    <Pessoas conflito={conflito} pessoas={pessoas} atual={l} respostas={respostas} jaEsta={(p) => linhas.some((x, k) => k !== i && simples(x.nome) === simples(p.nome))} escolher={(p) => escolher(i, p)} />
                    <label className="block text-sm font-semibold">
                      {pessoas.length ? "Ou escreva outro nome" : "Escreva o nome"}
                      <span className="mt-1 flex gap-2">
                        <input autoComplete="off" maxLength={80} value={l.nome} onChange={(e) => mudar(i, { nome: e.target.value, user_id: contaDe(e.target.value) })} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (nome) seguir(i, linhas); } }} className={`${campo} min-w-0`} />
                        <button type="button" disabled={!nome} onClick={() => seguir(i, linhas)} className={`${ficha} shrink-0 bg-texto text-fundo disabled:opacity-50`}>
                          Pronto
                        </button>
                      </span>
                    </label>
                    <details>
                      <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold">Mais opções</summary>
                      <div className="space-y-3 pt-1">
                        <label className="block text-sm font-semibold">
                          Nome da função
                          <input maxLength={60} value={l.funcao} onChange={(e) => mudar(i, { funcao: e.target.value })} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} className={`${campo} mt-1`} />
                        </label>
                        {nome && !l.user_id && (
                          <label className="block text-sm font-semibold">
                            E-mail da conta no site, para a pessoa receber o aviso
                            <input type="email" maxLength={200} value={l.email} onChange={(e) => mudar(i, { email: e.target.value })} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} className={`${campo} mt-1`} />
                          </label>
                        )}
                        <div className="flex flex-wrap gap-2">
                          {nome && (
                            <button type="button" onClick={() => mudar(i, { nome: "", user_id: null, email: "" })} className={`${ficha} border-2 border-texto`}>
                              Tirar a pessoa
                            </button>
                          )}
                          <button type="button" onClick={() => { trocar(linhas.filter((_, k) => k !== i)); setAberta(null); }} className={`${ficha} border-2 border-texto`}>
                            Tirar esta função
                          </button>
                        </div>
                      </div>
                    </details>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        {linhas.length < LIMITE_LINHAS && <NovaFuncao usadas={[...new Set(linhas.map((l) => l.funcao).filter(Boolean))]} criar={(funcao) => { trocar([...linhas, editavel({ funcao, nome: "", user_id: null })]); andou.current = linhas.length; setAberta(linhas.length); }} />}

        <MateriaisEscala grupo={grupoId} itens={materiais} mudar={(m) => { setMateriais(m); setMudou(true); }} subindo={subindo} setSubindo={setSubindo} />

        <label className="mt-6 block text-sm font-semibold">
          Orientações para a equipe (se quiser)
          <textarea name="observacao" rows={4} maxLength={1500} placeholder="Horário do ensaio, roupa, o que levar" value={cab.observacao} onChange={(e) => { setCab({ ...cab, observacao: e.target.value }); setMudou(true); }} className={`${campo} mt-1`} />
        </label>
        <div className="mt-4 space-y-2">
          {r && "erro" in r && <Aviso tipo="erro">{r.erro}</Aviso>}
          {r && "id" in r && !salvando && !mudou && <Aviso tipo="ok">Escala salva. Quem tem conta vê o alerta ao abrir o site, e no celular se ligou os avisos.</Aviso>}
          {r && "id" in r && r.semConta.length > 0 && <Aviso tipo="info">Sem conta confirmada no site: {r.semConta.join(", ")}. Ficou só o nome na escala.</Aviso>}
        </div>
        <button disabled={salvando || subindo} className={`${botaoForm} mt-4 w-full`}>
          {subindo ? "Esperando o arquivo…" : salvando ? "Salvando…" : "Salvar escala"}
        </button>
        {salva && !mudou && (
          <Link href={`/painel/escalas?grupo=${grupoId}&mes=${cab.data.slice(0, 7)}`} className="mt-2 flex min-h-12 items-center justify-center rounded-full border-2 border-texto px-5 font-bold">
            Montar o próximo culto
          </Link>
        )}
      </form>
      {salva && id && <EnviarEscala escala={salva} link={`${site}/perfil/escalas/${id}`} />}
    </>
  );
}

/** As pessoas do grupo em fichas. Com muita gente, aparece a busca. */
function Pessoas({ conflito, pessoas, atual, respostas, jaEsta, escolher }: { conflito: (conta: string | null) => string | null; pessoas: Pessoa[]; atual: Linha; respostas: Record<string, boolean>; jaEsta: (p: Pessoa) => boolean; escolher: (p: Pessoa) => void }) {
  const [busca, setBusca] = useState("");
  if (!pessoas.length) return null;
  const achadas = pessoas.filter((p) => simples(p.nome).includes(simples(busca)));
  return (
    <div>
      {pessoas.length > 15 && <input type="search" aria-label="Procurar pessoa" placeholder="Procurar pessoa" value={busca} onChange={(e) => setBusca(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} className={`${campo} mb-3`} />}
      <ul aria-label="Pessoas do grupo" className="flex max-h-80 flex-wrap gap-2 overflow-y-auto p-0.5">
        {achadas.map((p) => {
          const esta = p.user_id ? p.user_id === atual.user_id : !atual.user_id && simples(p.nome) === simples(atual.nome);
          return (
            <li key={p.user_id ?? p.nome}>
              <button type="button" aria-pressed={esta} onClick={() => escolher(p)} className={`${ficha} text-left ${esta ? "bg-texto text-fundo" : "bg-fundo"}`}>
                {p.nome}
                {p.user_id && respostas[p.user_id] === false && <span className="font-normal"> (não pode)</span>}
                {p.user_id && respostas[p.user_id] !== false && conflito(p.user_id) && <span className="font-normal"> ({conflito(p.user_id)})</span>}
                {jaEsta(p) && <span className="font-normal"> (já está)</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {!achadas.length && <p>Ninguém com esse nome.</p>}
    </div>
  );
}

/** Repetir uma função (mais uma voz) é um toque; função nova, escreve o nome. */
function NovaFuncao({ usadas, criar }: { usadas: string[]; criar: (funcao: string) => void }) {
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState("");
  const pronta = (f: string) => {
    if (!f.trim()) return;
    criar(f.trim());
    setNome("");
    setAberto(false);
  };
  if (!aberto)
    return (
      <button type="button" onClick={() => setAberto(true)} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-texto px-5 font-bold">
        <Icone nome="mais" className="h-5 w-5" /> Mais uma função
      </button>
    );
  return (
    <div className="mt-3 space-y-3 rounded-3xl rounded-br-lg bg-suave p-5">
      {!!usadas.length && (
        <ul aria-label="Repetir uma função" className="flex flex-wrap gap-2">
          {usadas.map((f) => (
            <li key={f}>
              <button type="button" onClick={() => pronta(f)} className={`${ficha} bg-fundo`}>
                {f}
              </button>
            </li>
          ))}
        </ul>
      )}
      <label className="block text-sm font-semibold">
        {usadas.length ? "Ou escreva outra função" : "Nome da função"}
        <span className="mt-1 flex gap-2">
          <input autoComplete="off" maxLength={60} value={nome} onChange={(e) => setNome(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); pronta(nome); } }} className={`${campo} min-w-0`} />
          <button type="button" disabled={!nome.trim()} onClick={() => pronta(nome)} className={`${ficha} shrink-0 bg-texto text-fundo disabled:opacity-50`}>
            Pronto
          </button>
        </span>
      </label>
    </div>
  );
}
