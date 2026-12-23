/**
 * Logo depois de o Next compilar (ver next.config.ts): troca "globalThis" por "self" no JavaScript que vai para o navegador.
 * É a mesma coisa, mas "globalThis" só existe a partir do Chrome 71 e do iOS 12.2, e o Next usa logo na primeira linha.
 */
/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("node:fs");
const path = require("node:path");

module.exports = async function jsAparelhoAntigo({ distDir }) {
  const pasta = path.join(distDir, "static/chunks");
  let trocados = 0;
  for (const nome of fs.readdirSync(pasta, { recursive: true })) {
    if (!nome.endsWith(".js")) continue;
    const arquivo = path.join(pasta, nome);
    const antes = fs.readFileSync(arquivo, "utf8");
    const depois = antes.replace(/(?<=\?)globalThis(?=:)|(?<![\w$."'`])globalThis(?![\w$"'`]|\s*:)/g, "self");
    if (depois === antes) continue;
    fs.writeFileSync(arquivo, depois);
    trocados++;
  }
  if (!trocados) throw new Error("js-aparelho-antigo: nenhum arquivo trocado; o Next mudou a pasta?");
  console.log(`js-aparelho-antigo: ${trocados} arquivos`);
};
