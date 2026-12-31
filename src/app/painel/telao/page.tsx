import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/aviso";
import { EntradaFoto } from "@/components/painel/entrada-foto";
import { Telao, type Tela } from "@/components/painel/telao";
import { Container, Vazio, campo } from "@/components/ui";
import { mostrarNoTelao, porFlyerNoTelao, porNoTelao, tirarDoTelao } from "@/lib/acoes/telao";
import { usuarioAtual } from "@/lib/auth";
import { proximosEventos } from "@/lib/dados";
import { criarClienteServidor } from "@/lib/supabase/server";
import { hora, horasAtras } from "@/lib/tempo";

export const metadata: Metadata = { title: "Telão do culto" };

const NOMES_POR_TELA = 6;
const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const quando = (iso: string) => `${maiuscula(new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "numeric", month: "long" }).format(new Date(iso)))} às ${hora(iso)}`;

export default async function PainelTelao({ searchParams }: PageProps<"/painel/telao">) {
  const u = await usuarioAtual();
  if (!u?.eTelao) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  const [{ data: itens }, eventos, { erro }] = await Promise.all([db.from("telao_itens").select("*").order("criado_em"), proximosEventos(12), searchParams]);
  const daSemana = eventos.filter((e) => e.inicio < horasAtras(-7 * 24));
  const avisos = (itens ?? []).filter((i) => i.tipo === "aviso");
  const nomes = (itens ?? []).filter((i) => i.tipo === "visitante" && i.mostrar);
  const esperando = (itens ?? []).filter((i) => i.tipo === "visitante" && !i.mostrar);

  const telasAvisos: Tela[] = [...avisos.map((a) => ({ alto: "Aviso", linhas: [a.texto] })), ...daSemana.map((e) => ({ alto: quando(e.inicio), linhas: [e.titulo] }))];
  const flyers = (itens ?? []).filter((i) => i.tipo === "flyer");
  const telasFlyers: Tela[] = [
    ...flyers.map((i) => ({ alto: "", linhas: [i.texto], imagem: i.imagem! })),
    ...daSemana.flatMap((e) => (e.arte_url ? [{ alto: "", linhas: [e.titulo], imagem: e.arte_url }] : [])),
  ];
  const telasNomes: Tela[] = [];
  for (let i = 0; i < nomes.length; i += NOMES_POR_TELA) telasNomes.push({ alto: "Que bom ter você aqui!", linhas: nomes.slice(i, i + NOMES_POR_TELA).map((x) => x.texto) });

  const bloco = "mt-8 rounded-3xl rounded-br-lg bg-suave p-5 sm:p-8";
  const titulo = "font-titulo text-3xl leading-none tracking-wide";
  const linha = "flex items-center justify-between gap-3 py-2";
  const tirar = (i: { id: string; texto: string }) => (
    <form action={tirarDoTelao}>
      <input type="hidden" name="id" value={i.id} />
      <button className="min-h-11 font-semibold underline underline-offset-4">Tirar<span className="sr-only"> {i.texto}</span></button>
    </form>
  );
  const colocar = (tipo: string, rotulo: string, maximo: number) => (
    <form action={porNoTelao} className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
      <input type="hidden" name="tipo" value={tipo} />
      <label className="font-semibold">
        {rotulo}
        <input name="texto" required minLength={2} maxLength={maximo} autoComplete="off" className={`${campo} mt-1 font-normal`} />
      </label>
      <button className="min-h-12 rounded-full border-2 border-texto px-5 font-bold">Colocar</button>
    </form>
  );

  return (
    <Container className="max-w-3xl py-8 sm:py-10">
      <h1 className="font-titulo text-4xl leading-none tracking-wide sm:text-5xl">Telão do culto</h1>
      <p className="mt-2">Abra no computador ligado ao telão. A tela troca sozinha a cada 10 segundos e pega o que outra pessoa colocar pelo celular.</p>
      {erro && <div className="mt-4"><Aviso tipo="erro">{erro === "flyer" ? "Não consegui enviar o flyer. Use uma imagem JPG ou PNG e tente de novo." : "Não consegui salvar. Tente de novo."}</Aviso></div>}

      <section aria-labelledby="visitantes" className={bloco}>
        <h2 id="visitantes" className={titulo}>Visitantes de hoje</h2>
        <p className="mt-2">Pergunte antes se a pessoa quer o nome no telão. Os nomes somem no dia seguinte.</p>
        {colocar("visitante", "Nome do visitante", 80)}
        {!!esperando.length && (
          <div className="mt-5">
            <h3 className="font-bold">Autorizaram pelo cartão. Confira e mostre:</h3>
            <ul className="divide-y divide-linha">
              {esperando.map((i) => (
                <li key={i.id} className={linha}>
                  <span className="min-w-0 break-words">{i.texto}</span>
                  <span className="flex shrink-0 items-center gap-4">
                    <form action={mostrarNoTelao}>
                      <input type="hidden" name="id" value={i.id} />
                      <button className="min-h-11 rounded-full bg-texto px-4 font-bold text-fundo">Mostrar<span className="sr-only"> {i.texto}</span></button>
                    </form>
                    {tirar(i)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {nomes.length ? <ul className="mt-5 divide-y divide-linha">{nomes.map((i) => <li key={i.id} className={linha}><span className="min-w-0 break-words font-bold">{i.texto}</span>{tirar(i)}</li>)}</ul> : <div className="mt-5"><Vazio>Nenhum nome para mostrar ainda.</Vazio></div>}
        <div className="mt-5"><Telao rotulo="Abrir visitantes no telão" telas={telasNomes} /></div>
      </section>

      <section aria-labelledby="avisos" className={bloco}>
        <h2 id="avisos" className={titulo}>Avisos da semana</h2>
        <p className="mt-2">Os cultos e eventos dos próximos 7 dias entram sozinhos. Escreva aqui só o que não está na agenda.</p>
        {colocar("aviso", "Aviso novo", 200)}
        {!!avisos.length && <ul className="mt-5 divide-y divide-linha">{avisos.map((i) => <li key={i.id} className={linha}><span className="min-w-0 break-words font-bold">{i.texto}</span>{tirar(i)}</li>)}</ul>}
        {!!daSemana.length && (
          <details className="mt-3">
            <summary className="min-h-11 cursor-pointer content-center font-semibold">Da agenda ({daSemana.length})</summary>
            <ul className="divide-y divide-linha">{daSemana.map((e) => <li key={e.id} className="py-2"><span className="font-bold">{e.titulo}</span><span className="block text-sm">{quando(e.inicio)}</span></li>)}</ul>
          </details>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <Telao rotulo="Abrir avisos no telão" telas={telasAvisos} />
          {!!telasFlyers.length && <Telao rotulo="Abrir avisos com o flyer" telas={[...telasFlyers, ...telasAvisos]} />}
        </div>
      </section>

      <section aria-labelledby="flyer" className={bloco}>
        <h2 id="flyer" className={titulo}>Flyer do culto</h2>
        <p className="mt-2">Se o culto já tem arte na agenda, ela entra sozinha. Com um flyer só, ele fica parado na tela. Com mais de um, eles vão se revezando.</p>
        <form action={porFlyerNoTelao} className="mt-5 grid gap-4">
          <label className="font-semibold">
            Nome do culto ou evento
            <input name="texto" required minLength={2} maxLength={200} autoComplete="off" className={`${campo} mt-1 font-normal`} />
          </label>
          <label className="font-semibold">
            Imagem do flyer
            <EntradaFoto nome="flyer" />
          </label>
          <button className="min-h-12 justify-self-start rounded-full border-2 border-texto px-5 font-bold">Colocar flyer</button>
        </form>
        {!!flyers.length && (
          <ul className="mt-5 divide-y divide-linha">
            {flyers.map((i) => (
              <li key={i.id} className={linha}>
                <span className="flex min-w-0 items-center gap-3 font-bold">
                  {/* eslint-disable-next-line @next/next/no-img-element -- miniatura do flyer enviado */}
                  <img src={i.imagem!} alt="" className="h-20 w-16 shrink-0 rounded-lg object-cover" />
                  <span className="min-w-0 break-words">{i.texto}</span>
                </span>
                {tirar(i)}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5"><Telao rotulo="Abrir flyer no telão" telas={telasFlyers} /></div>
      </section>
    </Container>
  );
}
