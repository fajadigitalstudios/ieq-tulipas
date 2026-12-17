import type { Metadata } from "next";
import { PaginaCms } from "@/components/pagina-cms";
import { Container } from "@/components/ui";
import { Icone, type NomeIcone } from "@/components/icone";
import { configuracao, linkWhatsapp, type ConfigIgreja, type Horario } from "@/lib/dados";
import { agruparHorarios } from "@/lib/horarios";
import { igreja } from "@/config/igreja";
import { MapaChegada } from "@/components/mapa-chegada";
import Link from "next/link";
import { TIPOS_CONVERSA } from "@/lib/conversas";
import { linkEmail, mensagemDaPagina } from "@/lib/whatsapp";
import { Paisagem } from "@/components/paisagem";

export const metadata: Metadata = { title: "Contato" };

const dia = (d: string) => (/^(Segunda|Terça|Quarta|Quinta|Sexta)$/.test(d) ? `${d}-feira` : d);

export default async function Contato() {
  const [{ valor: cfg }, { valor: horarios }] = await Promise.all([configuracao<ConfigIgreja>("igreja"), configuracao<Horario[]>("horarios")]);
  const whats = linkWhatsapp(cfg?.whatsapp, mensagemDaPagina("/contato", ""));
  const grade = agruparHorarios(horarios);

  // Só aparecem os canais que a igreja já preencheu no painel
  const canais = [
    whats && { href: whats, icone: "whatsapp", rotulo: "WhatsApp", texto: "Resposta mais rápida", cor: "bg-amarelo text-texto" },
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
              <a href={c.href} target="_blank" rel="noopener noreferrer" className={`flex h-full flex-col gap-1 rounded-3xl p-4 transition active:scale-[0.98] sm:p-5 ${c.cor}`}>
                <Icone nome={c.icone} className="h-8 w-8" />
                <span className="font-bold">{c.rotulo}</span>
                <span className="truncate text-xs opacity-80">{c.texto}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-3xl border border-linha p-5">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-apagado"><Icone nome="pino" className="h-4 w-4 text-vermelho" /> Endereço</p>
          <p className="mt-1">{cfg?.endereco ?? "A confirmar com a igreja"}</p>
          <p className="text-sm text-apagado">
            {cfg?.cidade ?? igreja.cidade}
            {cfg?.cep ? ` · CEP ${cfg.cep}` : ""}
          </p>
        </div>
        {!!grade.length && (
          <div className="rounded-3xl border border-linha p-5">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-apagado"><Icone nome="relogio" className="h-4 w-4 text-roxo" /> Cultos</p>
            <ul className="mt-1 space-y-1 text-sm">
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
      <section className="mt-8 rounded-3xl bg-texto p-5 text-fundo sm:p-8" aria-labelledby="linha-privada">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-amarelo">
          <Icone nome="cadeado" className="h-4 w-4" /> Confidencial
        </p>
        <h2 id="linha-privada" className="mt-1 font-titulo text-4xl tracking-wide sm:text-5xl">Linha privada com a igreja</h2>
        <p className="mt-2 max-w-xl text-fundo/75">
          Mande uma mensagem, faça uma solicitação ou peça ajuda. Só você e a igreja veem a conversa. Pedidos de ajuda e de missões são lidos apenas pelos pastores.
        </p>
        <ul className="mt-5 grid grid-cols-2 gap-3">
          {Object.entries(TIPOS_CONVERSA).map(([k, t]) => (
            <li key={k}>
              <Link href={`/contato/mensagens/nova?tipo=${k}`} className={`flex h-full flex-col gap-1 rounded-2xl p-4 transition active:scale-[0.98] ${t.cor}`}>
                <Icone nome={t.icone} className="h-7 w-7" />
                <span className="font-bold text-texto">{t.rotulo}</span>
                <span className="text-xs leading-snug text-texto/70">{t.texto}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <Link href="/contato/mensagens" className="rounded-full bg-fundo/10 px-4 py-2 font-semibold">Minhas conversas</Link>
          {whats && (
            <a href={whats} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-fundo/10 px-4 py-2 font-semibold">
              <Icone nome="whatsapp" className="h-4 w-4" /> WhatsApp
            </a>
          )}
          {cfg?.email && (
            <a href={linkEmail(cfg.email, "/contato", "", "Contato pelo site")!} className="inline-flex items-center gap-1.5 rounded-full bg-fundo/10 px-4 py-2 font-semibold">
              <Icone nome="envelope" className="h-4 w-4" /> E-mail
            </a>
          )}
        </div>
        <p className="mt-4 text-xs text-fundo/60">Para usar, entre com sua conta (é grátis). Assim só você recebe a resposta.</p>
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
      topo={(p) => (
        <header className="relative isolate overflow-hidden bg-gradient-to-br from-zinc-950 via-zinc-900 to-roxo/40 text-white">
        <Paisagem arte={9} />
          <Container className="max-w-3xl py-8 sm:py-14">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amarelo">Contato</p>
            <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">{p.titulo}</h1>
            {p.resumo && <p className="mt-3 max-w-xl text-white/75 sm:text-lg">{p.resumo}</p>}
          </Container>
        </header>
      )}
    />
  );
}
