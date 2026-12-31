import Image from "next/image";
import Link from "@/components/link";
import type { ReactNode } from "react";
import { igreja } from "@/config/igreja";
import { configuracao, proximosEventos, type ConfigIgreja, type Horario } from "@/lib/dados";
import { proximoCulto, eventoDoCulto } from "@/lib/horarios";
import { criarClienteServidor } from "@/lib/supabase/server";
import { noAr } from "@/lib/mensagens";
import { AvisoDemo, Container } from "@/components/ui";
import { Icone, type NomeIcone } from "@/components/icone";
import { Miniatura } from "@/components/miniatura-mensagem";
import { PastorRotativo } from "@/components/pastor-rotativo";
import { AtalhosInicio } from "@/components/atalhos-inicio";
import { CartaoCelula } from "@/components/cartao-celula";
import { InicioFacil } from "@/components/inicio-facil";
import { BotaoFacil } from "@/components/tema";
import { celulasNoAr } from "@/lib/celulas";
import { CartoesAreas } from "@/components/cartoes-areas";
import { InstagramIgreja } from "@/components/instagram-igreja";
import { IconeKids } from "@/components/kids/icone-kids";
import { TocarPlaylist } from "@/components/clique-playlist";
import { capaPlaylist, maisClicadas, paraMidia, playlistsDa, resumoPlaylist } from "@/lib/playlists";
import { RAMOS } from "@/lib/empresas";
import { DadosDaIgreja } from "@/components/dados-google";
import { montarTrilhas } from "@/lib/trilhas";
import { lerFeedFotos, quadrosDosAlbuns } from "@/lib/fotos";
import { corDoGrupo, iconeDoGrupo } from "@/lib/grupos";
import { dataSimples, hora, horasAtras, partesData, rotuloDia } from "@/lib/tempo";
import { hojeIgreja } from "@/lib/devocional";
import { devocionalDaData } from "@/lib/devocional-dia";

const comFeira = (dia: string) => (/^(Segunda|Terça|Quarta|Quinta|Sexta)$/.test(dia) ? `${dia}-feira` : dia);
/** Fileira que desliza com o dedo, como nos aplicativos. */
const FILEIRA = "-mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none]";
const PASTILHA = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 font-bold transition active:scale-95";

/** Folha: o contorno da casa, três cantos bem redondos e um quase reto. */
const FOLHA = "rounded-[2.25rem] rounded-br-lg";

/** As quatro escolhas da flor. O canto reto de cada pétala aponta para o centro. */
const PETALAS: [href: string, icone: NomeIcone, nome: string, sub: string, forma: string][] = [
  ["/oracoes", "pomba", "Orar", "Pedir e interceder", "rounded-[42%] rounded-br-md bg-vermelho text-white [--icone-corte:var(--vermelho)]"],
  ["/estudar/biblia", "biblia", "Ler", "A Bíblia", "rounded-[42%] rounded-bl-md bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]"],
  ["/assistir", "tela", "Assistir", "Cultos e louvor", "rounded-[42%] rounded-tr-md bg-azul text-white [--icone-corte:var(--azul)]"],
  ["/estudar/trilhas", "capelo", "Aprender", "Cursos grátis", "rounded-[42%] rounded-tl-md bg-roxo text-white [--icone-corte:var(--roxo)]"],
];

/** As quatro portas do Kids, com os desenhos da própria área. */
const PORTAS_KIDS = [
  ["/kids/musicas", "musica", "Músicas", "bg-amarelo text-zinc-900"],
  ["/kids/desenhos", "tela", "Desenhos", "bg-azul text-white"],
  ["/kids/jogos", "controle", "Jogos", "bg-white text-zinc-900"],
  ["/kids/jogos/pintar", "lapis", "Pintar", "bg-[#bfe3ff] text-zinc-900"],
] as const;

function Cabeca({ titulo, href, rotulo = "Ver tudo" }: { titulo: string; href: string; rotulo?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-4">
      <h2 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">{titulo}</h2>
      <Link href={href} className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-suave px-4 text-sm font-bold transition hover:bg-linha active:scale-95">
        {rotulo}
      </Link>
    </div>
  );
}

