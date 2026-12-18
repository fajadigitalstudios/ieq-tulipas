import Image from "next/image";
import { AREAS_TRILHA } from "@/lib/trilhas";
import Link from "next/link";
import { igreja } from "@/config/igreja";
import { configuracao, linkWhatsapp, proximosEventos, type ConfigIgreja, type Horario } from "@/lib/dados";
import { proximoCulto, agruparHorarios, eventoDoCulto } from "@/lib/horarios";
import { criarClienteServidor } from "@/lib/supabase/server";
import { noAr } from "@/lib/mensagens";
import { AvisoDemo, Botao, Container } from "@/components/ui";
import { ItemEvento } from "@/components/item-evento";
import { Miniatura } from "@/components/miniatura-mensagem";
import { PastorRotativo } from "@/components/pastor-rotativo";
import { dataSimples } from "@/lib/tempo";
import { Icone, Selo, type NomeIcone } from "@/components/icone";
import { MapaChegada } from "@/components/mapa-chegada";
import { SeloComunidade } from "@/components/selo-comunidade";
import { corDoGrupo, iconeDoGrupo } from "@/lib/grupos";
import { capaPlaylist, maisClicadas, paraMidia, playlistsDa, resumoPlaylist, textoSobre } from "@/lib/playlists";
import { TocarPlaylist } from "@/components/clique-playlist";
import { GruposAbas } from "@/components/grupos-abas";
import { hojeIgreja } from "@/lib/devocional";
import { devocionalDaData } from "@/lib/devocional-dia";
import { AtalhosInicio } from "@/components/atalhos-inicio";
import { COLUNAS_RESUMO, type NoticiaResumo } from "@/lib/noticias";
import { LinhaNoticia, Manchete } from "@/components/blog/cartoes";


const iconeCurso: Record<string, NomeIcone> = { saude: "calice", ingles: "globo", frances: "globo", criatividade: "lapis", financas: "estrela" };
const comFeira = (dia: string) => (/^(Segunda|Terça|Quarta|Quinta|Sexta)$/.test(dia) ? `${dia}-feira` : dia);

/** Título de seção com etiqueta pequena e link "ver tudo". */
function Cabeca({ etiqueta, titulo, href, rotulo }: { etiqueta: string; titulo: string; href?: string; rotulo?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 sm:mb-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-apagado">{etiqueta}</p>
        <h2 className="mt-1 font-titulo text-4xl leading-none tracking-wide sm:text-5xl">{titulo}</h2>
      </div>
      {href && (
        <Link href={href} className="shrink-0 rounded-full border border-linha px-3 py-1.5 text-sm font-semibold hover:border-texto">
          {rotulo ?? "Ver tudo"} →
        </Link>
      )}
    </div>
  );
}

