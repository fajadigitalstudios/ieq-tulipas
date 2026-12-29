/** Aviso na tela do celular (Web Push): cifra o texto (RFC 8291) e assina o pedido (RFC 8292). Só Web Crypto. */
export type Aparelho = { endpoint: string; p256dh: string; auth: string };
type Bytes = Uint8Array<ArrayBuffer>;

const texto = (s: string) => new TextEncoder().encode(s) as Bytes;
export const b64 = (b: Uint8Array | ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const deB64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)) as Bytes;
const juntar = (...p: Uint8Array[]) => {
  const r = new Uint8Array(p.reduce((n, x) => n + x.length, 0));
  let i = 0;
  for (const x of p) (r.set(x, i), (i += x.length));
  return r as Bytes;
};
const EC = { name: "ECDH", namedCurve: "P-256" };

async function derivar(sal: Bytes, chave: Bytes, info: Bytes, bytes: number) {
  const k = await crypto.subtle.importKey("raw", chave, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: sal, info }, k, bytes * 8)) as Bytes;
}

export async function cifrar(a: Aparelho, mensagem: string) {
  const publicaDele = deB64(a.p256dh);
  const meu = (await crypto.subtle.generateKey(EC, true, ["deriveBits"])) as CryptoKeyPair;
  const publicaMinha = new Uint8Array(await crypto.subtle.exportKey("raw", meu.publicKey)) as Bytes;
  const dele = await crypto.subtle.importKey("raw", publicaDele, EC, false, []);
  const segredo = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: dele }, meu.privateKey, 256)) as Bytes;
  const base = await derivar(deB64(a.auth), segredo, juntar(texto("WebPush: info\0"), publicaDele, publicaMinha), 32);
  const sal = crypto.getRandomValues(new Uint8Array(16)) as Bytes;
  const chave = await crypto.subtle.importKey("raw", await derivar(sal, base, texto("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]);
  const iv = await derivar(sal, base, texto("Content-Encoding: nonce\0"), 12);
  const corpo = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, chave, juntar(texto(mensagem), new Uint8Array([2]))));
  return juntar(sal, new Uint8Array([0, 0, 16, 0, 65]), publicaMinha, corpo); // registro de 4096 bytes, chave de 65
}

export async function sortearChave() {
  const par = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"])) as CryptoKeyPair;
  return { publica: b64(await crypto.subtle.exportKey("raw", par.publicKey)), privada: await crypto.subtle.exportKey("jwk", par.privateKey) };
}

export async function assinar(endpoint: string, chave: { publica: string; privada: JsonWebKey }, contato: string) {
  const k = await crypto.subtle.importKey("jwk", chave.privada, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const parte = (o: object) => b64(texto(JSON.stringify(o)));
  const dados = `${parte({ typ: "JWT", alg: "ES256" })}.${parte({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: contato })}`;
  return `vapid t=${dados}.${b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, texto(dados)))}, k=${chave.publica}`;
}

/** Manda e devolve o código da resposta. 404 e 410: a pessoa tirou a permissão ou o aplicativo. */
export async function enviar(a: Aparelho, mensagem: string, autorizacao: string, ttl = 3600) {
  const r = await fetch(a.endpoint, {
    method: "POST",
    headers: { Authorization: autorizacao, "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: String(ttl), Urgency: "high" },
    body: await cifrar(a, mensagem),
    signal: AbortSignal.timeout(8000),
  });
  await r.body?.cancel();
  return r.status;
}
