import Image from "next/image";
import Link from "next/link";
import { igreja } from "@/config/igreja";
import { configuracao, linkWhatsapp, pagina, proximosEventos, type ConfigIgreja, type Horario } from "@/lib/dados";
import { proximoCulto, agruparHorarios, eventoDoCulto } from "@/lib/horarios";
import { criarClienteServidor } from "@/lib/supabase/server";
import { noAr } from "@/lib/mensagens";
import { AvisoDemo, Container } from "@/components/ui";
import { Icone } from "@/components/icone";
import { Miniatura } from "@/components/miniatura-mensagem";
import { PastorRotativo } from "@/components/pastor-rotativo";
import { Markdown } from "@/components/markdown";
import { AtalhosInicio } from "@/components/atalhos-inicio";
import { TocarPlaylist } from "@/components/clique-playlist";
import { capaPlaylist, maisClicadas, paraMidia, playlistsDa, resumoPlaylist, textoSobre } from "@/lib/playlists";
import { AREAS_TRILHA } from "@/lib/trilhas";
import { dataLonga, dataSimples, hora, partesData } from "@/lib/tempo";
import { hojeIgreja } from "@/lib/devocional";
import { devocionalDaData } from "@/lib/devocional-dia";

const comFeira = (dia: string) => (/^(Segunda|Terça|Quarta|Quinta|Sexta)$/.test(dia) ? `${dia}-feira` : dia);
const externo = { target: "_blank", rel: "noopener noreferrer" };
const botao = "inline-flex min-h-12 items-center justify-center gap-2 px-6 font-bold transition-colors";
const link = "inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:decoration-2";

/*
 * Página em blocos de cor lisa, encostados, como um cartaz.
 * Amarelo = visitar, vermelho = oração, azul = estudar, roxo = as pessoas.
 */
