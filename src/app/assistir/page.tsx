import type { Metadata } from "next";
import Link from "@/components/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { ESTILOS_CULTO } from "@/lib/estilos-culto";
import { filtrarMensagens, todasMensagens, type FiltroMensagens, type Mensagem } from "@/lib/mensagens";
import { AvisoDemo, Container, Vazio, TopoPagina, PASTILHA_TOPO, botaoForm, campo } from "@/components/ui";
import { dataSimples } from "@/lib/tempo";
import { Miniatura } from "@/components/miniatura-mensagem";
import { Icone, type NomeIcone } from "@/components/icone";

export const metadata: Metadata = { title: "Pregações em vídeo e mensagens bíblicas", description: "Assista às pregações da IEQ Tulipas, com os pontos principais e os versículos de cada mensagem." };

/** Com poucas mensagens o filtro só atrapalha: ele aparece a partir daqui. */
const MINIMO_FILTRO = 6;
const POR_VEZ = 48;
const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

function Filtro({ todas, f }: { todas: Mensagem[]; f: FiltroMensagens }) {
  const unicos = (l: (string | null)[]) => [...new Set(l.filter((x): x is string => !!x))];
  const grupos: [nome: keyof FiltroMensagens, rotulo: string, vazio: string, opcoes: [string, string][]][] = [
    ["estilo", "Estilo do culto", "Todos", ESTILOS_CULTO.filter(([e]) => todas.some((m) => m.estilo === e))],
    ["tema", "Tema", "Todos", unicos(todas.flatMap((m) => m.temas)).sort((a, b) => a.localeCompare(b, "pt-BR")).map((t) => [t, t])],
    ["ano", "Ano", "Todos", unicos(todas.map((m) => m.data.slice(0, 4))).map((a) => [a, a])],
    ["mes", "Mês", "Todos", MESES.map((m, i) => [String(i + 1).padStart(2, "0"), m])],
  ];
  const usado = Object.values(f).some(Boolean);
  return (
    <form action="/assistir" className="mb-8 grid grid-cols-2 gap-3 rounded-3xl rounded-br-lg bg-suave p-4 lg:grid-cols-[1.6fr_1fr_1fr_.7fr_.9fr_auto] lg:items-end">
      <label className="col-span-2 text-sm font-semibold lg:col-span-1">
        Buscar mensagem
        <input name="q" type="search" defaultValue={f.q} placeholder="Título, pastor ou versículo" className={`${campo} mt-1 font-normal`} />
      </label>
      {grupos.map(([nome, rotulo, vazio, opcoes]) => (
        <label key={nome} className="min-w-0 text-sm font-semibold">
          {rotulo}
          <select name={nome} defaultValue={f[nome]} className={`${campo} mt-1 font-normal`}>
            <option value="">{vazio}</option>
            {opcoes.map(([v, r]) => (
              <option key={v} value={v}>
                {r}
              </option>
            ))}
          </select>
        </label>
      ))}
      <div className="col-span-2 flex items-center gap-4 lg:col-span-1">
        <button className={botaoForm}>Filtrar</button>
        {usado && (
          <Link href="/assistir" className="text-sm font-semibold underline underline-offset-4">
            Limpar
          </Link>
        )}
      </div>
    </form>
  );
}

