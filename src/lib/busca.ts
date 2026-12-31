import { criarClienteServidor } from "@/lib/supabase/server";
import { TODAS_AS_AREAS } from "@/config/areas";
import type { NomeIcone } from "@/components/icone";
import { BIBLIOTECA } from "@/conteudo/biblioteca";
import { PLANOS } from "@/conteudo/devocionais";
import { SENTIMENTOS } from "@/conteudo/sentimentos";
import { noAr } from "@/lib/mensagens";
import { lerReferencia } from "@/lib/referencia";
import { semAcento } from "@/lib/sem-acento";

export type Achado = { href: string; titulo: string; detalhe?: string | null };
export type GrupoAchados = { titulo: string; icone: NomeIcone; itens: Achado[] };

const LIGACAO = new Set(["da", "de", "do", "das", "dos", "em", "na", "no", "um", "uma", "com", "para", "pra", "que", "qual", "os", "as", "ao", "eu"]);
// Palavras que as pessoas usam e que não estão no nome da página
const APELIDOS: Record<string, string> = {
  "/oracoes": "oracao pedido quarto de guerra rezar",
  "/igreja/contribua": "dizimo oferta pix doar doacao contribuir",
  "/contato": "endereco telefone whatsapp onde fica como chegar mapa email",
  "/agenda": "culto horario evento programacao",
  "/kids": "crianca infantil desenho filho",
  "/estudar/trilhas": "curso cursos certificado aula estudar violao teclado canto instrumento",
  "/assistir": "pregacao video mensagem culto",
  "/assistir/louvores": "playlist musica ouvir",
  "/igreja/pastores": "pastor pastora markinhos milena lideranca",
  "/igreja/lideres": "lider lideranca anuario equipe diretoria cargo",
  "/igreja/doutrina": "doutrina crenca fe batismo santa ceia",
  "/igreja/celulas": "celula casa lar reuniao bairro perto",
  "/igreja/grupos": "ministerio jovens mulheres homens casais",
  "/sou-novo": "visitante primeira vez conhecer",
  "/fotos": "galeria foto",
  "/estudar/planos": "ler plano",
};
const PESSOAIS: [href: string, titulo: string, palavras: string][] = [
  ["/perfil", "Meu perfil", "conta favoritos senha sair meus dados"],
  ["/perfil/cursos", "Meus cursos", "certificado andamento"],
  ["/perfil/musicas", "Minhas músicas", "curtidas"],
  ["/estudar/biblia/favoritos", "Versículos guardados", "favoritos biblia anotacao"],
  ["/estudar/jogos/karaoke", "Karaokê", "cantar playback"],
  ["/visitante", "Cartão do visitante", "deixar meu contato"],
  ["/igreja/servir", "Quero servir", "voluntario ajudar ministerio trabalhar equipe"],
  ["/pergunta-ao-pastor", "Pergunta para o pastor", "duvida pregacao mensagem perguntar pastor"],
  ["/ajuda", "Mural de ajuda", "carona cesta basica visita preciso ajudar doar doacao"],
  ["/hoje/anotar", "Anotar a pregação", "anotacao anotacoes caderno mensagem culto"],
  ["/assistir/pedir-musica", "Pedir uma música", "louvor playlist mais populares"],
  ["/privacidade", "Política de privacidade", "lgpd dados cookies"],
];

/**
 * Procura no site inteiro, sem ligar para acento nem maiúscula.
 * shortcut: lê os títulos e filtra aqui; trocar por busca no banco quando passar de uns mil itens por tabela.
 */
