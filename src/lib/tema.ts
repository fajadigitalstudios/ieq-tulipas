export const CHAVE_TEMA = "tema-site";
export const CHAVE_LETRA = "letra-site";
export const CHAVE_FACIL = "modo-facil";

/** Tamanhos da letra do site inteiro (porcentagem do tamanho normal). */
export const TAMANHOS_LETRA = [90, 100, 112, 125, 140];

/** Roda antes de a página aparecer, para não piscar: aplica o tema escuro e o tamanho de letra escolhidos. */
export const SCRIPT_TEMA = `try{var d=document.documentElement;if(localStorage.getItem("${CHAVE_TEMA}")==="escuro")d.dataset.tema="escuro";var l=Number(localStorage.getItem("${CHAVE_LETRA}"));if(l&&l!==100)d.style.setProperty("--escala-letra",String(l/100));var f=localStorage.getItem("${CHAVE_FACIL}");if(f==="sim"||f==="visual")d.dataset.facil=f}catch(e){}`;
