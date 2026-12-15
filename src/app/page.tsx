import Image from "next/image";
import Link from "next/link";
import { igreja } from "@/config/igreja";
import { configuracao, linkWhatsapp, proximosEventos, type ConfigIgreja, type Horario } from "@/lib/dados";
import { proximoCulto, agruparHorarios } from "@/lib/horarios";
import { criarClienteServidor } from "@/lib/supabase/server";
import { AvisoDemo, Botao, Cartao, Container, Grade, Secao, Selo } from "@/components/ui";
import { IconeMapa, IconeRelogio } from "@/components/icones";
import { dataCurta, dataSimples, hora } from "@/lib/tempo";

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
        <Container className="grid items-center gap-10 py-16 md:grid-cols-[1.2fr_1fr] md:py-24">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-zinc-400">{igreja.cidade}</p>
            <h1 className="mt-3 font-titulo text-6xl leading-[0.9] tracking-wide sm:text-8xl">
              Bem-vindo
              <br />à {igreja.sigla}
            </h1>
            <p className="mt-5 max-w-md text-lg text-zinc-300">{igreja.slogan} Venha como você está.</p>
            <div className="mt-8 flex flex-wrap gap-3">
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

      {/* Próximo culto */}
      <section id="visita" className="scroll-mt-20 border-b border-linha">
        <Container className="grid gap-6 py-10 md:grid-cols-3">
          <div className="rounded-2xl bg-suave p-6 md:col-span-1">
            <p className="flex items-center gap-2 text-sm font-semibold text-apagado">
              <IconeRelogio className="h-5 w-5" /> Próximo culto
            </p>
            {proximo ? (
              <>
                <p className="mt-2 font-titulo text-5xl tracking-wide">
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
          <div className="rounded-2xl border border-linha p-6">
            <p className="text-sm font-semibold text-apagado">Horários</p>
            <ul className="mt-2 space-y-1">
              {grade.map((g) => (
                <li key={g.dia} className="flex justify-between gap-4">
                  <span className="font-semibold">{g.dia}</span>
                  <span>{g.horas.join(" e ")}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-linha p-6">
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
      <section className="py-14">
        <Container>
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-apagado">Vida com Deus</p>
          <h2 className="mt-1 font-titulo text-5xl tracking-wide sm:text-6xl">Ore, medite e compartilhe</h2>
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            <Link href="/oracoes" className="group relative flex min-h-80 flex-col overflow-hidden rounded-3xl bg-zinc-950 p-7 text-white lg:row-span-2">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(251,191,36,0.3),transparent_65%)]" aria-hidden />
              <span className="relative text-5xl" aria-hidden>🕯️</span>
              <p className="relative mt-3 font-titulo text-5xl leading-none tracking-wide">Quarto de Guerra</p>
              <p className="relative mt-3 text-white/80">Peça oração e ore pelos pedidos da igreja. Toque em “Vou orar” e depois em “Já orei”.</p>
              <ul className="relative mt-5 space-y-2">
                {(pedidos ?? []).slice(0, 3).map((p) => (
                  <li key={p.id} className="line-clamp-2 rounded-2xl bg-white/10 p-3 text-sm">
                    “{p.texto}” <span className="text-white/60">· {p.nome_exibicao}</span>
                  </li>
                ))}
              </ul>
              <span className="relative mt-auto pt-6 font-semibold">
                <span className="mr-3 rounded-full bg-amber-400 px-3 py-1 text-sm text-zinc-900">🔥 {orandoAgora} orando agora</span>
                Entrar no quarto →
              </span>
            </Link>
            <Link href="/estudar/meus-documentos/novo?tipo=devocional" className="flex flex-col rounded-3xl bg-amarelo p-7 text-texto transition hover:-translate-y-1 lg:col-span-2">
              <span className="text-5xl" aria-hidden>📖</span>
              <p className="mt-3 font-titulo text-5xl leading-none tracking-wide">Monte seu devocional</p>
              <p className="mt-2 max-w-xl">Escolha um tema, separe os versículos, escreva suas anotações e salve em PDF para meditar, pregar ou evangelizar alguém.</p>
              <span className="mt-4 font-semibold underline underline-offset-4">Começar agora →</span>
            </Link>
            <Link href="/testemunhos" className="flex flex-col rounded-3xl bg-suave p-7 transition hover:-translate-y-1">
              <span className="text-5xl" aria-hidden>🙌</span>
              <p className="mt-3 font-titulo text-4xl leading-none tracking-wide">Testemunhos</p>
              {testemunho ? (
                <p className="mt-2 line-clamp-3 italic text-apagado">“{testemunho.titulo ?? testemunho.texto}” · {testemunho.nome_exibicao}</p>
              ) : (
                <p className="mt-2 text-apagado">Conte o que Deus fez na sua vida.</p>
              )}
              <span className="mt-auto pt-4 font-semibold underline underline-offset-4">Ler e contar o meu →</span>
            </Link>
            <Link href="/estudar/jogos" className="flex flex-col rounded-3xl bg-azul p-7 text-white transition hover:-translate-y-1">
              <span className="text-5xl" aria-hidden>🎮</span>
              <p className="mt-3 font-titulo text-4xl leading-none tracking-wide">Jogos bíblicos</p>
              <p className="mt-2 text-white/85">Quizzes, desafios e jogos para aprender se divertindo.</p>
              <span className="mt-auto pt-4 font-semibold underline underline-offset-4">Jogar →</span>
            </Link>
          </div>
        </Container>
      </section>

      {/* Cursos livres */}
      {!!cursosLivres?.length && (
        <Secao titulo="Cursos livres com certificado" acao={{ href: "/estudar/faculdade", rotulo: "Ver todos" }} className="bg-suave">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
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

      {/* Atalhos */}
      <Secao titulo="Para você">
        <Grade colunas={4}>
          <Cartao href="/assistir" rotulo="Assistir" titulo="Mensagens e cultos" texto="Assista de onde estiver." />
          <Cartao href="/estudar/faculdade" rotulo="Estudar" titulo="Faculdade IEQ Tulipas" texto="Cursos, trilhas e turmas." />
          <Cartao href="/igreja/grupos" rotulo="Pertencer" titulo="Grupos e ministérios" texto="Encontre o seu lugar." />
          <Cartao href="/oracoes" rotulo="Cuidar" titulo="Pedido de oração" texto="A gente ora com você." />
        </Grade>
      </Secao>

      {/* Agenda */}
      <Secao titulo="Agenda" acao={{ href: "/agenda", rotulo: "Ver tudo" }} className="bg-suave">
        <Grade colunas={4}>
          {eventos.map((e) => (
            <Cartao key={e.id} href={`/agenda/${e.slug}`} rotulo={`${dataCurta(e.inicio)} · ${hora(e.inicio)}`} titulo={e.titulo} texto={e.local} />
          ))}
        </Grade>
      </Secao>

      {/* Mensagens */}
      <Secao titulo="Últimas mensagens" acao={{ href: "/assistir", rotulo: "Todas" }}>
        <Grade>
          {(pregacoes ?? []).map((p) => (
            <Cartao key={p.slug} href={`/assistir/${p.slug}`} rotulo={dataSimples(p.data)} titulo={p.titulo} texto={[p.pregador, p.passagem_principal].filter(Boolean).join(" · ")} />
          ))}
        </Grade>
      </Secao>

      {destaque && (
        <Secao>
          <Link href={`/estudar/faculdade/${destaque.slug}`} className="block overflow-hidden rounded-3xl bg-texto p-8 text-fundo sm:p-12">
            <p className="text-xs font-bold uppercase tracking-widest text-amarelo">Curso para a comunidade</p>
            <p className="mt-2 font-titulo text-5xl tracking-wide">{destaque.titulo}</p>
            <p className="mt-2 text-zinc-300">{destaque.subtitulo}</p>
            <span className="mt-6 inline-block font-semibold underline underline-offset-4">Saiba mais →</span>
          </Link>
        </Secao>
      )}
    </>
  );
}
