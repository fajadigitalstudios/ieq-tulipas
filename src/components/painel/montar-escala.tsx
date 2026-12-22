"use client";

import { useActionState, useMemo, useState } from "react";
import { Aviso } from "@/components/aviso";
import { EnviarEscala } from "@/components/painel/enviar-escala";
import { botaoForm, campo } from "@/components/ui";
import { salvarEscala, type Resposta } from "@/lib/acoes/escalas";
import { completarLinhas, LIMITE_LINHAS, type DadosEscala, type Linha } from "@/lib/escalas";

type Editavel = Linha & { email: string; pedir: boolean };
const editavel = (l: Linha): Editavel => ({ ...l, email: "", pedir: false });
const celula = "min-h-11 w-full min-w-0 rounded-lg border border-linha bg-fundo px-3 text-base focus:border-texto";

/** Tabela da escala: função e pessoa. Os nomes das funções são de quem monta. */
export function MontarEscala({ inicial, id: idInicial, grupoId, pessoas }: { inicial: DadosEscala; id: string | null; grupoId: string; pessoas: { user_id: string; nome: string }[] }) {
  const [id, setId] = useState(idInicial);
  const [cab, setCab] = useState({ titulo: inicial.titulo, data: inicial.data, hora: inicial.hora?.slice(0, 5) ?? "", observacao: inicial.observacao ?? "" });
  const [linhas, setLinhas] = useState(() => completarLinhas(inicial.linhas).map(editavel));
  const [salva, setSalva] = useState<DadosEscala | null>(idInicial ? inicial : null);
  const [foco, setFoco] = useState<number | null>(null);
  // Nome repetido não liga sozinho: aí precisa do e-mail
  const porNome = useMemo(() => {
    const m = new Map<string, string | null>();
    for (const p of pessoas) m.set(p.nome.toLocaleLowerCase("pt-BR"), m.has(p.nome.toLocaleLowerCase("pt-BR")) ? null : p.user_id);
    return m;
  }, [pessoas]);

  const [r, enviar, salvando] = useActionState(async (_: Resposta | null, f: FormData) => {
    const resposta = await salvarEscala(f);
    if ("id" in resposta) {
      setId(resposta.id);
      setLinhas(completarLinhas(resposta.linhas).map(editavel));
      setSalva({ ...cab, hora: cab.hora || null, observacao: cab.observacao || null, grupo: inicial.grupo, linhas: resposta.linhas });
      window.history.replaceState(null, "", `/painel/escalas/montar?id=${resposta.id}`);
    }
    return resposta;
  }, null);
  const mudar = (i: number, m: Partial<Editavel>) => setLinhas((ls) => ls.map((l, k) => (k === i ? { ...l, ...m } : l)));

  return (
    <>
      <form action={enviar} className="mt-6">
        <input type="hidden" name="id" value={id ?? ""} />
        <input type="hidden" name="grupo" value={grupoId} />
        <input type="hidden" name="linhas" value={JSON.stringify(linhas.map(({ funcao, nome, email, user_id }) => ({ funcao, nome, email, user_id })))} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-[2fr_1fr_1fr]">
          <label className="col-span-2 text-sm font-semibold sm:col-span-1">
            Culto ou evento
            <input name="titulo" required maxLength={120} value={cab.titulo} onChange={(e) => setCab({ ...cab, titulo: e.target.value })} className={`${campo} mt-1`} />
          </label>
          <label className="text-sm font-semibold">
            Dia
            <input name="data" type="date" required value={cab.data} onChange={(e) => setCab({ ...cab, data: e.target.value })} className={`${campo} mt-1 px-3`} />
          </label>
          <label className="text-sm font-semibold">
            Horário
            <input name="hora" type="time" value={cab.hora} onChange={(e) => setCab({ ...cab, hora: e.target.value })} className={`${campo} mt-1 px-3`} />
          </label>
        </div>

        <p className="mt-6 text-apagado">Toque no nome da função para trocar. Em Pessoa, escolha quem é do grupo ou escreva o nome de quem não tem conta no site.</p>
        <div aria-hidden className="mt-4 grid grid-cols-[2fr_3fr] gap-2 text-sm font-bold">
          <span>Função</span>
          <span>Pessoa</span>
        </div>
        <ol className="mt-1 space-y-2">
          {linhas.map((l, i) => (
            <li key={i} className="grid grid-cols-[2fr_3fr] gap-x-2 gap-y-1">
              <input aria-label={`Função da linha ${i + 1}`} maxLength={60} value={l.funcao} onChange={(e) => mudar(i, { funcao: e.target.value })} className={`${celula} font-semibold`} />
              <input
                aria-label={`Pessoa da linha ${i + 1}${l.funcao ? `, ${l.funcao}` : ""}`}
                onFocus={() => setFoco(i)}
                autoComplete="off"
                maxLength={80}
                value={l.nome}
                onChange={(e) => mudar(i, { nome: e.target.value, user_id: porNome.get(e.target.value.trim().toLocaleLowerCase("pt-BR")) ?? null })}
                className={celula}
              />
              {foco === i && !l.user_id && !l.pedir && <Sugestoes pessoas={pessoas.filter((p) => porNome.get(p.nome.toLocaleLowerCase("pt-BR")))} texto={l.nome} escolher={(p) => mudar(i, p)} />}
              {l.nome.trim() && (
                <div className="col-start-2">
                  {l.pedir ? (
                    <input type="email" autoFocus aria-label={`E-mail de ${l.nome}`} placeholder="E-mail da conta no site" maxLength={200} value={l.email} onChange={(e) => mudar(i, { email: e.target.value })} className={celula} />
                  ) : l.user_id ? (
                    <span className="block text-sm font-semibold">Vai receber o aviso</span>
                  ) : (
                    <button type="button" onClick={() => mudar(i, { pedir: true })} className="min-h-11 text-sm font-semibold underline underline-offset-4">
                      Colocar e-mail para avisar
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>
        {linhas.length < LIMITE_LINHAS && (
          <button type="button" onClick={() => setLinhas([...linhas, editavel({ funcao: "", nome: "", user_id: null })])} className="mt-3 min-h-11 rounded-full bg-suave px-5 font-bold hover:bg-linha">
            Mais uma linha
          </button>
        )}
        <label className="mt-6 block text-sm font-semibold">
          Recado para a equipe (se quiser)
          <textarea name="observacao" rows={3} maxLength={500} value={cab.observacao} onChange={(e) => setCab({ ...cab, observacao: e.target.value })} className={`${campo} mt-1`} />
        </label>
        <div className="mt-4 space-y-2">
          {r && "erro" in r && <Aviso tipo="erro">{r.erro}</Aviso>}
          {r && "id" in r && !salvando && <Aviso tipo="ok">Escala salva. Quem tem conta no site já recebeu o aviso.</Aviso>}
          {r && "id" in r && r.semConta.length > 0 && <Aviso tipo="info">Sem conta confirmada no site: {r.semConta.join(", ")}. Ficou só o nome na escala.</Aviso>}
        </div>
        <button disabled={salvando} className={`${botaoForm} mt-4 w-full sm:w-auto`}>
          {salvando ? "Salvando…" : "Salvar escala"}
        </button>
      </form>
      {salva && <EnviarEscala escala={salva} />}
    </>
  );
}

const simples = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Nomes do grupo para tocar, logo abaixo da linha. A lista do próprio navegador some em alguns celulares. */
function Sugestoes({ pessoas, texto, escolher }: { pessoas: { user_id: string; nome: string }[]; texto: string; escolher: (p: { user_id: string; nome: string }) => void }) {
  const busca = simples(texto.trim());
  const achados = pessoas.filter((p) => simples(p.nome).split(" ").some((parte) => parte.startsWith(busca)) || simples(p.nome).startsWith(busca)).slice(0, 12);
  if (!achados.length) return null;
  return (
    <ul aria-label="Pessoas do grupo" className="col-span-2 flex flex-wrap gap-2 py-1">
      {achados.map((p) => (
        <li key={p.user_id}>
          <button type="button" onClick={() => escolher({ user_id: p.user_id, nome: p.nome })} className="min-h-11 rounded-full bg-suave px-4 font-semibold hover:bg-linha">
            {p.nome}
          </button>
        </li>
      ))}
    </ul>
  );
}
