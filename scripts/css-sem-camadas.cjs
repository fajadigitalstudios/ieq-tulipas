/**
 * Passo do CSS para aparelhos antigos: tira os "@layer" que o Tailwind usa, mantendo a ordem das regras.
 * Navegadores anteriores ao Chrome 99 e ao Safari 15.4 ignoram tudo o que está dentro de @layer (o site abria sem estilo).
 */
module.exports = function semCamadas(css) {
  let saida = "";
  let i = 0;
  while (i < css.length) {
    // comentários e textos entre aspas passam direto
    if (css.startsWith("/*", i)) {
      const f = css.indexOf("*/", i + 2);
      const fim = f < 0 ? css.length : f + 2;
      saida += css.slice(i, fim);
      i = fim;
      continue;
    }
    if (css[i] === "\\") {
      saida += css.slice(i, i + 2);
      i += 2;
      continue;
    }
    if (css[i] === '"' || css[i] === "'") {
      let f = i + 1;
      while (f < css.length && css[f] !== css[i]) f += css[f] === "\\" ? 2 : 1;
      saida += css.slice(i, f + 1);
      i = f + 1;
      continue;
    }
    const camada = /^@layer\s+[^;{]*([;{])/.exec(css.slice(i, i + 300));
    if (!camada) {
      saida += css[i++];
      continue;
    }
    i += camada[0].length;
    if (camada[1] === ";") continue;
    // "@media all" faz o papel das chaves sem mudar nada
    saida += "@media all{";
  }
  return saida;
};
