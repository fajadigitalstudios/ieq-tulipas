/**
 * Segundo passo do CSS para aparelhos antigos: lê o CSS pronto e acrescenta, no fim, uma versão simples
 * do que navegador velho não entende (Chrome 61+, iPhone com iOS 12+). Tudo fica dentro de "@supports not",
 * então aparelho novo ignora. Teste: node scripts/css-aparelho-antigo.test.cjs
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports -- o Next carrega este passo como CommonJS
const postcss = require("postcss");

/** ":where(.x>:not(:last-child))" vira ".x>:not(:last-child)"; ".a:is(:where(.group):hover *)" vira ".group:hover .a". Sem saída simples, devolve null. */
function simplificar(sel) {
  let s = sel.replace(/:is\(\[open\],:popover-open,:open\)/g, "[open]").replace(/:is\(\[open\], :popover-open, :open\)/g, "[open]");
  const inteiro = /^:where\((.+)\)$/.exec(s);
  if (inteiro) s = inteiro[1];
  s = s.replace(/:where\((\.group)\)/g, "$1").replace(/:where\((:not\(\[hidden="?until-found"?\]\))\)/g, "$1");
  const grupo = /^(.+):is\((\.group\S*) \*\)$/.exec(s);
  if (grupo) s = `${grupo[2]} ${grupo[1]}`;
  return /:is\(|:where\(|:has\(|-any\(|popover-open|file-selector/.test(s) ? null : s;
}

const numero = (v) => (/%$/.test(v) ? String(parseFloat(v) / 100) : v);
/** clamp/min/max: fica com o valor que acompanha a tela. */
const semMin = (v) => v.replace(/max\([^,()]+,\s*min\(([^,()]+),[^()]+\)\)/g, "$1").replace(/clamp\([^,()]+,([^,()]+),[^()]+\)/g, "$1").replace(/min\(([^,()]+),[^()]+\)/g, "$1");
// shortcut: 1cqw vale 0,5vw no celular (cartão com meia tela), trocar se capa de curso ocupar a tela toda
const semCqw = (v) => semMin(v).replace(/(-?[\d.]+)cqw/g, (_, n) => `${+(n * 0.5).toFixed(3)}vw`);
const semDvh = (v) => v.replace(/([\d.]+)[dsl]vh/g, "$1vh");

module.exports = function aparelhoAntigo(css) {
  const raiz = postcss.parse(css);
  const blocos = {};
  const por = (condicao, regra, seletor, decls) => {
    let corpo = `${seletor}{${decls}}`;
    for (let p = regra?.parent; p && p.type !== "root"; p = p.parent) {
      if (p.type !== "atrule" || !/^(media|supports)$/.test(p.name)) return;
      if (p.params !== "all") corpo = `@${p.name} ${p.params}{${corpo}}`;
    }
    (blocos[condicao] ??= []).push(corpo);
  };
  const SEM_TRANSFORM = "not (translate: 0)"; // Chrome < 104, Safari < 14.1
  const SEM_WHERE = "not (aspect-ratio: 1)"; // Chrome < 88, Safari < 15
  const SEM_GAP = "(not (translate: 0)) and (not (aspect-ratio: 1))"; // Chrome < 88, Safari < 14.1

  por(SEM_TRANSFORM, null, "*,::before,::after", "--giro:0deg;--esc-x:1;--esc-y:1");
  por("not (width: 1cqw)", null, "dialog:not([open])", "display:none");
  por("not (width: 1cqw)", null, "dialog[open]", "position:fixed;top:0;bottom:0;left:0;right:0;z-index:60;overflow:auto;border:0;box-shadow:0 0 0 100vmax rgba(0,0,0,.7)");

  // Os dois lados sempre iguais: "margin-inline" e companhia viram margem comum, sem mudar nada
  raiz.walkDecls(/^(margin|padding)-(inline|block)$|^inset$/, (d) => {
    const partes = postcss.list.space(d.value);
    if (partes.length > 2 || d.parent.parent?.name === "keyframes") return;
    const [a, b = a] = partes;
    const nome = d.prop === "inset" ? "" : d.prop.split("-")[0] + "-";
    const pares = d.prop === "inset" ? [["top", a], ["bottom", a], ["left", b], ["right", b]] : /block/.test(d.prop) ? [["top", a], ["bottom", b]] : [["left", a], ["right", b]];
    d.replaceWith(pares.map(([lado, value]) => postcss.decl({ prop: nome + lado, value, important: d.important })));
  });

  raiz.walkRules((r) => {
    // Valores iniciais das variáveis do Tailwind (sombra, borda, degradê): o teste dele deixa o Chrome antigo de fora
    if (r.parent.type === "atrule" && r.parent.name === "supports" && /-moz-orient/.test(r.parent.params) && /--tw-/.test(String(r))) {
      (blocos["not (contain-intrinsic-size: 1px)"] ??= []).push(String(r));
      return;
    }
    const decls = r.nodes.filter((n) => n.type === "decl");
    if (!decls.length) return;
    const valor = (p) => decls.find((d) => d.prop === p)?.value;
    const bruto = r.selectors.map(simplificar);
    const seletor = bruto.includes(null) ? null : bruto.join(",");

    if (seletor && seletor !== r.selector && /:is\(|:where\(/.test(r.selector)) por(SEM_WHERE, r, seletor, decls.filter((d) => !/^(translate|scale|rotate)$/.test(d.prop)).join(";"));
    if (/:has\((:checked|input:checked)\)/.test(r.selector)) por("not (width: 1cqw)", r, r.selector.replace(/:has\((:checked|input:checked)\)/g, "[data-marcado]"), decls.join(";"));

    if (seletor && ["translate", "scale", "rotate"].some(valor)) {
      const novos = decls.filter((d) => /^--tw-translate/.test(d.prop)).map(String);
      if (valor("rotate")) novos.push(`--giro:${valor("rotate")}`);
      if (valor("scale")) {
        const [x, y = x] = postcss.list.space(valor("scale"));
        novos.push(`--esc-x:${numero(valor("--tw-scale-x") ?? x)}`, `--esc-y:${numero(valor("--tw-scale-y") ?? y)}`);
      }
      por(SEM_TRANSFORM, r, seletor, novos.join(";") + ";transform:translate(var(--tw-translate-x,0),var(--tw-translate-y,0)) rotate(var(--giro)) scale(var(--esc-x),var(--esc-y))");
    }

    for (const d of decls) {
      if (!seletor) break;
      const v = d.value;
      if (/cqw/.test(v)) por("not (width: 1cqw)", r, seletor, `${d.prop}:${semCqw(v)}`);
      else if (/\b(min|max|clamp)\(/.test(v) && semMin(v) !== v && !/\b(min|max|clamp)\(/.test(semMin(v))) por("not (width: min(1px, 2px))", r, seletor, `${d.prop}:${semDvh(semMin(v))}`);
      if (/\d[dsl]vh/.test(v)) por("not (height: 100dvh)", r, seletor, `${d.prop}:${semDvh(v)}`);
      if (/^overflow/.test(d.prop) && v === "clip") por("not (overflow: clip)", r, seletor, `${d.prop}:hidden`);
      if (d.prop === "aspect-ratio" && /^\.[^\s>:]+$/.test(seletor.replace(/\\./g, ""))) {
        const [l, a = 1] = (v.includes("--aspect-video") ? "16/9" : v).split("/").map(Number);
        if (l && a) {
          // A caixa ganha altura por um calço invisível; na grade, ele fica na mesma célula do conteúdo
          por(SEM_WHERE, r, `${seletor}::before`, `content:"";float:left;padding-top:${+((a / l) * 100).toFixed(3)}%`);
          por(SEM_WHERE, r, `${seletor}::after`, `content:"";display:table;clear:both`);
          por(SEM_WHERE, r, `${seletor}.grid::before,${seletor}.grid>*`, "grid-area:1/1");
          // shortcut: em coluna o calço empurraria o conteúdo; altura pela tela (quadrado = meia tela), rever se surgir cartão quadrado de tela cheia
          por(SEM_WHERE, r, `${seletor}.flex-col::before,${seletor}.flex-col::after`, "display:none");
          por(SEM_WHERE, r, `${seletor}.flex-col`, `min-height:${+((a / l) * (l === a ? 43 : 90)).toFixed(3)}vw`);
        }
      }
      if (/^(gap|column-gap|row-gap)$/.test(d.prop) && /^\.[^\s>:]+$/.test(seletor.replace(/\\./g, ""))) {
        const f = (extra) => [".flex", ".inline-flex"].map((x) => seletor + x + extra).join(",");
        if (d.prop !== "row-gap") por(SEM_GAP, r, f(":not(.flex-col):not(.flex-wrap)>:not(.hidden)~*:not(.ml-auto):not(.absolute)"), `margin-left:${v}`);
        // Ícone seguido de texto solto (sem etiqueta própria)
        if (d.prop !== "row-gap") por(SEM_GAP, r, f(":not(.flex-col)>svg:only-child"), `margin-right:${v}`);
        if (d.prop !== "column-gap") por(SEM_GAP, r, f(".flex-col>:not(.hidden)~*:not(.mt-auto):not(.absolute)"), `margin-top:${v}`);
        por(SEM_GAP, r, f(".flex-wrap>*"), d.prop === "row-gap" ? `margin-bottom:${v}` : d.prop === "column-gap" ? `margin-right:${v}` : `margin-right:${v};margin-bottom:${v}`);
      }
    }
  });

  return raiz.toString() + Object.entries(blocos).map(([c, regras]) => `\n@supports ${c}{${regras.join("")}}`).join("");
};
