"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Icone, Selo } from "@/components/icone";
import { areaDoCaminho, TODAS_AS_AREAS } from "@/config/areas";

type Favorito = { caminho: string; titulo: string };
const SEM_ESTRELA = /^\/(painel|perfil|entrar|cadastro|convite|kids|avisos|buscar|certificado|contato\/mensagens|esqueci-senha|redefinir-senha|tocar\/repertorio)/;
// O "code-verifier" fica de quem só abriu a tela de entrar: não é conta
const temConta = () => /-auth-token(\.\d+)?=/.test(document.cookie);
// O cliente do banco só é baixado quando a pessoa tem conta e a tela precisa dele
const banco = async () => (await import("@/lib/supabase/client")).criarClienteNavegador().from("favoritos");

const guardar = async (f: Favorito) => !(await (await banco()).insert(f)).error;
const tirar = async (caminho: string) => !(await (await banco()).delete().eq("caminho", caminho)).error;

/** Estrela que guarda a página em Meus favoritos, no perfil. */
export function BotaoFavorito({ titulo, className = "" }: { titulo: string; className?: string }) {
  const caminho = usePathname();
  const router = useRouter();
  const [ligado, setLigado] = useState(false);
  const [erro, setErro] = useState(false);
  const escondido = SEM_ESTRELA.test(caminho);

  useEffect(() => {
    if (escondido || !temConta()) return;
    let vivo = true;
    void banco()
      .then((t) => t.select("caminho").eq("caminho", caminho).maybeSingle())
      .then(({ data }) => vivo && setLigado(!!data));
    return () => {
      vivo = false;
    };
  }, [caminho, escondido]);

  if (escondido) return null;
  const alternar = async () => {
    if (!temConta()) return router.push(`/entrar?voltar=${encodeURIComponent(caminho)}`);
    setErro(false);
    setLigado(!ligado);
    const ok = await (ligado ? tirar(caminho) : guardar({ caminho, titulo: titulo.slice(0, 120) })).catch(() => false);
    if (!ok) {
      setLigado(ligado);
      setErro(true);
    }
  };
  return (
    <button type="button" onClick={alternar} aria-pressed={ligado} aria-label={`${ligado ? "Tirar dos" : "Guardar nos"} meus favoritos`} className={className}>
      <Icone nome="estrela" className={`h-5 w-5 ${ligado ? "fill-amarelo text-amarelo" : ""}`} />
      <span className="hidden sm:inline">{erro ? "Não deu, tente de novo" : ligado ? "Guardado" : "Guardar"}</span>
    </button>
  );
}

/** No perfil: o que a pessoa guardou, o que ela mais usa e a lista para escolher mais. */
export function MeusFavoritos({ iniciais, children }: { iniciais: Favorito[]; children: ReactNode }) {
  const [lista, setLista] = useState(iniciais);
  const [escolhendo, setEscolhendo] = useState(false);
  const [erro, setErro] = useState(false);
  const alternar = async (f: Favorito) => {
    const antes = lista;
    const tem = lista.some((x) => x.caminho === f.caminho);
    setErro(false);
    setLista(tem ? lista.filter((x) => x.caminho !== f.caminho) : [...lista, f]);
    const ok = await (tem ? tirar(f.caminho) : guardar(f)).catch(() => false);
    if (!ok) {
      setLista(antes);
      setErro(true);
    }
  };
  return (
    <section aria-labelledby="favoritos" className="space-y-5 rounded-[2.25rem] rounded-br-lg bg-suave p-5 [--icone-corte:var(--suave)]">
      <h2 id="favoritos" className="font-titulo text-3xl tracking-wide">Meus favoritos</h2>
      {children}
      {!!lista.length && (
        <div>
          <h3 className="font-bold">Você guardou</h3>
          <ul className="mt-1">
            {lista.map((f) => {
              const area = areaDoCaminho(f.caminho);
              return (
                <li key={f.caminho} className="flex items-center gap-1 border-b border-linha">
                  <Link href={f.caminho} className="flex min-h-14 min-w-0 flex-1 items-center gap-3 font-semibold">
                    <Icone nome={area?.[1] ?? "estrela"} className="h-6 w-6" /> <span className="min-w-0">{f.titulo}</span>
                  </Link>
                  <button type="button" onClick={() => alternar(f)} aria-label={`Tirar ${f.titulo} dos favoritos`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-apagado">
                    <Icone nome="fechar" className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {erro && <p role="alert" className="font-semibold text-vermelho">Não consegui guardar agora. Tente de novo.</p>}
      <button type="button" onClick={() => setEscolhendo(!escolhendo)} aria-expanded={escolhendo} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-texto font-semibold text-fundo">
        <Icone nome={escolhendo ? "check" : "mais"} className="h-5 w-5" /> {escolhendo ? "Pronto" : "Escolher favoritos"}
      </button>
      {escolhendo && (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(calc(5.5rem*var(--escala-letra)),1fr))] gap-x-2 gap-y-4">
          {TODAS_AS_AREAS.map(([href, icone, titulo, tom]) => {
            const tem = lista.some((x) => x.caminho === href);
            return (
              <li key={href}>
                <button type="button" aria-pressed={tem} onClick={() => alternar({ caminho: href, titulo })} className="flex w-full flex-col items-center gap-1.5 text-center text-xs font-semibold leading-tight">
                  <span className="relative">
                    <Selo nome={icone} tom={tom} className={tem ? "ring-4 ring-texto" : ""} />
                    {tem && (
                      <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-texto text-fundo">
                        <Icone nome="check" className="h-4 w-4" />
                      </span>
                    )}
                  </span>
                  {titulo}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
