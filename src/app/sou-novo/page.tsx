import type { Metadata } from "next";
import Link from "@/components/link";
import { PaginaCms } from "@/components/pagina-cms";
import { PerguntasIgreja } from "@/components/perguntas-igreja";
import { Container } from "@/components/ui";
import { Icone, type NomeIcone } from "@/components/icone";
import { configuracao, proximosEventos, linkWhatsapp, type ConfigIgreja, type Horario } from "@/lib/dados";
import { agruparHorarios, proximoCulto } from "@/lib/horarios";
import { linkEmail, mensagemDaPagina } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Primeira visita à igreja: horários e como chegar", description: "Primeira vez na IEQ Tulipas? Veja os dias de culto, o endereço em Jundiaí, o que esperar e as perguntas mais comuns." };

const dia = (d: string) => (/^(Segunda|Terça|Quarta|Quinta|Sexta)$/.test(d) ? `${d}-feira` : d);

export default async function SouNovo() {
  const [{ valor: cfg }, { valor: horarios }, cultos] = await Promise.all([configuracao<ConfigIgreja>("igreja"), configuracao<Horario[]>("horarios"), proximosEventos(8, "culto")]);
  const whats = linkWhatsapp(cfg?.whatsapp, mensagemDaPagina("/sou-novo", ""));
  const proximo = proximoCulto(horarios, cultos);
  const grade = agruparHorarios(horarios);

  const passos = (
    <Container className="max-w-3xl pt-6 sm:pt-10">
      <ol className="space-y-4">
        <li className="overflow-hidden rounded-[2.25rem] rounded-br-lg bg-suave">
          <div className="flex items-center gap-3 bg-amarelo p-4 text-zinc-900 sm:p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-900 font-titulo text-2xl text-white">1</span>
            <span>
              <span className="block font-titulo text-2xl leading-none tracking-wide sm:text-3xl">Venha nos visitar</span>
              {proximo && (
                <span className="text-sm font-semibold">
                  Próximo culto: {proximo.quando} às {proximo.hora.replace(":", "h")}
                </span>
              )}
            </span>
          </div>
          <div className="space-y-3 p-4 sm:p-5">
            {!!grade.length && (
              <ul className="space-y-1 text-sm">
                {grade.map((g) => (
                  <li key={g.dia} className="flex justify-between gap-3">
                    <span className="font-semibold">{dia(g.dia)}</span>
                    <span>{g.horas.join(" e ")}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="flex items-center gap-1.5 text-sm text-apagado"><Icone nome="pino" className="h-4 w-4 text-vermelho" /> {cfg?.endereco ?? "Endereço a confirmar com a igreja"}</p>
            <div className="flex flex-wrap gap-2">
              <a href={cfg?.mapa_url ?? "/contato"} {...(cfg?.mapa_url ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="min-h-11 content-center rounded-full bg-texto px-4 text-sm font-bold text-fundo">
                Como chegar
              </a>
              <Link href="/agenda?tipo=culto" className="min-h-11 content-center rounded-full bg-fundo px-4 text-sm font-bold">
                Ver agenda
              </Link>
            </div>
          </div>
        </li>

        <li className="overflow-hidden rounded-[2.25rem] rounded-br-lg bg-suave">
          <div className="flex items-center gap-3 bg-azul p-4 text-white sm:p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white font-titulo text-2xl text-zinc-900">2</span>
            <span>
              <span className="block font-titulo text-2xl leading-none tracking-wide sm:text-3xl">Fale com a gente</span>
              <span className="text-sm">Tire dúvidas antes de vir, sem compromisso.</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-2 p-4 sm:p-5">
            <Link href="/visitante" className="min-h-11 content-center rounded-full bg-amarelo px-4 text-sm font-bold text-zinc-900">
              Deixar meu contato
            </Link>
            {whats && (
              <a href={whats} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-11 content-center rounded-full bg-texto px-4 text-sm font-bold text-fundo">
                <Icone nome="whatsapp" className="h-4 w-4" /> WhatsApp
              </a>
            )}
            {cfg?.email && (
              <a href={linkEmail(cfg.email, "/sou-novo", "", "Sou novo e quero participar")!} className="inline-flex items-center gap-1.5 min-h-11 content-center rounded-full bg-fundo px-4 text-sm font-bold">
                <Icone nome="envelope" className="h-4 w-4" /> E-mail
              </a>
            )}
            {cfg?.grupo_boas_vindas_url && (
              <a href={cfg.grupo_boas_vindas_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-11 content-center rounded-full bg-fundo px-4 text-sm font-bold">
                <Icone nome="pessoas" className="h-4 w-4" /> Grupo de boas-vindas
              </a>
            )}
            <Link href="/oracoes#enviar" className="inline-flex items-center gap-1.5 min-h-11 content-center rounded-full bg-fundo px-4 text-sm font-bold">
              <Icone nome="pomba" className="h-4 w-4" /> Pedir oração
            </Link>
            <Link href="/contato" className="min-h-11 content-center rounded-full bg-fundo px-4 text-sm font-bold">
              Outros contatos
            </Link>
          </div>
        </li>

        <li className="overflow-hidden rounded-[2.25rem] rounded-br-lg bg-suave">
          <div className="flex items-center gap-3 bg-roxo p-4 text-white sm:p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white font-titulo text-2xl text-zinc-900">3</span>
            <span>
              <span className="block font-titulo text-2xl leading-none tracking-wide sm:text-3xl">Dê os primeiros passos</span>
              <span className="text-sm">Para conhecer a fé e a família.</span>
            </span>
          </div>
          <ul className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-4 sm:p-5">
            {(
              [
                ["/me-converti", "coroa", "Me converti, e agora?"],
                ["/igreja/doutrina", "cruz", "O que cremos"],
                ["/igreja/grupos", "pessoas", "Grupos"],
                ["/assistir", "tela", "Mensagens"],
              ] as [string, NomeIcone, string][]
            ).map(([href, icone, rotulo]) => (
              <li key={href}>
                <Link href={href} className="flex h-full flex-col items-center gap-1 rounded-2xl bg-fundo p-3 text-center text-sm font-semibold hover:bg-linha">
                  <Icone nome={icone} className="h-8 w-8" />
                  {rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </li>
      </ol>
    </Container>
  );

  return (
    <PaginaCms
      slug="sou-novo"
      antes={passos}
      cor="amarelo"
      icone="ola"
    >
      <PerguntasIgreja cfg={cfg} grade={grade} />
    </PaginaCms>
  );
}
