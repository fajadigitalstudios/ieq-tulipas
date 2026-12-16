/**
 * Deixa o texto da YouVersion (NVI) no mesmo formato da Bíblia Livre:
 * um parágrafo por versículo. As linhas de poesia (q1, q2…) viram uma frase só.
 * Nenhuma palavra é mudada; só o arranjo na tela.
 */
export type TrechoBiblia = { tipo: "titulo"; html: string } | { tipo: "v"; n: number; html: string };

const TITULOS = new Set(["s", "s1", "s2", "s3", "s4", "ms", "ms1", "ms2", "mr", "d", "r", "sr", "sp", "cl", "qa", "mt", "mt1", "mt2"]);
const NOTAS = new Set(["yv-n", "f", "x", "fe", "note", "ft", "fr", "fq", "fqa", "xo", "xt"]);
const MANTER = new Set(["nd", "wj", "sc", "add", "it", "bd", "em"]);

const limpar = (s: string) => s.replace(/\s+/g, " ").trim();

export function versiculosYouVersion(html: string): TrechoBiblia[] {
  const saida: TrechoBiblia[] = [];
  let atual: { n: number; partes: string[] } | null = null;
  let antes: string[] = []; // texto antes do primeiro número (raro)
  let titulo: string[] | null = null;
  let tituloProf = 0;
  let pular = 0; // dentro de nota de rodapé ou do número do versículo
  const pilha: { tag: string; tipo: "titulo" | "pular" | "manter" | "nada" }[] = [];

  const escrever = (t: string) => {
    if (titulo) titulo.push(t);
    else if (atual) atual.partes.push(t);
    else antes.push(t);
  };
  const fecharVerso = () => {
    if (atual) {
      const h = limpar(atual.partes.join(""));
      if (h) saida.push({ tipo: "v", n: atual.n, html: h });
    }
    atual = null;
  };

  for (const m of html.matchAll(/<(\/?)([a-zA-Z0-9]+)([^>]*)>|([^<]+)/g)) {
    const [, fecha, tagBruta, attrs, texto] = m;
    if (texto !== undefined) {
      if (!pular) escrever(texto);
      continue;
    }
    const tag = tagBruta.toLowerCase();
    if (tag === "br") {
      if (!pular) escrever(" ");
      continue;
    }
    if (fecha) {
      const item = pilha.pop();
      if (!item) continue;
      if (item.tipo === "pular") pular--;
      else if (item.tipo === "manter" && !pular) escrever("</span>");
      else if (item.tipo === "titulo" && titulo && pilha.length < tituloProf) {
        const h = limpar(titulo.join(""));
        titulo = null;
        if (h) {
          fecharVerso();
          saida.push({ tipo: "titulo", html: h });
        }
      }
      // fim de linha/parágrafo: vira um espaço dentro do versículo
      if (tag === "div" || tag === "p") escrever(" ");
      continue;
    }
    const classes = (attrs.match(/class="([^"]*)"/)?.[1] ?? "").split(/\s+/).filter(Boolean);
    if (/\/\s*$/.test(attrs)) continue; // tag que se fecha sozinha
    if (classes.includes("yv-v")) {
      const n = Number(attrs.match(/\bv="(\d+)"/)?.[1]);
      if (n) {
        fecharVerso();
        atual = { n, partes: antes.length ? [...antes] : [] };
        antes = [];
      }
      pilha.push({ tag, tipo: "nada" });
      continue;
    }
    if (classes.includes("yv-vlbl") || classes.some((c) => NOTAS.has(c) || c.startsWith("yv-n"))) {
      pular++;
      pilha.push({ tag, tipo: "pular" });
      continue;
    }
    if ((tag === "div" || tag === "p") && classes.some((c) => TITULOS.has(c)) && !titulo) {
      titulo = [];
      pilha.push({ tag, tipo: "titulo" });
      tituloProf = pilha.length;
      continue;
    }
    const manter = classes.find((c) => MANTER.has(c));
    if (tag === "span" && manter && !pular) {
      escrever(`<span class="yv-${manter}">`);
      pilha.push({ tag, tipo: "manter" });
      continue;
    }
    pilha.push({ tag, tipo: "nada" });
  }
  fecharVerso();
  return saida;
}
