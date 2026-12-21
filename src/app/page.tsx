import Image from "next/image";
import Link from "next/link";
import { igreja } from "@/config/igreja";
import { configuracao, linkWhatsapp, pagina, proximosEventos, type ConfigIgreja, type Horario } from "@/lib/dados";
import { proximoCulto, agruparHorarios, eventoDoCulto } from "@/lib/horarios";
import { criarClienteServidor } from "@/lib/supabase/server";
import { noAr } from "@/lib/mensagens";
import { AvisoDemo, Botao, Container } from "@/components/ui";
import { Miniatura } from "@/components/miniatura-mensagem";
import { PastorRotativo } from "@/components/pastor-rotativo";
import { FotoIgreja } from "@/components/foto-igreja";
import { Markdown } from "@/components/markdown";
import { AtalhosInicio } from "@/components/atalhos-inicio";
import { dataLonga, dataSimples, hora, partesData } from "@/lib/tempo";
import { hojeIgreja } from "@/lib/devocional";
import { devocionalDaData } from "@/lib/devocional-dia";

const comFeira = (dia: string) => (/^(Segunda|Terça|Quarta|Quinta|Sexta)$/.test(dia) ? `${dia}-feira` : dia);
const externo = { target: "_blank", rel: "noopener noreferrer" };
const linkTexto = "inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:decoration-2";

/*
 * Cada cor tem um significado só nesta página:
 * amarelo = visitar a igreja, azul = a mensagem, vermelho = oração, roxo = as pessoas.
 */
