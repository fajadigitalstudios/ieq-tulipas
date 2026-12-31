import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";
import { usuarioAtual } from "@/lib/auth";
import { abrirConversa } from "@/lib/acoes/conversas";
import { Container, botaoForm, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { Icone } from "@/components/icone";
import { TIPOS_CONVERSA } from "@/lib/conversas";

export const metadata: Metadata = { title: "Nova conversa com a igreja", robots: { index: false } };

export default async function NovaConversa({ searchParams }: PageProps<"/contato/mensagens/nova">) {
  const sp = await searchParams;
  const tipo = typeof sp.tipo === "string" && TIPOS_CONVERSA[sp.tipo] ? sp.tipo : "mensagem";
  const u = await usuarioAtual();
  const grupo = typeof sp.grupo === "string" ? sp.grupo : "";
  if (!u) redirect(`/entrar?voltar=${encodeURIComponent(`/contato/mensagens/nova?tipo=${tipo}${grupo ? `&grupo=${grupo}` : ""}`)}`);
  const t = TIPOS_CONVERSA[tipo];
  const db = await criarClienteServidor();
  const [{ data: grupos }, { data: meus }] =
    tipo === "lider"
      ? await Promise.all([db.from("grupos").select("id, nome").eq("status", "publicado").neq("tipo", "igreja").order("nome"), db.from("grupo_membros").select("grupo_id").eq("user_id", u.id).eq("status", "ativo")])
      : [{ data: null }, { data: null }];
  // Quem veio direto e está em um grupo só já encontra o grupo escolhido
  const escolhido = grupo || (meus?.length === 1 ? meus[0].grupo_id : "");

  return (
    <Container className="max-w-2xl py-8 sm:py-12">
      <Link href="/contato/mensagens" className="text-sm font-semibold text-apagado">
        ← Linha privada
      </Link>
      <h1 className="mt-2 flex items-center gap-3 font-titulo text-5xl leading-none tracking-wide">
        <Icone nome={t.icone} className="h-9 w-9" /> {t.rotulo}
      </h1>
      <p className="mt-2 text-apagado">{t.texto}.</p>
      <p className="mt-3 flex items-start gap-2 rounded-2xl bg-suave p-3 text-sm">
        <Icone nome="cadeado" className="mt-0.5 h-4 w-4 shrink-0" />
        Confidencial: além de você, só {t.leem} leem esta conversa.{tipo === "lider" && " Se o grupo ainda não tem líder no site, os pastores recebem."}
      </p>
      {typeof sp.erro === "string" && <Aviso tipo="erro">{sp.erro}</Aviso>}

      <form action={abrirConversa} className="notranslate mt-6 space-y-4" translate="no">
        <input type="hidden" name="tipo" value={tipo} />
        {grupos && (
          <label className="block text-sm font-semibold">
            Líder de qual grupo ou célula?
            <select name="grupo" required defaultValue={grupos.some((g) => g.id === escolhido) ? escolhido : ""} className={`${campo} mt-1`}>
              <option value="">Escolha</option>
              {grupos.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.nome}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="block text-sm font-semibold">
          Assunto
          <input name="assunto" required maxLength={150} className={`${campo} mt-1`} />
        </label>
        <label className="block text-sm font-semibold">
          Mensagem
          <textarea name="texto" required rows={7} maxLength={4000} className={`${campo} mt-1`} />
        </label>
        <button className={`${botaoForm} w-full`}>Enviar</button>
      </form>
    </Container>
  );
}
