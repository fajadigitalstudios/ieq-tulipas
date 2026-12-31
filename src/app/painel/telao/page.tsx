import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/aviso";
import { BaixarTelas } from "@/components/painel/baixar-telas";
import { EntradaFoto } from "@/components/painel/entrada-foto";
import { EnviarLink } from "@/components/painel/enviar-link";
import { Telao, type Tela } from "@/components/painel/telao";
import { Container, Vazio, campo } from "@/components/ui";
import { criarConviteGrupo } from "@/lib/acoes/convites";
import { editarNoTelao, mostrarNoTelao, porFlyerNoTelao, porNoTelao, tirarDoTelao } from "@/lib/acoes/telao";
import { usuarioAtual } from "@/lib/auth";
import { VERSAO_LIVRE, lerCapitulo } from "@/lib/biblia";
import { proximosEventos, siteUrl } from "@/lib/dados";
import { lerReferencia } from "@/lib/referencia";
import { criarClienteServidor } from "@/lib/supabase/server";
import { TopoPainel } from "@/components/painel/topo";
import { chaveDia, hora, horasAtras } from "@/lib/tempo";

export const metadata: Metadata = { title: "Telão do culto" };

const NOMES_POR_TELA = 6;
const VERSOS_NO_MAXIMO = 12;
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const quando = (iso: string) => `${maiuscula(new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "numeric", month: "long" }).format(new Date(iso)))} às ${hora(iso)}`;

