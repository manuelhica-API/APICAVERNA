// Dos libros que se hojean, con page-flip.js. Las páginas están en img/libros/: libro-página.webp
{
const PAGINAS=20,$=i=>document.getElementById(i),libros=[...document.querySelectorAll('.libro')],abiertos={};
const calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
let n='1';
const ruta=(l,p)=>`/portada/img/libros/${l}-${String(p).padStart(2,'0')}.webp`;
const pagina=()=>({es:'Página ',en:'Page ',de:'Seite '})[document.documentElement.lang];
const caja=l=>libros.find(b=>b.dataset.n===l);
// Solo se descargan las páginas cercanas a la que se está viendo
const carga=(l,i)=>abiertos[l].hojas.forEach((h,k)=>{const m=h.firstChild;if(!m.getAttribute('src')&&Math.abs(k-i)<5)m.src=ruta(l,k+1)});
const visibles=()=>{const {flip}=abiertos[n],i=flip.getCurrentPageIndex();return flip.getOrientation()==='portrait'||i===0?[i]:[i,i+1].filter(x=>x<PAGINAS)};
const textos=()=>abiertos[n]&&abiertos[n].hojas.forEach((h,k)=>h.firstChild.alt=pagina()+(k+1));
const pon=()=>{
  if(!abiertos[n])return;
  const {flip}=abiertos[n],i=flip.getCurrentPageIndex(),c=caja(n),sola=flip.getOrientation()==='portrait';
  c.classList.toggle('sola',sola);c.classList.toggle('inicio',!sola&&i===0);c.classList.toggle('fin',!sola&&i>=PAGINAS-1);
  $('lant').disabled=i===0;$('lsig').disabled=Math.max(...visibles())>=PAGINAS-1;carga(n,i);
};
const abre=l=>{
  if(abiertos[l])return;
  const c=caja(l),base=document.createElement('div');c.append(base);
  const hojas=Array.from({length:PAGINAS},()=>{const h=document.createElement('div');h.className='hoja';h.append(new Image());return h});
  base.append(...hojas);
  const flip=new St.PageFlip(base,{width:500,height:707,size:'stretch',minWidth:200,maxWidth:560,minHeight:283,maxHeight:792,showCover:true,usePortrait:true,mobileScrollSupport:true,maxShadowOpacity:.28,flippingTime:calma?1:900});
  abiertos[l]={flip,hojas};carga(l,0);flip.loadFromHTML(hojas);
  // En cuanto empieza a abrirse o cerrarse la tapa, el libro se recoloca
  flip.on('flip',pon);flip.on('changeOrientation',()=>setTimeout(pon));flip.on('changeState',e=>{if(e.data==='flipping')caja(l).classList.remove('inicio','fin')});
};
const elige=l=>{
  n=l;libros.forEach(b=>b.hidden=b.dataset.n!==l);['1','2'].forEach(x=>$('cred'+x).hidden=x!==l);
  document.querySelectorAll('[data-libro]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.libro===l));
  abre(l);abiertos[l].flip.update();textos();pon();
};
document.querySelectorAll('[data-libro]').forEach(b=>b.onclick=()=>elige(b.dataset.libro));
const pasa=d=>{if(!abiertos[n])return;const f=abiertos[n].flip;if(calma){d>0?f.turnToNextPage():f.turnToPrevPage();pon()}else d>0?f.flipNext():f.flipPrev()};
$('lant').onclick=()=>pasa(-1);$('lsig').onclick=()=>pasa(1);
$('atril').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();pasa(e.key==='ArrowRight'?1:-1)}});
$('lver').onclick=()=>{if(!abiertos[n])return;$('lhojas').replaceChildren(...visibles().map(i=>{const m=new Image();m.src=ruta(n,i+1);m.alt=pagina()+(i+1);return m}));$('lupa').showModal();$('lhojas').scrollTo(0,0)};
$('lcierra').onclick=()=>$('lupa').close();
addEventListener('idioma',textos);
// El libro se prepara al acercarse a él
const cerca=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){cerca.disconnect();elige('1')}},{rootMargin:'900px'});cerca.observe($('atril'));
}
