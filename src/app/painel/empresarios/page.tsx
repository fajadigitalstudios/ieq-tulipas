import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { administrarEmpresa } from "@/lib/acoes/empresas";
import { Container } from "@/components/ui";
import { SeloComunidade } from "@/components/selo-comunidade";
import { CartaoEmpresa, type Empresa } from "@/components/cartao-empresa";
import { ESTADOS_EMPRESA } from "@/lib/empresas";

export const metadata: Metadata = { title: "Guia de empresários" };

type Linha = Empresa & { status: string; user_id: string };

const ABAS = [
  ["pendente", "Para aprovar"],
  ["publicado", "No site"],
  ["oculto", "Escondidos"],
  ["recusado", "Não aprovados"],
] as const;

function Botao({ id, campo, valor, volta, children, cor = "border border-linha" }: { id: string; campo: string; valor: string; volta: string; children: React.ReactNode; cor?: string }) {
  return (
    <form action={administrarEmpresa}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="campo" value={campo} />
      <input type="hidden" name="valor" value={valor} />
      <input type="hidden" name="volta" value={volta} />
      <button className={`min-h-10 rounded-full px-4 text-sm font-semibold ${cor}`}>{children}</button>
    </form>
  );
}

export default async function PainelEmpresarios({ searchParams }: PageProps<"/painel/empresarios">) {
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/painel/empresarios");
  if (!(u.eEditor || u.eSecretaria)) redirect("/painel?sem_permissao=1");
  const sp = await searchParams;
  const aba = ABAS.some(([k]) => k === sp.ver) ? String(sp.ver) : "pendente";
  const volta = `/painel/empresarios?ver=${aba}`;

  const db = await criarClienteServidor();
  const [{ data }, { data: contagem }] = await Promise.all([
    db
      .from("empresas")
      .select("id, user_id, nome, ramo, descricao, logo_url, bairro, cidade, whatsapp, telefone, instagram, site, selo_comunidade, destaque, origem_publica, status")
      .eq("status", aba)
      .order("atualizado_em", { ascending: false })
      .limit(200),
    db.from("empresas").select("status"),
  ]);
  const lista = (data ?? []) as Linha[];
  const total = (s: string) => (contagem ?? []).filter((c) => c.status === s).length;
  const ids = [...new Set(lista.map((e) => e.user_id))];
  const { data: perfis } = ids.length ? await db.from("perfis").select("id, nome").in("id", ids) : { data: [] };
  const nome = new Map((perfis ?? []).map((p) => [p.id, p.nome]));

  return (
    <Container className="py-10">
      <Link href="/painel" className="text-sm font-semibold text-apagado">
        ← Painel
      </Link>
      <div className="mt-2 flex items-center gap-4">
        <h1 className="font-titulo text-5xl leading-none tracking-wide">Guia de empresários</h1>
        <SeloComunidade tamanho={56} />
      </div>
      <p className="mt-2 max-w-2xl text-apagado">
        Aprove os cadastros e dê o selo <strong>“Faz parte da comunidade”</strong> para quem é membro. O selo só a administração coloca e tira, e fica registrado no Histórico.
      </p>
      <Link href="/igreja/empresarios" className="mt-2 inline-block text-sm font-semibold underline underline-offset-4">
        Ver o guia no site
      </Link>

      <nav className="mt-6 flex gap-2 overflow-x-auto pb-1" aria-label="Filtrar">
        {ABAS.map(([k, r]) => (
          <Link key={k} href={`/painel/empresarios?ver=${k}`} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${k === aba ? "bg-texto text-fundo" : "border border-linha"}`}>
            {r} ({total(k)})
          </Link>
        ))}
      </nav>

      {!lista.length ? (
        <p className="mt-6 text-apagado">Nada aqui.</p>
      ) : (
        <ul className="mt-6 grid gap-6 lg:grid-cols-2">
          {lista.map((e) => (
            <li key={e.id} className="space-y-3 rounded-3xl bg-suave p-3 sm:p-4">
              <p className="text-xs text-apagado">
                Cadastrado por <strong className="text-texto">{nome.get(e.user_id) ?? "pessoa cadastrada"}</strong> · {ESTADOS_EMPRESA[e.status]?.rotulo}
              </p>
              <div className="rounded-3xl bg-fundo">
                <CartaoEmpresa e={e} />
              </div>
              <div className="flex flex-wrap gap-2">
                {e.status !== "publicado" && (
                  <Botao id={e.id} campo="status" valor="publicado" volta={volta} cor="bg-texto text-fundo">
                    Aprovar
                  </Botao>
                )}
                {e.status === "pendente" && (
                  <Botao id={e.id} campo="status" valor="recusado" volta={volta}>
                    Recusar
                  </Botao>
                )}
                {e.status === "publicado" && (
                  <Botao id={e.id} campo="status" valor="oculto" volta={volta}>
                    Esconder
                  </Botao>
                )}
                <Botao id={e.id} campo="selo" valor={e.selo_comunidade ? "0" : "1"} volta={volta} cor={e.selo_comunidade ? "border-2 border-dashed border-vermelho text-vermelho" : "bg-vermelho text-white"}>
                  {e.selo_comunidade ? "Tirar selo" : "Dar selo de membro"}
                </Botao>
                <Botao id={e.id} campo="destaque" valor={e.destaque ? "0" : "1"} volta={volta} cor={e.destaque ? "border border-amarelo-escuro text-amarelo-escuro" : "border border-linha"}>
                  {e.destaque ? "Tirar destaque" : "Destacar"}
                </Botao>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