export default async function Assistir({ searchParams }: PageProps<"/assistir">) {
  const sp = await searchParams;
  const um = (v: string | string[] | undefined) => (typeof v === "string" ? v.slice(0, 80) : "");
  const f: FiltroMensagens = { q: um(sp.q), estilo: um(sp.estilo), tema: um(sp.tema), ano: um(sp.ano), mes: um(sp.mes) };
  const filtrando = Object.values(f).some(Boolean);
  const supabase = await criarClienteServidor();
  const [todas, { data: series }] = await Promise.all([todasMensagens(), supabase.from("series").select("id, slug, titulo, descricao").order("criado_em", { ascending: false })]);
  const achadas = filtrarMensagens(todas, f);
  // shortcut: mostra as 48 mais novas (o filtro acha o resto), paginar quando o filtro sozinho passar disso
  const pregacoes = achadas.slice(0, POR_VEZ);
  const destaque = filtrando ? undefined : pregacoes[0];
  const resto = filtrando ? pregacoes : pregacoes.slice(1);

  return (
    <>
      <AvisoDemo mostrar={pregacoes.some((p) => p.demo)} texto="Os vídeos entram quando a igreja indicar o canal oficial." />
      <TopoPagina titulo="Mensagens e louvores" cor="azul" icone="tela">
        <ul className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
          {(
            [
              ["/assistir/feed", "celular", "Feed vertical"],
              ["/assistir/louvores", "musica", "Playlists"],
              ["/agenda?tipo=culto", "calendario", "Próximos cultos"],
            ] as [string, NomeIcone, string][]
          ).map(([href, icone, r]) => (
            <li key={href} className="shrink-0">
              <Link href={href} className={PASTILHA_TOPO}>
                <Icone nome={icone} className="h-5 w-5" />
                {r}
              </Link>
            </li>
          ))}
        </ul>
      </TopoPagina>

      <Container className="py-6 sm:py-10">
        {(todas.length >= MINIMO_FILTRO || filtrando) && <Filtro todas={todas} f={f} />}
        {!pregacoes.length ? (
          <Vazio>{filtrando ? "Nenhuma mensagem com esse filtro." : "Nenhuma mensagem ainda."}</Vazio>
        ) : (
          <>
            {destaque && (
            <Link href={`/assistir/${destaque.slug}`} className="group grid gap-4 md:grid-cols-[1.4fr_1fr] md:items-center">
              <span className="block [&>span]:rounded-[2.25rem] [&>span]:rounded-br-lg"><Miniatura p={destaque} grande /></span>
              <span>
                <span className="font-semibold">Última mensagem</span>
                <span className="mt-1 block font-titulo text-3xl leading-none tracking-wide group-hover:underline sm:text-5xl">{destaque.titulo}</span>
                <span className="mt-2 block text-sm text-apagado">
                  {[destaque.pregador, dataSimples(destaque.data), destaque.passagem_principal].filter(Boolean).join(" · ")}
                </span>
              </span>
            </Link>
            )}

            {!filtrando && !!series?.length && (
              <section className="mt-10">
                <h2 className="font-titulo text-3xl tracking-wide">Séries</h2>
                <ul className="-mx-5 mt-3 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0">
                  {series.map((s) => (
                    <li key={s.id} className="w-64 shrink-0 snap-start rounded-3xl rounded-br-lg bg-azul p-5 text-white sm:w-auto">
                                            <span className="mt-1 block font-titulo text-3xl leading-none tracking-wide">{s.titulo}</span>
                      {s.descricao && <span className="mt-2 line-clamp-2 block text-sm">{s.descricao}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {!!resto.length && (
              <section className="mt-10">
                <h2 className="font-titulo text-3xl tracking-wide">{filtrando ? `${achadas.length} ${achadas.length === 1 ? "mensagem" : "mensagens"}` : "Mensagens anteriores"}</h2>
                <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {resto.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/assistir/${p.slug}`} className="group grid grid-cols-[42%_1fr] gap-3 sm:block">
                        <Miniatura p={p} />
                        <span className="min-w-0 sm:mt-2 sm:block">
                          <span className="line-clamp-2 block font-bold leading-snug group-hover:underline">{p.titulo}</span>
                          <span className="mt-1 block text-xs text-apagado">{[p.pregador, dataSimples(p.data)].filter(Boolean).join(" · ")}</span>
                          {p.passagem_principal && <span className="block text-xs text-apagado">{p.passagem_principal}</span>}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </Container>
    </>
  );
}
