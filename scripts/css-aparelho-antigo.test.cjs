/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert");
const antigo = require("./css-aparelho-antigo.cjs");
const tem = (css, ...partes) => { const s = antigo(css).replace(/: (?=[\w-]+[;}])/g, ":"); for (const p of partes) assert(s.includes(p), `faltou "${p}" em:\n${s}`); };

tem(":where(.space-y-4>:not(:last-child)){margin-top:1rem}", "@supports not (aspect-ratio: 1){.space-y-4>:not(:last-child){margin-top:1rem}}");
tem("@media (hover:hover){.group-hover\\:block:is(:where(.group):hover *){display:block}}", "@media (hover:hover){.group:hover .group-hover\\:block{display:block}}");
tem(".group-open\\:rotate-180:is(:where(.group):is([open],:popover-open,:open) *){rotate:180deg}", ".group[open] .group-open\\:rotate-180{--giro:180deg;transform:");
tem(".scale-95{--tw-scale-x:95%;--tw-scale-y:95%;scale:var(--tw-scale-x) var(--tw-scale-y)}", "--esc-x:0.95;--esc-y:0.95");
tem(".aspect-\\[4\\/5\\]{aspect-ratio:4/5}", ".aspect-\\[4\\/5\\]::before{content:\"\";float:left;padding-top:125%}");
tem(".gap-3{gap:12px}", ".gap-3.flex.flex-col>:not(.hidden)~*:not(.mt-auto):not(.absolute)");
tem(".x{padding-inline:4px 8px}.y{inset:0}", "padding-left:4px", "padding-right:8px", "top:0", "left:0");
tem(".h{height:calc(100dvh - 8rem)}", "@supports not (height: 100dvh){.h{height:calc(100vh - 8rem)}}");
tem(".t{font-size:max(2.3rem,min(12.4vw,3.6rem))}", ".t{font-size:12.4vw}");
tem(".t{font-size:min(13cqw,3.75rem)}", ".t{font-size:6.5vw}");
tem(".has-checked\\:b:has(:checked){color:red}", ".has-checked\\:b[data-marcado]{color:red}");
console.log("css-aparelho-antigo: ok");
