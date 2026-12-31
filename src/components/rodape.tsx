import Image from "next/image";
import Link from "@/components/link";
import { igreja } from "@/config/igreja";
import { configuracao, type ConfigIgreja, type Horario } from "@/lib/dados";
import { agruparHorarios } from "@/lib/horarios";
import { MapaChegada } from "@/components/mapa-chegada";
import { SoNoInicio } from "@/components/so-no-inicio";
import { Icone, type NomeIcone } from "@/components/icone";
import { EmailContexto, WhatsContexto } from "@/components/whats-contexto";
import { BotaoCookies } from "@/components/aviso-privacidade";
import { FaleConosco } from "@/components/fale-conosco";
import { InstalarApp } from "@/components/instalar-app";
import { AtualizarApp } from "@/components/atualizar-app";
import { BotaoFacil } from "@/components/tema";
import { AREAS_COMUNIDADE } from "@/lib/cursos-comunidade";

const colunas = [
  { titulo: "Igreja", links: [["/igreja/pastores", "Pastores"], ["/igreja/lideres", "Nossos líderes"], ["/igreja/historia", "Nossa história"], ["/igreja/doutrina", "O que cremos"], ["/igreja/grupos", "Grupos"], ["/igreja/celulas", "Células"], ["/igreja/contribua", "Contribua"]] },
  { titulo: "Participe", links: [["/sou-novo", "Sou novo aqui"], ["/me-converti", "Me converti, e agora?"], ["/passeio", "Conheça o site"], ["/agenda", "Agenda"], ["/oracoes", "Pedidos de oração"], ["/ajuda", "Mural de ajuda"], ["/testemunhos", "Testemunhos"], ["/fotos", "Fotos e vídeos"], ["/contato", "Contato"]] },
  { titulo: "Conteúdo", links: [["/assistir", "Mensagens"], ["/assistir/louvores", "Louvores"], ["/estudar/trilhas", "Trilhas de cursos"], ["/estudar/biblia", "Bíblia"], ["/kids", "Área Kids"]] },
  { titulo: "Comunidade", links: [...AREAS_COMUNIDADE.map((a) => [`/estudar/trilhas/cidadania/${a.id}`, a.titulo]), ["/igreja/empresarios", "Guia de empresários"]] },
];

const CONTATO = "flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-3xl rounded-br-md bg-fundo px-1 py-3 text-center text-xs font-semibold leading-tight transition [overflow-wrap:anywhere] hover:bg-suave active:scale-95";

