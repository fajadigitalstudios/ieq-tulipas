import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/auth";
import { criarClienteServidor } from "@/lib/supabase/server";
import { salvarEmpresa, mudarMinhaEmpresa } from "@/lib/acoes/empresas";
import { Container, botaoForm, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { EntradaFoto } from "@/components/painel/entrada-foto";
import { CartaoEmpresa, type Empresa } from "@/components/cartao-empresa";
import { ESTADOS_EMPRESA, RAMOS } from "@/lib/empresas";

export const metadata: Metadata = { title: "Meu negócio no guia", robots: { index: false } };

type Minha = Empresa & { status: string; autorizo: boolean };

export default async function MeuNegocio({ searchParams }: PageProps<"/igreja/empresarios/meu">) {
  const sp = await searchParams;
  const u = await usuarioAtual();
  if (!u) redirect("/entrar?voltar=/igreja/empresarios/meu");
  const db = await criarClienteServidor();
  const { data } = await db
    .from("empresas")
    .select("id, nome, ramo, descricao, logo_url, bairro, cidade, whatsapp, telefone, instagram, site, selo_comunidade, destaque, origem_publica, status, autorizo")
    .eq("user_id", u.id)
    .order("criado_em");
  const minhas = (data ?? []) as Minha[];
  const editando = typeof sp.editar === "string" ? minhas.find((m) => m.id === sp.editar) : undefined;
  const mostrarForm = !!editando || sp.novo === "1" || (!minhas.length && !sp.ok);
  const e = editando;

  return (
    <Container className="max-w-3xl py-8 sm:py-12">
      <Link href="/igreja/empresarios" className="text-sm font-semibold text-apagado">
        ← Guia de empresários
      </Link>
      <h1 className="mt-2 font-titulo text-5xl leading-none tracking-wide">Meu negócio</h1>
      <p className="mt-2 text-apagado">Cadastre seu negócio no guia. A igreja confere antes de publicar, e toda alteração passa por nova conferência.</p>

      {sp.ok && <Aviso tipo="ok">Recebido! Seu negócio aparece no guia assim que a igreja aprovar.</Aviso>}
      {typeof sp.erro === "string" && <Aviso tipo="erro">{sp.erro}</Aviso>}

      {!!minhas.length && (
        <ul className="mt-6 space-y-4">
          {minhas.map((m) => (
            <li key={m.id} className="space-y-2">
              <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${ESTADOS_EMPRESA[m.status]?.cor}`}>{ESTADOS_EMPRESA[m.status]?.rotulo}</span>
              <CartaoEmpresa e={m} />
              <div className="flex flex-wrap gap-2">
                <Link href={`/igreja/empresarios/meu?editar=${m.id}`} className="min-h-10 rounded-full border border-linha px-4 py-2 text-sm font-semibold">
                  Editar
                </Link>
                <form action={mudarMinhaEmpresa}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="acao" value={m.status === "oculto" ? "mostrar" : "esconder"} />
                  <button className="min-h-10 rounded-full border border-linha px-4 text-sm font-semibold">{m.status === "oculto" ? "Mostrar de novo" : "Esconder do guia"}</button>
                </form>
                <form action={mudarMinhaEmpresa}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="acao" value="apagar" />
                  <button className="min-h-10 rounded-full px-4 text-sm font-semibold text-vermelho">Apagar</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      {!mostrarForm && (minhas.length < 3 || u.eEditor || u.eSecretaria) && (
        <Link href="/igreja/empresarios/meu?novo=1" className={`${botaoForm} mt-6 inline-flex w-full items-center justify-center sm:w-auto`}>
          Cadastrar {minhas.length ? "outro negócio" : "meu negócio"}
        </Link>
      )}

      {mostrarForm && (
        <form action={salvarEmpresa} className="mt-8 space-y-4 rounded-3xl bg-suave p-4 sm:p-6">
          <h2 className="font-bold">{e ? `Editar ${e.nome}` : "Novo cadastro"}</h2>
          {e && <input type="hidden" name="id" value={e.id} />}
          <label className="block text-sm font-semibold">
            Nome do negócio
            <input name="nome" required minLength={2} maxLength={80} defaultValue={e?.nome} className={`${campo} mt-1`} />
          </label>
          <label className="block text-sm font-semibold">
            Ramo
            <select name="ramo" required defaultValue={e?.ramo ?? ""} className={`${campo} mt-1`}>
              <option value="" disabled>
                Escolha…
              </option>
              {Object.entries(RAMOS).map(([k, r]) => (
                <option key={k} value={k}>
                  {r.rotulo}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            O que você oferece
            <textarea name="descricao" rows={3} maxLength={600} defaultValue={e?.descricao ?? ""} className={`${campo} mt-1`} placeholder="Ex.: Bolos e doces para festas, sob encomenda." />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Bairro
              <input name="bairro" maxLength={80} defaultValue={e?.bairro ?? ""} className={`${campo} mt-1`} />
            </label>
            <label className="block text-sm font-semibold">
              Cidade
              <input name="cidade" maxLength={80} defaultValue={e?.cidade ?? "Jundiaí"} className={`${campo} mt-1`} />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              WhatsApp (com DDD)
              <input name="whatsapp" inputMode="tel" maxLength={20} defaultValue={e?.whatsapp?.replace(/^55/, "") ?? ""} className={`${campo} mt-1`} placeholder="11 99999-9999" />
            </label>
            <label className="block text-sm font-semibold">
              Instagram
              <input name="instagram" maxLength={200} defaultValue={e?.instagram ?? ""} className={`${campo} mt-1`} placeholder="@seunegocio" />
            </label>
          </div>
          <label className="block text-sm font-semibold">
            Site (opcional)
            <input name="site" maxLength={200} defaultValue={e?.site ?? ""} className={`${campo} mt-1`} placeholder="www.seunegocio.com.br" />
          </label>
          <div className="text-sm font-semibold">
            Logo ou foto {e?.logo_url && <span className="font-normal text-apagado">(deixe em branco para manter a atual)</span>}
            <span className="mt-1 block text-xs font-normal text-apagado">Tamanho ideal: 600 × 600 px, quadrada.</span>
            <EntradaFoto nome="logo" />
          </div>
          <label className="flex items-start gap-3 rounded-2xl bg-fundo p-3 text-sm">
            <input type="checkbox" name="autorizo" required defaultChecked={e?.autorizo} className="mt-1 h-5 w-5 shrink-0" />
            <span>Autorizo a IEQ Tulipas a publicar estes dados no site. Posso esconder ou apagar quando quiser.</span>
          </label>
          <button className={`${botaoForm} w-full`}>Enviar para aprovação</button>
        </form>
      )}
    </Container>
  );
}
