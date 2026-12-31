import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Aviso } from "@/components/aviso";
import { BotaoConfirmar } from "@/components/painel/botao-confirmar";
import { Container, Selo, Vazio, campo } from "@/components/ui";
import { apagarAjuda, cuidarDaAjuda } from "@/lib/acoes/ajuda";
import { tipoAjuda } from "@/lib/ajuda";
import { usuarioAtual } from "@/lib/auth";
import { linkWhatsapp } from "@/lib/dados";
import { criarClienteServidor } from "@/lib/supabase/server";
import { TopoPainel } from "@/components/painel/topo";
import { dataCurta } from "@/lib/tempo";

export const metadata: Metadata = { title: "Mural de ajuda" };

const primeiro = (nome: string) => nome.split(" ")[0];

export default async function PainelAjuda({ searchParams }: PageProps<"/painel/ajuda">) {
  const u = await usuarioAtual();
  if (!u?.eSecretaria) redirect("/painel?sem_permissao=1");
  const { erro } = await searchParams;
  const db = await criarClienteServidor();
  const { data: lista } = await db.rpc("ajudas_da_equipe");
  const contorno = "min-h-12 rounded-full border-2 border-texto px-5 font-bold";
  const mudar = (id: string, situacao: string, rotulo: string, quem: string) => (
    <form action={cuidarDaAjuda}>
      <input type="hidden" name="id" value={id} />
      <button name="situacao" value={situacao} className={contorno}>{rotulo}<span className="sr-only"> ({quem})</span></button>
    </form>
  );
  return (
    <Container className="max-w-3xl py-6 sm:py-10 sm:py-10">
      <TopoPainel titulo="Mural de ajuda" resumo="Tire do texto o que for particular e coloque no mural. Quem se oferecer aparece aqui, para você juntar as duas pessoas." voltar={{ href: "/painel", rotulo: "Início do painel" }} cor="vermelho" icone="maos" />
      {erro && <div className="mt-4"><Aviso tipo="erro">Não consegui salvar. Tente de novo.</Aviso></div>}
      <div className="mt-6 space-y-3">
        {!lista?.length && <Vazio>Nenhum pedido ainda.</Vazio>}
        {lista?.map((a) => (
          <section key={a.id} aria-label={`${tipoAjuda(a.tipo)}: ${a.nome}`} className="rounded-3xl rounded-br-lg bg-suave p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold">{tipoAjuda(a.tipo)}</h2>
              <Selo cor={a.situacao === "nova" ? "vermelho" : a.situacao === "mural" ? "amarelo" : "verde"}>{a.situacao === "nova" ? "para ler" : a.situacao === "mural" ? "no mural" : "resolvido"}</Selo>
            </div>
            <p className="break-words"><strong>{a.nome}</strong>, {dataCurta(a.criado_em)}</p>
            {a.situacao === "nova" ? (
              <form action={cuidarDaAjuda} className="mt-3 space-y-3">
                <input type="hidden" name="id" value={a.id} />
                <label className="block font-semibold">
                  Texto que vai para o mural
                  <textarea name="texto" defaultValue={a.texto} required minLength={5} maxLength={300} rows={3} className={`${campo} mt-1 font-normal`} />
                </label>
                <button name="situacao" value="mural" className="min-h-12 rounded-full bg-texto px-5 font-bold text-fundo">Colocar no mural</button>
              </form>
            ) : (
              <p className="mt-2 whitespace-pre-line break-words">{a.texto}</p>
            )}
            {(a.ofertas as { nome: string; telefone: string }[]).length > 0 && (
              <div className="mt-4">
                <h3 className="font-bold">Quem quer ajudar</h3>
                <ul className="divide-y divide-linha">
                  {(a.ofertas as { nome: string; telefone: string }[]).map((o, i) => (
                    <li key={i} className="flex flex-wrap items-center justify-between gap-3 py-2">
                      <span className="min-w-0 break-words">{o.nome}</span>
                      <a href={linkWhatsapp(o.telefone, `Olá, ${primeiro(o.nome)}! Aqui é da IEQ Tulipas. Você se ofereceu para ajudar no mural (${tipoAjuda(a.tipo)}). Podemos combinar?`)!} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Chamar no WhatsApp<span className="sr-only">: {o.nome}</span></a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a href={linkWhatsapp(a.telefone, `Olá, ${primeiro(a.nome)}! Aqui é da IEQ Tulipas. Lemos o seu pedido no mural de ajuda.`)!} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center ${contorno}`}>Falar com quem pediu<span className="sr-only">: {a.nome}</span></a>
              {a.situacao !== "resolvida" ? mudar(a.id, "resolvida", "Já resolvemos", a.nome) : mudar(a.id, "mural", "Voltar para o mural", a.nome)}
              <form action={apagarAjuda}>
                <input type="hidden" name="id" value={a.id} />
                <BotaoConfirmar pergunta={`Apagar o pedido de ${a.nome}? Não dá para desfazer.`} className="min-h-12 px-2 font-semibold underline underline-offset-4">Apagar<span className="sr-only"> o pedido de {a.nome}</span></BotaoConfirmar>
              </form>
            </div>
          </section>
        ))}
      </div>
    </Container>
  );
}