/** Quadro que se toca: ícone, nome e seta. */
function Quadro({ href, icone, cor, children }: { href: string; icone: NomeIcone; cor: string; children: ReactNode }) {
  return (
    <Link href={href} className={`flex h-full min-h-32 flex-col justify-between gap-3 p-4 font-bold leading-tight transition active:scale-[0.97] ${FOLHA} ${cor}`}>
      <span className="flex items-start justify-between">
        <Icone nome={icone} className="h-9 w-9" />
        <span className="text-xl leading-none" aria-hidden>
          ›
        </span>
      </span>
      {children}
    </Link>
  );
}

export default async function Inicio() {
  const supabase = await criarClienteServidor();
  const [{ demo, valor: cfg }, { valor: horarios }, eventos, { data: mensagens }, { data: grupos }, trilhas, devocional, louvores, albuns, { data: destaque }, { data: negocios }, { data: cultoChomneq }, celulas] = await Promise.all([
    configuracao<ConfigIgreja>("igreja"),
    configuracao<Horario[]>("horarios"),
    proximosEventos(20),
    supabase.from("pregacoes").select("slug, titulo, pregador, data, capa_url, midia_id, midia_provedor, duracao_seg").or(noAr()).not("midia_url", "is", null).order("data", { ascending: false }).limit(6),
    supabase.from("grupos").select("slug, nome, cor, icone").eq("tipo", "grupo_missionario").order("ordem"),
    montarTrilhas(),
    devocionalDaData(hojeIgreja()),
    playlistsDa("louvor"),
    lerFeedFotos(),
    // A estrela do calendário do painel. Depois que o evento passa, o destaque sai sozinho
    supabase.from("eventos").select("*").eq("destaque", true).eq("visibilidade", "publico").or(noAr()).gte("inicio", horasAtras(3)).limit(1).maybeSingle(),
    supabase.from("empresas").select("ramo").eq("status", "publicado"),
    supabase.from("eventos").select("slug, inicio, grupos!inner(slug)").eq("grupos.slug", "chomneq").eq("tipo", "culto").eq("visibilidade", "publico").or(noAr()).gte("inicio", horasAtras(3)).order("inicio").limit(1).maybeSingle(),
    celulasNoAr(),
  ]);

  const proximo = proximoCulto(horarios, eventos);
  const cultoNaAgenda = eventoDoCulto(eventos, proximo);
  // Os cultos da semana já estão nos horários; aqui entram só os eventos
  const especiais = eventos.filter((e) => e.tipo !== "culto" && e.id !== destaque?.id).slice(0, 3);
  const [playlist, ...outras] = maisClicadas(louvores.filter((p) => p.playlist_itens.length)).slice(0, 7);

  const ramos = Object.entries(RAMOS).filter(([k]) => negocios?.some((n) => n.ramo === k));

  const mensagem = mensagens?.[0];
  // Primeiro a galeria. Enquanto ela tiver pouca coisa, os vídeos recentes da igreja completam o mural
  const daGaleria = quadrosDosAlbuns(albuns);
  const mural = [
    ...daGaleria,
    ...(mensagens ?? []).slice(daGaleria.length ? 1 : 0).map((m) => ({ id: m.slug, href: `/assistir/${m.slug}`, img: m.capa_url ?? `https://i.ytimg.com/vi/${m.midia_id}/mqdefault.jpg`, titulo: m.titulo, video: true })),
  ].slice(0, 5);

  // Agenda: o evento com estrela e o que foge dos cultos da semana. Com estrela, sobe para o começo da página
  const agenda = (destaque || !!especiais.length) && (
      <section className="pt-12 sm:pt-16">
        <Container>
          <Cabeca titulo="O que vem por aí" href="/agenda" rotulo="Agenda" />
          {destaque && (
            <Link href={`/agenda/${destaque.slug}`} className={`mb-3 flex overflow-hidden bg-areia text-texto transition active:scale-[0.98] ${FOLHA}`}>
              <span className="flex min-w-0 flex-1 items-center gap-4 p-5 sm:gap-8 sm:p-8">
                <span className="grid h-24 w-20 shrink-0 content-center rounded-3xl rounded-br-lg bg-vermelho text-center text-white sm:h-36 sm:w-32">
                  <span className="font-titulo text-5xl leading-none sm:text-7xl">{partesData(destaque.inicio).dia}</span>
                  <span translate="no" className="notranslate text-sm font-bold uppercase sm:text-lg">{partesData(destaque.inicio).mes}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <h3 className="text-balance font-titulo text-[2.6rem] leading-[0.92] tracking-wide sm:text-7xl">{destaque.titulo}</h3>
                  <span className="mt-2 block font-semibold first-letter:uppercase sm:text-lg">
                    {rotuloDia(destaque.inicio)}, {hora(destaque.inicio)}
                  </span>
                  {destaque.local && <span className="block">{destaque.local}</span>}
                  {destaque.endereco && <span className="block">{destaque.endereco}</span>}
                </span>
              </span>
              {destaque.arte_url && (
                // eslint-disable-next-line @next/next/no-img-element -- a arte pode vir de outro site
                <img src={destaque.arte_url} alt="" className="hidden w-52 shrink-0 object-cover sm:block" />
              )}
            </Link>
          )}
          {!!especiais.length && (
            <ul className="grid gap-3 md:grid-cols-3">
            {especiais.map((e) => {
              const d = partesData(e.inicio);
              return (
                <li key={e.id}>
                  <Link href={`/agenda/${e.slug}`} className="flex h-full items-center gap-4 rounded-3xl bg-suave p-3 transition hover:bg-linha active:scale-[0.98]">
                    <span className="grid h-16 w-16 shrink-0 content-center rounded-2xl bg-vermelho text-center text-white">
                      <span className="font-titulo text-3xl leading-none">{d.dia}</span>
                      <span translate="no" className="notranslate text-xs font-bold uppercase">{d.mes}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 block font-bold leading-snug">{e.titulo}</span>
                      <span className="block text-sm text-apagado">
                        {d.semana}, {hora(e.inicio)}
                      </span>
                    </span>
                    <span className="pr-2 text-xl" aria-hidden>
                      ›
                    </span>
                  </Link>
                </li>
              );
            })}
            </ul>
          )}
        </Container>
      </section>
    );

  return (
    <>
      <DadosDaIgreja />
      <AvisoDemo mostrar={demo} texto="Endereço, contatos e textos aguardam validação da igreja." />

      {/* Abertura: o pastor grande sobre um tom neutro, para a cor vir só dele */}
      <section className="overflow-hidden bg-areia">
        <Container className="relative grid md:min-h-[36rem] md:grid-cols-[1fr_1.05fr] md:gap-x-6">
          <div className="pt-5 md:self-end md:pb-6 md:pt-12">
            <Image src={igreja.marca.oficial} alt={igreja.nome} width={1000} height={383} sizes="170px" className="logo-topo hidden h-16 w-auto md:block" />
            <h1 className="font-titulo text-[3.6rem] leading-[0.88] tracking-wide sm:text-8xl md:mt-8 lg:text-[7.5rem]">
              Bem-vindo
              <br />à<span className="notranslate" translate="no"> {igreja.sigla}</span>
            </h1>
            <p className="mt-4 hidden max-w-md text-lg font-medium md:block">{igreja.slogan} Venha como você está.</p>
          </div>
          <PastorRotativo fotos={igreja.pastor.fotos} nome={igreja.pastor.nome} funcao={igreja.pastor.funcao} className="mt-1 h-[20.25rem] sm:h-[26rem] md:col-start-2 md:row-span-2 md:row-start-1 md:h-[36rem] md:self-end" />
          <div className="relative z-20 -mx-5 rounded-t-[1.75rem] bg-fundo px-5 pb-1 pt-4 text-texto md:mx-0 md:mb-12 md:self-start md:rounded-none md:bg-transparent md:p-0">
            {proximo && (
              <a href={cultoNaAgenda ? `/agenda/${cultoNaAgenda.slug}` : "#visita"} className="flex max-w-lg items-center gap-3 rounded-[2.25rem] rounded-br-lg bg-zinc-900 p-3 pr-5 text-white transition active:scale-[0.98]">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[1.6rem] rounded-br-md bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]" aria-hidden>
                  <Icone nome="igreja" className="h-8 w-8" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-amarelo">{proximo.aoVivo ? "Acontecendo agora" : "Próximo culto"}</span>
                  <span className="block font-titulo text-[1.75rem] leading-none tracking-wide sm:text-4xl">{proximo.aoVivo ? proximo.nome : `${comFeira(proximo.quando)}, ${proximo.hora.replace(":", "h")}`}</span>
                </span>
                <span className="text-2xl" aria-hidden>
                  ›
                </span>
              </a>
            )}
            <div className="mt-2.5 grid max-w-lg grid-cols-2 gap-2.5">
              <Link href="/sou-novo" className={`${PASTILHA} gap-1.5 bg-amarelo px-2! text-[0.95rem] leading-tight text-zinc-900 [--icone-corte:var(--amarelo)]`}>
                <Icone nome="ola" className="h-5 w-5 shrink-0" /> Sou novo aqui
              </Link>
              <a href="#visita" className={`${PASTILHA} gap-1.5 border-2 border-texto px-2! text-[0.95rem] leading-tight`}>
                <Icone nome="pino" className="h-5 w-5 shrink-0" /> Como chegar
              </a>
            </div>
          </div>
        </Container>
      </section>

      {destaque && agenda}

      <InicioFacil />

      <div className="fora-facil">
      {/* A flor: quatro pétalas, quatro escolhas. Ao lado, os atalhos */}
      <section className="pt-8 sm:pt-14">
        <Container className="grid gap-9 lg:grid-cols-[26rem_1fr] lg:items-center lg:gap-14">
          <div>
            <h2 className="mb-4 text-center font-titulo text-4xl leading-none tracking-wide sm:text-5xl lg:text-left">O que você quer fazer?</h2>
            <ul className="relative mx-auto grid max-w-[26rem] grid-cols-2 gap-2">
              {PETALAS.map(([href, icone, nome, sub, forma]) => (
                <li key={href}>
                  <Link href={href} className={`flex aspect-square w-full flex-col items-center justify-center gap-1 p-2 text-center transition active:scale-95 ${forma}`}>
                    <Icone nome={icone} className="h-12 w-12 sm:h-16 sm:w-16" />
                    <span className="petala-nome font-titulo text-[2.1rem] leading-none tracking-wide sm:text-5xl">{nome}</span>
                    <span className="text-sm font-semibold leading-tight">{sub}</span>
                  </Link>
                </li>
              ))}
              <li aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-fundo text-texto [--icone-corte:var(--fundo)]">
                <Icone nome="tulipa" className="h-10 w-10" />
              </li>
            </ul>
          </div>
          <nav aria-label="Acesso rápido">
            <AtalhosInicio />
            <Link href="/passeio" className="mt-7 flex min-h-14 items-center gap-3 rounded-full bg-zinc-900 py-2 pl-2 pr-5 font-bold leading-tight text-white transition active:scale-[0.98]">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-amarelo text-zinc-900" aria-hidden>
                <Icone nome="play" className="h-6 w-6" />
              </span>
              <span className="flex-1">Conheça o site em um minuto</span>
              <span className="text-2xl" aria-hidden>
                ›
              </span>
            </Link>
            <BotaoFacil className="mt-2.5 flex min-h-14 w-full items-center gap-3 rounded-full border-2 border-texto px-4 text-left font-bold leading-tight transition active:scale-[0.98]" />
          </nav>
        </Container>
      </section>

      {/* Célula: quando e onde. Enquanto a igreja não cadastra nenhuma, uma faixa leva para a página delas */}
      {!celulas.length && (
        <section className="pt-8 sm:pt-12">
          <Container>
            <Link href="/igreja/celulas" className={`flex items-center gap-4 bg-azul p-5 text-white transition [--icone-corte:var(--azul)] active:scale-[0.98] sm:gap-6 sm:px-8 ${FOLHA}`}>
              <Icone nome="casa" className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
              <span className="min-w-0 flex-1">
                <h2 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Células nas casas</h2>
                <span className="mt-1.5 block font-medium leading-snug">Bíblia, oração e amizade durante a semana.</span>
              </span>
              <span className="text-2xl" aria-hidden>
                ›
              </span>
            </Link>
          </Container>
        </section>
      )}
      {!!celulas.length && (
        <section className="pt-10 sm:pt-14">
          <Container>
            <Cabeca titulo="Tem célula perto de você" href="/igreja/celulas" />
            <ul className={`${FILEIRA} lg:mx-0 lg:grid lg:grid-cols-3 lg:px-0`}>
              {celulas.slice(0, 3).map((c) => (
                <li key={c.id} className="w-[85%] shrink-0 snap-start only:w-full sm:w-96 lg:w-auto">
                  <CartaoCelula c={c} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* A palavra do dia */}
      {devocional && (
        <section className="pt-10 sm:pt-14">
          <Container>
            <Link href="/devocional" className={`flex flex-col gap-5 bg-amarelo-claro p-6 text-texto transition active:scale-[0.98] sm:p-10 md:flex-row md:items-center md:justify-between ${FOLHA}`}>
              <span>
                <span className="font-bold">Devocional de hoje</span>
                <h2 className="mt-1 text-balance font-titulo text-[2.6rem] leading-[0.95] tracking-wide sm:text-6xl">{devocional.titulo}</h2>
                <span className="mt-2 block">{devocional.passagem}</span>
              </span>
              <span className={`${PASTILHA} shrink-0 bg-texto px-8 text-fundo`}>Começar</span>
            </Link>
          </Container>
        </section>
      )}

      {/* Quem está começando com Jesus */}
      <section className="pt-10 sm:pt-14">
        <Container>
          <Link href="/me-converti" className={`flex flex-col gap-5 bg-roxo p-6 text-white transition [--icone-corte:var(--roxo)] active:scale-[0.98] sm:p-10 md:flex-row md:items-center md:justify-between ${FOLHA}`}>
            <span className="flex items-start justify-between gap-4 sm:items-center sm:gap-8">
              <span>
                <h2 className="text-balance font-titulo text-[3.2rem] leading-[0.9] tracking-wide sm:text-7xl">Me converti, e agora?</h2>
                <span className="mt-3 block text-lg font-medium leading-snug">Quero conhecer mais Jesus. Um passo a passo para orar, ler a Bíblia e crescer na fé.</span>
              </span>
              <Icone nome="coroa" className="h-14 w-14 shrink-0 sm:order-first sm:h-24 sm:w-24" />
            </span>
            <span className={`${PASTILHA} shrink-0 bg-white px-8 text-zinc-900`}>Dar o primeiro passo</span>
          </Link>
        </Container>
      </section>

      {/* CHOMNEQ: a data entra sozinha quando o culto do grupo é marcado no painel */}
      <section className="pt-10 sm:pt-14">
        <Container>
          <div className={`grid gap-5 bg-zinc-900 p-6 text-white [--icone-corte:#18181b] sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:gap-12 ${FOLHA}`}>
            <div>
              <h2 className="flex items-center gap-3 font-titulo text-6xl leading-none tracking-wide sm:text-8xl">
                <Icone nome="trofeu" className="h-12 w-12 shrink-0 text-amarelo sm:h-20 sm:w-20" /> CHOMNEQ
              </h2>
              <p className="mt-3 text-lg font-medium leading-snug">Homens e mulheres de negócios unidos pela fé e pelo propósito.</p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link href="/igreja/grupos/chomneq" className={`${PASTILHA} bg-white text-zinc-900`}>
                  Conhecer o grupo
                </Link>
                <Link href="/igreja/grupos/chomneq#participar" className={`${PASTILHA} border-2 border-white`}>
                  Quero participar
                </Link>
              </div>
            </div>
            <Link href={cultoChomneq ? `/agenda/${cultoChomneq.slug}` : "/igreja/grupos/chomneq#culto"} className="flex items-center gap-4 rounded-3xl rounded-br-lg bg-amarelo p-5 text-zinc-900 transition [--icone-corte:var(--amarelo)] active:scale-[0.98]">
              <Icone nome="calendario" className="h-11 w-11 shrink-0" />
              <span className="min-w-0">
                <span className="block font-bold">Próximo culto</span>
                <span className="block font-titulo text-4xl leading-none tracking-wide first-letter:uppercase">{cultoChomneq ? `${rotuloDia(cultoChomneq.inicio)}, ${hora(cultoChomneq.inicio)}` : "Em breve"}</span>
              </span>
            </Link>
          </div>
        </Container>
      </section>

      {/* Assistir e ouvir */}
      <section className="pt-12 sm:pt-16">
        <Container className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-8 [&>*]:min-w-0">
          {mensagem && (
            <div>
              <Cabeca titulo="Última mensagem" href="/assistir" />
              <Link href={`/assistir/${mensagem.slug}`} className="group block transition active:scale-[0.98] [&>span:first-child]:rounded-[2.25rem] [&>span:first-child]:rounded-br-lg">
                <Miniatura p={mensagem} grande />
                <span className="mt-3 block text-lg font-bold leading-snug group-hover:underline">{mensagem.titulo}</span>
                <span className="block text-apagado">{[mensagem.pregador, dataSimples(mensagem.data)].filter(Boolean).join(", ")}</span>
              </Link>
            </div>
          )}
          {playlist && (
            <div>
              <Cabeca titulo="Louvores" href="/assistir/louvores" />
              <div className={`flex items-center gap-4 bg-suave p-4 lg:p-6 ${FOLHA}`}>
                <Link href={`/assistir/playlists/${playlist.slug}`} className="w-[42%] shrink-0 transition active:scale-95 lg:w-1/2">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a capa pode vir de outro site (miniatura do YouTube) */}
                  <img src={capaPlaylist(playlist) ?? ""} alt={`Capa da playlist ${playlist.titulo}`} loading="lazy" className="aspect-square w-full rounded-2xl object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold leading-snug lg:text-2xl">{playlist.titulo}</h3>
                  <p className="text-sm text-apagado">{resumoPlaylist(playlist)}</p>
                  <TocarPlaylist slug={playlist.slug} lista={playlist.playlist_itens.map(paraMidia)} rotulo={`Tocar ${playlist.titulo}`} className={`${PASTILHA} mt-3 bg-texto text-fundo`}>
                    <Icone nome="play" className="h-5 w-5" /> Tocar
                  </TocarPlaylist>
                </div>
              </div>
              {!!outras.length && (
                <ul className={`${FILEIRA} mt-4`}>
                  {outras.map((p) => (
                    <li key={p.slug} className="w-32 shrink-0 snap-start">
                      <Link href={`/assistir/playlists/${p.slug}`} className="block transition active:scale-95">
                        {/* eslint-disable-next-line @next/next/no-img-element -- a capa pode vir de outro site (miniatura do YouTube) */}
                        <img src={capaPlaylist(p) ?? ""} alt="" loading="lazy" className="aspect-square w-full rounded-2xl bg-suave object-cover" />
                        <span className="mt-2 line-clamp-2 block text-sm font-bold leading-snug">{p.titulo}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Container>
      </section>

      {/* Kids: o único lugar colorido e com carinhas */}
      <section className="pt-12 sm:pt-16">
        <Container>
          <div className={`grid gap-5 bg-vermelho p-5 text-white sm:p-10 lg:grid-cols-[1fr_1.5fr] lg:items-center lg:gap-10 ${FOLHA}`}>
            <div>
              <h2 className="font-titulo text-6xl leading-none tracking-wide sm:text-8xl">Kids</h2>
              <p className="mt-2 max-w-sm text-lg font-semibold leading-snug">Músicas, desenhos e jogos para as crianças. Sem anúncios e sem cadastro.</p>
              <Link href="/kids" className={`${PASTILHA} mt-4 bg-white text-zinc-900`}>
                Entrar no Kids
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {PORTAS_KIDS.map(([href, icone, nome, cor], i) => (
                <li key={href}>
                  <Link href={href} className={`flex h-full flex-col items-center gap-1 rounded-[1.75rem] rounded-br-lg px-2 py-4 text-center transition active:scale-95 sm:py-6 ${cor}`}>
                    <span className="kids-balancar block" style={{ animationDelay: `-${i * 0.6}s` }}>
                      <IconeKids nome={icone} className="h-20 w-20 sm:h-24 sm:w-24" />
                    </span>
                    <span className="font-titulo text-3xl leading-none tracking-wide">{nome}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Cursos: quatro cartões; os temas e os cursos vêm depois que a pessoa entra */}
      <section className="pt-12 sm:pt-16">
        <Container>
          <Cabeca titulo="Cursos em vídeo" href="/estudar/trilhas" />
          <CartoesAreas areas={trilhas} />
        </Container>
      </section>

      {!destaque && agenda}

      {/* Grupos: um quadro por fase da vida */}
      {!!grupos?.length && (
        <section className="pt-12 sm:pt-16">
          <Container>
            <Cabeca titulo="Ache seu grupo" href="/igreja/grupos" />
            <ul className={`${FILEIRA} lg:mx-0 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:px-0`}>
              {grupos.map((g) => (
                <li key={g.slug} className="w-[calc(9rem*var(--escala-letra))] shrink-0 snap-start lg:w-auto lg:min-w-[calc(7.75rem*var(--escala-letra))]">
                  <Quadro href={`/igreja/grupos/${g.slug}`} icone={iconeDoGrupo(g)} cor={corDoGrupo(g).forte}>
                    {g.nome.replace(/^Grupo Missionário de /, "").replace(/ — .*/, "")}
                  </Quadro>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* Pastores e a igreja */}
      <section className="pt-12 sm:pt-16">
        <Container className="grid gap-3 lg:grid-cols-[1.7fr_1fr] lg:gap-5">
          <Link href="/igreja/pastores" className={`grid overflow-hidden bg-[#dcd7cd] text-zinc-900 transition active:scale-[0.99] sm:grid-cols-2 ${FOLHA}`}>
            <span className="order-last flex flex-col items-start p-5 pt-4 sm:order-first sm:self-center sm:p-8">
              <span className="font-semibold">Nossos pastores</span>
              <h2 className="notranslate mt-1 font-titulo text-5xl leading-[0.92] tracking-wide lg:text-6xl" translate="no">
                {igreja.pastor.casal}
              </h2>
              <span className={`${PASTILHA} mt-5 bg-zinc-900 text-white`}>Conhecer a história</span>
            </span>
            <Image src={igreja.pastor.fotoCasal.src} alt={igreja.pastor.casal} width={igreja.pastor.fotoCasal.w} height={igreja.pastor.fotoCasal.h} sizes="(min-width: 640px) 400px, 80vw" className="mx-auto mt-5 w-[78%] max-w-96 self-end sm:w-[92%]" />
          </Link>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-1">
            {(
              [
                ["/igreja/lideres", "pessoas", "Nossos líderes"],
                ["/igreja/historia", "igreja", "Nossa história"],
                ["/igreja/doutrina", "cruz", "O que cremos"],
                ["/igreja/valores", "coracao", "Nossos valores"],
              ] as const
            ).map(([href, icone, nome]) => (
              <li key={href}>
                <Quadro href={href} icone={icone} cor="bg-suave hover:bg-linha [--icone-corte:var(--suave)]">
                  {nome}
                </Quadro>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Contribua */}
      <section className="pt-12 sm:pt-16">
        <Container>
          <div className={`flex flex-col gap-5 bg-amarelo p-6 text-zinc-900 [--icone-corte:#1c1916] sm:flex-row sm:items-center sm:justify-between sm:p-10 ${FOLHA}`}>
            <div>
              <h2 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Contribua com a obra</h2>
              <p className="mt-2 max-w-xl">Sua oferta sustenta a missão, o cuidado com as famílias e o alcance de Jundiaí e das nações.</p>
            </div>
            <Link href="/igreja/contribua" className={`${PASTILHA} shrink-0 bg-zinc-900 text-white`}>
              <Icone nome="coracao" className="h-5 w-5" /> Dízimos e ofertas
            </Link>
          </div>
        </Container>
      </section>

      {/* Mural: primeiro a nossa galeria; ao lado, os posts mais novos do Instagram */}
      {!!mural.length && (
        <section className="pt-12 sm:pt-16">
          <Container>
            <Cabeca titulo="Fotos e vídeos" href="/fotos" />
            <div className="grid gap-3 lg:grid-cols-2 lg:gap-4">
              <ul className="grid grid-cols-2 content-start gap-3 lg:auto-rows-fr lg:grid-rows-[auto] lg:content-stretch lg:gap-4">
                {mural.map((q, i) => (
                  <li key={q.id} className={i ? "" : "col-span-2"}>
                    <Link href={q.href} className={`relative block h-full overflow-hidden bg-suave transition active:scale-[0.98] ${i ? "aspect-[4/3] rounded-3xl rounded-br-md lg:aspect-auto lg:min-h-32" : `aspect-video ${FOLHA}`}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- as fotos podem vir do Drive, do Instagram ou do YouTube */}
                      <img src={q.img} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                      {q.video && (
                        <span className={`absolute left-3 top-3 grid place-items-center rounded-full bg-zinc-900 text-white ${i ? "h-9 w-9" : "h-14 w-14"}`}>
                          <Icone nome="play" className={i ? "h-5 w-5" : "h-7 w-7"} />
                        </span>
                      )}
                      <span className={i ? "sr-only" : "absolute inset-x-0 bottom-0 bg-zinc-900/85 px-4 py-3 font-bold leading-snug text-white"}>
                        {q.video ? "Vídeo: " : ""}
                        {q.titulo}
                      </span>
                    </Link>
                  </li>
                ))}
                {mural.length < 5 && (
                  <li className={mural.length % 2 ? "col-span-2" : ""}>
                    <Link href="/fotos" className={`flex h-full min-h-32 items-center gap-4 bg-amarelo p-5 text-zinc-900 transition [--icone-corte:var(--amarelo)] active:scale-[0.98] ${FOLHA}`}>
                      <Icone nome="camera" className="h-12 w-12 shrink-0" />
                      <span className="text-xl font-bold leading-snug">Abrir a nossa galeria ›</span>
                    </Link>
                  </li>
                )}
              </ul>
              <InstagramIgreja url={cfg?.instagram} />
            </div>
          </Container>
        </section>
      )}

      {/* Guia de empresários: os ramos que já têm negócio no guia */}
      <section className="pt-10 sm:pt-14">
        <Container>
          <div className={`grid gap-6 bg-areia p-6 text-texto sm:p-10 lg:grid-cols-2 lg:items-center lg:gap-12 ${FOLHA}`}>
            <div>
              <h2 className="flex items-center gap-3 text-balance font-titulo text-[2.6rem] leading-[0.95] tracking-wide sm:text-6xl">
                <Icone nome="loja" className="h-12 w-12 shrink-0 sm:h-16 sm:w-16" /> Compre de quem é daqui
              </h2>
              <p className="mt-3 sm:text-lg">Negócios e serviços da nossa gente e do bairro, no guia de empresários.</p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link href="/igreja/empresarios" className={`${PASTILHA} bg-texto text-fundo`}>
                  Ver o guia
                </Link>
                <Link href="/igreja/empresarios/meu" className={`${PASTILHA} border-2 border-texto`}>
                  Divulgar meu negócio
                </Link>
              </div>
            </div>
            <ul className="flex flex-wrap gap-2">
              {ramos.map(([k, r]) => (
                <li key={k}>
                  <Link href={`/igreja/empresarios?ramo=${k}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-fundo px-4 font-semibold transition [--icone-corte:var(--fundo)] hover:bg-linha active:scale-95">
                    <Icone nome={r.icone} className="h-5 w-5" /> {r.rotulo}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>
      </div>
    </>
  );
}
