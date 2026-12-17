import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Container, campo } from "@/components/ui";
import { Icone } from "@/components/icone";
import { SeloComunidade } from "@/components/selo-comunidade";
import { CartaoEmpresa, type Empresa } from "@/components/cartao-empresa";
import { RAMOS } from "@/lib/empresas";
import { Paisagem } from "@/components/paisagem";

export const metadata: Metadata = {
  title: "Guia de empresários",
  description: "Negócios e serviços de pessoas ligadas à IEQ Tulipas, em Jundiaí.",
};

export default async function GuiaEmpresarios({ searchParams }: PageProps<"/igreja/empresarios">) {
  const sp = await searchParams;
  const filtro = typeof sp.ramo === "string" && RAMOS[sp.ramo] ? sp.ramo : null;
  const busca = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const soSelo = sp.selo === "1";

  const db = await criarClienteServidor();
  const { data } = await db
    .from("empresas")
    .select("id, nome, ramo, descricao, logo_url, bairro, cidade, whatsapp, instagram, site, selo_comunidade, destaque")
    .eq("status", "publicado")
    .order("destaque", { ascending: false })
    .order("selo_comunidade", { ascending: false })
    .order("nome");
  const todas = (data ?? []) as Empresa[];
  const termo = busca
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
  const sem = (s: string | null) => (s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const lista = todas.filter(
    (e) =>
      (!filtro || e.ramo === filtro) &&
      (!soSelo || e.selo_comunidade) &&
      (!termo || sem(e.nome).includes(termo) || sem(e.descricao).includes(termo) || sem(e.bairro).includes(termo) || sem(RAMOS[e.ramo]?.rotulo ?? "").includes(termo)),
  );
  const ramosUsados = Object.entries(RAMOS).filter(([k]) => todas.some((e) => e.ramo === k));
  const url = (extra: Record<string, string | null>) => {
    const p = new URLSearchParams();
    const v = { ramo: filtro, q: busca || null, selo: soSelo ? "1" : null, ...extra };
    for (const [k, x] of Object.entries(v)) if (x) p.set(k, x);
    const s = p.toString();
    return `/igreja/empresarios${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <header className="relative isolate overflow-hidden bg-gradient-to-br from-zinc-950 via-zinc-900 to-azul/40 text-white">
        <Paisagem arte={9} />
        <Container className="flex items-center justify-between gap-4 py-8 sm:py-14">
          <div>
            <Link href="/igreja" className="text-sm font-semibold text-white/60">
              ← Igreja
            </Link>
            <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Guia de empresários</h1>
            <p className="mt-3 max-w-xl text-white/75 sm:text-lg">Negócios e serviços da nossa gente. Contrate quem está perto e fortaleça a comunidade.</p>
          </div>
          <SeloComunidade tamanho={110} className="hidden shrink-0 text-amarelo sm:inline-block" />
        </Container>
        <div className="faixa-quadrantes h-1.5" />
      </header>

      <Container className="py-6 sm:py-10">
        <div className="flex flex-wrap items-center gap-3 rounded-3xl bg-suave p-4 text-sm">
          <SeloComunidade tamanho={48} />
          <p className="min-w-[14rem] flex-1">
            O selo <strong>“Faz parte da comunidade”</strong> é dado pela igreja a quem congrega com a gente. Negócios sem o selo também são bem-vindos.
          </p>
          <Link href="/igreja/empresarios/meu" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-texto px-5 font-semibold text-fundo">
            <Icone nome="mais" className="h-4 w-4" /> Cadastrar meu negócio
          </Link>
        </div>

        <form className="mt-6 flex gap-2" role="search">
          {filtro && <input type="hidden" name="ramo" value={filtro} />}
          {soSelo && <input type="hidden" name="selo" value="1" />}
          <label htmlFor="busca" className="sr-only">
            Buscar
          </label>
          <input id="busca" name="q" defaultValue={busca} placeholder="Buscar: bolo, eletricista, cabelo…" className={campo} />
          <button className="min-h-11 shrink-0 rounded-full bg-texto px-5 font-semibold text-fundo">Buscar</button>
        </form>

        <nav className="mt-4 flex gap-2 overflow-x-auto pb-1" aria-label="Ramos">
          <Link href={url({ ramo: null })} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${!filtro ? "bg-texto text-fundo" : "border border-linha"}`}>
            Todos
          </Link>
          <Link href={url({ selo: soSelo ? null : "1" })} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${soSelo ? "bg-vermelho text-white" : "border border-dashed border-vermelho text-vermelho"}`}>
            Com selo
          </Link>
          {ramosUsados.map(([k, r]) => (
            <Link key={k} href={url({ ramo: k })} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${filtro === k ? "bg-texto text-fundo" : "border border-linha"}`}>
              {r.rotulo}
            </Link>
          ))}
        </nav>

        {!lista.length ? (
          <div className="mt-8 rounded-3xl border border-dashed border-linha p-8 text-center">
            <p className="font-semibold">{todas.length ? "Nada encontrado com esse filtro." : "O guia está começando agora."}</p>
            <p className="mt-1 text-sm text-apagado">Tem um negócio? Cadastre e a igreja publica depois de conferir.</p>
          </div>
        ) : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lista.map((e) => (
              <li key={e.id}>
                <CartaoEmpresa e={e} />
              </li>
            ))}
          </ul>
        )}

        <p className="mt-10 text-xs text-apagado">
          A IEQ Tulipas divulga os negócios da comunidade, mas não intermedeia nem se responsabiliza pelos serviços, preços ou entregas. Combine tudo direto com o empresário.
        </p>
      </Container>
    </>
  );
}