export async function Rodape() {
  const [{ valor: cfg }, { valor: horarios }] = await Promise.all([configuracao<ConfigIgreja>("igreja"), configuracao<Horario[]>("horarios")]);
  const grade = agruparHorarios(horarios);
  const redes = ([
    cfg?.instagram && ([cfg.instagram, "instagram", "Instagram"] as const),
    cfg?.youtube && ([cfg.youtube, "youtube", "YouTube"] as const),
    cfg?.mapa_url && ([cfg.mapa_url, "bussola", "Como chegar"] as const),
  ] as (readonly [string, string, string] | null | undefined | "")[]).filter((r): r is readonly [string, string, string] => !!r);

  return (
    <>
    {cfg?.whatsapp && <FaleConosco numero={cfg.whatsapp} padrao={cfg.whatsapp_mensagem} />}
    <footer className="mt-10 bg-areia pb-24 text-texto md:pb-10">
      <div className="faixa-quadrantes h-1" />
      {/* Visita: o mapa que sai do Brasil e chega na porta da igreja */}
      <SoNoInicio>
        <section id="visita" className="mx-auto grid max-w-6xl scroll-mt-16 gap-6 px-5 pt-10 sm:pt-14 lg:grid-cols-[1fr_1.7fr] lg:gap-10">
          <div className="flex flex-col gap-5 lg:justify-between">
            <h2 className="font-titulo text-5xl leading-none tracking-wide sm:text-6xl lg:text-5xl">Venha para o culto</h2>
            <dl className="grid grid-cols-3 gap-2 lg:flex-1">
              {grade.map((g) => (
                <div key={g.dia} className="flex flex-col items-center gap-1 lg:justify-center rounded-3xl rounded-br-md bg-fundo px-2 py-4 text-center">
                  <dt className="font-semibold">{g.dia}</dt>
                  {g.horas.map((h) => (
                    <dd key={h} className="font-titulo text-3xl leading-none tracking-wide destaque-rodape text-vermelho sm:text-4xl lg:text-5xl">
                      {h}
                    </dd>
                  ))}
                </div>
              ))}
            </dl>
            <address className="flex gap-3 text-lg font-semibold not-italic leading-snug">
              <Icone nome="pino" className="mt-0.5 h-6 w-6 shrink-0 destaque-rodape text-vermelho" />
              <span>
                <span className="notranslate block" translate="no">{igreja.nome}</span>
                {cfg?.endereco ?? "Endereço a confirmar com a igreja"}
                <span className="block text-base font-normal">
                  {cfg?.cidade ?? igreja.cidade}
                  {cfg?.cep ? `, CEP ${cfg.cep}` : ""}
                </span>
              </span>
            </address>
          </div>
          {cfg?.lat != null && cfg?.lng != null && <MapaChegada lat={cfg.lat} lng={cfg.lng} endereco={cfg.endereco ?? ""} cidade={cfg.cidade ?? igreja.cidade} mapaUrl={cfg.mapa_url} />}
        </section>
      </SoNoInicio>
      {/* Marca e contatos em uma linha só; no celular, um embaixo do outro */}
      <div className="mx-auto grid max-w-6xl gap-6 px-5 pt-12 sm:pt-16 md:grid-cols-2 md:items-center">
        <div className="flex flex-col items-center gap-3 md:items-start">
          <Image src={igreja.marca.oficial} alt={igreja.nome} width={1000} height={383} sizes="210px" className="logo-topo h-20 w-auto" />
          <SoNoInicio fora>
            <p className="text-center text-sm md:text-left">{cfg?.endereco ?? igreja.cidade}</p>
          </SoNoInicio>
        </div>
        {(!!redes.length || cfg?.whatsapp || cfg?.email) && (
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(calc(4.6rem*var(--escala-letra)),1fr))] gap-2">
            {cfg?.whatsapp && (
              <li>
                <WhatsContexto numero={cfg.whatsapp} padrao={cfg.whatsapp_mensagem} className={CONTATO}>
                  <Icone nome="whatsapp" className="h-7 w-7 destaque-rodape text-vermelho" /> WhatsApp
                </WhatsContexto>
              </li>
            )}
            {cfg?.email && (
              <li>
                <EmailContexto email={cfg.email} className={CONTATO}>
                  <Icone nome="envelope" className="h-7 w-7 destaque-rodape text-vermelho" /> E-mail
                </EmailContexto>
              </li>
            )}
            {redes.map(([href, icone, rotulo]) => (
              <li key={rotulo}>
                <a href={href} target="_blank" rel="noopener noreferrer" className={CONTATO}>
                  <Icone nome={icone as NomeIcone} className="h-7 w-7 destaque-rodape text-vermelho" /> {rotulo}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      <nav aria-label="Páginas do site" className="mx-auto mt-8 max-w-6xl px-5">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-texto/20 py-8 md:grid-cols-4">
          {colunas.map((c) => (
            <div key={c.titulo}>
              <p className="font-titulo text-3xl leading-none tracking-wide">{c.titulo}</p>
              <ul className="mt-2 text-[0.95rem] leading-tight">
                {c.links.map(([href, rotulo]) => (
                  <li key={href}>
                    <Link href={href} className="flex min-h-10 items-center hover:underline">
                      {rotulo}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
      <div className="mx-auto mb-4 max-w-6xl px-5">
        <BotaoFacil className="flex min-h-14 w-full items-center justify-center gap-3 rounded-full border-2 border-texto px-5 font-bold leading-tight [--icone-corte:var(--areia)] sm:w-auto" />
      </div>
      <InstalarApp />
      <AtualizarApp />
      <div className="mx-auto max-w-6xl px-5 text-center text-xs leading-relaxed md:text-left">
        © {new Date().getFullYear()} <span className="notranslate" translate="no">{igreja.nome}</span>. Feito com Tessalônica.
        <span className="mt-1 flex justify-center gap-4 md:mt-0 md:inline-flex md:pl-3">
          <Link href="/privacidade" className="inline-flex min-h-10 items-center underline underline-offset-2">
            Privacidade
          </Link>
          <Link href="/termos" className="inline-flex min-h-10 items-center underline underline-offset-2">
            Termos de uso
          </Link>
          <BotaoCookies />
        </span>
      </div>
    </footer>
    </>
  );
}
