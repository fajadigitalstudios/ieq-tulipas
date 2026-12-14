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
  const [{ valor: cfg, demo }, { valor: horarios }, eventos, { data: pregacoes }, { data: destaque }] = await Promise.all([
    configuracao<ConfigIgreja>("igreja"),
    configuracao<Horario[]>("horarios"),
    proximosEventos(4),
    supabase.from("pregacoes").select("slug, titulo, pregador, data, passagem_principal").order("data", { ascending: false }).limit(3),
    supabase.from("cursos").select("slug, titulo, subtitulo").eq("destaque_home", true).limit(1).maybeSingle(),
  ]);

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
