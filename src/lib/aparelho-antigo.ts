/**
 * Roda antes de tudo, escrito em JavaScript antigo de propósito: dá ao navegador velho (Chrome 61+, iOS 12+)
 * o que o site usa e ele não tem. Em aparelho novo cada linha só confere e segue.
 * Sem "globalThis" (Chrome < 71, iOS < 12.2), os arquivos do Next que chegaram antes deste script falharam: são pedidos de novo.
 */
export const SCRIPT_APARELHO_ANTIGO = `(function(){var w=window,d=document,S=String.prototype,H=HTMLElement.prototype;
if(typeof globalThis==="undefined"){w.globalThis=w;[].forEach.call(d.querySelectorAll('script[src*="/_next/static/"]'),function(v){var n=d.createElement("script");n.src=v.getAttribute("src");n.async=false;d.head.appendChild(n)})}
if(!w.queueMicrotask)w.queueMicrotask=function(f){Promise.resolve().then(f)};
if(!S.replaceAll)S.replaceAll=function(a,b){return a instanceof RegExp?this.replace(a,b):this.split(a).join(typeof b==="function"?b(a):b)};
if(!S.at)S.at=function(n){n=Math.trunc(n)||0;return this[n<0?this.length+n:n]};
if(!Promise.allSettled)Promise.allSettled=function(l){return Promise.all(Array.from(l).map(function(p){return Promise.resolve(p).then(function(v){return{status:"fulfilled",value:v}},function(e){return{status:"rejected",reason:e}})}))};
if(w.crypto&&crypto.getRandomValues&&!crypto.randomUUID)crypto.randomUUID=function(){var b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;var h=Array.from(b).map(function(x){return(x+256).toString(16).slice(1)}).join("");return[h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join("-")};
if(!w.IntersectionObserver)w.IntersectionObserver=function(f){var o=this;o.observe=function(t){setTimeout(function(){if(!o.fim)f([{isIntersecting:true,intersectionRatio:1,target:t}],o)},300)};o.unobserve=function(){};o.disconnect=function(){o.fim=1}};
if(!w.HTMLDialogElement){Object.defineProperty(H,"open",{configurable:true,get:function(){return this.hasAttribute("open")},set:function(v){v?this.setAttribute("open",""):this.removeAttribute("open")}});
H.showModal=H.show=function(){this.setAttribute("open","");this.setAttribute("role","dialog");this.setAttribute("aria-modal","true");this.tabIndex=-1;this.focus()};
H.close=function(){if(!this.hasAttribute("open"))return;this.removeAttribute("open");this.dispatchEvent(new Event("close"))};
d.addEventListener("keydown",function(e){var m=e.key==="Escape"&&d.querySelector("dialog[open]");if(m&&m.dispatchEvent(new Event("cancel",{cancelable:true})))m.close()})}
var has=false;try{has=CSS.supports("selector(:has(a))")}catch(e){}
if(!has){var m=function(){setTimeout(function(){[].forEach.call(d.querySelectorAll('[class*="has-"]'),function(l){l.querySelector(":checked")?l.setAttribute("data-marcado",""):l.removeAttribute("data-marcado")})},0)};
d.addEventListener("change",m);d.addEventListener("click",m);w.addEventListener("load",m)}
})();`;