export default async function PainelTelao({ searchParams }: PageProps<"/painel/telao">) {
  const u = await usuarioAtual();
  if (!u?.eTelao) redirect("/painel?sem_permissao=1");
  const db = await criarClienteServidor();
  const [{ data: itens }, eventos, sp] = await Promise.all([db.from("telao_itens").select("*").order("criado_em"), proximosEventos(12), searchParams]);
  const { erro } = sp;
  const mes = Number(chaveDia(new Date()).slice(5, 7));
  const { data: aniversariantes } = await db.rpc("aniversariantes", { p_mes: mes });
  // Cada versículo vira uma tela, para a letra ficar grande
  const pedido = typeof sp.versiculo === "string" ? sp.versiculo.slice(0, 60).trim() : "";
  const ref = pedido ? lerReferencia(pedido) : null;
  const versos = ref?.inicio ? ((await lerCapitulo(ref.livro, ref.capitulo)) ?? []).filter(([n]) => n >= ref.inicio! && n <= ref.fim!).slice(0, VERSOS_NO_MAXIMO) : [];
  const telasVersos: Tela[] = versos.map(([n, texto]) => ({ alto: `${ref!.livro.nome} ${ref!.capitulo}:${n} · ${VERSAO_LIVRE.nome}`, linhas: [texto] }));
  const { data: grupos } = u.eAdmin ? await db.from("grupos").select("id, nome").in("slug", ["midia", "recepcao", "sonoplastia"]).order("ordem") : { data: null };
  const equipes = await Promise.all((grupos ?? []).map(async (g) => ({ ...g, convite: (await db.rpc("convite_do_grupo", { p_grupo: g.id, p_novo: false })).data })));
  const daSemana = eventos.filter((e) => e.inicio < horasAtras(-7 * 24));
  const avisos = (itens ?? []).filter((i) => i.tipo === "aviso");
  const nomes = (itens ?? []).filter((i) => i.tipo === "visitante" && i.mostrar);
  const esperando = (itens ?? []).filter((i) => i.tipo === "visitante" && !i.mostrar);

  const telasAvisos: Tela[] = [...avisos.map((a) => ({ alto: "Aviso", linhas: [a.texto] })), ...daSemana.map((e) => ({ alto: quando(e.inicio), linhas: [e.titulo] }))];
  const flyers = (itens ?? []).filter((i) => i.tipo === "flyer");
  const telasFlyers = [
    ...flyers.map((i) => ({ id: i.id, alto: "", linhas: [i.texto], imagem: i.imagem! })),
    ...daSemana.flatMap((e) => (e.arte_url ? [{ id: e.id, daAgenda: true, alto: "", linhas: [e.titulo], imagem: e.arte_url }] : [])),
  ];
  const telasNomes: Tela[] = [];
  for (let i = 0; i < nomes.length; i += NOMES_POR_TELA) telasNomes.push({ alto: "Que bom ter você aqui!", linhas: nomes.slice(i, i + NOMES_POR_TELA).map((x) => x.texto) });

  const telasAniversario: Tela[] = [];
  for (let i = 0; i < (aniversariantes?.length ?? 0); i += NOMES_POR_TELA) telasAniversario.push({ alto: `Aniversariantes de ${MESES[mes - 1]}`, linhas: aniversariantes!.slice(i, i + NOMES_POR_TELA).map((a) => `${a.dia} · ${a.nome}`) });

  const bloco = "mt-8 rounded-3xl rounded-br-lg bg-suave p-5 sm:p-8";
  const titulo = "font-titulo text-3xl leading-none tracking-wide";
  const linha = "flex flex-wrap items-center justify-between gap-3 py-2";
  const tirar = (i: { id: string; texto: string }) => (
    <form action={tirarDoTelao}>
      <input type="hidden" name="id" value={i.id} />
      <button className="min-h-11 font-semibold underline underline-offset-4">Tirar<span className="sr-only"> {i.texto}</span></button>
    </form>
  );
  const editar = (i: { id: string; texto: string; tipo: string }) => (
    <details key={i.texto} className="open:order-last open:w-full">
      <summary className="min-h-11 cursor-pointer list-none content-center font-semibold underline underline-offset-4 [&::-webkit-details-marker]:hidden">Editar<span className="sr-only"> {i.texto}</span></summary>
      <form action={editarNoTelao} className="flex flex-wrap gap-2 pb-2">
        <input type="hidden" name="id" value={i.id} />
        <input name="texto" defaultValue={i.texto} aria-label={`Corrigir ${i.texto}`} required minLength={2} maxLength={i.tipo === "visitante" ? 80 : 200} autoComplete="off" className={`${campo} min-w-0 flex-1 basis-52`} />
        <button className="min-h-12 rounded-full bg-texto px-5 font-bold text-fundo">Salvar</button>
      </form>
    </details>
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
    <Container className="max-w-3xl py-6 sm:py-10 sm:py-10">
      <TopoPainel titulo="Telão do culto" resumo="Monte aqui o que vai para o datashow: nomes, avisos e artes." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="azul" icone="tela" />
      <div className="mt-5 rounded-3xl rounded-br-lg bg-areia p-5 sm:p-8">
        <h2 className={titulo}>Para passar no Holyrics</h2>
        <ol className="mt-3 list-decimal space-y-1 pl-5">
          <li>Quem faz a arte coloca em “Artes e flyers”, no fim desta página.</li>
          <li>Quem opera o datashow entra aqui e toca em “Baixar”. Ou recebe pelo WhatsApp.</li>
          <li>No Holyrics, coloque os arquivos nas imagens. O fundo animado vai nos vídeos.</li>
        </ol>
        <a href="/telao/fundo-animado-ieq-tulipas.mp4" download className="mt-4 inline-flex min-h-12 items-center rounded-full border-2 border-texto px-5 font-bold">Baixar fundo animado (vídeo)</a>
        <p className="mt-3">Sem Holyrics? Os botões “Abrir” mostram tudo direto do navegador, trocando a cada 10 segundos.</p>
      </div>
      {erro && <div className="mt-4"><Aviso tipo="erro">{erro === "flyer" ? "Não consegui enviar o flyer. Use uma imagem JPG ou PNG e tente de novo." : "Não consegui salvar. Tente de novo."}</Aviso></div>}

      {!!equipes.length && (
        <section id="equipe" aria-labelledby="chamar" className={`${bloco} scroll-mt-32`}>
          <h2 id="chamar" className={titulo}>Chame a equipe pelo WhatsApp</h2>
          <p className="mt-2">Quem abre o link e entra no grupo já pode usar esta página. Mande só para quem é da equipe.</p>
          <ul className="mt-3 divide-y divide-linha">
            {equipes.map((g) => (
              <li key={g.id} className="py-4">
                <h3 className="font-bold">{g.nome}</h3>
                {g.convite ? (
                  <EnviarLink url={`${siteUrl()}/convite/grupo/${g.convite}`} texto={`Paz! Entre no grupo ${g.nome} no site da IEQ Tulipas para usar as artes do culto e receber os avisos da escala. Abra o link, entre na sua conta e toque em “Entrar no grupo”. Ele vale por 30 dias e é só para a equipe:`} />
                ) : (
                  <form action={criarConviteGrupo} className="mt-3">
                    <input type="hidden" name="grupo" value={g.id} />
                    <input type="hidden" name="volta" value="telao" />
                    <button className="min-h-12 rounded-full border-2 border-texto px-5 font-bold">Criar o link<span className="sr-only"> do grupo {g.nome}</span></button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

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
                  <span className="min-w-0 flex-1 break-words">{i.texto}</span>
                  {editar(i)}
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
        {nomes.length ? <ul className="mt-5 divide-y divide-linha">{nomes.map((i) => <li key={i.id} className={linha}><span className="min-w-0 flex-1 break-words font-bold">{i.texto}</span>{editar(i)}{tirar(i)}</li>)}</ul> : <div className="mt-5"><Vazio>Nenhum nome para mostrar ainda.</Vazio></div>}
        <div className="mt-5 flex flex-wrap items-start gap-3"><Telao rotulo="Abrir visitantes no telão" telas={telasNomes} /><BaixarTelas nome="Visitantes" telas={telasNomes} /></div>
      </section>

      <section aria-labelledby="avisos" className={bloco}>
        <h2 id="avisos" className={titulo}>Avisos da semana</h2>
        <p className="mt-2">Os cultos e eventos dos próximos 7 dias entram sozinhos. Escreva aqui só o que não está na agenda.</p>
        {colocar("aviso", "Aviso novo", 200)}
        {!!avisos.length && <ul className="mt-5 divide-y divide-linha">{avisos.map((i) => <li key={i.id} className={linha}><span className="min-w-0 flex-1 break-words font-bold">{i.texto}</span>{editar(i)}{tirar(i)}</li>)}</ul>}
        {!!daSemana.length && (
          <details className="mt-3">
            <summary className="min-h-11 cursor-pointer content-center font-semibold">Da agenda ({daSemana.length})</summary>
            <ul className="divide-y divide-linha">{daSemana.map((e) => <li key={e.id} className="py-2"><span className="font-bold">{e.titulo}</span><span className="block text-sm">{quando(e.inicio)}</span></li>)}</ul>
          </details>
        )}
        <div className="mt-5 flex flex-wrap items-start gap-3">
          <Telao rotulo="Abrir avisos no telão" telas={telasAvisos} />
          {!!telasFlyers.length && <Telao rotulo="Abrir avisos com o flyer" telas={[...telasFlyers, ...telasAvisos]} />}
          <BaixarTelas nome="Avisos" telas={telasAvisos} />
        </div>
      </section>

      <section id="versiculo" aria-labelledby="titulo-versiculo" className={`${bloco} scroll-mt-32`}>
        <h2 id="titulo-versiculo" className={titulo}>Versículo</h2>
        <p className="mt-2">Escreva como João 3:16 ou Salmos 23:1-3. Cada versículo vira uma tela.</p>
        <form action="/painel/telao#versiculo" className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <label className="font-semibold">
            Livro, capítulo e versículo
            <input name="versiculo" defaultValue={pedido} required maxLength={60} autoComplete="off" className={`${campo} mt-1 font-normal`} />
          </label>
          <button className="min-h-12 rounded-full border-2 border-texto px-5 font-bold">Buscar</button>
        </form>
        {pedido && !versos.length && <div className="mt-4"><Aviso tipo="erro">Não achei. Escreva o livro, o capítulo e o versículo, como João 3:16.</Aviso></div>}
        {!!versos.length && (
          <>
            <ul className="mt-5 space-y-2">{versos.map(([n, texto]) => <li key={n}><strong>{n}</strong> {texto}</li>)}</ul>
            <div className="mt-5 flex flex-wrap items-start gap-3"><Telao rotulo="Abrir versículo no telão" telas={telasVersos} /><BaixarTelas nome={`${ref!.livro.nome} ${ref!.capitulo} ${versos[0][0]}`} telas={telasVersos} /></div>
            <p className="mt-3 text-sm">{VERSAO_LIVRE.atribuicao}</p>
          </>
        )}
      </section>

      <section aria-labelledby="aniversario" className={bloco}>
        <h2 id="aniversario" className={titulo}>Aniversariantes de {MESES[mes - 1]}</h2>
        <p className="mt-2">Só aparece quem colocou o aniversário no perfil e autorizou.</p>
        {aniversariantes?.length ? (
          <>
            <ul className="mt-5 divide-y divide-linha">{aniversariantes.map((a, i) => <li key={i} className="flex gap-4 py-2"><span className="w-7 shrink-0 font-bold">{a.dia}</span><span className="min-w-0 break-words">{a.nome}</span></li>)}</ul>
            <div className="mt-5 flex flex-wrap items-start gap-3"><Telao rotulo="Abrir aniversariantes no telão" telas={telasAniversario} /><BaixarTelas nome="Aniversariantes" telas={telasAniversario} /></div>
          </>
        ) : (
          <div className="mt-5"><Vazio>Ninguém deste mês ainda.</Vazio></div>
        )}
      </section>

      <section aria-labelledby="flyer" className={bloco}>
        <h2 id="flyer" className={titulo}>Artes e flyers</h2>
        <p className="mt-2">Arte deitada de 1920 × 1080 enche a tela. Flyer em pé também serve. A arte que já está na agenda da semana entra sozinha.</p>
        <form action={porFlyerNoTelao} className="mt-5 grid gap-4">
          <label className="font-semibold">
            Nome da arte
            <input name="texto" required minLength={2} maxLength={200} autoComplete="off" className={`${campo} mt-1 font-normal`} />
          </label>
          <label className="font-semibold">
            Imagem (JPG ou PNG)
            <EntradaFoto nome="flyer" lado={1920} />
          </label>
          <button className="min-h-12 justify-self-start rounded-full border-2 border-texto px-5 font-bold">Colocar arte</button>
        </form>
        {!!telasFlyers.length && (
          <ul className="mt-5 divide-y divide-linha">
            {telasFlyers.map((x) => (
              <li key={x.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="flex min-w-0 items-center gap-3 font-bold">
                  {/* eslint-disable-next-line @next/next/no-img-element -- miniatura da arte */}
                  <img src={x.imagem} alt="" className="h-20 w-20 shrink-0 rounded-lg object-contain" />
                  <span className="min-w-0 break-words">{x.linhas[0]}{"daAgenda" in x && <span className="block text-sm font-normal">Da agenda</span>}</span>
                </span>
                <span className="flex flex-wrap items-center gap-4">
                  <BaixarTelas nome={x.linhas[0]} telas={[x]} />
                  {!("daAgenda" in x) && tirar({ id: x.id, texto: x.linhas[0] })}
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5"><Telao rotulo="Abrir flyer no telão" telas={telasFlyers} /></div>
      </section>
    </Container>
  );
}