export default async function Inicio() {
  const supabase = await criarClienteServidor();
  const [{ valor: cfg, demo }, { valor: horarios }, eventos, { data: pregacoes }, { data: noticias }, { data: pedidos }, { data: testemunho }, { data: cursosLivres }, { data: grupos }, devocionalHoje] = await Promise.all([
    configuracao<ConfigIgreja>("igreja"),
    configuracao<Horario[]>("horarios"),
    proximosEventos(4),
    supabase.from("pregacoes").select("slug, titulo, pregador, data, capa_url, midia_id, midia_provedor, duracao_seg").or(noAr()).not("midia_url", "is", null).order("data", { ascending: false }).limit(4),
    supabase.from("noticias").select(COLUNAS_RESUMO).eq("status", "publicado").order("destaque", { ascending: false }).order("publicado_em", { ascending: false }).limit(4),
    supabase.from("oracoes").select("id, texto, nome_exibicao, orando, oramos").eq("status", "aprovado").eq("visibilidade", "publicacao").order("criado_em", { ascending: false }).limit(20),
    supabase.from("testemunhos").select("titulo, texto, nome_exibicao").eq("status", "aprovado").order("criado_em", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("cursos").select("slug, titulo, carga_horaria_min, categoria_comunidade").not("fonte_nome", "is", null).order("ordem"),
    supabase.from("grupos").select("slug, nome, tipo, cor, icone, proposito").in("tipo", ["grupo_missionario", "ministerio"]).order("ordem"),
    devocionalDaData(hojeIgreja()),
  ]);
  // Mais clicada em destaque; as outras ficam na fileira para escolher
  const listas = maisClicadas((await playlistsDa("louvor")).filter((p) => p.playlist_itens.length));
  const playlistTopo = listas[0];
  const outrasPlaylists = listas.slice(1);
  const missionarios = (grupos ?? []).filter((g) => g.tipo === "grupo_missionario");
  const ministerios = (grupos ?? []).filter((g) => g.tipo === "ministerio");
  const orandoAgora = (pedidos ?? []).reduce((n, p) => n + p.orando, 0);

  const proximo = proximoCulto(horarios);
  const cultoNaAgenda = eventoDoCulto(eventos, proximo);
  const grade = agruparHorarios(horarios);
  const whatsapp = linkWhatsapp(cfg?.whatsapp, cfg?.whatsapp_mensagem);

  return (
    <>
      <AvisoDemo mostrar={demo} texto="Endereço, contatos e textos aguardam validação da igreja." />

      {/* Abertura: boas-vindas com o pastor em destaque */}
      <section className="relative overflow-hidden bg-texto text-fundo">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(251,191,36,0.18),transparent_60%)]" aria-hidden />
        <Image src={igreja.marca.oficialBranco} alt="" width={1000} height={383} className="pointer-events-none absolute -right-24 top-6 hidden h-auto w-[44rem] opacity-[0.05] md:block" aria-hidden />
        <Container className="relative grid gap-x-8 pt-7 md:grid-cols-[1.15fr_1fr] md:grid-rows-[auto_1fr] md:pt-16">
          <div className="md:col-start-1 md:row-start-1">
            <Image src={igreja.marca.oficialBranco} alt={igreja.nome} width={1000} height={383} className="h-12 w-auto sm:h-16" priority />
            <p className="mt-5 text-sm font-bold uppercase tracking-[0.25em] text-zinc-400">{igreja.cidade}</p>
            <h1 className="mt-2 font-titulo text-[3.4rem] leading-[0.9] tracking-wide sm:text-8xl">
              Bem-vindo
              <br />à<span className="notranslate" translate="no"> {igreja.sigla}</span>
            </h1>
            <p className="mt-4 max-w-md text-zinc-300 sm:mt-5 sm:text-lg">{igreja.slogan} Venha como você está.</p>
          </div>

          <PastorRotativo
            fotos={igreja.pastor.fotos}
            nome={igreja.pastor.nome}
            funcao={igreja.pastor.funcao}
            className="mt-2 h-[22rem] md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:h-[36rem] md:self-end"
          />

          <div className="pb-8 md:col-start-1 md:row-start-2 md:pb-16">
            {proximo && (
              <a href={cultoNaAgenda ? `/agenda/${cultoNaAgenda.slug}` : "#visita"} className="mt-4 flex items-center gap-4 rounded-2xl bg-amarelo p-4 text-texto transition hover:-translate-y-0.5 sm:max-w-md md:mt-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-texto text-amarelo" aria-hidden>
                  <Icone nome="igreja" className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold uppercase tracking-widest">{proximo.aoVivo ? "● Acontecendo agora" : "Próximo culto"}</span>
                  <span className="block font-titulo text-3xl leading-none tracking-wide">
                    {proximo.aoVivo ? proximo.nome : `${proximo.quando} · ${proximo.hora.replace(":", "h")}`}
                  </span>
                  {!proximo.aoVivo && <span className="block truncate text-sm">{proximo.nome}</span>}
                </span>
                <span className="text-2xl" aria-hidden>
                  ›
                </span>
              </a>
            )}

            <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-6 sm:flex sm:flex-wrap sm:gap-3">
              <Botao href="#visita" variante="claro" className="px-3">
                Planejar visita
              </Botao>
              <Botao href="/sou-novo" className="border-2 border-fundo bg-transparent px-3 text-fundo hover:bg-fundo hover:text-texto">
                Sou novo aqui
              </Botao>
            </div>
          </div>
        </Container>
        <div className="faixa-quadrantes h-1.5" />
      </section>

      {/* Acesso rápido: tudo o que o site oferece, à mão */}
      <nav aria-label="Acesso rápido" className="border-b border-linha">
        <Container className="py-5 sm:py-6">
          <AtalhosInicio />
        </Container>
      </nav>

      {/* Mensagens: só as que têm vídeo. Com uma só, ela aparece grande */}
      {!!pregacoes?.length && (
        <section className="faixa py-8 sm:py-12">
          <Container>
            <div className="mb-4 flex items-end justify-between gap-4 sm:mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-amarelo-escuro">Assistir</p>
                <h2 className="mt-1 font-titulo text-4xl leading-none tracking-wide sm:text-5xl">{pregacoes.length > 1 ? "Últimas mensagens" : "Última mensagem"}</h2>
              </div>
              <Link href="/assistir" className="shrink-0 rounded-full border border-linha px-3 py-1.5 text-sm font-semibold hover:border-texto">
                Todas →
              </Link>
            </div>
            <ul className={pregacoes.length > 1 ? "-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4" : "max-w-2xl"}>
              {pregacoes.map((p) => (
                <li key={p.slug} className={pregacoes.length > 1 ? "w-64 shrink-0 snap-start sm:w-auto" : ""}>
                  <Link href={`/assistir/${p.slug}`} className="group block">
                    <Miniatura p={p} />
                    <span className="mt-2 line-clamp-2 block font-bold leading-snug group-hover:underline">{p.titulo}</span>
                    <span className="block text-sm text-apagado">{[p.pregador, dataSimples(p.data)].filter(Boolean).join(" · ")}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* Playlists de louvores: a mais clicada em destaque e as outras para escolher (como em Últimas mensagens) */}
      {playlistTopo && (
        <section className="faixa py-8 sm:py-12">
          <Container>
            <div className="mb-4 flex items-end justify-between gap-4 sm:mb-6">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.25em] text-amarelo-escuro">
                  <Icone nome="musica" className="h-4 w-4" /> Ouça agora
                </p>
                <h2 className="mt-1 font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Playlists de louvores</h2>
              </div>
              <Link href="/assistir/louvores" className="shrink-0 rounded-full border border-linha px-3 py-1.5 text-sm font-semibold hover:border-texto">
                Todas →
              </Link>
            </div>

            {/* Destaque: a playlist mais clicada */}
            <div
              className={`flex items-center gap-4 overflow-hidden rounded-3xl p-4 shadow-xl sm:gap-8 sm:p-7 ${textoSobre(playlistTopo.cor_fundo ?? "#7f1d1d") === "escuro" ? "text-zinc-900" : "text-white"}`}
              style={{ background: `linear-gradient(100deg, ${playlistTopo.cor_fundo ?? "#7f1d1d"} 0%, color-mix(in srgb, ${playlistTopo.cor_fundo ?? "#7f1d1d"} 45%, #ffffff) 100%)` }}
            >
              <Link href={`/assistir/playlists/${playlistTopo.slug}`} className="block w-32 shrink-0 overflow-hidden rounded-xl shadow-[0_10px_40px_rgba(0,0,0,.6)] transition hover:scale-[1.03] sm:w-52">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={capaPlaylist(playlistTopo) ?? ""} alt={`Capa da playlist ${playlistTopo.titulo}`} className="aspect-square w-full object-cover" />
              </Link>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] opacity-70 sm:text-xs">{listas.length > 1 ? "Mais ouvida" : "Em destaque"}</p>
                <Link href={`/assistir/playlists/${playlistTopo.slug}`} className="mt-1 block font-titulo text-4xl leading-[0.9] tracking-wide hover:underline sm:text-7xl">
                  {playlistTopo.titulo}
                </Link>
                <p className="mt-1.5 line-clamp-1 text-sm opacity-75 sm:text-base">{[playlistTopo.curador && `Curadoria de ${playlistTopo.curador}`, resumoPlaylist(playlistTopo)].filter(Boolean).join(" · ")}</p>
                <TocarPlaylist slug={playlistTopo.slug} lista={playlistTopo.playlist_itens.map(paraMidia)} rotulo={`Tocar ${playlistTopo.titulo}`} className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-full bg-zinc-900 px-5 font-bold text-white shadow-xl transition hover:scale-105 active:scale-95 sm:mt-5 sm:px-7 sm:text-lg">
                  <Icone nome="play" className="h-5 w-5" /> Tocar
                </TocarPlaylist>
              </div>
            </div>

            {/* As outras playlists, para escolher */}
            {outrasPlaylists.length > 0 && (
            <ul className="-mx-5 mt-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-6">
              {outrasPlaylists.map((p) => (
                <li key={p.slug} className="w-36 shrink-0 snap-start sm:w-auto">
                  <Link href={`/assistir/playlists/${p.slug}`} className="group block">
                    <span className="block overflow-hidden rounded-xl bg-suave shadow-lg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={capaPlaylist(p) ?? ""} alt="" loading="lazy" className="aspect-square w-full object-cover transition group-hover:scale-105" />
                    </span>
                    <span className="mt-2 line-clamp-2 block font-bold leading-snug group-hover:underline">{p.titulo}</span>
                    <span className="block text-sm text-apagado">{p.curador ? `De ${p.curador}` : resumoPlaylist(p)}</span>
                  </Link>
                </li>
              ))}
              <li className="w-36 shrink-0 snap-start sm:w-auto">
                <Link href="/assistir/louvores" className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-linha p-3 text-center text-sm font-semibold text-apagado transition hover:border-texto hover:text-texto">
                  <Icone nome="musica" className="h-8 w-8 text-amarelo-escuro" />
                  Ver todas as playlists
                </Link>
              </li>
            </ul>
            )}
          </Container>
        </section>
      )}

      {/* Conheça a igreja: pastores em destaque, história, doutrina e valores */}
      <section className="faixa py-8 sm:py-12">
        <Container>
          <div className="mb-4 sm:mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amarelo-escuro">Quem somos</p>
            <h2 className="mt-1 font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Conheça a nossa igreja</h2>
          </div>
          <div className="grid gap-3 sm:gap-5 lg:grid-cols-[1.4fr_1fr]">
            <Link href="/igreja/pastores" className="group relative flex flex-col overflow-hidden sm:flex-row sm:items-end rounded-3xl bg-linear-to-br from-amarelo-escuro/50 via-zinc-900 to-black ring-1 ring-white/10">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(242,183,5,0.45),transparent_60%)]" aria-hidden />
              <div className="relative z-10 flex-1 p-5 pb-0 sm:self-center sm:p-8">
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-amarelo">Nossos pastores</p>
                <p className="notranslate mt-2 font-titulo text-4xl leading-[0.95] tracking-wide text-white sm:text-6xl" translate="no">
                  {igreja.pastor.casal}
                </p>
                <p className="mt-2 max-w-xs text-sm text-white/75 sm:text-base">Conheça a história, o chamado e a caminhada de quem cuida da nossa família.</p>
                <span className="mt-4 inline-flex min-h-11 items-center rounded-full bg-amarelo px-5 text-sm font-bold text-zinc-900 transition group-hover:scale-105 sm:text-base">
                  Ler a história dos pastores →
                </span>
              </div>
              <Image
                src={igreja.pastor.fotoCasal.src}
                alt={igreja.pastor.casal}
                width={igreja.pastor.fotoCasal.w}
                height={igreja.pastor.fotoCasal.h}
                sizes="(min-width: 1024px) 320px, 45vw"
                className="relative mx-auto -mt-2 w-[78%] max-w-72 shrink-0 drop-shadow sm:mx-0 sm:mt-0 sm:w-[42%] sm:self-end-[0_10px_30px_rgba(0,0,0,0.6)] transition group-hover:scale-[1.03]"
              />
            </Link>
            <ul className="grid grid-cols-3 gap-3 lg:grid-cols-1">
              {(
                [
                  ["/igreja/historia", "marcador", "Nossa história", "Do bairro ao mundo", "bg-roxo"],
                  ["/igreja/doutrina", "cruz", "O que cremos", "Evangelho Quadrangular", "bg-vermelho"],
                  ["/igreja/valores", "coracao", "Nossos valores", "O que nos guia", "bg-azul"],
                ] as [string, NomeIcone, string, string, string][]
              ).map(([href, icone, titulo, texto, cor]) => (
                <li key={href}>
                  <Link href={href} className={`flex h-full flex-col gap-2 rounded-2xl p-3 text-white transition hover:-translate-y-0.5 sm:p-5 lg:flex-row lg:items-center lg:gap-4 ${cor}`}>
                    <Icone nome={icone} className="h-7 w-7 shrink-0 sm:h-9 sm:w-9" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-titulo text-xl leading-none tracking-wide sm:text-3xl">{titulo}</span>
                      <span className="mt-1 hidden text-sm text-white/80 sm:block">{texto}</span>
                    </span>
                    <span className="hidden text-2xl lg:block" aria-hidden>›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Agenda */}
      {!!eventos.length && (
        <section className="faixa py-8 sm:py-12">
          <Container>
            <Cabeca etiqueta="Agenda" titulo="O que vem por aí" href="/agenda" />
            <ul className="grid gap-2 md:grid-cols-2 md:gap-3">
              {eventos.map((e) => (
                <li key={e.id}>
                  <ItemEvento e={e} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* Grupos e ministérios: cada um com sua cor e ícone */}
      {!!(missionarios.length || ministerios.length) && (
        <section className="faixa py-8 sm:py-12">
          <Container>
            <Cabeca etiqueta="Faça parte" titulo="Grupos e ministérios" href="/igreja/grupos" rotulo="Todos" />
            <GruposAbas
              abas={[
                { id: "missionarios", titulo: "Grupos missionários", texto: "grupos por idade e fase da vida", icone: "pessoas", cor: "bg-vermelho text-white", grupos: missionarios },
                { id: "ministerios", titulo: "Ministérios", texto: "ministérios para servir", icone: "maos", cor: "bg-azul text-white", grupos: ministerios },
              ]
                .filter((a) => a.grupos.length)
                .map((a) => ({
                  ...a,
                  icone: a.icone as NomeIcone,
                  grupos: a.grupos.map((g) => ({ slug: g.slug, nome: g.nome, proposito: g.proposito, classe: corDoGrupo(g).forte, icone: iconeDoGrupo(g) })),
                }))}
            />
            <Link href="/igreja/empresarios" className="mt-6 flex items-center gap-4 rounded-3xl border border-linha p-4 transition hover:border-texto sm:p-5">
              <SeloComunidade tamanho={56} />
              <span className="min-w-0 flex-1">
                <span className="block font-titulo text-3xl leading-none tracking-wide">Guia de empresários</span>
                <span className="text-sm text-apagado">Negócios e serviços da nossa comunidade</span>
              </span>
              <span className="text-2xl" aria-hidden>›</span>
            </Link>
          </Container>
        </section>
      )}

      {/* Vida com Deus: oração, devocional e testemunhos em destaque */}
      <section className="faixa py-8 sm:py-14">
        <Container>
          <Cabeca etiqueta="Vida com Deus" titulo="Ore, medite e compartilhe" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            <Link href="/oracoes" className="group relative col-span-2 flex flex-col overflow-hidden rounded-3xl bg-black p-5 text-white ring-1 ring-white/10 sm:p-7 lg:col-span-1 lg:row-span-2 lg:min-h-80">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(251,191,36,0.3),transparent_65%)]" aria-hidden />
              <span className="relative flex items-center justify-between">
                <Icone nome="pomba" className="h-10 w-10 text-amarelo sm:h-12 sm:w-12" />
                {orandoAgora > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amarelo px-3 py-1 text-sm font-semibold text-texto">
                    <Icone nome="chama" className="h-4 w-4" /> {orandoAgora} orando agora
                  </span>
                )}
              </span>
              <p className="relative mt-2 font-titulo text-4xl leading-none tracking-wide sm:mt-3 sm:text-5xl">Quarto de Guerra</p>
              <p className="relative mt-2 text-white/80">Peça oração e ore pelos pedidos da igreja.</p>
              {!!pedidos?.length && (
                <ul className="relative mt-4 space-y-2">
                  {pedidos.slice(0, 3).map((p, i) => (
                    <li key={p.id} className={`${i > 1 ? "hidden sm:block " : ""}line-clamp-2 rounded-2xl bg-white/10 p-3 text-sm`}>
                      “{p.texto}” <span className="text-white/60">· {p.nome_exibicao}</span>
                    </li>
                  ))}
                </ul>
              )}
              <span className="relative mt-auto pt-5">
                <span className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-semibold text-zinc-900">Entrar no quarto →</span>
              </span>
            </Link>
            <Link href="/devocional" className="col-span-2 flex flex-col rounded-3xl bg-amarelo p-5 text-zinc-900 transition hover:-translate-y-1 sm:p-7">
              <span className="flex items-center justify-between gap-3">
                <Icone nome="livro" className="h-10 w-10 sm:h-12 sm:w-12" />
                <span className="rounded-full bg-zinc-900 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amarelo">Devocional do dia</span>
              </span>
              <p className="mt-2 font-titulo text-4xl leading-none tracking-wide sm:mt-3 sm:text-5xl">{devocionalHoje?.titulo ?? "Seu momento com Deus"}</p>
              <p className="mt-2 max-w-xl text-sm sm:text-base">
                {devocionalHoje ? `“${devocionalHoje.frase}” · ${devocionalHoje.passagem}` : "Frase, passagem, devocional e oração: poucos minutos por dia."}
              </p>
              <span className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                {["Frase", "Passagem", "Devocional", "Oração"].map((p, i) => (
                  <span key={p} className="rounded-full bg-white/60 px-3 py-1">
                    {i + 1}. {p}
                  </span>
                ))}
              </span>
              <span className="mt-4 font-semibold underline underline-offset-4">Fazer o devocional de hoje →</span>
            </Link>
            <Link href="/testemunhos" className="flex flex-col rounded-3xl bg-suave p-4 transition hover:-translate-y-1 sm:p-7">
              <Icone nome="aspas" className="h-9 w-9 text-vermelho sm:h-12 sm:w-12" />
              <p className="mt-2 font-titulo text-3xl leading-none tracking-wide sm:mt-3 sm:text-4xl">Testemunhos</p>
              {testemunho ? (
                <p className="mt-2 line-clamp-3 text-sm italic text-apagado sm:text-base">
                  “{testemunho.titulo ?? testemunho.texto}” · {testemunho.nome_exibicao}
                </p>
              ) : (
                <p className="mt-2 text-sm text-apagado sm:text-base">Conte o que Deus fez na sua vida.</p>
              )}
              <span className="mt-auto pt-3 text-sm font-semibold underline underline-offset-4 sm:pt-4 sm:text-base">Ler e contar →</span>
            </Link>
            <Link href="/estudar/jogos" className="flex flex-col rounded-3xl bg-azul p-4 text-white transition hover:-translate-y-1 sm:p-7">
              <Icone nome="controle" className="h-9 w-9 sm:h-12 sm:w-12" />
              <p className="mt-2 font-titulo text-3xl leading-none tracking-wide sm:mt-3 sm:text-4xl">Jogos bíblicos</p>
              <p className="mt-2 text-sm text-white/85 sm:text-base">Quizzes, blocos e a aldeia de Belém.</p>
              <span className="mt-auto pt-3 text-sm font-semibold underline underline-offset-4 sm:pt-4 sm:text-base">Jogar →</span>
            </Link>
          </div>
        </Container>
      </section>

      {/* Trilhas de formação: as áreas em destaque, na ordem do caminho */}
      <section className="faixa py-8 sm:py-12">
        <Container>
          <Cabeca etiqueta="Formação grátis e com certificado" titulo="Trilhas IEQ Tulipas" href="/estudar/trilhas" rotulo="Ver trilhas" />
          <ol className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5 [&>li:last-child]:col-span-2 lg:[&>li:last-child]:col-span-1">
            {AREAS_TRILHA.map((a) => (
              <li key={a.id}>
                <Link href={`/estudar/trilhas/${a.id}`} className={`group relative flex h-full min-h-44 flex-col overflow-hidden rounded-3xl bg-linear-to-br ${a.cor} p-4 text-white transition hover:-translate-y-1 sm:min-h-52 sm:p-5`}>
                  <span className="pointer-events-none absolute -bottom-4 -right-4 opacity-15" aria-hidden>
                    <Icone nome={a.icone} className="h-28 w-28" />
                  </span>
                  <Selo nome={a.icone} tom={a.tom} tamanho="sm" />
                  <span className="mt-3 text-[11px] font-bold uppercase tracking-widest text-white/70">Trilha {a.passo} · {a.tipo}</span>
                  <span className="mt-1 font-titulo text-2xl leading-none tracking-wide sm:text-3xl">{a.nome}</span>
                  <span className="mt-2 hidden text-sm text-white/80 sm:block">{a.texto}</span>
                  <span className="mt-auto pt-3 text-sm font-semibold underline-offset-4 group-hover:underline">Entrar →</span>
                </Link>
              </li>
            ))}
          </ol>
          {!!cursosLivres?.length && (
            <>
              <p className="mt-8 text-sm font-bold uppercase tracking-widest text-apagado">Comece agora</p>
              <ul className="-mx-5 mt-3 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-5">
                {cursosLivres.map((c) => (
                  <li key={c.slug} className="w-40 shrink-0 snap-start sm:w-auto">
                    <Link href={`/estudar/trilhas/curso/${c.slug}`} className="flex h-full flex-col rounded-2xl border border-linha bg-fundo p-4 transition hover:-translate-y-1 sm:p-5">
                      <Selo nome={iconeCurso[c.categoria_comunidade ?? ""] ?? "capelo"} tom="azul" tamanho="sm" />
                      <span className="mt-2 font-bold leading-tight">{c.titulo}</span>
                      <span className="mt-auto pt-2 text-sm text-apagado">{Math.max(1, Math.round((c.carga_horaria_min ?? 0) / 60))}h · grátis</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Container>
      </section>

      {/* Visita */}
      <section id="visita" className="faixa scroll-mt-20 py-8 sm:py-12">
        <Container>
          <Cabeca etiqueta="Venha nos visitar" titulo="Como chegar" href="/contato" rotulo="Contato" />
          <div className="grid gap-3 md:grid-cols-2 md:gap-5">
            <div className="rounded-3xl border border-linha p-5 sm:p-6">
              <p className="flex items-center gap-2 text-sm font-semibold text-apagado"><Icone nome="relogio" className="h-4 w-4 text-roxo" /> Horários dos cultos</p>
              {grade.length ? (
                <ul className="mt-3 divide-y divide-linha">
                  {grade.map((g) => (
                    <li key={g.dia} className="flex items-center justify-between gap-4 py-2.5">
                      <span className="font-semibold">{comFeira(g.dia)}</span>
                      <span className="rounded-full bg-suave px-3 py-1 text-sm font-bold">{g.horas.join(" e ")}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-apagado">Horários em breve.</p>
              )}
            </div>
            <div className="flex flex-col justify-between gap-5 rounded-3xl border border-linha p-5 sm:p-6">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-apagado"><Icone nome="pino" className="h-4 w-4 text-vermelho" /> Onde estamos</p>
                <p className="mt-2 text-lg font-semibold leading-snug">{cfg?.endereco ?? "Endereço a confirmar com a igreja"}</p>
                <p className="text-apagado">
                  {cfg?.cidade ?? igreja.cidade}
                  {cfg?.cep ? ` · CEP ${cfg.cep}` : ""}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {cfg?.mapa_url ? (
                  <Botao href={cfg.mapa_url} externo className="whitespace-nowrap px-3 text-sm">
                    <Icone nome="bussola" className="h-4 w-4" /> Como chegar
                  </Botao>
                ) : (
                  <Botao href="/contato" className="whitespace-nowrap px-3 text-sm">
                    <Icone nome="bussola" className="h-4 w-4" /> Como chegar
                  </Botao>
                )}
                {whatsapp ? (
                  <Botao href={whatsapp} externo variante="contorno" className="whitespace-nowrap px-3 text-sm">
                    <Icone nome="whatsapp" className="h-4 w-4" /> WhatsApp
                  </Botao>
                ) : (
                  <Botao href="/sou-novo" variante="contorno" className="whitespace-nowrap px-3 text-sm">
                    <Icone nome="ola" className="h-4 w-4" /> Sou novo
                  </Botao>
                )}
              </div>
            </div>
          </div>
          {cfg?.lat != null && cfg?.lng != null && (
            <div className="mt-5">
              <MapaChegada lat={cfg.lat} lng={cfg.lng} endereco={cfg.endereco ?? ""} cidade={cfg.cidade ?? igreja.cidade} mapaUrl={cfg.mapa_url} />
            </div>
          )}
        </Container>
      </section>

      {/* Blog: as notícias da igreja em destaque */}
      {!!noticias?.length && (
        <section className="faixa py-8 sm:py-12">
          <Container>
            <Cabeca etiqueta="Blog da igreja" titulo="Notícias IEQ Tulipas" href="/blog" rotulo="Todas as notícias" />
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <Manchete n={noticias[0] as NoticiaResumo} />
              <div className="flex flex-col">
                {noticias.length > 1 ? (
                  <ul className="divide-y divide-linha">
                    {(noticias.slice(1) as NoticiaResumo[]).map((n) => (
                      <li key={n.slug}>
                        <LinhaNoticia n={n} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  noticias[0].linha_fina && <p className="text-lg leading-relaxed text-apagado">{noticias[0].linha_fina}</p>
                )}
                <Link href="/blog" className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-full bg-texto px-6 font-bold text-fundo">
                  <Icone nome="editar" className="h-4 w-4" /> Ler o blog
                </Link>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* Contribua com a obra: fechamento da página */}
      <section className="pt-8 sm:pt-12">
        <Container>
          <Link href="/igreja/contribua" className="group relative flex flex-col items-start gap-4 overflow-hidden rounded-3xl bg-amarelo p-6 text-zinc-900 sm:flex-row sm:items-center sm:gap-8 sm:p-10">
            <div className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full bg-white/25" aria-hidden />
            <span className="relative flex size-16 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-amarelo sm:size-20">
              <Icone nome="coracao" className="h-8 w-8 sm:h-10 sm:w-10" />
            </span>
            <span className="relative min-w-0 flex-1">
              <span className="block text-xs font-bold uppercase tracking-[0.25em]">Dízimos e ofertas</span>
              <span className="mt-1 block font-titulo text-4xl leading-none tracking-wide sm:text-6xl">Contribua com a obra</span>
              <span className="mt-2 block max-w-xl text-sm sm:text-base">Sua oferta sustenta a missão, o cuidado com as famílias e o alcance de Jundiaí e das nações.</span>
            </span>
            <span className="relative inline-flex min-h-12 shrink-0 items-center rounded-full bg-zinc-900 px-6 font-bold text-white transition group-hover:scale-105">
              Quero contribuir →
            </span>
          </Link>
        </Container>
      </section>
    </>
  );
}
