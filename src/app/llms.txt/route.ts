import { TODAS_AS_AREAS } from "@/config/areas";
import { diasSemana, igreja } from "@/config/igreja";
import { configuracao, siteUrl, type ConfigIgreja, type Horario } from "@/lib/dados";
import { criarClienteServidor } from "@/lib/supabase/server";

/** Resumo do site em texto simples para as IAs (ChatGPT, Claude, Gemini, Perplexity). */
export async function GET() {
  const db = await criarClienteServidor();
  const [{ valor: cfg }, { valor: horarios, demo }, { data: grupos }] = await Promise.all([
    configuracao<ConfigIgreja>("igreja"),
    configuracao<Horario[]>("horarios"),
    db.from("grupos").select("slug, nome").eq("status", "publicado").order("ordem"),
  ]);
  const url = siteUrl();
  const texto = `# ${igreja.nome}

> Igreja evangélica em Jundiaí (SP), no Jardim das Tulipas. Também chamada de ${igreja.outrosNomes.join(", ")}.

- Endereço: ${cfg?.endereco ?? "ver a página de contato"}, ${igreja.cidade}${cfg?.cep ? `, CEP ${cfg.cep}` : ""}
- WhatsApp: ${cfg?.whatsapp ? `+${cfg.whatsapp}` : "ver a página de contato"}
- Instagram: ${cfg?.instagram ?? "ver a página de contato"}
- Pastores: ${igreja.pastor.casal}
${/* só depois que a igreja confirmar os horários no painel */ demo ? `- Horários dos cultos: ${url}/agenda` : (horarios ?? []).map((h) => `- ${h.nome}: ${diasSemana[h.dia]}, ${h.hora}`).join("\n")}

## Páginas
${TODAS_AS_AREAS.filter(([h]) => h !== "/estudar/meus-documentos").map(([h, , nome]) => `- [${nome}](${url}${h})`).join("\n")}

## Grupos e ministérios
${(grupos ?? []).map((g) => `- [${g.nome}](${url}/igreja/grupos/${g.slug})`).join("\n")}
`;
  return new Response(texto, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
