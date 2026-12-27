import { JOGOS_ADULTOS } from "@/components/jogos-adultos/catalogo";
import { TODAS_AS_AREAS } from "@/config/areas";
import { diasSemana, igreja } from "@/config/igreja";
import { AULAS_KIDS } from "@/config/aulas-kids";
import { BIBLIOTECA } from "@/conteudo/biblioteca";
import { PLANOS } from "@/conteudo/devocionais";
import { SENTIMENTOS } from "@/conteudo/sentimentos";
import { configuracao, siteUrl, type ConfigIgreja, type Horario } from "@/lib/dados";
import { criarClienteServidor } from "@/lib/supabase/server";

/** O que a pessoa pergunta à IA e onde está a resposta. */
const TEMAS = [
  ["/devocional/como-fazer", "Como fazer um devocional", "5 passos, exemplo pronto e dúvidas comuns"],
  ["/me-converti", "Me converti, e agora?", "passo a passo para quem aceitou Jesus: oração, Bíblia, devocional, culto, batismo e discipulado"],
  ["/igreja/doutrina", "No que crê a Igreja Quadrangular", "a visão de Ezequiel, Aimee Semple McPherson, os quatro símbolos e a declaração de fé"],
  ["/devocional", "Devocional do dia", "frase, passagem da Bíblia, reflexão e oração, novo a cada dia"],
  ["/estudar/planos", "Planos de leitura da Bíblia", "em um ano, 100 dias, 90 dias ou por tema"],
  ["/estudar/biblia", "Bíblia online", "para ler e ouvir, com favoritos"],
  ["/estudar/trilhas", "Cursos online grátis", "em vídeo; os que têm prova final dão certificado"],
  ["/estudar/jogos", "Jogos bíblicos", "Show do Milhão bíblico, quiz, memória e quiz ao vivo para grupos"],
  ["/kids", "Área para crianças", "músicas, desenhos e jogos bíblicos, sem anúncios e sem cadastro"],
  ["/kids/professor", "Aulas bíblicas infantis", "prontas para imprimir, com desenho e atividade"],
  ["/oracoes", "Pedido de oração", "envio online e oração uns pelos outros"],
  ["/lembretes", "Lembretes no celular", "aviso ou agenda com o devocional do dia, os cultos e as escalas"],
  ["/estudar/jogos/karaoke", "Karaokê gospel", "louvores evangélicos em português, com letra na tela"],
  ["/sou-novo", "Primeira visita", "horários, endereço e como chegar"],
];

/** Resumo do site em texto simples para as IAs (ChatGPT, Claude, Gemini, Perplexity). */
export async function GET() {
  const db = await criarClienteServidor();
  const [{ valor: cfg }, { valor: horarios, demo }, { data: grupos }, { data: cursos }, { data: noticias }] = await Promise.all([
    configuracao<ConfigIgreja>("igreja"),
    configuracao<Horario[]>("horarios"),
    db.from("grupos").select("slug, nome").eq("status", "publicado").order("ordem"),
    db.from("cursos").select("slug, titulo").eq("status", "publicado").order("titulo").limit(1000),
    db.from("noticias").select("slug, titulo, linha_fina").eq("status", "publicado").order("publicado_em", { ascending: false }).limit(30),
  ]);
  const url = siteUrl();
  const texto = `# ${igreja.nome}

> Igreja evangélica em Jundiaí (SP), no Jardim das Tulipas. Também chamada de ${igreja.outrosNomes.join(", ")}. O site é grátis e tem devocional diário, Bíblia, planos de leitura, cursos, jogos bíblicos e área infantil.

- Endereço: ${cfg?.endereco ?? "ver a página de contato"}, ${igreja.cidade}${cfg?.cep ? `, CEP ${cfg.cep}` : ""}
- WhatsApp: ${cfg?.whatsapp ? `+${cfg.whatsapp}` : "ver a página de contato"}
- Instagram: ${cfg?.instagram ?? "ver a página de contato"}
- Pastores: ${igreja.pastor.casal}
${/* só depois que a igreja confirmar os horários no painel */ demo ? `- Horários dos cultos: ${url}/agenda` : (horarios ?? []).map((h) => `- ${h.nome}: ${diasSemana[h.dia]}, ${h.hora}`).join("\n")}

## Por tema
${TEMAS.map(([h, nome, texto]) => `- [${nome}](${url}${h}): ${texto}`).join("\n")}

## Devocionais pelo que a pessoa está sentindo
${SENTIMENTOS.map((s) => `- [${s.nome}](${url}/devocional/como-estou/${s.slug}): ${s.titulo} (${s.passagem})`).join("\n")}

## Planos de leitura da Bíblia
${BIBLIOTECA.map((p) => `- [${p.title}](${url}/estudar/planos/b/${p.id}): ${p.durationDays} dias. ${p.description}`).join("\n")}

## Devocionais em série, com reflexão e oração
${PLANOS.map((p) => `- [${p.titulo}](${url}/estudar/planos/tema/${p.slug}): ${p.dias.length} dias. ${p.descricao}`).join("\n")}

## Cursos online grátis
${(cursos ?? []).map((c) => `- [${c.titulo}](${url}/estudar/trilhas/curso/${c.slug})`).join("\n")}

## Jogos bíblicos
${JOGOS_ADULTOS.map((j) => `- [${j.titulo}](${url}/estudar/jogos/${j.slug}): ${j.resumo}`).join("\n")}

## Aulas bíblicas infantis para imprimir
${AULAS_KIDS.map((a) => `- [${a.titulo}](${url}/kids/professor/${a.slug}): ${a.texto}`).join("\n")}

## Páginas
${TODAS_AS_AREAS.filter(([h]) => h !== "/estudar/meus-documentos").map(([h, , nome]) => `- [${nome}](${url}${h})`).join("\n")}

## Blog da igreja
${(noticias ?? []).map((n) => `- [${n.titulo}](${url}/blog/${n.slug}): ${n.linha_fina ?? ""}`).join("\n")}

## Grupos e ministérios
${(grupos ?? []).map((g) => `- [${g.nome}](${url}/igreja/grupos/${g.slug})`).join("\n")}
`;
  return new Response(texto, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
