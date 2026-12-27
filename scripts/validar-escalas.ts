import assert from "node:assert/strict";
import { completarLinhas, eventoEscala, funcoesPadrao, juntarFuncoes, textoEscala } from "../src/lib/escalas";

const l = (funcao: string, nome: string) => ({ funcao, nome, user_id: null });
assert.deepEqual(juntarFuncoes([l("Voz", "Ana"), l("Violão", ""), l("voz ", " Bia "), l("", "Léo")]), [["Voz", ["Ana", "Bia"]], ["", ["Léo"]]]);
assert.equal(textoEscala({ titulo: "Culto", data: "2026-12-27", hora: "19:00:00", observacao: null, grupo: "Louvor", linhas: [l("Voz", "Ana")] }), "*Escala: Louvor*\nCulto\nDomingo, 27 de dezembro, 19h00\n\n*Voz:* Ana");
assert.equal(completarLinhas([]).length, 12);
assert.equal(completarLinhas(Array(60).fill(l("a", "b"))).length, 60);
assert.equal(funcoesPadrao("gm-homens", "grupo_missionario")[1], "Pregação");
const base = { id: "1", titulo: "Culto, noite", data: "2026-12-31", grupo: "Louvor", funcoes: ["Voz"], observacao: null };
const com = eventoEscala({ ...base, hora: "22:00:00" }, "https://x").join("\r\n");
assert.match(com, /DTSTART:20270101T010000Z/); // 22h em Brasília já é 1h do dia seguinte em UTC
assert.match(com, /DESCRIPTION:Culto\\, noite\\nLouvor/);
assert.equal(com.match(/BEGIN:VALARM/g)?.length, 2);
assert.match(eventoEscala({ ...base, hora: null }, "https://x").join("\r\n"), /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101/);
assert.match(eventoEscala({ ...base, hora: "08:30:00" }, "https://x").join(), /TRIGGER:-PT90M/); // culto das 8h30 toca às 7h, não às 5h30
assert.match(eventoEscala({ ...base, hora: "19:00:00" }, "https://x").join(), /TRIGGER:-PT180M/);
console.log("escalas ok");
