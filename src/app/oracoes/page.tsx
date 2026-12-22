import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { enviarOracao, marcarOramos } from "@/lib/acoes/participacao";
import { Botao, Container, botaoForm, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { Icone } from "@/components/icone";
import { dataCurta } from "@/lib/tempo";

export const metadata: Metadata = { title: "Quarto de Guerra · Pedidos de oração" };

const BOTAO: Record<string, { rotulo: string; classe: string }> = {
  nada: { rotulo: "Vou orar", classe: "border-white/30 bg-white/10 hover:bg-white/20" },
  orando: { rotulo: "Orando agora…", classe: "animate-pulse border-amarelo bg-amarelo text-texto" },
  orei: { rotulo: "✓ Já orei", classe: "border-white bg-white text-texto" },
};

export default async function Oracoes({ searchParams }: PageProps<"/oracoes">) {
  const sp = await searchParams;
  const supabase = await criarClienteServidor();
  const usuario = await usuarioAtual();
  const [{ data: pedidos }, { data: meus }] = await Promise.all([
    supabase.from("oracoes").select("id, nome_exibicao, texto, oramos, orando, criado_em").eq("status", "aprovado").eq("visibilidade", "publicacao").order("criado_em", { ascending: false }).limit(50),
    usuario ? supabase.from("oracao_oramos").select("oracao_id, estado").eq("user_id", usuario.id) : Promise.resolve({ data: [] as { oracao_id: string; estado: string }[] }),
  ]);
  const estado = new Map((meus ?? []).map((m) => [m.oracao_id, m.estado]));
  const totalOrando = (pedidos ?? []).reduce((n, p) => n + p.orando, 0);
  const totalOrei = (pedidos ?? []).reduce((n, p) => n + p.oramos, 0);

  return (
    <div className="bg-zinc-950 text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(251,191,36,0.25),transparent_60%)]" aria-hidden />
        <Container className="relative py-8 text-center sm:py-14">
          <Icone nome="pomba" className="mx-auto h-12 w-12 text-amarelo sm:h-14 sm:w-14" />
          <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Quarto de Guerra</h1>
          <p className="mx-auto mt-3 max-w-2xl text-white/80 sm:text-lg">
            Escolha um pedido, toque em <strong>Vou orar</strong> e, quando terminar, toque de novo para marcar <strong>Já orei</strong>. Ninguém ora sozinho aqui.
          </p>
          <dl className="mx-auto mt-5 grid max-w-md grid-cols-3 gap-2 text-center sm:mt-6">
            <div className="rounded-2xl bg-amarelo/15 p-3 text-amarelo">
              <dt className="flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wider"><Icone nome="chama" className="h-3.5 w-3.5" /> Orando</dt>
              <dd className="font-titulo text-3xl leading-none">{totalOrando}</dd>
            </div>
            <div className="rounded-2xl bg-white/10 p-3">
              <dt className="text-[11px] font-semibold uppercase tracking-wider">✓ Orações</dt>
              <dd className="font-titulo text-3xl leading-none">{totalOrei}</dd>
            </div>
            <div className="rounded-2xl bg-white/10 p-3">
              <dt className="text-[11px] font-semibold uppercase tracking-wider">Pedidos</dt>
              <dd className="font-titulo text-3xl leading-none">{pedidos?.length ?? 0}</dd>
            </div>
          </dl>
          <a href="#enviar" className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-amarelo px-6 font-bold text-texto hover:brightness-105 lg:hidden">
            <Icone nome="lapis" className="h-5 w-5" /> Pedir oração
          </a>
        </Container>
      </section>

      {(sp.ok || sp.erro) && (
        <Container className="pt-6 lg:hidden">
          {sp.ok ? <Aviso tipo="ok">Recebemos seu pedido. Estamos orando com você.</Aviso> : <Aviso tipo="erro">{sp.erro === "curto" ? "Escreva um pouco mais sobre o pedido." : "Não foi possível enviar."}</Aviso>}
        </Container>
      )}
      <Container className="grid gap-8 py-6 sm:py-12 lg:grid-cols-[1fr_380px] lg:gap-10">
        <section>
          {!pedidos?.length ? (
            <p className="rounded-3xl border border-dashed border-white/20 p-10 text-center text-white/70">Nenhum pedido no mural ainda. Seja o primeiro a pedir oração.</p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {pedidos.map((p) => {
                const meu = estado.get(p.id) ?? "nada";
                const b = BOTAO[meu];
                return (
                  <li key={p.id} className={`flex flex-col rounded-3xl border p-4 transition sm:p-5 ${meu === "orando" ? "border-amarelo/60 bg-amarelo/10 shadow-[0_0_40px_rgba(242,183,5,0.15)]" : "border-white/10 bg-white/5"}`}>
                    <p className="grow whitespace-pre-line leading-relaxed">{p.texto}</p>
                    <p className="mt-3 text-xs text-white/60">
                      {p.nome_exibicao} · {dataCurta(p.criado_em)}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-white/70">
                        {p.orando > 0 && <><Icone nome="chama" className="mr-0.5 inline h-3.5 w-3.5 align-[-2px] text-amarelo" />{p.orando} orando · </>}✓ {p.oramos} {p.oramos === 1 ? "oração" : "orações"}
                      </span>
                      {usuario ? (
                        <form action={marcarOramos}>
                          <input type="hidden" name="id" value={p.id} />
                          <button className={`min-h-11 rounded-full border px-4 text-sm font-bold transition active:scale-95 ${b.classe}`}>{b.rotulo}</button>
                        </form>
                      ) : (
                        <a href="/entrar?voltar=/oracoes" className="flex min-h-11 items-center rounded-full border border-white/30 px-4 text-sm font-bold">
                          Entrar para orar
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <aside id="enviar" className="h-fit scroll-mt-20 rounded-3xl bg-white p-5 text-zinc-900 sm:p-6 lg:sticky lg:top-24">
          <h2 className="font-titulo text-3xl tracking-wide">Pedir oração</h2>
          <p className="mt-1 text-sm text-zinc-600">Seu pedido passa pela equipe de intercessão antes de aparecer no mural.</p>
          {sp.ok && (
            <div className="mt-3">
              <Aviso tipo="ok">Recebemos seu pedido. Estamos orando com você.</Aviso>
            </div>
          )}
          {sp.erro && (
            <div className="mt-3">
              <Aviso tipo="erro">{sp.erro === "curto" ? "Escreva um pouco mais sobre o pedido." : "Não foi possível enviar."}</Aviso>
            </div>
          )}
          {usuario ? (
            <form action={enviarOracao} className="mt-4 space-y-3">
              <textarea name="texto" required minLength={5} maxLength={2000} rows={5} className={campo} placeholder="Pelo que podemos orar?" aria-label="Seu pedido" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="publico" defaultChecked /> Pode aparecer no Quarto de Guerra (depois de aprovado)
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="anonimo" /> Mostrar sem meu nome
              </label>
              <p className="text-xs text-zinc-500">Desmarcando o mural, só a equipe de oração lê. Se for por outra pessoa, peça a permissão dela antes de contar algo de saúde ou da família.</p>
              <button className={`${botaoForm} w-full`}>Enviar pedido</button>
            </form>
          ) : (
            <div className="mt-4">
              <p className="mb-3 text-zinc-600">Entre para enviar seu pedido com segurança.</p>
              <Botao href="/entrar?voltar=/oracoes">Entrar</Botao>
            </div>
          )}
        </aside>
      </Container>
    </div>
  );
}
