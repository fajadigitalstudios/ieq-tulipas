import type { Metadata } from "next";
import { PaginaCms } from "@/components/pagina-cms";
import { Container } from "@/components/ui";
import { configuracao, linkWhatsapp, type ConfigIgreja, type Horario } from "@/lib/dados";
import { agruparHorarios } from "@/lib/horarios";
import { igreja } from "@/config/igreja";

export const metadata: Metadata = { title: "Contato" };

const dia = (d: string) => (/^(Segunda|Terça|Quarta|Quinta|Sexta)$/.test(d) ? `${d}-feira` : d);

export default async function Contato() {
  const [{ valor: cfg }, { valor: horarios }] = await Promise.all([configuracao<ConfigIgreja>("igreja"), configuracao<Horario[]>("horarios")]);
  const whats = linkWhatsapp(cfg?.whatsapp, cfg?.whatsapp_mensagem);
  const grade = agruparHorarios(horarios);

  // Só aparecem os canais que a igreja já preencheu no painel
  const canais = [
    whats && { href: whats, emoji: "💬", rotulo: "WhatsApp", texto: "Resposta mais rápida", cor: "bg-emerald-600 text-white" },
    cfg?.mapa_url && { href: cfg.mapa_url, emoji: "📍", rotulo: "Como chegar", texto: "Abrir no mapa", cor: "bg-texto text-fundo" },
    cfg?.instagram && { href: cfg.instagram, emoji: "📸", rotulo: "Instagram", texto: "Fotos e avisos", cor: "bg-gradient-to-br from-fuchsia-600 to-orange-500 text-white" },
    cfg?.youtube && { href: cfg.youtube, emoji: "▶️", rotulo: "YouTube", texto: "Cultos e mensagens", cor: "bg-red-600 text-white" },
    cfg?.email && { href: `mailto:${cfg.email}`, emoji: "✉️", rotulo: "E-mail", texto: cfg.email, cor: "bg-sky-100 text-zinc-900" },
  ].filter(Boolean) as { href: string; emoji: string; rotulo: string; texto: string; cor: string }[];

  const blocos = (
    <Container className="max-w-3xl pt-6 sm:pt-10">
      {!!canais.length && (
        <ul className="grid grid-cols-2 gap-3">
          {canais.map((c, i) => (
            <li key={c.rotulo} className={i === 0 && canais.length % 2 === 1 ? "col-span-2" : ""}>
              <a href={c.href} target="_blank" rel="noopener noreferrer" className={`flex h-full flex-col gap-1 rounded-3xl p-4 transition active:scale-[0.98] sm:p-5 ${c.cor}`}>
                <span className="text-3xl" aria-hidden>{c.emoji}</span>
                <span className="font-bold">{c.rotulo}</span>
                <span className="truncate text-xs opacity-80">{c.texto}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-3xl border border-linha p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-apagado">📍 Endereço</p>
          <p className="mt-1">{cfg?.endereco ?? "A confirmar com a igreja"}</p>
          <p className="text-sm text-apagado">{cfg?.cidade ?? igreja.cidade}</p>
        </div>
        {!!grade.length && (
          <div className="rounded-3xl border border-linha p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-apagado">🕒 Cultos</p>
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
    </Container>
  );

  return (
    <PaginaCms
      slug="contato"
      antes={blocos}
      topo={(p) => (
        <header className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-emerald-950 text-white">
          <Container className="max-w-3xl py-8 sm:py-14">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-300">Contato</p>
            <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">{p.titulo}</h1>
            {p.resumo && <p className="mt-3 max-w-xl text-white/75 sm:text-lg">{p.resumo}</p>}
          </Container>
        </header>
      )}
    />
  );
}
