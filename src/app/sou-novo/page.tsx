import type { Metadata } from "next";
import Link from "next/link";
import { PaginaCms } from "@/components/pagina-cms";
import { Container } from "@/components/ui";
import { configuracao, linkWhatsapp, type ConfigIgreja, type Horario } from "@/lib/dados";
import { agruparHorarios, proximoCulto } from "@/lib/horarios";

export const metadata: Metadata = { title: "Sou novo aqui" };

const dia = (d: string) => (/^(Segunda|Terça|Quarta|Quinta|Sexta)$/.test(d) ? `${d}-feira` : d);

export default async function SouNovo() {
  const [{ valor: cfg }, { valor: horarios }] = await Promise.all([configuracao<ConfigIgreja>("igreja"), configuracao<Horario[]>("horarios")]);
  const whats = linkWhatsapp(cfg?.whatsapp, cfg?.whatsapp_mensagem);
  const proximo = proximoCulto(horarios);
  const grade = agruparHorarios(horarios);

  const passos = (
    <Container className="max-w-3xl pt-6 sm:pt-10">
      <ol className="space-y-4">
        <li className="overflow-hidden rounded-3xl border border-linha">
          <div className="flex items-center gap-3 bg-amarelo p-4 text-texto sm:p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-texto font-titulo text-2xl text-amarelo">1</span>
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
            <p className="text-sm text-apagado">📍 {cfg?.endereco ?? "Endereço a confirmar com a igreja"}</p>
            <div className="flex flex-wrap gap-2">
              <a href={cfg?.mapa_url ?? "/contato"} {...(cfg?.mapa_url ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="rounded-full bg-texto px-4 py-2 text-sm font-semibold text-fundo">
                Como chegar
              </a>
              <Link href="/agenda?tipo=culto" className="rounded-full border border-linha px-4 py-2 text-sm font-semibold">
                Ver agenda
              </Link>
            </div>
          </div>
        </li>

        <li className="overflow-hidden rounded-3xl border border-linha">
          <div className="flex items-center gap-3 bg-emerald-100 p-4 text-zinc-900 sm:p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-titulo text-2xl text-white">2</span>
            <span>
              <span className="block font-titulo text-2xl leading-none tracking-wide sm:text-3xl">Fale com a gente</span>
              <span className="text-sm">Tire dúvidas antes de vir, sem compromisso.</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-2 p-4 sm:p-5">
            {whats && (
              <a href={whats} target="_blank" rel="noopener noreferrer" className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">
                💬 WhatsApp
              </a>
            )}
            {cfg?.grupo_boas_vindas_url && (
              <a href={cfg.grupo_boas_vindas_url} target="_blank" rel="noopener noreferrer" className="rounded-full border border-linha px-4 py-2 text-sm font-semibold">
                👋 Grupo de boas-vindas
              </a>
            )}
            <Link href="/oracoes#enviar" className="rounded-full border border-linha px-4 py-2 text-sm font-semibold">
              🙏 Pedir oração
            </Link>
            <Link href="/contato" className="rounded-full border border-linha px-4 py-2 text-sm font-semibold">
              Outros contatos
            </Link>
          </div>
        </li>

        <li className="overflow-hidden rounded-3xl border border-linha">
          <div className="flex items-center gap-3 bg-sky-100 p-4 text-zinc-900 sm:p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-600 font-titulo text-2xl text-white">3</span>
            <span>
              <span className="block font-titulo text-2xl leading-none tracking-wide sm:text-3xl">Dê os primeiros passos</span>
              <span className="text-sm">Para conhecer a fé e a família.</span>
            </span>
          </div>
          <ul className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-4 sm:p-5">
            {[
              ["/estudar/faculdade/primeiros-passos", "🎓", "Curso Primeiros passos"],
              ["/igreja/doutrina", "✝️", "O que cremos"],
              ["/igreja/grupos", "🤝", "Grupos"],
              ["/assistir", "📺", "Mensagens"],
            ].map(([href, emoji, rotulo]) => (
              <li key={href}>
                <Link href={href} className="flex h-full flex-col items-center gap-1 rounded-2xl bg-suave p-3 text-center text-sm font-semibold hover:bg-linha">
                  <span className="text-2xl" aria-hidden>{emoji}</span>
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
      topo={(p) => (
        <header className="bg-gradient-to-br from-amber-300 via-yellow-200 to-emerald-200 text-zinc-900">
          <Container className="max-w-3xl py-8 sm:py-14">
            <p className="text-4xl sm:text-5xl" aria-hidden>👋</p>
            <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide sm:text-7xl">{p.titulo}</h1>
            {p.resumo && <p className="mt-3 max-w-xl text-zinc-700 sm:text-lg">{p.resumo}</p>}
          </Container>
        </header>
      )}
    />
  );
}