export default async function Inicio() {
  const supabase = await criarClienteServidor();
  const [{ valor: cfg, demo }, { valor: horarios }, eventos, { data: mensagem }, { data: grupos }, devocional, souNovo, louvores] = await Promise.all([
    configuracao<ConfigIgreja>("igreja"),
    configuracao<Horario[]>("horarios"),
    proximosEventos(20),
    supabase.from("pregacoes").select("slug, titulo, pregador, data, capa_url, midia_id, midia_provedor, duracao_seg").or(noAr()).not("midia_url", "is", null).order("data", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("grupos").select("slug, nome").eq("tipo", "grupo_missionario").order("ordem"),
    devocionalDaData(hojeIgreja()),
    pagina("sou-novo"),
    playlistsDa("louvor"),
  ]);

  const proximo = proximoCulto(horarios);
  const cultoNaAgenda = eventoDoCulto(eventos, proximo);
  const grade = agruparHorarios(horarios);
  const whatsapp = linkWhatsapp(cfg?.whatsapp, cfg?.whatsapp_mensagem);
  // Os cultos da semana já estão nos horários; aqui entram só os eventos
  const especiais = eventos.filter((e) => e.tipo !== "culto").slice(0, 3);
  const playlist = maisClicadas(louvores.filter((p) => p.playlist_itens.length))[0];
  const corPlaylist = playlist?.cor_fundo ?? "#7f1d1d";
  const capa = playlist && capaPlaylist(playlist);

  return (
    <>
      <AvisoDemo mostrar={demo} texto="Endereço, contatos e textos aguardam validação da igreja." />

      {/* Abertura: o pastor na frente dos quatro quadrantes da Quadrangular */}
      <section className="grid bg-texto text-fundo md:grid-cols-2">
        <div className="flex flex-col justify-center px-5 py-8 md:py-16 md:pl-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))] md:pr-10">
          <Image src={igreja.marca.oficialBranco} alt={igreja.nome} width={1000} height={383} className="h-12 w-auto self-start sm:h-16" priority />
          <h1 className="mt-6 font-titulo text-[4rem] leading-none tracking-wide sm:text-8xl xl:text-[7rem]">
            Bem-vindo
            <br />à<span className="notranslate" translate="no"> {igreja.sigla}</span>
          </h1>
          <p className="mt-4 max-w-md text-balance text-lg text-zinc-300">{igreja.slogan} Venha como você está.</p>
          {proximo && (
            <a href={cultoNaAgenda ? `/agenda/${cultoNaAgenda.slug}` : "#visita"} className="mt-6 flex max-w-lg items-center gap-4 bg-amarelo px-5 py-4 text-zinc-900 transition-colors hover:bg-[#ffc91f]">
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{proximo.aoVivo ? "Acontecendo agora" : "Próximo culto"}</span>
                <span className="block font-titulo text-[2.1rem] leading-none tracking-wide sm:text-5xl">{proximo.aoVivo ? proximo.nome : `${comFeira(proximo.quando)}, ${proximo.hora.replace(":", "h")}`}</span>
              </span>
              <Icone nome="igreja" className="hidden shrink-0 sm:block sm:h-12 sm:w-12" />
            </a>
          )}
          <div className="mt-2 grid max-w-lg grid-cols-2 gap-2">
            <Link href="/sou-novo" className={`${botao} bg-fundo px-2 text-texto hover:bg-zinc-200`}>
              Sou novo aqui
            </Link>
            <a href="#visita" className={`${botao} border-2 border-fundo px-2 hover:bg-fundo hover:text-texto`}>
              Planejar visita
            </a>
          </div>
        </div>
        <div className="relative min-h-[24rem] md:min-h-[40rem]">
          <div className="absolute inset-0 grid grid-cols-2 grid-rows-2" aria-hidden>
            <span className="bg-vermelho" />
            <span className="bg-amarelo" />
            <span className="bg-azul" />
            <span className="bg-roxo" />
          </div>
          <PastorRotativo fotos={igreja.pastor.fotos} nome={igreja.pastor.nome} funcao={igreja.pastor.funcao} className="!absolute inset-x-0 bottom-0 top-6 overflow-hidden md:top-12" />
        </div>
      </section>

      {/* Atalhos */}
      <nav aria-label="Acesso rápido">
        <AtalhosInicio />
      </nav>

      {/* Visita: os horários em letra de cartaz */}
      <section id="visita" className="scroll-mt-16 bg-amarelo text-zinc-900 [--linha:rgb(0_0_0/.25)]">
        <Container className="py-10 sm:py-14">
          <h2 className="font-titulo text-3xl leading-none tracking-wide sm:text-4xl">Venha para o culto</h2>
          {grade.length ? (
            <dl className="mt-4 grid grid-cols-2 gap-x-4 border-t-4 border-zinc-900 md:grid-cols-[1fr_1fr_1.9fr] md:gap-x-0">
              {grade.map((g) => (
                <div key={g.dia} className="border-b-2 border-zinc-900 py-4 odd:last:col-span-2 md:border-b-4 md:odd:last:col-span-1 md:border-r-2 md:pr-4 md:last:border-r-0 md:[&:not(:first-child)]:pl-6">
                  <dt className="text-lg font-bold">{comFeira(g.dia)}</dt>
                  <dd className="whitespace-nowrap font-titulo text-[min(4.4rem,18vw)] leading-[0.95] md:text-[5rem] lg:text-[7rem]">{g.horas.join(" e ")}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-4">Horários em breve.</p>
          )}
          <div className="mt-6 grid gap-8 md:grid-cols-[1fr_1.9fr] md:gap-6">
            <div>
              <address className="text-xl font-bold not-italic leading-snug">
                {cfg?.endereco ?? "Endereço a confirmar com a igreja"}
                <span className="block font-medium">
                  {cfg?.cidade ?? igreja.cidade}
                  {cfg?.cep ? `, CEP ${cfg.cep}` : ""}
                </span>
              </address>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={cfg?.mapa_url ?? "/contato"} {...(cfg?.mapa_url ? externo : {})} className={`${botao} bg-zinc-900 text-white hover:bg-black`}>
                  Como chegar
                </a>
                {whatsapp && (
                  <a href={whatsapp} {...externo} className={`${botao} border-2 border-zinc-900 hover:bg-zinc-900 hover:text-white`}>
                    <Icone nome="whatsapp" className="h-5 w-5" /> WhatsApp
                  </a>
                )}
              </div>
            </div>
            {/* O texto vem da página Sou novo aqui, que a igreja edita no painel */}
            {souNovo?.corpo && <Markdown texto={souNovo.corpo} className="md:columns-2 md:gap-8 [&_h2:first-child]:mt-0 [&_h2]:break-after-avoid [&_p]:break-inside-avoid" />}
          </div>
        </Container>
      </section>

      {/* Oração e devocional */}
      <section className="grid md:grid-cols-2 [&>*]:min-w-0">
        <Link href="/oracoes" className="group flex flex-col bg-vermelho px-5 py-10 text-white focus-visible:-outline-offset-4 focus-visible:outline-white sm:p-14">
          <Icone nome="pomba" className="h-20 w-20 [--icone-corte:var(--vermelho)] sm:h-28 sm:w-28" />
          <h2 className="mt-6 font-titulo text-6xl leading-[0.88] tracking-wide xl:text-8xl">Quarto de Guerra</h2>
          <p className="mt-4 text-lg">Peça oração e ore pelos pedidos da igreja.</p>
          <span className={`${link} mt-auto pt-6`}>Entrar no quarto</span>
        </Link>
        {devocional && (
          <Link href="/devocional" className="group flex flex-col bg-suave px-5 py-10 focus-visible:-outline-offset-4 sm:p-14">
            <span className="font-bold">Devocional de {dataLonga(`${devocional.data}T12:00:00-03:00`)}</span>
            <h2 className="mt-6 text-balance font-titulo text-6xl leading-[0.88] tracking-wide xl:text-8xl">{devocional.titulo}</h2>
            {devocional.pensamento && <p className="mt-4 text-lg">{devocional.pensamento}</p>}
            <p className="mt-1 text-apagado">{devocional.passagem}</p>
            <span className={`${link} mt-auto pt-6`}>Fazer o devocional de hoje</span>
          </Link>
        )}
      </section>

      {/* Mensagem e louvores, lado a lado */}
      <section className="grid lg:grid-cols-[1.6fr_1fr]">
        {mensagem && (
          <Link href={`/assistir/${mensagem.slug}`} className="group flex flex-col bg-zinc-900 text-white focus-visible:-outline-offset-4 focus-visible:outline-white [&>span:first-child]:rounded-none">
            <Miniatura p={mensagem} grande />
            <span className="flex flex-1 flex-wrap items-end justify-between gap-x-6 gap-y-1 p-5 sm:p-8">
              <span>
                <span className="block font-bold text-amarelo">Última mensagem</span>
                <span role="heading" aria-level={2} className="block font-titulo text-5xl leading-none tracking-wide group-hover:underline group-hover:decoration-4 group-hover:underline-offset-8 sm:text-7xl">
                  {mensagem.titulo}
                </span>
              </span>
              <span className="text-zinc-300">{[mensagem.pregador, dataSimples(mensagem.data)].filter(Boolean).join(", ")}</span>
            </span>
          </Link>
        )}
        {playlist && (
          <div className={`flex flex-col ${textoSobre(corPlaylist) === "escuro" ? "text-zinc-900" : "text-white"}`} style={{ background: corPlaylist }}>
            <div className="flex flex-1 items-center justify-center p-8 pb-4 sm:p-10 sm:pb-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- a capa pode vir de outro site (miniatura do YouTube) */}
              {capa && <img src={capa} alt={`Capa da playlist ${playlist.titulo}`} loading="lazy" className="aspect-square w-full max-w-72 object-cover lg:max-w-80" />}
            </div>
            <div className="p-5 pt-2 sm:p-8 sm:pt-2">
              <p className="font-bold">Louvores para ouvir</p>
              <h2 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">
                <Link href={`/assistir/playlists/${playlist.slug}`} className="hover:underline">
                  {playlist.titulo}
                </Link>
              </h2>
              <p className="mt-1">{resumoPlaylist(playlist)}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                <TocarPlaylist slug={playlist.slug} lista={playlist.playlist_itens.map(paraMidia)} rotulo={`Tocar ${playlist.titulo}`} className={`${botao} bg-zinc-900 text-white hover:bg-black`}>
                  <Icone nome="play" className="h-5 w-5" /> Tocar
                </TocarPlaylist>
                <Link href="/assistir/louvores" className={link}>
                  Todas as playlists
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Agenda: só o que foge dos cultos da semana */}
      {!!especiais.length && (
        <section className="py-10 sm:py-14">
          <Container>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6">
              <h2 className="font-titulo text-5xl leading-none tracking-wide sm:text-7xl">O que vem por aí</h2>
              <Link href="/agenda" className={link}>
                Agenda completa
              </Link>
            </div>
            <ul className="mt-4 border-t-4 border-texto">
              {especiais.map((e) => {
                const d = partesData(e.inicio);
                return (
                  <li key={e.id} className="border-b-2 border-texto">
                    <Link href={`/agenda/${e.slug}`} className="group flex items-center gap-5 py-4 sm:gap-10">
                      <span className="w-24 shrink-0 font-titulo text-4xl leading-none tracking-wide sm:w-40 sm:text-6xl">
                        {d.dia} {d.mes}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-lg font-bold leading-snug group-hover:underline sm:text-2xl">{e.titulo}</span>
                        <span className="block text-apagado">
                          {d.semana}, {hora(e.inicio)}
                          {e.vagas != null && `, ${e.vagas} vagas`}
                        </span>
                      </span>
                      {e.arte_url && <Image src={e.arte_url} alt="" width={64} height={80} className="h-20 w-16 shrink-0 object-cover" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Container>
        </section>
      )}

      {/* Pastores e grupos */}
      <section className="bg-roxo text-white">
        <Container className="grid gap-x-10 md:grid-cols-[1fr_1.1fr]">
          <Image src={igreja.pastor.fotoCasal.src} alt={igreja.pastor.casal} width={igreja.pastor.fotoCasal.w} height={igreja.pastor.fotoCasal.h} sizes="(min-width: 768px) 520px, 90vw" className="order-last mx-auto w-[88%] max-w-[34rem] self-end md:order-first md:mt-10 md:w-full" />
          <div className="py-10 md:self-center md:py-14">
            <p className="font-bold">Nossos pastores</p>
            <h2 className="notranslate mt-1 font-titulo text-5xl leading-[0.9] tracking-wide sm:text-7xl" translate="no">
              {igreja.pastor.casal}
            </h2>
            <ul className="mt-6 border-t-2 border-white/50 text-lg">
              {[
                ["/igreja/pastores", "A história dos pastores"],
                ["/igreja/historia", "A história da igreja"],
                ["/igreja/doutrina", "O que cremos"],
                ["/igreja/valores", "Nossos valores"],
              ].map(([href, rotulo]) => (
                <li key={href} className="border-b-2 border-white/50">
                  <Link href={href} className="flex min-h-14 items-center justify-between font-bold hover:underline focus-visible:outline-white">
                    {rotulo} <span aria-hidden>›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Grupos e trilhas: duas listas grandes */}
      <section className="grid md:grid-cols-2">
        {!!grupos?.length && (
          <div className="px-5 py-10 sm:p-14">
            <p className="font-bold">Grupos por idade e fase da vida</p>
            <ul className="mt-3 flex flex-wrap gap-x-5 font-titulo text-5xl leading-none tracking-wide sm:text-6xl lg:gap-x-8 lg:text-[5.5rem]">
              {grupos.map((g) => (
                <li key={g.slug}>
                  <Link href={`/igreja/grupos/${g.slug}`} className="inline-block py-1.5 decoration-roxo hover:underline hover:decoration-4 hover:underline-offset-8">
                    {g.nome.replace(/^Grupo Missionário de /, "").replace(/ — .*/, "")}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/igreja/grupos" className={`${link} mt-4`}>
              Grupos e ministérios
            </Link>
          </div>
        )}
        <div className="bg-azul px-5 py-10 text-white sm:p-14">
          <p className="font-bold">Cursos grátis e com certificado</p>
          <ol className="mt-3 font-titulo text-4xl leading-none tracking-wide lg:text-5xl">
            {AREAS_TRILHA.map((a) => (
              <li key={a.id} className="border-b-2 border-white/40">
                <Link href={`/estudar/trilhas/${a.id}`} className="block py-3 hover:underline hover:decoration-4 hover:underline-offset-4 focus-visible:outline-white">
                  {a.nome}
                </Link>
              </li>
            ))}
          </ol>
          <Link href="/estudar/trilhas" className={`${link} mt-4 focus-visible:outline-white`}>
            Ver todas as trilhas
          </Link>
        </div>
      </section>

      {/* Contribua */}
      <section className="border-t-4 border-texto">
        <Container className="flex flex-col gap-4 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-titulo text-5xl leading-none tracking-wide sm:text-6xl">Contribua com a obra</h2>
            <p className="mt-2 max-w-xl text-apagado">Sua oferta sustenta a missão, o cuidado com as famílias e o alcance de Jundiaí e das nações.</p>
          </div>
          <Link href="/igreja/contribua" className={`${botao} shrink-0 bg-texto text-fundo hover:bg-zinc-700`}>
            Dízimos e ofertas
          </Link>
        </Container>
      </section>
    </>
  );
}