export async function buscarNoSite(pergunta: string): Promise<GrupoAchados[]> {
  const palavras = semAcento(pergunta).split(/\s+/).filter((p) => (p.length > 1 && !LIGACAO.has(p)) || /\d/.test(p));
  if (!palavras.length) return [];
  const bate = (...textos: (string | null | undefined)[]) => {
    const t = semAcento(textos.filter(Boolean).join(" "));
    return palavras.every((p) => t.includes(p));
  };
  const db = await criarClienteServidor();
  const [cursos, eventos, mensagens, grupos, planos, playlists, noticias] = await Promise.all([
    db.from("cursos").select("slug, titulo, subtitulo, fonte_nome").eq("status", "publicado").order("titulo").limit(1000),
    db.from("eventos").select("slug, titulo, inicio").eq("status", "publicado").eq("visibilidade", "publico").gte("inicio", new Date().toISOString()).order("inicio").limit(300),
    db.from("pregacoes").select("slug, titulo, pregador").or(noAr()).not("midia_url", "is", null).order("data", { ascending: false }).limit(1000),
    db.from("grupos").select("slug, nome, proposito").eq("status", "publicado").order("ordem"),
    db.from("planos_leitura").select("slug, titulo, descricao").order("ordem"),
    db.from("playlists").select("slug, titulo, playlist_itens!inner(id)").eq("status", "publicado").order("titulo").limit(1, { referencedTable: "playlist_itens" }),
    db.from("noticias").select("slug, titulo, linha_fina").eq("status", "publicado").order("publicado_em", { ascending: false }).limit(300),
  ]);

  const ref = lerReferencia(pergunta);
  const paginas: Achado[] = [
    ...TODAS_AS_AREAS.filter(([href, , rotulo]) => bate(rotulo, APELIDOS[href])).map(([href, , titulo]) => ({ href, titulo })),
    ...PESSOAIS.filter(([, titulo, p]) => bate(titulo, p)).map(([href, titulo]) => ({ href, titulo })),
  ];
  const vistos = new Set<string>();
  const proximos = (eventos.data ?? []).filter((e) => bate(e.titulo) && !vistos.has(e.titulo) && vistos.add(e.titulo));
  const quando = (d: string) => new Date(d).toLocaleString("pt-BR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });

  const grupo = (titulo: string, icone: NomeIcone, itens: Achado[]) => ({ titulo, icone, itens: itens.slice(0, 8) });
  return [
    grupo("Bíblia", "biblia", ref ? [{ href: `/estudar/biblia/${ref.livro.slug}/${ref.capitulo}`, titulo: `${ref.livro.nome} ${ref.capitulo}` }] : []),
    grupo("Páginas", "bussola", paginas),
    grupo("Cursos", "capelo", (cursos.data ?? []).filter((c) => bate(c.titulo, c.subtitulo)).map((c) => ({ href: `/estudar/trilhas/curso/${c.slug}`, titulo: c.titulo, detalhe: c.fonte_nome }))),
    grupo("Agenda", "calendario", proximos.map((e) => ({ href: `/agenda/${e.slug}`, titulo: e.titulo, detalhe: quando(e.inicio) }))),
    grupo("Mensagens", "tela", (mensagens.data ?? []).filter((m) => bate(m.titulo, m.pregador)).map((m) => ({ href: `/assistir/${m.slug}`, titulo: m.titulo, detalhe: m.pregador }))),
    grupo("Grupos", "pessoas", (grupos.data ?? []).filter((g) => bate(g.nome, g.proposito)).map((g) => ({ href: `/igreja/grupos/${g.slug}`, titulo: g.nome }))),
    grupo("Como você está", "coracao", SENTIMENTOS.filter((s) => bate(s.nome, s.titulo, s.pensamento)).map((s) => ({ href: `/devocional/como-estou/${s.slug}`, titulo: s.nome, detalhe: s.titulo }))),
    grupo("Planos de leitura", "marcador", [
      ...(planos.data ?? []).filter((p) => bate(p.titulo, p.descricao)).map((p) => ({ href: `/estudar/planos/${p.slug}`, titulo: p.titulo })),
      ...PLANOS.filter((p) => bate(p.titulo, p.slug)).map((p) => ({ href: `/estudar/planos/tema/${p.slug}`, titulo: p.titulo })),
      ...BIBLIOTECA.filter((p) => bate(p.title, p.id, p.description)).map((p) => ({ href: `/estudar/planos/b/${p.id}`, titulo: p.title })),
    ]),
    grupo("Playlists", "som", (playlists.data ?? []).filter((p) => bate(p.titulo)).map((p) => ({ href: `/assistir/playlists/${p.slug}`, titulo: p.titulo }))),
    grupo("Blog", "editar", (noticias.data ?? []).filter((n) => bate(n.titulo, n.linha_fina)).map((n) => ({ href: `/blog/${n.slug}`, titulo: n.titulo }))),
  ].filter((g) => g.itens.length);
}
