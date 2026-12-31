import assert from "node:assert/strict";
import { cultosComEscala, eventoEscala, faltando, funcoesPadrao, juntarFuncoes, respostasDaEscala, textoEscala } from "../src/lib/escalas";

const l = (funcao: string, nome: string) => ({ funcao, nome, user_id: null });
assert.deepEqual(juntarFuncoes([l("Voz", "Ana"), l("Violão", ""), l("voz ", " Bia "), l("", "Léo")]), [["Voz", ["Ana", "Bia"]], ["", ["Léo"]]]);
assert.equal(textoEscala({ titulo: "Culto", data: "2026-12-27", hora: "19:00:00", observacao: null, grupo: "Louvor", linhas: [l("Voz", "Ana")], materiais: [] }), "*Escala: Louvor*\nCulto\nDomingo, 27 de dezembro, 19h00\n\n*Voz:* Ana");
const k = (id: string, titulo: string, hora: string) => ({ id, titulo, data: "2027-01-03", hora });
const mesmoDia = cultosComEscala([k("m", "Manhã", "08:30"), k("n", "Noite", "19:00"), k("s", "Santa Ceia", "20:00")], [k("e2", "Noite", "19:00:00"), k("e3", "Santa Ceia", "18:00:00"), k("e4", "Ensaio", "07:00:00")]);
// A de fora da agenda entra no lugar certo; o culto que mudou de hora ainda acha a sua escala; a manhã fica sem
assert.deepEqual(mesmoDia.map((x) => [x.titulo, x.escala?.id ?? null]), [["Ensaio", "e4"], ["Manhã", null], ["Noite", "e2"], ["Santa Ceia", "e3"]]);
assert.match(textoEscala({ titulo: "Culto", data: "2026-12-27", hora: null, observacao: "Ensaio às 17h", grupo: "Louvor", linhas: [], materiais: [{ tipo: "musica", titulo: "Exemplo", detalhe: "Tom G", url: "https://x.test/1" }, { tipo: "arquivo", titulo: "Roteiro", arquivo: "g/a.pdf" }] }, "https://s/1"), /\*Músicas\*\n1\. Exemplo \(Tom G\)\nhttps:\/\/x\.test\/1\n\n\*Para ver antes\*\nRoteiro: arquivo no site\n\n\*Orientações\*\nEnsaio às 17h\n\nVeja a escala e responda se você vai: https:\/\/s\/1$/);
assert.equal(faltando([l("Voz", "Ana"), l("Voz", " ")]), 1);
assert.equal(funcoesPadrao("gm-homens", "grupo_missionario")[1], "Pregação");
const base = { id: "1", titulo: "Culto, noite", data: "2026-12-31", grupo: "Louvor", funcoes: ["Voz"], observacao: null };
const com = eventoEscala({ ...base, hora: "22:00:00" }, "https://x").join("\r\n");
assert.match(com, /DTSTART:20270101T010000Z/); // 22h em Brasília já é 1h do dia seguinte em UTC
assert.match(com, /DESCRIPTION:Culto\\, noite\\nLouvor/);
assert.equal(com.match(/BEGIN:VALARM/g)?.length, 2);
assert.match(eventoEscala({ ...base, hora: null }, "https://x").join("\r\n"), /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101/);
assert.match(eventoEscala({ ...base, hora: "08:30:00" }, "https://x").join(), /TRIGGER:-PT90M/); // culto das 8h30 toca às 7h, não às 5h30
assert.match(eventoEscala({ ...base, hora: "19:00:00" }, "https://x").join(), /TRIGGER:-PT180M/);
{
  const l = (nome: string, user_id: string | null) => ({ funcao: "Voz", nome, user_id });
  assert.deepEqual(respostasDaEscala([l("Ana", "a"), l("Ana", "a"), l("Beto", "b"), l("Caio", "c"), l("Sem conta", null)], [{ user_id: "a", vai: false }, { user_id: "b", vai: true }]), { naoPodem: ["Ana"], semResposta: 1 });
}
console.log("escalas ok");
