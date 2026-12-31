import type { Metadata } from "next";
import Link from "@/components/link";
import { igreja } from "@/config/igreja";
import { configuracao, linkWhatsapp, proximosEventos, type ConfigIgreja, type Horario } from "@/lib/dados";
import { agruparHorarios, proximoCulto } from "@/lib/horarios";
import { Container, TopoPagina, FOLHA } from "@/components/ui";
import { ItemEvento } from "@/components/item-evento";
import { Icone, tons, type NomeIcone, type Tom } from "@/components/icone";

export const metadata: Metadata = { title: "Igreja evangélica em Jundiaí: conheça a nossa", description: "Conheça a Igreja do Evangelho Quadrangular Tulipas, igreja evangélica no Jardim das Tulipas, em Jundiaí: história, pastores, valores e grupos." };

type Bloco = [string, NomeIcone, string, string, Tom];
const CONHECA: Bloco[] = [
  ["/igreja/pastores", "usuario", "Nossos pastores", "Quem cuida da família", "amarelo"],
  ["/igreja/lideres", "pessoas", "Nossos líderes", "O anuário de quem serve", "vermelho"],
  ["/igreja/historia", "marcador", "Nossa história", "Do bairro ao mundo", "roxo"],
  ["/igreja/doutrina", "cruz", "O que cremos", "Evangelho Quadrangular", "vermelho"],
  ["/igreja/valores", "coracao", "Nossos valores", "O que nos guia", "azul"],
  ["/igreja/grupos", "pessoas", "Grupos e ministérios", "Encontre o seu lugar", "azul"],
  ["/igreja/celulas", "casa", "Células", "A igreja nas casas", "roxo"],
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
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
      {itens.map(([href, icone, titulo, texto, tom]) => (
        <li key={href} className="odd:last:col-span-2 lg:odd:last:col-span-1">
          <Link href={href} className={`flex h-full min-h-36 flex-col justify-between gap-3 p-4 transition active:scale-[0.97] sm:p-5 ${FOLHA} ${tons[tom].cartao} ${tom === "escuro" ? "[--icone-corte:var(--texto)]" : ""}`}>
            <Icone nome={icone} className={`h-10 w-10 ${tons[tom].destaque}`} />
            <span>
              <span className="block font-bold leading-tight">{titulo}</span>
              <span className="mt-0.5 block text-sm leading-snug">{texto}</span>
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
      <TopoPagina titulo="Uma família para você" resumo={<>Conheça quem somos, no que cremos e como pertencer à <span className="notranslate" translate="no">{igreja.sigla}</span>.</>} icone="igreja" />

      {/* Visite: próximo culto, horários e endereço num bloco só */}
      <section className="py-6 sm:py-10">
        <Container>
          <div>
            <div className="grid gap-6 sm:grid-cols-3 sm:gap-8">
              <div className="rounded-[2.25rem] rounded-br-lg bg-zinc-900 p-6 text-white">
                <p className="font-semibold text-amarelo">Próximo culto</p>
                {proximo ? (
                  <>
                    <p className="mt-1 font-titulo text-4xl leading-none tracking-wide">
                      {proximo.quando}, {proximo.hora.replace(":", "h")}
                    </p>
                    <p className="text-sm">{proximo.nome}</p>
                  </>
                ) : (
                  <p className="mt-1">Horários em breve.</p>
                )}
              </div>
              <div className="sm:py-4">
                <h2 className="font-titulo text-3xl leading-none tracking-wide">Horários</h2>
                <ul className="mt-2 divide-y divide-linha [&>li]:py-1.5">
                  {grade.map((g) => (
                    <li key={g.dia} className="flex justify-between gap-3">
                      <span className="font-semibold">{dia(g.dia)}</span>
                      <span>{g.horas.join(" e ")}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-3 sm:py-4">
                <div>
                  <h2 className="font-titulo text-3xl leading-none tracking-wide">Onde estamos</h2>
                  <p className="mt-2">{cfg?.endereco ?? "Endereço a confirmar com a igreja"}</p>
                </div>
                <div className="mt-auto flex flex-wrap gap-2">
                  <a href={cfg?.mapa_url ?? "/contato"} {...(cfg?.mapa_url ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="inline-flex min-h-12 items-center rounded-full bg-texto px-5 font-bold text-fundo">
                    Como chegar
                  </a>
                  {whatsapp && (
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center rounded-full border-2 border-texto px-5 font-bold">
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

      <section className="pb-6 sm:pb-10">
        <Container className="grid gap-4 lg:grid-cols-[1fr_1.6fr] lg:gap-12">
          <h2 className="text-balance font-titulo text-5xl leading-[0.95] tracking-wide sm:text-6xl">A igreja do Jardim das Tulipas</h2>
          <div className="space-y-4 text-lg leading-relaxed">
            <p>
              A <span className="notranslate" translate="no">{igreja.sigla}</span> fica no Jardim das Tulipas, em Jundiaí, e está de portas abertas para as famílias do bairro e de toda a região: crianças, jovens, casais e quem já tem muita estrada com Jesus.
            </p>
            <p>Nos cultos a gente canta, ouve a Bíblia e ora junto. Durante a semana, a vida continua nos grupos, nas casas e na ajuda de um para o outro.</p>
            <p>Você não precisa entender de igreja, conhecer alguém nem ter roupa especial. Venha como está. O bairro é seu, e esta casa também.</p>
          </div>
        </Container>
      </section>

      {!!eventos.length && (
        <section className="py-6 sm:py-10">
          <Container>
            <div className="mb-4 flex items-end justify-between gap-4">
              <h2 className="font-titulo text-3xl tracking-wide sm:text-4xl">Próximos eventos</h2>
              <Link href="/agenda" className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-suave px-4 text-sm font-bold hover:bg-linha">
                Agenda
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
          <Link href="/contato" className="flex items-center justify-between gap-4 rounded-[2.25rem] rounded-br-lg bg-amarelo p-6 text-zinc-900 transition active:scale-[0.98] sm:p-10">
            <span>
              <span className="block font-titulo text-3xl tracking-wide sm:text-4xl">Fale com a gente</span>
              <span className="sm:text-lg">Endereço, WhatsApp e redes sociais.</span>
            </span>
            <span className="text-3xl" aria-hidden>
              ›
            </span>
          </Link>
        </Container>
      </section>
    </>
  );
}
