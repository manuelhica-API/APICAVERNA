// Español, inglés y alemán. El español está escrito en index.html; los otros dos, al lado: data-en y data-de (texto), con -alt (imágenes), -aria (etiquetas) y -href (enlaces).
{
const L=['en','de'];
const T=[...document.querySelectorAll('[data-en]')].map(e=>[e,{es:e.innerHTML,en:e.dataset.en,de:e.dataset.de}]);
const A=[['alt','alt'],['aria','aria-label'],['href','href']].flatMap(([d,a])=>[...document.querySelectorAll(`[data-en-${d}]`)].map(e=>[e,a,{es:e.getAttribute(a),en:e.getAttribute(`data-en-${d}`),de:e.getAttribute(`data-de-${d}`)}]));
const botones=[...document.querySelectorAll('[data-idioma]')];
const pon=i=>{
  document.documentElement.lang=i;
  T.forEach(([e,t])=>e.innerHTML=t[i]);
  A.forEach(([e,a,t])=>e.setAttribute(a,t[i]));
  botones.forEach(b=>b.setAttribute('aria-pressed',b.dataset.idioma===i));
  dispatchEvent(new Event('idioma'));
};
botones.forEach(b=>b.onclick=()=>{pon(b.dataset.idioma);try{localStorage.setItem('idioma',b.dataset.idioma)}catch{}});
let g;try{g=localStorage.getItem('idioma')}catch{}
if(L.includes(g))pon(g);
}
