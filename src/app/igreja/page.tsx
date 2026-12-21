import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { igreja } from "@/config/igreja";
import { configuracao, linkWhatsapp, proximosEventos, type ConfigIgreja, type Horario } from "@/lib/dados";
import { agruparHorarios, proximoCulto } from "@/lib/horarios";
import { Container } from "@/components/ui";
import { ItemEvento } from "@/components/item-evento";
import { Icone, tons, type NomeIcone, type Tom } from "@/components/icone";

export const metadata: Metadata = { title: "Igreja" };

type Bloco = [string, NomeIcone, string, string, Tom];
const CONHECA: Bloco[] = [
  ["/igreja/pastores", "usuario", "Nossos pastores", "Quem cuida da família", "amarelo"],
  ["/igreja/historia", "marcador", "Nossa história", "Do bairro ao mundo", "roxo"],
  ["/igreja/doutrina", "cruz", "O que cremos", "Evangelho Quadrangular", "vermelho"],
  ["/igreja/valores", "coracao", "Nossos valores", "O que nos guia", "azul"],
  ["/igreja/grupos", "pessoas", "Grupos e ministérios", "Encontre o seu lugar", "azul"],
];
const PARTICIPE: Bloco[] = [
  ["/sou-novo", "ola", "Sou novo aqui", "Comece por aqui", "amarelo"],
  ["/agenda", "calendario", "Agenda", "Cultos e eventos", "roxo"],
  ["/testemunhos", "aspas", "Testemunhos", "O que Deus tem feito", "vermelho"],
  ["/fotos", "camera", "Fotos e vídeos", "Momentos da igreja", "azul"],
  ["/igreja/empresarios", "caixa", "Empresários", "Negócios da nossa gente", "amarelo"],
  ["/igreja/contribua", "coracao", "Contribua", "Dízimos e ofertas", "escuro"],
];

function Blocos({ itens }: { itens: Bloco[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {itens.map(([href, icone, titulo, texto, tom]) => (
        <li key={href} className="odd:last:col-span-2 lg:odd:last:col-span-1">
          <Link href={href} className={`flex h-full flex-col gap-2 rounded-2xl p-4 transition hover:-translate-y-0.5 sm:p-5 ${tons[tom].cartao} ${tom === "escuro" ? "[--icone-corte:var(--texto)]" : ""}`}>
            <Icone nome={icone} className={`h-8 w-8 sm:h-9 sm:w-9 ${tons[tom].destaque}`} />
            <span>
              <span className="block font-bold leading-tight">{titulo}</span>
              <span className="mt-0.5 block text-xs opacity-70 sm:text-sm">{texto}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function Igreja() {
  const [{ valor: cfg }, { valor: horarios }, eventos, cultos] = await Promise.all([configuracao<ConfigIgreja>("igreja"), configuracao<Horario[]>("horarios"), proximosEventos(3), proximosEventos(8, "culto")]);
  const proximo = proximoCulto(horarios, cultos);
  const grade = agruparHorarios(horarios);
  const whatsapp = linkWhatsapp(cfg?.whatsapp, "Olá! Vim pelo site da IEQ Tulipas e quero conhecer melhor a igreja.");
  const dia = (d: string) => (/^(Segunda|Terça|Quarta|Quinta|Sexta)$/.test(d) ? `${d}-feira` : d);

  return (
    <>
      <header className="relative overflow-hidden bg-texto text-fundo">
        <Image src={igreja.marca.simboloBranco} alt="" width={340} height={240} className="pointer-events-none absolute -right-16 top-1/2 h-auto w-72 -translate-y-1/2 opacity-10 sm:right-6 sm:w-96 sm:opacity-20" />
        <Container className="relative py-8 sm:py-14">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-zinc-400">A Igreja</p>
          <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">Uma família para você</h1>
          <p className="mt-3 max-w-lg text-zinc-300 sm:text-lg">Conheça quem somos, no que cremos e como pertencer à <span className="notranslate" translate="no">{igreja.sigla}</span>.</p>
        </Container>
        <div className="faixa-quadrantes h-1.5" />
      </header>

      {/* Visite: próximo culto, horários e endereço num bloco só */}
      <section className="py-6 sm:py-10">
        <Container>
          <div className="overflow-hidden rounded-3xl border border-linha">
            <div className="grid sm:grid-cols-3">
              <div className="bg-amarelo p-5 text-texto sm:p-6">
                <p className="text-xs font-bold uppercase tracking-widest">Próximo culto</p>
                {proximo ? (
                  <>
                    <p className="mt-1 font-titulo text-4xl leading-none tracking-wide">
                      {proximo.quando} · {proximo.hora.replace(":", "h")}
                    </p>
                    <p className="text-sm">{proximo.nome}</p>
                  </>
                ) : (
                  <p className="mt-1">Horários em breve.</p>
                )}
              </div>
              <div className="border-b border-linha p-5 sm:border-b-0 sm:border-r sm:p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-apagado">Horários</p>
                <ul className="mt-2 space-y-1 text-sm">
                  {grade.map((g) => (
                    <li key={g.dia} className="flex justify-between gap-3">
                      <span className="font-semibold">{dia(g.dia)}</span>
                      <span>{g.horas.join(" e ")}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-3 p-5 sm:p-6">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-apagado"><Icone nome="pino" className="h-4 w-4 text-vermelho" /> Onde estamos</p>
                  <p className="mt-1 text-sm">{cfg?.endereco ?? "Endereço a confirmar com a igreja"}</p>
                </div>
                <div className="mt-auto flex flex-wrap gap-2">
                  <a href={cfg?.mapa_url ?? "/contato"} {...(cfg?.mapa_url ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="rounded-full bg-texto px-4 py-2 text-sm font-semibold text-fundo">
                    Como chegar
                  </a>
                  {whatsapp && (
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="rounded-full border border-linha px-4 py-2 text-sm font-semibold">
                      WhatsApp
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="pb-6 sm:pb-10">
        <Container>
          <h2 className="mb-3 font-titulo text-3xl tracking-wide sm:mb-4 sm:text-4xl">Conheça</h2>
          <Blocos itens={CONHECA} />
          <h2 className="mb-3 mt-8 font-titulo text-3xl tracking-wide sm:mb-4 sm:text-4xl">Participe</h2>
          <Blocos itens={PARTICIPE} />
        </Container>
      </section>

      {!!eventos.length && (
        <section className="faixa-degrade py-8 sm:py-12">
          <Container>
            <div className="mb-4 flex items-end justify-between gap-4">
              <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">Próximos eventos</h2>
              <Link href="/agenda" className="shrink-0 text-sm font-semibold underline-offset-4 hover:underline">
                Agenda completa →
              </Link>
            </div>
            <ul className="grid gap-3 lg:grid-cols-3">
              {eventos.map((e) => (
                <li key={e.id}>
                  <ItemEvento e={e} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <section className="py-8 sm:py-12">
        <Container>
          <Link href="/contato" className="flex items-center justify-between gap-4 rounded-3xl bg-texto p-5 text-fundo sm:p-8">
            <span>
              <span className="block font-titulo text-3xl tracking-wide sm:text-4xl">Fale com a gente</span>
              <span className="text-sm text-zinc-300 sm:text-base">Endereço, WhatsApp e redes sociais.</span>
            </span>
            <span className="text-3xl" aria-hidden>
              →
            </span>
          </Link>
        </Container>
      </section>
    </>
  );
}
