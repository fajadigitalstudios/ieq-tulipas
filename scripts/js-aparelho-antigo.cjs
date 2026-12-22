/**
 * Depois do "next build": troca "globalThis" por "self" no JavaScript que vai para o navegador.
 * É a mesma coisa, mas "globalThis" só existe a partir do Chrome 71 e do iOS 12.2, e o Next usa logo na primeira linha.
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports -- roda direto no Node
const fs = require("node:fs");
const pasta = ".next/static/chunks/";
let trocados = 0;
for (const nome of fs.readdirSync(pasta, { recursive: true })) {
  if (!nome.endsWith(".js")) continue;
  const antes = fs.readFileSync(pasta + nome, "utf8");
  const depois = antes.replace(/(?<=\?)globalThis(?=:)|(?<![\w$."'`])globalThis(?![\w$"'`]|\s*:)/g, "self");
  if (depois !== antes) trocados++;
  fs.writeFileSync(pasta + nome, depois);
}
if (!trocados) throw new Error("js-aparelho-antigo: nenhum arquivo trocado; o Next mudou a pasta?");
console.log(`js-aparelho-antigo: ${trocados} arquivos`);
