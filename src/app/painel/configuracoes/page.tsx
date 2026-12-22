import type { Metadata } from "next";
import Link from "@/components/link";
import { exigirEditor } from "@/lib/painel";
import { configuracao, type ConfigIgreja, type ConfigPix, type Horario } from "@/lib/dados";
import { salvarCalendarioIgreja, salvarHorarios, salvarIgreja, salvarPix } from "@/lib/acoes/configuracoes";
import { calendarioIgreja } from "@/lib/campanhas";
import { Container, Subtitulo, botaoForm, campo } from "@/components/ui";
import { Aviso } from "@/components/aviso";
import { diasSemana } from "@/config/igreja";

export const metadata: Metadata = { title: "Configurações" };

function Caixa({ id, titulo, children }: { id: string; titulo: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 rounded-3xl border border-linha p-6">
      <h2 className="mb-4 font-titulo text-3xl tracking-wide">{titulo}</h2>
      {children}
    </section>
  );
}

function Entrada({ nome, rotulo, valor, ajuda, tipo = "text" }: { nome: string; rotulo: string; valor?: string | null; ajuda?: string; tipo?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">{rotulo}</span>
      <input name={nome} type={tipo} defaultValue={valor ?? ""} className={campo} />
      {ajuda && <span className="mt-1 block text-xs text-apagado">{ajuda}</span>}
    </label>
  );
}

function Demo({ marcado }: { marcado: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name="demo" defaultChecked={marcado} /> Ainda é demonstração (mostra a faixa amarela)
    </label>
  );
}

