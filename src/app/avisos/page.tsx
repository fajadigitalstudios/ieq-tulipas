import type { Metadata } from "next";
import Link from "@/components/link";
import { NovidadesDoSino } from "@/components/sininho";
import { novidadesDoSino } from "@/lib/novidades";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { marcarAvisosLidos } from "@/lib/acoes/avisos";
import { Botao, Container, Vazio } from "@/components/ui";
import { Icone } from "@/components/icone";

export const metadata: Metadata = { title: "Avisos e novidades", robots: { index: false } };

const quando = (iso: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

/** O que o sininho abre: recados da pessoa e novidades da igreja e do site, com ou sem conta. */
export default async function Avisos() {
  const u = await usuarioAtual();
  const novidades = await novidadesDoSino();
  const db = u && (await criarClienteServidor());
  const { data: avisos } = !db ? { data: null } : await db.from("avisos").select("id, titulo, texto, link, lido_em, criado_em").order("criado_em", { ascending: false }).limit(60);
  const novos = (avisos ?? []).filter((a) => !a.lido_em).length;

  return (
    <Container className="max-w-2xl py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Avisos e novidades</h1>
          <p className="mt-1 text-apagado">Seus recados e o que há de novo na igreja e no site.</p>
          <Link href="/lembretes" className="inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4">
            <Icone nome="sino" className="h-5 w-5" /> Receber na tela do celular
          </Link>
        </div>
        {novos > 0 && (
          <form action={marcarAvisosLidos}>
            <button className="min-h-11 rounded-full border border-linha px-4 text-sm font-semibold">Marcar recados como lidos</button>
          </form>
        )}
      </div>
      <NovidadesDoSino novidades={novidades} />
      <h2 className="mt-10 font-titulo text-3xl leading-none tracking-wide">Recados para você</h2>
      {!u ? (
        <div className="mt-4 rounded-3xl rounded-br-lg bg-suave p-5">
          <p>Entre na sua conta para ver os recados dos seus grupos e as suas escalas.</p>
          <Botao href="/entrar?voltar=/avisos" className="mt-4 w-full">Entrar</Botao>
        </div>
      ) : !avisos?.length ? (
        <div className="mt-8">
          <Vazio>Nenhum aviso por enquanto. Quando o seu grupo marcar uma reunião, ela aparece aqui.</Vazio>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-linha border-y border-linha">
          {avisos.map((a) => (
            <li key={a.id}>
              <Link href={a.link ?? "/avisos"} className={`flex gap-3 p-4 ${a.lido_em ? "" : "bg-amarelo-claro/60"}`}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-suave">
                  <Icone nome="calendario" className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 font-semibold leading-snug text-texto">
                    {!a.lido_em && <span className="h-2 w-2 shrink-0 rounded-full bg-vermelho" aria-label="Novo" />}
                    {a.titulo}
                  </span>
                  {a.texto && <span className="block text-sm text-apagado">{a.texto}</span>}
                  <span className="block text-xs text-apagado">{quando(a.criado_em)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