export default async function Inicio() {
  const supabase = await criarClienteServidor();
  const [{ valor: cfg, demo }, { valor: horarios }, eventos, { data: mensagem }, { data: grupos }, devocional, souNovo] = await Promise.all([
    configuracao<ConfigIgreja>("igreja"),
    configuracao<Horario[]>("horarios"),
    proximosEventos(20),
    supabase.from("pregacoes").select("slug, titulo, pregador, data, capa_url, midia_id, midia_provedor, duracao_seg").or(noAr()).not("midia_url", "is", null).order("data", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("grupos").select("slug, nome").eq("tipo", "grupo_missionario").order("ordem"),
    devocionalDaData(hojeIgreja()),
    pagina("sou-novo"),
  ]);

  const proximo = proximoCulto(horarios);
  const cultoNaAgenda = eventoDoCulto(eventos, proximo);
  const grade = agruparHorarios(horarios);
  const whatsapp = linkWhatsapp(cfg?.whatsapp, cfg?.whatsapp_mensagem);
  // Os cultos da semana já estão nos horários; aqui entram só os eventos
  const especiais = eventos.filter((e) => e.tipo !== "culto").slice(0, 3);

  return (
    <>
      <AvisoDemo mostrar={demo} texto="Endereço, contatos e textos aguardam validação da igreja." />

      {/* Abertura: boas-vindas com o pastor em destaque */}
      <section className="overflow-hidden bg-texto text-fundo">
        <Container className="grid gap-x-8 pt-7 md:grid-cols-[1.15fr_1fr] md:grid-rows-[auto_1fr] md:pt-16">
          <div className="md:col-start-1 md:row-start-1">
            <Image src={igreja.marca.oficialBranco} alt={igreja.nome} width={1000} height={383} className="h-12 w-auto sm:h-16" priority />
            <h1 className="mt-6 font-titulo text-[3.4rem] leading-[0.9] tracking-wide sm:text-8xl">
              Bem-vindo
              <br />à<span className="notranslate" translate="no"> {igreja.sigla}</span>
            </h1>
            <p className="mt-4 max-w-md text-balance text-zinc-300 sm:mt-5 sm:text-lg">{igreja.slogan} Venha como você está.</p>
          </div>

          {/* No celular o próximo culto vem antes da foto, para aparecer já na primeira tela */}
          <div className="pb-6 md:col-start-1 md:row-start-2 md:pb-16">
            {proximo && (
              <a href={cultoNaAgenda ? `/agenda/${cultoNaAgenda.slug}` : "#visita"} className="mt-4 flex items-center gap-4 rounded-2xl bg-amarelo px-5 py-4 text-zinc-900 transition-colors hover:bg-[#ffc91f] sm:max-w-md md:mt-6">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{proximo.aoVivo ? "Acontecendo agora" : "Próximo culto"}</span>
                  <span className="block font-titulo text-4xl leading-none tracking-wide">
                    {proximo.aoVivo ? proximo.nome : `${comFeira(proximo.quando)}, ${proximo.hora.replace(":", "h")}`}
                  </span>
                </span>
                <span className="text-2xl" aria-hidden>
                  ›
                </span>
              </a>
            )}
            <div className="mt-4 flex gap-2 sm:gap-3">
              <Botao href="/sou-novo" variante="claro" className="flex-1 px-3 sm:flex-none sm:px-6">
                Sou novo aqui
              </Botao>
              <Botao href="#visita" className="flex-1 border-2 border-fundo bg-transparent px-3 text-fundo hover:bg-fundo hover:text-texto sm:flex-none sm:px-6">
                Como chegar
              </Botao>
            </div>
          </div>

          <PastorRotativo
            fotos={igreja.pastor.fotos}
            nome={igreja.pastor.nome}
            funcao={igreja.pastor.funcao}
            className="h-[22rem] md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:h-[36rem] md:self-end"
          />
        </Container>
        <div className="faixa-quadrantes h-1.5" />
      </section>

      {/* Primeira visita: horário, endereço e como é o culto, sem cartões */}
      <section id="visita" className="scroll-mt-20 pt-12 sm:pt-20">
        <Container className="grid gap-x-16 gap-y-12 md:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="font-titulo text-5xl leading-[0.95] tracking-wide sm:text-7xl">Quando e onde</h2>
            {grade.length ? (
              <dl className="mt-6">
                {grade.map((g) => (
                  <div key={g.dia} className="flex items-baseline justify-between gap-4 border-b border-linha py-3">
                    <dt className="font-semibold">{comFeira(g.dia)}</dt>
                    <dd className="font-titulo text-3xl leading-none tracking-wide sm:text-4xl">{g.horas.join(" e ")}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-6 text-apagado">Horários em breve.</p>
            )}
            <address className="mt-8 text-lg not-italic leading-snug">
              <span className="block font-semibold">{cfg?.endereco ?? "Endereço a confirmar com a igreja"}</span>
              <span className="block text-apagado">
                {cfg?.cidade ?? igreja.cidade}
                {cfg?.cep ? `, CEP ${cfg.cep}` : ""}
              </span>
            </address>
            <div className="mt-2 flex flex-wrap gap-x-6">
              {cfg?.mapa_url && (
                <a href={cfg.mapa_url} {...externo} className={linkTexto}>
                  Abrir no mapa
                </a>
              )}
              {cfg?.lat != null && cfg?.lng != null && (
                <a href={`https://waze.com/ul?ll=${cfg.lat},${cfg.lng}&navigate=yes`} {...externo} className={linkTexto}>
                  Ir com Waze
                </a>
              )}
              {whatsapp && (
                <a href={whatsapp} {...externo} className={linkTexto}>
                  Perguntar no WhatsApp
                </a>
              )}
            </div>
          </div>

          {/* O texto vem da página Sou novo aqui, que a igreja edita no painel */}
          {souNovo?.corpo && (
            <div className="md:pt-3">
              <Markdown texto={souNovo.corpo} className="text-lg [&_h2:first-child]:mt-0" />
              <Link href="/sou-novo" className={`mt-4 ${linkTexto}`}>
                Preparar minha primeira visita
              </Link>
            </div>
          )}
        </Container>
        <FotoIgreja foto={igreja.fotosInicio.culto} pedido="A igreja cheia durante o louvor, vista do fundo ou da lateral. Deitada, sem rosto de criança em destaque." className="mt-12 h-64 sm:mt-20 sm:h-[30rem]" />
      </section>

      {/* Última mensagem: o vídeo abre a seção */}
      {mensagem && (
        <section className="bg-azul text-white">
          <Container className="py-10 sm:py-16">
            <Link href={`/assistir/${mensagem.slug}`} className="group grid items-center gap-6 focus-visible:outline-white md:grid-cols-[1.5fr_1fr] md:gap-12">
              <Miniatura p={mensagem} grande />
              <span>
                <span className="block">A última mensagem</span>
                <span role="heading" aria-level={2} className="mt-1 block font-titulo text-5xl leading-[0.95] tracking-wide group-hover:underline group-hover:decoration-2 group-hover:underline-offset-8 sm:text-7xl">
                  {mensagem.titulo}
                </span>
                <span className="mt-3 block text-white/85">{[mensagem.pregador, dataSimples(mensagem.data)].filter(Boolean).join(", ")}</span>
              </span>
            </Link>
            <Link href="/assistir" className={`mt-4 focus-visible:outline-white ${linkTexto}`}>
              Ver outras mensagens
            </Link>
          </Container>
        </section>
      )}

      {/* Hoje: o versículo solto e o pedido de oração */}
      <section className="py-14 sm:py-24">
        <Container className="grid items-end gap-12 md:grid-cols-[1.7fr_1fr] md:gap-16">
          {devocional && (
            <div>
              <h2 className="text-lg font-semibold">Devocional de {dataLonga(`${devocional.data}T12:00:00-03:00`)}</h2>
              <p className="mt-4 text-balance text-3xl font-medium leading-tight sm:text-5xl">{devocional.titulo}</p>
              {devocional.pensamento && <p className="mt-4 max-w-xl text-lg">{devocional.pensamento}</p>}
              <p className="mt-2 text-apagado">{devocional.passagem}</p>
              <Link href="/devocional" className={`mt-2 ${linkTexto}`}>
                Ler o devocional de hoje
              </Link>
            </div>
          )}
          <Link href="/oracoes" className="group block rounded-2xl bg-vermelho p-6 text-white sm:p-8">
            <h2 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Quarto de Guerra</h2>
            <p className="mt-3">Peça oração e ore pelos pedidos da igreja.</p>
            <span className="mt-6 inline-block font-semibold underline underline-offset-4 group-hover:decoration-2">Fazer um pedido</span>
          </Link>
        </Container>
      </section>

      {/* Agenda: só o que foge dos cultos da semana */}
      {!!especiais.length && (
        <section className="pb-14 sm:pb-24">
          <Container className="grid gap-x-16 gap-y-4 md:grid-cols-[1fr_2fr]">
            <div>
              <h2 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Além dos cultos</h2>
              <Link href="/agenda" className={`mt-1 ${linkTexto}`}>
                Agenda completa
              </Link>
            </div>
            <ul className="border-t border-linha">
              {especiais.map((e) => {
                const d = partesData(e.inicio);
                return (
                  <li key={e.id} className="border-b border-linha">
                    <Link href={`/agenda/${e.slug}`} className="group flex items-center gap-5 py-4 sm:gap-8">
                      <span className="w-20 shrink-0 font-titulo text-3xl leading-none tracking-wide sm:w-28 sm:text-4xl">
                        {d.dia} {d.mes}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold leading-snug group-hover:underline sm:text-lg">{e.titulo}</span>
                        <span className="block text-apagado">
                          {d.semana}, {hora(e.inicio)}
                          {e.vagas != null && `, ${e.vagas} vagas`}
                        </span>
                      </span>
                      {e.arte_url && <Image src={e.arte_url} alt="" width={64} height={80} className="h-20 w-16 shrink-0 rounded-lg object-cover" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Container>
        </section>
      )}

      {/* Pessoas: os pastores e os grupos */}
      <section className="bg-roxo text-white">
        <Container className="grid items-end gap-x-12 md:grid-cols-2">
          <div className="pt-12 md:self-center md:py-16">
            <h2 className="notranslate font-titulo text-5xl leading-[0.95] tracking-wide sm:text-7xl" translate="no">
              {igreja.pastor.casal}
            </h2>
            <p className="mt-4 max-w-md sm:text-lg">Nossos pastores. Conheça a história, o chamado e a caminhada de quem cuida da nossa família.</p>
            <ul className="mt-5 flex flex-wrap gap-x-6">
              {[
                ["/igreja/pastores", "A história dos pastores"],
                ["/igreja/historia", "Nossa história"],
                ["/igreja/doutrina", "O que cremos"],
                ["/igreja/valores", "Nossos valores"],
              ].map(([href, rotulo]) => (
                <li key={href}>
                  <Link href={href} className={`focus-visible:outline-white ${linkTexto}`}>
                    {rotulo}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <Image src={igreja.pastor.fotoCasal.src} alt={igreja.pastor.casal} width={igreja.pastor.fotoCasal.w} height={igreja.pastor.fotoCasal.h} sizes="(min-width: 768px) 480px, 85vw" className="mx-auto mt-8 w-[85%] max-w-[30rem] md:mt-12" />
        </Container>
      </section>

      {!!grupos?.length && (
        <section className="py-14 sm:py-24">
          <Container>
            <h2 className="text-lg font-semibold">Grupos missionários por idade e fase da vida</h2>
            <ul className="mt-4 flex flex-wrap gap-x-5 font-titulo text-4xl leading-tight tracking-wide sm:gap-x-8 sm:text-6xl">
              {grupos.map((g) => (
                <li key={g.slug}>
                  <Link href={`/igreja/grupos/${g.slug}`} className="inline-block py-1 decoration-roxo decoration-4 underline-offset-8 hover:underline">
                    {g.nome.replace(/^Grupo Missionário de /, "").replace(/ — .*/, "")}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/igreja/grupos" className={`mt-4 ${linkTexto}`}>
              Ver também os ministérios
            </Link>
          </Container>
        </section>
      )}

      {/* Durante a semana: o resto do site em texto */}
      <nav aria-labelledby="durante-a-semana" className="border-t border-linha pt-12 sm:pt-16">
        <Container>
          <AtalhosInicio />
        </Container>
      </nav>
    </>
  );
}
