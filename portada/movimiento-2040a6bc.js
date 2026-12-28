{
const V=[
  ['2qzqIl6kXc8','Platón','Antropología','Plato','Anthropology','Platon','Anthropologie'],
  ['o-V_jOcDqzk','Platón','Ontología','Plato','Ontology','Platon','Ontologie'],
  ['uS7xB3QyIV4','Descartes','El método cartesiano','Descartes','The Cartesian method','Descartes','Die cartesische Methode'],
  ['4Jea7ox6MLE','Descartes','Del yo a Dios','Descartes','From the self to God','Descartes','Vom Ich zu Gott'],
  ['9CL2aNMed_4','La disertación','La introducción','The essay','The introduction','Die Erörterung','Die Einleitung']];
const col=()=>({es:1,en:3,de:5})[document.documentElement.lang];
const $=i=>document.getElementById(i),fila=$('fila');
const videos=()=>fila.innerHTML=V.map(v=>`<a href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener"><span><img src="/portada/img/v-${v[0]}.jpg" alt=""></span>${v[col()]}<small>${v[col()+1]}</small></a>`).join('');
videos();
const mueve=d=>fila.scrollBy({left:d*340,behavior:'smooth'});
$('ant').onclick=()=>mueve(-1);$('sig').onclick=()=>mueve(1);
fila.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();mueve(e.key==='ArrowRight'?1:-1)}});
// Juegos de mesa: el que queda en el centro es el activo
const mesas=$('mesas'),F=[...mesas.children],puntos=$('puntos');let act=-1;
puntos.innerHTML=F.map(()=>'<i></i>').join('');
const centra=()=>{
  const c=mesas.scrollLeft+mesas.clientWidth/2,d=F.map(f=>Math.abs(f.offsetLeft-mesas.offsetLeft+f.offsetWidth/2-c)),n=d.indexOf(Math.min(...d));if(n===act)return;act=n;
  [F,[...puntos.children]].forEach(l=>l.forEach((e,i)=>e.classList.toggle('si',i===n)));$('jant').disabled=n===0;$('jsig').disabled=n===F.length-1;
};
const vaJuego=d=>{const f=F[Math.min(F.length-1,Math.max(0,act+d))];mesas.scrollTo({left:f.offsetLeft-mesas.offsetLeft+f.offsetWidth/2-mesas.clientWidth/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
$('jant').onclick=()=>vaJuego(-1);$('jsig').onclick=()=>vaJuego(1);
F.forEach((f,i)=>f.onclick=()=>i!==act&&vaJuego(i-act));
mesas.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();vaJuego(e.key==='ArrowRight'?1:-1)}});
mesas.addEventListener('scroll',centra,{passive:true});addEventListener('resize',centra);centra();
// La frase se parte en palabras; la nota pequeña queda encima de la palabra que la sigue
const f=$('frase');let B=[];
const parte=()=>{
  const nota=f.querySelector('small'),antes=nota.previousSibling?.textContent.trim()||'';nota.remove();
  const w=f.textContent.trim().split(/\s+/),n=antes?antes.split(/\s+/).length:0;
  f.innerHTML=w.map(x=>`<b>${x}</b>`).join(' ');B=[...f.children];B[n].prepend(nota);
};
parte();
addEventListener('idioma',()=>{videos();parte()});
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
  document.documentElement.classList.add('mov');
  const pins=[...document.querySelectorAll('[data-pin]')],lar=document.querySelector('.lar'),D=[...document.querySelectorAll('#datos dl>div')];
  // tramo(p,a,b): de 0 a 1 mientras p va de a hasta b, con frenada suave
  const tramo=(p,a,b)=>{const x=Math.min(1,Math.max(0,(p-a)/(b-a)));return 1-(1-x)**3};
  const E={
    caverna(s,p){const caja=lar.parentElement.clientHeight;s.style.setProperty('--sube',Math.min(0,caja*.88-lar.clientHeight)+'px');s.style.setProperty('--p',Math.min(1,Math.max(0,(p-.24)/.7)))},
    philluminati(s,p){[['--a',.05,.4],['--b',.25,.5],['--c',.25,.7],['--d',.55,.92]].forEach(([k,a,b])=>s.style.setProperty(k,tramo(p,a,b)))},
    aletheia(s,p){[['--a',0,.3],['--t',.12,.32],['--b',.4,.5],['--c',.6,.7],['--d',.8,.9]].forEach(([k,a,b])=>s.style.setProperty(k,tramo(p,a,b)))},
    idiomas(s,p){[...s.querySelectorAll('.hola span')].forEach((e,i)=>{e.style.setProperty('--o',tramo(p,-.3+i*.06,-.05+i*.06));e.style.setProperty('--v',tramo(p,.02+i*.22,.26+i*.22))});s.style.setProperty('--b',tramo(p,.72,.88))},
    pregunta(s,p){s.style.setProperty('--a',tramo(p,-.2,.05));const w=s.querySelectorAll('#cuestion b');w.forEach((e,i)=>e.style.setProperty('--o',tramo(p,i/w.length*.5,i/w.length*.5+.26)));s.style.setProperty('--b',tramo(p,.62,.84));s.classList.toggle('ya',p>.66)},
    erasmus(s,p){[['--a',-.15,.1],['--v1',.08,.3],['--t1',.22,.34],['--v2',.38,.58],['--t2',.5,.62]].forEach(([k,a,b])=>s.style.setProperty(k,tramo(p,a,b)))},
    // En pantallas anchas la escena se queda fija: el retrato se abre, se aparta y entra el texto. En el móvil cada pieza aparece al llegar a ella.
    retrato(s,p){
      const h=innerHeight,fijo=getComputedStyle(s.querySelector('.st')).position==='sticky',L=[...s.querySelector('.tx').children],fig=s.querySelector('figure');
      s.style.setProperty('--a',fijo?tramo(p,-.3,.24):tramo((h-s.getBoundingClientRect().top)/fig.offsetHeight,.15,1));
      s.style.setProperty('--m',fijo?tramo(p,.22,.5):1);
      L.forEach((e,i)=>e.style.setProperty('--v',fijo?tramo(p,.36+i*.12,.52+i*.12):tramo((h-e.offsetTop-s.getBoundingClientRect().top)/h,.04,.24)));
    }
  };
  let pend=false;
  const pinta=()=>{pend=false;const h=innerHeight,rf=f.getBoundingClientRect(),q=(h*.94-rf.top)/(h*.42+rf.height);B.forEach((b,i)=>b.style.setProperty('--o',.16+.84*tramo(q,i/B.length*.85,i/B.length*.85+.13)));for(const [i,a] of [['juegos',.12],['bunker',.12],['etwinning',.1],['atril',.02]])$(i).style.setProperty('--e',tramo((h-$(i).getBoundingClientRect().top)/h,a,a+.48));D.forEach(d=>{const r=d.getBoundingClientRect(),q=(h-r.top)/h-(D.filter(x=>x.offsetTop===d.offsetTop).indexOf(d)*.07);[['--x',.04,.26],['--y',.09,.31],['--z',.15,.38]].forEach(([k,a,b])=>d.style.setProperty(k,tramo(q,a,b)))});
  for(const s of pins){const r=s.getBoundingClientRect();if(r.bottom<-h||r.top>2*h)continue;E[s.id](s,(h*.25-r.top)/(r.height-h*.75))}};
  const pide=()=>{if(!pend){pend=true;requestAnimationFrame(pinta)}};
  addEventListener('scroll',pide,{passive:true});addEventListener('resize',pide);addEventListener('load',pinta);addEventListener('idioma',pinta);pinta();
}
}
