// Entrada de la web: el nombre aparece a lo ancho de la pantalla, se llena de tinta y encoge hasta su sitio.
// La clase .entra la pone el script de la cabecera de index.html, para que no se vea antes la portada.
// Sin sus estilos (por ejemplo, con una copia antigua guardada en el navegador) no hay entrada: se ve la portada normal
if(getComputedStyle(document.getElementById('telon')).position!=='fixed')document.documentElement.classList.remove('entra','espera');
if(document.documentElement.classList.contains('entra')){
const R=document.documentElement,telon=document.getElementById('telon'),h1=document.querySelector('#inicio h1');
let viva=true;const anims=[];
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
const anima=(e,k,o)=>{const a=e.animate(k,{fill:'both',...o});anims.push(a);return a.finished.catch(()=>{})};
const suelta=()=>R.classList.remove('espera');
const fin=()=>{viva=false;R.classList.remove('entra','espera','lista');anims.forEach(a=>a.cancel());oyen.forEach(([e,f])=>removeEventListener(e,f))};
// Saltar: lo que quede se resuelve en un cuarto de segundo
const salta=()=>{if(!viva)return;viva=false;suelta();anims.forEach(a=>a.finish());anima(telon,{opacity:[1,0]},{duration:250}).then(fin)};
// Un roce no la salta: hace falta un toque completo o arrastrar el dedo 40 px
let y0=0;const toca=e=>y0=e.touches[0].clientY,arrastra=e=>Math.abs(e.touches[0].clientY-y0)>40&&salta();
const oyen=[['click',salta],['wheel',salta],['keydown',salta],['touchstart',toca],['touchmove',arrastra]];oyen.forEach(([e,f])=>addEventListener(e,f,{passive:true}));
h1.style.animation='none'; // ya hace aquí su entrada: no vuelve a subir
history.scrollRestoration='manual';scrollTo(0,0);
(async()=>{
  // Empieza cuando la página ya se está viendo, no mientras carga
  const cargada=document.readyState==='complete'?0:new Promise(r=>addEventListener('load',r,{once:true}));
  await Promise.race([Promise.all([cargada,document.fonts.load('600 100px Inter')]),pausa(2000)]).catch(()=>{});
  if(document.hidden)await new Promise(r=>addEventListener('visibilitychange',r,{once:true}));
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));await pausa(250);if(!viva)return;
  const r=document.createRange();
  // Se mide el texto y no la caja: en el móvil cada palabra ocupa una línea entera
  const T=[...h1.children].map(s=>{r.selectNodeContents(s.firstChild);return r.getBoundingClientRect()}),ancho=Math.max(...T.map(t=>t.right))-Math.min(...T.map(t=>t.left));
  r.selectNodeContents(h1);
  const c=r.getBoundingClientRect(),b=h1.getBoundingClientRect(),k=Math.min(innerWidth*.92/ancho,innerHeight*.74/c.height);
  h1.style.transformOrigin=`50% ${c.top-b.top+c.height/2}px`;
  const dy=innerHeight/2-(c.top+c.height/2),grande=(z=1)=>`translateY(${dy}px) scale(${k*z})`;
  R.classList.add('lista');
  anima(h1,{opacity:[0,1],transform:[grande(.95),grande()]},{duration:900,easing:'cubic-bezier(.2,.7,.2,1)'});
  [...h1.children].forEach((s,i)=>anima(s,{backgroundPosition:['100% 0','0% 0']},{duration:1350,delay:800+i*900,easing:'cubic-bezier(.45,.05,.35,1)'}));
  await pausa(3350);if(!viva)return;
  anima(telon,{opacity:[1,0]},{duration:800,delay:650,easing:'ease-out'});setTimeout(suelta,600);
  await anima(h1,{transform:[grande(),'none']},{duration:1450,easing:'cubic-bezier(.76,0,.18,1)'});if(viva)fin();
})();
}