export default async function Configuracoes({ searchParams }: PageProps<"/painel/configuracoes">) {
  const sp = await searchParams;
  const u = await exigirEditor();
  const [{ valor: ig, demo: igDemo }, { valor: hs, demo: hDemo }, { valor: pix, demo: pDemo }] = await Promise.all([
    configuracao<ConfigIgreja>("igreja"),
    configuracao<Horario[]>("horarios"),
    configuracao<ConfigPix>("pix"),
  ]);
  const cal = await calendarioIgreja();
  const horarios = [...(hs ?? []), ...Array.from({ length: 3 }, () => ({ dia: NaN, hora: "", nome: "" }))];

  return (
    <Container className="max-w-3xl space-y-8 py-10">
      <div>
        <Link href="/painel/conteudo" className="text-sm font-medium text-apagado hover:text-texto">← Conteúdo</Link>
        <Subtitulo>Dados da igreja</Subtitulo>
        <p className="text-apagado">Aparecem na página inicial, no rodapé, no Contato e no Sou novo.</p>
      </div>
      {typeof sp.salvo === "string" && <Aviso tipo="ok">Salvo! Já está no site.</Aviso>}
      {typeof sp.erro === "string" && <Aviso tipo="erro">{sp.erro}</Aviso>}

      <Caixa id="igreja" titulo="Identificação e contatos">
        <form action={salvarIgreja} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Entrada nome="nome" rotulo="Nome curto" valor={ig?.nome} />
            <Entrada nome="cidade" rotulo="Cidade" valor={ig?.cidade} />
          </div>
          <Entrada nome="nome_completo" rotulo="Nome completo" valor={ig?.nome_completo} />
          <Entrada nome="endereco" rotulo="Endereço" valor={ig?.endereco} ajuda="Rua, número, bairro." />
          <Entrada nome="mapa_url" rotulo="Link do Google Maps (botão Como chegar)" valor={ig?.mapa_url} ajuda="No Google Maps: Compartilhar → Copiar link." />
          <div className="grid gap-4 sm:grid-cols-2">
            <Entrada nome="whatsapp" rotulo="WhatsApp" valor={ig?.whatsapp} ajuda="Com DDD, ex.: 11 99999-9999" />
            <Entrada nome="email" rotulo="E-mail" valor={ig?.email} tipo="email" />
          </div>
          <Entrada nome="whatsapp_mensagem" rotulo="Mensagem pronta do WhatsApp" valor={ig?.whatsapp_mensagem} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Entrada nome="instagram" rotulo="Instagram (link)" valor={ig?.instagram} />
            <Entrada nome="youtube" rotulo="YouTube (link)" valor={ig?.youtube} />
            <Entrada nome="spotify" rotulo="Spotify (link)" valor={ig?.spotify} />
            <Entrada nome="grupo_boas_vindas_url" rotulo="Grupo de boas-vindas (link)" valor={ig?.grupo_boas_vindas_url} />
          </div>
          <Demo marcado={igDemo} />
          <button className={botaoForm}>Salvar dados</button>
        </form>
      </Caixa>

      <Caixa id="horarios" titulo="Horários dos cultos">
        <form action={salvarHorarios} className="space-y-3">
          <p className="text-sm text-apagado">Para tirar um horário, apague a hora. Há linhas vazias no fim para acrescentar.</p>
          {horarios.map((h, i) => (
            <div key={i} className="grid grid-cols-[1fr_110px] gap-2 sm:grid-cols-[150px_120px_1fr]">
              <select name="dia" defaultValue={Number.isNaN(h.dia) ? "" : String(h.dia)} aria-label="Dia" className={campo}>
                <option value="">Dia</option>
                {diasSemana.map((d, n) => (
                  <option key={n} value={n}>{d}</option>
                ))}
              </select>
              <input name="hora" type="time" defaultValue={h.hora} aria-label="Hora" className={campo} />
              <input name="nome" defaultValue={h.nome} placeholder="Nome (ex.: Culto da família)" aria-label="Nome" className={`${campo} col-span-2 sm:col-span-1`} />
            </div>
          ))}
          <Demo marcado={hDemo} />
          <button className={botaoForm}>Salvar horários</button>
        </form>
      </Caixa>

      <Caixa id="pix" titulo="Pix (Contribua)">
        {!u.eAdmin && <p className="mb-3 text-sm text-apagado">Só administradores podem alterar o Pix.</p>}
        <form action={salvarPix} className="space-y-4">
          <fieldset disabled={!u.eAdmin} className="space-y-4">
            <Entrada nome="recebedor" rotulo="Nome do recebedor (como aparece no banco)" valor={pix?.recebedor} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Entrada nome="chave" rotulo="Chave Pix" valor={pix?.chave} />
              <Entrada nome="cidade" rotulo="Cidade" valor={pix?.cidade} />
            </div>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Pix copia e cola (opcional)</span>
              <textarea name="copia_e_cola" defaultValue={pix?.copia_e_cola ?? ""} rows={3} className={campo} />
            </label>
            <label className="flex items-start gap-3 rounded-xl border border-linha p-4">
              <input type="checkbox" name="ativo" defaultChecked={pix?.ativo} className="mt-1 h-5 w-5" />
              <span>
                <strong>Mostrar o Pix no site</strong>
                <span className="block text-xs text-apagado">Ative só depois de conferir os dados com a tesouraria. Toda mudança fica no histórico.</span>
              </span>
            </label>
            <Demo marcado={pDemo} />
            <button className={botaoForm}>Salvar Pix</button>
          </fieldset>
        </form>
      </Caixa>
      <Caixa id="calendario_igreja" titulo="Campanhas e tema do ano">
        <p className="mb-4 text-sm text-apagado">Durante a campanha, a leitura dela aparece como o devocional do dia. Confira as datas na agenda oficial (quadrangular.com.br/Agenda) antes de publicar. Deixe em branco o que ainda não foi divulgado.</p>
        <form action={salvarCalendarioIgreja} className="space-y-6">
          {cal.campanhas.map((c) => (
            <fieldset key={c.id} className="space-y-3 rounded-2xl border border-linha p-4">
              <legend className="px-1 font-bold">
                {c.titulo} {c.edicao}
              </legend>
              <div className="grid grid-cols-2 gap-3">
                <Entrada nome={`${c.id}:inicio`} rotulo="Início" valor={c.inicio} tipo="date" />
                <Entrada nome={`${c.id}:fim`} rotulo="Fim" valor={c.fim} tipo="date" />
              </div>
              <Entrada nome={`${c.id}:material`} rotulo="Link do material oficial" valor={c.material} tipo="url" />
            </fieldset>
          ))}
          {(["2026", "2027", "2028"] as const).map((a) => (
            <fieldset key={a} className="space-y-3 rounded-2xl border border-linha p-4">
              <legend className="px-1 font-bold">Tema de {a}</legend>
              <Entrada nome={`tema:${a}:titulo`} rotulo="Tema" valor={cal.temas[a]?.titulo} ajuda={a === "2028" ? "Preencha quando a Quadrangular divulgar o tema de 2028." : undefined} />
              <div className="grid gap-3 sm:grid-cols-2">
                <Entrada nome={`tema:${a}:versiculo`} rotulo="Versículo" valor={cal.temas[a]?.versiculo} />
                <Entrada nome={`tema:${a}:link`} rotulo="Link oficial" valor={cal.temas[a]?.link} tipo="url" />
              </div>
            </fieldset>
          ))}
          <button className={botaoForm}>Salvar campanhas e temas</button>
        </form>
      </Caixa>
    </Container>
  );
}
