import Image from "next/image";
import Link from "next/link";
import { igreja } from "@/config/igreja";
import { configuracao, linkWhatsapp, proximosEventos, type ConfigIgreja, type Horario } from "@/lib/dados";
import { proximoCulto, agruparHorarios } from "@/lib/horarios";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Botao, Cartao, Container, Grade, Secao, Selo } from "@/components/ui";
import { IconeMapa, IconeRelogio } from "@/components/icones";
import { dataCurta, dataSimples, hora } from "@/lib/tempo";

const atalhos: [string, string, string, string][] = [
  ["/oracoes", "🕯️", "Orar", "bg-zinc-900"],
  ["/estudar/meus-documentos/novo?tipo=devocional", "📖", "Devocional", "bg-amarelo"],
  ["/estudar/biblia", "✝️", "Bíblia", "bg-suave"],
  ["/assistir", "▶️", "Assistir", "bg-red-100"],
  ["/estudar/faculdade", "🎓", "Cursos", "bg-emerald-100"],
  ["/estudar/jogos", "🎮", "Jogos", "bg-blue-100"],
  ["/agenda", "📅", "Agenda", "bg-violet-100"],
  ["/kids", "🧸", "Kids", "bg-pink-100"],
];

export default async function Inicio() {
  const supabase = await criarClienteServidor();
  const [{ valor: cfg, demo }, { valor: horarios }, eventos, { data: pregacoes }, { data: destaque }, { data: pedidos }, { data: testemunho }, { data: cursosLivres }] = await Promise.all([
    configuracao<ConfigIgreja>("igreja"),
    configuracao<Horario[]>("horarios"),
    proximosEventos(4),
    supabase.from("pregacoes").select("slug, titulo, pregador, data, passagem_principal").order("data", { ascending: false }).limit(3),
    supabase.from("cursos").select("slug, titulo, subtitulo").eq("destaque_home", true).limit(1).maybeSingle(),
    supabase.from("oracoes").select("id, texto, nome_exibicao, orando, oramos").eq("status", "aprovado").eq("visibilidade", "publicacao").order("criado_em", { ascending: false }).limit(20),
    supabase.from("testemunhos").select("titulo, texto, nome_exibicao").eq("status", "aprovado").order("criado_em", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("cursos").select("slug, titulo, carga_horaria_min, categoria_comunidade").not("fonte_nome", "is", null).order("ordem"),
  ]);
  const orandoAgora = (pedidos ?? []).reduce((n, p) => n + p.orando, 0);
  const iconeCurso: Record<string, string> = { saude: "🚑", ingles: "🇺🇸", frances: "🇫🇷", criatividade: "🎨", financas: "💰" };

  const proximo = proximoCulto(horarios);
  const grade = agruparHorarios(horarios);
  const whatsapp = linkWhatsapp(cfg?.whatsapp, cfg?.whatsapp_mensagem);

  return (
    <>
      <AvisoDemo mostrar={demo} texto="Endereço, contatos e textos aguardam validação da igreja." />

      {/* Abertura */}
      <section className="relative overflow-hidden bg-texto text-fundo">
        <Container className="grid items-center gap-10 py-10 md:grid-cols-[1.2fr_1fr] md:py-24">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-zinc-400">{igreja.cidade}</p>
            <h1 className="mt-3 font-titulo text-[3.4rem] leading-[0.9] tracking-wide sm:text-8xl">
              Bem-vindo
              <br />à<span className="notranslate" translate="no"> {igreja.sigla}</span>
            </h1>
            <p className="mt-4 max-w-md text-zinc-300 sm:mt-5 sm:text-lg">{igreja.slogan} Venha como você está.</p>
            <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
              <Botao href="#visita" variante="claro">
                Planejar minha visita
              </Botao>
              <Botao href="/sou-novo" className="border-2 border-fundo bg-transparent text-fundo hover:bg-fundo hover:text-texto">
                Sou novo aqui
              </Botao>
            </div>
          </div>
          <div className="hidden justify-center md:flex">
            <Image src={igreja.marca.simboloBranco} alt="" width={340} height={240} className="h-auto w-80 opacity-95" priority />
          </div>
        </Container>
        <div className="faixa-quadrantes h-1.5" />
      </section>

      {/* Acesso rápido: tudo o que o site oferece, à mão */}
      <nav aria-label="Acesso rápido" className="border-b border-linha">
        <Container className="py-5 sm:py-6">
          <ul className="grid grid-cols-4 gap-2 sm:grid-cols-8 sm:gap-3">
            {atalhos.map(([href, emoji, rotulo, cor]) => (
              <li key={href}>
                <Link href={href} className="group flex flex-col items-center gap-1.5 text-center text-xs font-semibold leading-tight sm:text-sm">
                  <span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl transition group-hover:-translate-y-0.5 sm:h-16 sm:w-16 sm:text-3xl ${cor}`} aria-hidden>
                    {emoji}
                  </span>
                  {rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </nav>

      {/* Próximo culto */}
      <section id="visita" className="scroll-mt-20 border-b border-linha">
        <Container className="grid gap-3 py-6 sm:gap-6 sm:py-10 md:grid-cols-3">
          <div className="rounded-2xl bg-suave p-5 sm:p-6 md:col-span-1">
            <p className="flex items-center gap-2 text-sm font-semibold text-apagado">
              <IconeRelogio className="h-5 w-5" /> Próximo culto
            </p>
            {proximo ? (
              <>
                <p className="mt-2 font-titulo text-4xl tracking-wide sm:text-5xl">
                  {proximo.quando} · {proximo.hora.replace(":", "h")}
                </p>
                <p className="text-apagado">{proximo.nome}</p>
                {proximo.aoVivo && (
                  <span className="mt-3 inline-block">
                    <Selo cor="vermelho">● Ao vivo</Selo>
                  </span>
                )}
              </>
            ) : (
              <p className="mt-2 text-apagado">Horários em breve.</p>
            )}
          </div>
          <div className="rounded-2xl border border-linha p-5 sm:p-6">
            <p className="text-sm font-semibold text-apagado">Horários</p>
            <ul className="mt-2 space-y-1">
              {grade.map((g) => (
                <li key={g.dia} className="flex justify-between gap-4">
                  <span className="font-semibold">{/^(Segunda|Terça|Quarta|Quinta|Sexta)$/.test(g.dia) ? `${g.dia}-feira` : g.dia}</span>
                  <span>{g.horas.join(" e ")}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-linha p-5 sm:p-6">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-apagado">
                <IconeMapa className="h-5 w-5" /> Onde estamos
              </p>
              <p className="mt-2">{cfg?.endereco ?? "Endereço a confirmar com a igreja"}</p>
              <p className="text-apagado">{cfg?.cidade ?? igreja.cidade}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {cfg?.mapa_url ? (
                <Botao href={cfg.mapa_url} externo>
                  Como chegar
                </Botao>
              ) : (
                <Botao href="/contato" variante="contorno">
                  Como chegar
                </Botao>
              )}
              {whatsapp && (
                <Botao href={whatsapp} externo variante="contorno">
                  WhatsApp
                </Botao>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* Vida com Deus: oração, devocional e testemunhos em destaque */}
      <section className="py-10 sm:py-14">
        <Container>
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-apagado">Vida com Deus</p>
          <h2 className="mt-1 font-titulo text-4xl tracking-wide sm:text-6xl">Ore, medite e compartilhe</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-5 lg:grid-cols-3">
            <Link href="/oracoes" className="group relative col-span-2 flex flex-col overflow-hidden rounded-3xl bg-zinc-950 p-5 text-white sm:p-7 lg:col-span-1 lg:row-span-2 lg:min-h-80">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(251,191,36,0.3),transparent_65%)]" aria-hidden />
              <span className="relative text-4xl sm:text-5xl" aria-hidden>🕯️</span>
              <p className="relative mt-2 font-titulo text-4xl leading-none tracking-wide sm:mt-3 sm:text-5xl">Quarto de Guerra</p>
              <p className="relative mt-3 text-white/80">Peça oração e ore pelos pedidos da igreja. Toque em “Vou orar” e depois em “Já orei”.</p>
              <ul className="relative mt-5 space-y-2">
                {(pedidos ?? []).slice(0, 3).map((p, i) => (
                  <li key={p.id} className={`${i > 1 ? "hidden sm:block " : ""}line-clamp-2 rounded-2xl bg-white/10 p-3 text-sm`}>
                    “{p.texto}” <span className="text-white/60">· {p.nome_exibicao}</span>
                  </li>
                ))}
              </ul>
              <span className="relative mt-auto flex flex-wrap items-center gap-3 pt-5 font-semibold">
                <span className="rounded-full bg-amber-400 px-3 py-1 text-sm text-zinc-900">🔥 {orandoAgora} orando agora</span>
                Entrar no quarto →
              </span>
            </Link>
            <Link href="/estudar/meus-documentos/novo?tipo=devocional" className="col-span-2 flex flex-col rounded-3xl bg-amarelo p-5 text-texto transition hover:-translate-y-1 sm:p-7">
              <span className="text-4xl sm:text-5xl" aria-hidden>📖</span>
              <p className="mt-2 font-titulo text-4xl leading-none tracking-wide sm:mt-3 sm:text-5xl">Monte seu devocional</p>
              <p className="mt-2 max-w-xl text-sm sm:text-base">Escolha um tema, separe os versículos, escreva suas anotações e salve em PDF para meditar, pregar ou evangelizar alguém.</p>
              <span className="mt-4 font-semibold underline underline-offset-4">Começar agora →</span>
            </Link>
            <Link href="/testemunhos" className="flex flex-col rounded-3xl bg-suave p-4 transition hover:-translate-y-1 sm:p-7">
              <span className="text-3xl sm:text-5xl" aria-hidden>🙌</span>
              <p className="mt-2 font-titulo text-3xl leading-none tracking-wide sm:mt-3 sm:text-4xl">Testemunhos</p>
              {testemunho ? (
                <p className="mt-2 line-clamp-3 text-sm italic text-apagado sm:text-base">“{testemunho.titulo ?? testemunho.texto}” · {testemunho.nome_exibicao}</p>
              ) : (
                <p className="mt-2 text-sm text-apagado sm:text-base">Conte o que Deus fez na sua vida.</p>
              )}
              <span className="mt-auto pt-3 text-sm font-semibold underline underline-offset-4 sm:pt-4 sm:text-base">Ler e contar →</span>
            </Link>
            <Link href="/estudar/jogos" className="flex flex-col rounded-3xl bg-azul p-4 text-white transition hover:-translate-y-1 sm:p-7">
              <span className="text-3xl sm:text-5xl" aria-hidden>🎮</span>
              <p className="mt-2 font-titulo text-3xl leading-none tracking-wide sm:mt-3 sm:text-4xl">Jogos bíblicos</p>
              <p className="mt-2 text-sm text-white/85 sm:text-base">Mahjong, quizzes, blocos e a aldeia de Belém.</p>
              <span className="mt-auto pt-3 text-sm font-semibold underline underline-offset-4 sm:pt-4 sm:text-base">Jogar →</span>
            </Link>
          </div>
        </Container>
      </section>

      {/* Cursos livres */}
      {!!cursosLivres?.length && (
        <Secao titulo="Cursos livres com certificado" acao={{ href: "/estudar/faculdade", rotulo: "Ver todos" }} className="bg-suave">
          <ul className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-5 [&>li]:w-40 [&>li]:shrink-0 [&>li]:snap-start sm:[&>li]:w-auto">
            {cursosLivres.map((c) => (
              <li key={c.slug}>
                <Link href={`/estudar/faculdade/${c.slug}`} className="flex h-full flex-col rounded-2xl border border-linha bg-fundo p-5 transition hover:-translate-y-1">
                  <span className="text-4xl" aria-hidden>{iconeCurso[c.categoria_comunidade ?? ""] ?? "🎓"}</span>
                  <span className="mt-2 font-bold leading-tight">{c.titulo}</span>
                  <span className="mt-auto pt-2 text-sm text-apagado">{Math.max(1, Math.round((c.carga_horaria_min ?? 0) / 60))}h · grátis</span>
                </Link>
              </li>
            ))}
          </ul>
        </Secao>
      )}

      {/* Agenda */}
      <Secao titulo="Agenda" acao={{ href: "/agenda", rotulo: "Ver tudo" }} className="bg-suave">
        <Grade colunas={4} rolar>
          {eventos.map((e) => (
            <Cartao key={e.id} href={`/agenda/${e.slug}`} rotulo={`${dataCurta(e.inicio)} · ${hora(e.inicio)}`} titulo={e.titulo} texto={e.local} />
          ))}
        </Grade>
      </Secao>

      {/* Mensagens */}
      <Secao titulo="Últimas mensagens" acao={{ href: "/assistir", rotulo: "Todas" }}>
        <Grade rolar>
          {(pregacoes ?? []).map((p) => (
            <Cartao key={p.slug} href={`/assistir/${p.slug}`} rotulo={dataSimples(p.data)} titulo={p.titulo} texto={[p.pregador, p.passagem_principal].filter(Boolean).join(" · ")} />
          ))}
        </Grade>
      </Secao>

      {destaque && (
        <Secao>
          <Link href={`/estudar/faculdade/${destaque.slug}`} className="block overflow-hidden rounded-3xl bg-texto p-6 text-fundo sm:p-12">
            <p className="text-xs font-bold uppercase tracking-widest text-amarelo">Curso para a comunidade</p>
            <p className="mt-2 font-titulo text-4xl tracking-wide sm:text-5xl">{destaque.titulo}</p>
            <p className="mt-2 text-zinc-300">{destaque.subtitulo}</p>
            <span className="mt-6 inline-block font-semibold underline underline-offset-4">Saiba mais →</span>
          </Link>
        </Secao>
      )}
    </>
  );
}
