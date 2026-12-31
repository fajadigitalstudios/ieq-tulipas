/**
 * Mensagem pronta do WhatsApp conforme a página em que a pessoa está.
 * Ex.: no grupo de adolescentes → "quero participar do grupo Adolescentes".
 */
export function numeroWhatsapp(numero: string | null | undefined) {
  const n = (numero ?? "").replace(/\D/g, "");
  if (!n) return null;
  return n.length <= 11 ? `55${n}` : n; // sem o 55, o WhatsApp não acha o número
}

export function linkWhats(numero: string | null | undefined, mensagem?: string | null) {
  const n = numeroWhatsapp(numero);
  if (!n) return null;
  return `https://wa.me/${n}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ""}`;
}

const OLA = "Olá! Vim pelo site da IEQ Tulipas";

export function mensagemDaPagina(caminho: string, tituloPagina: string, padrao?: string | null) {
  const titulo = tituloPagina.split(" · ")[0].trim();
  const c = caminho.replace(/\/$/, "") || "/";
  if (c === "/") return padrao || `${OLA} e quero planejar minha visita.`;
  if (c.startsWith("/sou-novo")) return `${OLA}. Sou novo por aqui (conheci Jesus há pouco tempo / quero conhecer a igreja) e quero participar. Como dou os próximos passos?`;
  if (c.startsWith("/me-converti")) return `${OLA}. Estou começando minha caminhada com Jesus e quero conversar com alguém da igreja.`;
  if (c.startsWith("/igreja/empresarios")) return `${OLA}. Quero saber sobre o Guia de empresários da comunidade.`;
  if (/^\/igreja\/grupos\/[^/]+/.test(c)) return `${OLA}. Quero participar ${/^célula/i.test(titulo) ? `da ${titulo.charAt(0).toLowerCase()}${titulo.slice(1)}` : /^(grupo|minist)/i.test(titulo) ? `do ${titulo.charAt(0).toLowerCase()}${titulo.slice(1)}` : `do grupo ${titulo}`}. Como faço?`;
  if (c.startsWith("/igreja/celulas")) return `${OLA}. Quero participar de uma célula. Qual fica mais perto de mim?`;
  if (c.startsWith("/igreja/grupos")) return `${OLA}. Quero participar de um grupo ou ministério. Pode me ajudar a escolher?`;
  if (/^\/estudar\/trilhas\/curso\/[^/]+/.test(c)) return `${OLA}. Tenho interesse no curso ${titulo}. Pode me passar mais informações?`;
  if (c.startsWith("/estudar/trilhas")) return `${OLA}. Tenho interesse nas Trilhas de cursos da IEQ Tulipas.`;
  if (c.startsWith("/oracoes")) return `${OLA}. Gostaria de um pedido de oração.`;
  if (c.startsWith("/agenda")) return `${OLA}. Tenho uma dúvida sobre a agenda da igreja.`;
  if (c.startsWith("/contribua")) return `${OLA}. Tenho uma dúvida sobre como contribuir.`;
  if (c.startsWith("/igreja/pastores")) return `${OLA}. Gostaria de falar com os pastores.`;
  if (/^\/assistir\/[^/]+/.test(c) && !c.startsWith("/assistir/louvores")) return `${OLA}. Assisti à mensagem "${titulo}" e queria conversar sobre ela.`;
  if (c.startsWith("/contato")) return `${OLA} e gostaria de falar com a igreja.`;
  return `${OLA}, na página "${titulo}", e gostaria de falar com a igreja.`;
}

/** E-mail da igreja com assunto e mensagem prontos, conforme a página. */
export function linkEmail(email: string | null | undefined, caminho: string, tituloPagina: string, assunto?: string) {
  if (!email) return null;
  const titulo = tituloPagina.split(" · ")[0].trim();
  const corpo = mensagemDaPagina(caminho, tituloPagina).replace(/^Olá! Vim pelo site da IEQ Tulipas/, "Olá! Vim pelo site da IEQ Tulipas");
  const a = assunto ?? `Contato pelo site${titulo ? ` · ${titulo}` : ""}`;
  return `mailto:${email}?subject=${encodeURIComponent(a)}&body=${encodeURIComponent(`${corpo}\n\n`)}`;
}

/** Aviso de problema no site, já com a página e o aparelho. A pessoa só completa o que aconteceu. */
export function mensagemDeProblema(endereco: string, tituloPagina: string, agente: string) {
  const u = new URL(endereco);
  // Sem o que vem depois do "?" e sem o código de convites e conversas
  const caminho = u.pathname.replace(/^\/(convite|contato\/mensagens|estudar\/meus-documentos)\/.+$/, "/$1");
  const sistema = /iPhone|iPad/.test(agente) ? "iPhone ou iPad" : /Android/.test(agente) ? "Android" : /Windows/.test(agente) ? "Windows" : /Macintosh/.test(agente) ? "Mac" : "outro aparelho";
  const navegador = /Instagram/.test(agente) ? "dentro do Instagram" : /FBAN|FBAV/.test(agente) ? "dentro do Facebook" : /Edg\//.test(agente) ? "Edge" : /SamsungBrowser/.test(agente) ? "Samsung Internet" : /Firefox|FxiOS/.test(agente) ? "Firefox" : /Chrome|CriOS/.test(agente) ? "Chrome" : /Safari/.test(agente) ? "Safari" : "outro navegador";
  return `Olá! Encontrei um problema no site da IEQ Tulipas.\n\nPágina: ${tituloPagina.split(" · ")[0].trim()}\n${u.origin}${caminho}\nAparelho: ${sistema}, ${navegador}\n\nO que aconteceu: `;
}
