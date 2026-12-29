import { type Aparelho, assinar, enviar, sortearChave } from "./push.ts";

/** Chamada pelo banco a cada 5 minutos, quando há lembrete na hora (migração lembretes). */
const URL_BANCO = Deno.env.get("SUPABASE_URL")!;
const SECRETA = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const SITE = "https://ieq-tulipas.vercel.app";

async function banco(caminho: string, init: RequestInit = {}) {
  const r = await fetch(`${URL_BANCO}/rest/v1/${caminho}`, {
    ...init,
    headers: { apikey: SECRETA, "Content-Type": "application/json", Prefer: "return=representation", ...(SECRETA.startsWith("eyJ") ? { Authorization: `Bearer ${SECRETA}` } : {}) },
  });
  if (!r.ok) throw new Error(`banco ${r.status} em ${caminho.split("?")[0]}`);
  return r.json();
}

Deno.serve(async (req) => {
  const [linha] = await banco("chave_avisos?select=publica,privada,segredo");
  if (!linha || req.headers.get("x-segredo") !== linha.segredo) return new Response("não autorizado", { status: 401 });

  let chave = linha;
  if (!linha.privada) {
    // "privada is null": se duas chamadas chegarem juntas, só a primeira grava
    const [nova] = await banco("chave_avisos?id=is.true&privada=is.null", { method: "PATCH", body: JSON.stringify(await sortearChave()) });
    if (!nova) return Response.json({ enviados: 0 });
    chave = nova;
  }

  const fila: (Aparelho & { aviso: object; ttl?: number })[] = await banco("rpc/reservar_lembretes", { method: "POST", body: "{}" });
  const autorizacoes = new Map<string, Promise<string>>();
  let enviados = 0;
  for (let i = 0; i < fila.length; i += 40) {
    await Promise.all(
      fila.slice(i, i + 40).map(async (a) => {
        const origem = new URL(a.endpoint).origin;
        if (!autorizacoes.has(origem)) autorizacoes.set(origem, assinar(a.endpoint, chave, SITE));
        try {
          const codigo = await enviar(a, JSON.stringify(a.aviso), await autorizacoes.get(origem)!, a.ttl);
          if (codigo === 404 || codigo === 410) await banco(`aparelhos?endpoint=eq.${encodeURIComponent(a.endpoint)}`, { method: "DELETE" });
          else if (codigo >= 400) console.error("aviso recusado", origem, codigo);
          else enviados++;
        } catch (e) {
          console.error("aviso não saiu", origem, String(e));
        }
      }),
    );
  }
  return Response.json({ enviados, total: fila.length });
});
