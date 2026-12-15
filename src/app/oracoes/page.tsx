import type { Metadata } from "next";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { enviarOracao, marcarOramos } from "@/lib/acoes/participacao";
import { Botao, Container, botaoForm, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { dataCurta } from "@/lib/tempo";

export const metadata: Metadata = { title: "Quarto de Guerra · Pedidos de oração" };

const BOTAO: Record<string, { rotulo: string; classe: string }> = {
  nada: { rotulo: "🙏 Vou orar", classe: "border-white/30 bg-white/10 hover:bg-white/20" },
  orando: { rotulo: "🔥 Orando agora…", classe: "animate-pulse border-amber-300 bg-amber-400 text-zinc-900" },
  orei: { rotulo: "✓ Já orei", classe: "border-emerald-300 bg-emerald-500 text-white" },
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
        <Container className="relative py-14 text-center">
          <p className="text-5xl" aria-hidden>🕯️</p>
          <h1 className="mt-2 font-titulo text-6xl tracking-wide sm:text-7xl">Quarto de Guerra</h1>
          <p className="mx-auto mt-3 max-w-2xl text-lg text-white/80">
            Escolha um pedido, toque em <strong>Vou orar</strong> e, quando terminar, toque de novo para marcar <strong>Já orei</strong>. Ninguém ora sozinho aqui.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm font-semibold">
            <span className="rounded-full bg-amber-400/20 px-4 py-2 text-amber-200">🔥 {totalOrando} orando agora</span>
            <span className="rounded-full bg-emerald-400/20 px-4 py-2 text-emerald-200">✓ {totalOrei} orações feitas</span>
            <span className="rounded-full bg-white/10 px-4 py-2">📜 {pedidos?.length ?? 0} pedidos no mural</span>
          </div>
        </Container>
      </section>

      <Container className="grid gap-10 py-12 lg:grid-cols-[1fr_380px]">
        <section>
          {!pedidos?.length ? (
            <p className="rounded-3xl border border-dashed border-white/20 p-10 text-center text-white/70">Nenhum pedido no mural ainda. Seja o primeiro a pedir oração.</p>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {pedidos.map((p) => {
                const meu = estado.get(p.id) ?? "nada";
                const b = BOTAO[meu];
                return (
                  <li key={p.id} className={`flex flex-col rounded-3xl border p-5 transition ${meu === "orando" ? "border-amber-400/60 bg-amber-400/10 shadow-[0_0_40px_rgba(251,191,36,0.15)]" : "border-white/10 bg-white/5"}`}>
                    <p className="grow whitespace-pre-line leading-relaxed">{p.texto}</p>
                    <p className="mt-3 text-xs text-white/60">
                      {p.nome_exibicao} · {dataCurta(p.criado_em)}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-white/70">
                        {p.orando > 0 && <>🔥 {p.orando} orando · </>}✓ {p.oramos} {p.oramos === 1 ? "oração" : "orações"}
                      </span>
                      {usuario ? (
                        <form action={marcarOramos}>
                          <input type="hidden" name="id" value={p.id} />
                          <button className={`min-h-11 rounded-full border px-4 text-sm font-bold transition active:scale-95 ${b.classe}`}>{b.rotulo}</button>
                        </form>
                      ) : (
                        <a href="/entrar?voltar=/oracoes" className="flex min-h-11 items-center rounded-full border border-white/30 px-4 text-sm font-bold">
                          🙏 Entrar para orar
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <aside id="enviar" className="h-fit scroll-mt-24 rounded-3xl bg-white p-6 text-zinc-900 lg:sticky lg:top-24">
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
              <p className="text-xs text-zinc-500">Desmarcando o mural, só a equipe de oração lê.</p>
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
