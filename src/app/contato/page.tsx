import type { Metadata } from "next";
import { PaginaCms } from "@/components/pagina-cms";
import { Container } from "@/components/ui";
import { Icone, type NomeIcone } from "@/components/icone";
import { configuracao, linkWhatsapp, type ConfigIgreja, type Horario } from "@/lib/dados";
import { agruparHorarios } from "@/lib/horarios";
import { igreja } from "@/config/igreja";
import { MapaChegada } from "@/components/mapa-chegada";
import Link from "@/components/link";
import { TIPOS_CONVERSA } from "@/lib/conversas";
import { linkEmail, mensagemDaPagina } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Contato e endereço", description: "Endereço, mapa, WhatsApp e e-mail da IEQ Tulipas, a Igreja Quadrangular do Jardim das Tulipas, em Jundiaí." };

const dia = (d: string) => (/^(Segunda|Terça|Quarta|Quinta|Sexta)$/.test(d) ? `${d}-feira` : d);

export default async function Contato() {
  const [{ valor: cfg }, { valor: horarios }] = await Promise.all([configuracao<ConfigIgreja>("igreja"), configuracao<Horario[]>("horarios")]);
  const whats = linkWhatsapp(cfg?.whatsapp, mensagemDaPagina("/contato", ""));
  const grade = agruparHorarios(horarios);

  // Só aparecem os canais que a igreja já preencheu no painel
  const canais = [
    whats && { href: whats, icone: "whatsapp", rotulo: "WhatsApp", texto: "Resposta mais rápida", cor: "bg-amarelo text-zinc-900 [--icone-corte:var(--amarelo)]" },
    cfg?.mapa_url && { href: cfg.mapa_url, icone: "pino", rotulo: "Como chegar", texto: "Abrir no mapa", cor: "bg-texto text-fundo" },
    cfg?.instagram && { href: cfg.instagram, icone: "instagram", rotulo: "Instagram", texto: "Fotos e avisos", cor: "bg-roxo text-white" },
    cfg?.youtube && { href: cfg.youtube, icone: "youtube", rotulo: "YouTube", texto: "Cultos e mensagens", cor: "bg-vermelho text-white" },
    cfg?.email && { href: linkEmail(cfg.email, "/contato", "", "Contato pelo site")!, icone: "envelope", rotulo: "E-mail", texto: cfg.email, cor: "bg-azul-claro text-azul" },
  ].filter(Boolean) as { href: string; icone: NomeIcone; rotulo: string; texto: string; cor: string }[];

  const blocos = (
    <Container className="max-w-3xl pt-6 sm:pt-10">
      {!!canais.length && (
        <ul className="grid grid-cols-2 gap-3">
          {canais.map((c, i) => (
            <li key={c.rotulo} className={i === 0 && canais.length % 2 === 1 ? "col-span-2" : ""}>
              <a href={c.href} target="_blank" rel="noopener noreferrer" className={`flex h-full flex-col gap-1 rounded-[1.75rem] rounded-br-lg p-4 transition active:scale-[0.97] sm:p-5 ${c.cor}`}>
                <Icone nome={c.icone} className="h-8 w-8" />
                <span className="font-bold">{c.rotulo}</span>
                <span className="truncate text-sm">{c.texto}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <h2 className="flex items-center gap-2 font-titulo text-3xl tracking-wide"><Icone nome="pino" className="h-6 w-6" /> Endereço</h2>
          <p className="mt-1">{cfg?.endereco ?? "A confirmar com a igreja"}</p>
          <p className="text-sm text-apagado">
            {cfg?.cidade ?? igreja.cidade}
            {cfg?.cep ? ` · CEP ${cfg.cep}` : ""}
          </p>
        </div>
        {!!grade.length && (
          <div>
            <h2 className="flex items-center gap-2 font-titulo text-3xl tracking-wide"><Icone nome="relogio" className="h-6 w-6" /> Cultos</h2>
            <ul className="mt-1 divide-y divide-linha [&>li]:py-2">
              {grade.map((g) => (
                <li key={g.dia} className="flex justify-between gap-3">
                  <span className="font-semibold">{dia(g.dia)}</span>
                  <span>{g.horas.join(" e ")}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <section className="mt-10 rounded-[2.25rem] rounded-br-lg bg-zinc-900 p-5 text-white [--icone-corte:var(--color-zinc-900)] sm:p-8" aria-labelledby="linha-privada">
        <Icone nome="cadeado" className="h-10 w-10 text-amarelo" />
        <h2 id="linha-privada" className="mt-1 font-titulo text-4xl tracking-wide sm:text-5xl">Linha privada com a igreja</h2>
        <p className="mt-2 max-w-xl text-zinc-300">
          Mande uma mensagem, faça uma solicitação ou peça ajuda. Só você e a igreja veem a conversa. Pedidos de ajuda e de missões são lidos apenas pelos pastores.
        </p>
        <ul className="mt-5 grid grid-cols-2 gap-3">
          {Object.entries(TIPOS_CONVERSA).map(([k, t]) => (
            <li key={k}>
              <Link href={`/contato/mensagens/nova?tipo=${k}`} className={`flex h-full flex-col gap-1 rounded-2xl p-4 transition active:scale-[0.98] ${t.cor}`}>
                <Icone nome={t.icone} className="h-7 w-7" />
                <span className="font-bold text-texto">{t.rotulo}</span>
                <span className="text-sm leading-snug text-texto">{t.texto}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <Link href="/contato/mensagens" className="inline-flex items-center rounded-full min-h-11 bg-white/15 px-4 font-semibold">Minhas conversas</Link>
          {whats && (
            <a href={whats} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full min-h-11 bg-white/15 px-4 font-semibold">
              <Icone nome="whatsapp" className="h-4 w-4" /> WhatsApp
            </a>
          )}
          {cfg?.email && (
            <a href={linkEmail(cfg.email, "/contato", "", "Contato pelo site")!} className="inline-flex items-center gap-1.5 rounded-full min-h-11 bg-white/15 px-4 font-semibold">
              <Icone nome="envelope" className="h-4 w-4" /> E-mail
            </a>
          )}
        </div>
        <p className="mt-4 text-sm text-zinc-300">Para usar, entre com sua conta (é grátis). Assim só você recebe a resposta.</p>
      </section>
      {cfg?.lat != null && cfg?.lng != null && (
        <section className="mt-8" aria-labelledby="como-chegar">
          <h2 id="como-chegar" className="mb-3 font-titulo text-4xl tracking-wide">Como chegar</h2>
          <MapaChegada lat={cfg.lat} lng={cfg.lng} endereco={cfg.endereco ?? ""} cidade={cfg.cidade ?? igreja.cidade} mapaUrl={cfg.mapa_url} />
        </section>
      )}
    </Container>
  );

  return (
    <PaginaCms
      slug="contato"
      antes={blocos}
      icone="balao"
    />
  );
}
