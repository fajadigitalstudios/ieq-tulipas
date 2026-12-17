export const CHAVE_TEMA = "tema-site";

/** Roda antes de a página aparecer, para não piscar claro quando a pessoa escolheu escuro. */
export const SCRIPT_TEMA = `try{if(localStorage.getItem("${CHAVE_TEMA}")==="escuro")document.documentElement.dataset.tema="escuro"}catch(e){}`;
