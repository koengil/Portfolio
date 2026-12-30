import {criarDunas} from './dunas.js';
import {criarRelevos} from './relevo.js';
import {criarGraos} from './graos.js';
import {criarFaixa} from './faixa.js';
import {criarVirada} from './virada.js';
import {iniciarIdioma,t as tr} from './idioma.js';

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
let pausado=reduz,sujo=true;

/* Entradas de texto, uma vez cada */
const olho=new IntersectionObserver(l=>{for(const e of l)if(e.isIntersecting){e.target.classList.add('visto');olho.unobserve(e.target);}},{rootMargin:'0px 0px -10% 0px'});
$$('[data-r]').forEach(e=>olho.observe(e));

/* Dunas: a mesma cena serve ao topo e ao rodapé, onde aparece espelhada */
const hero=$('.hero'),fim=$('footer'),cv=$('#dunas'),nome=$('.nome');
const pico=()=>innerWidth<=820?.37:.43;
const estado={pico:pico(),espelho:1,dissolve:.42,frente:reduz?1.6:-1.3,vento:1};
let dunas=null;try{dunas=criarDunas(cv,estado);}catch(e){console.error(e);}
let palco=hero,acendeuEm=null,acender=4600; // a luz da chegada é lenta; ao voltar do rodapé, mais curta
const relevos=(()=>{try{return criarRelevos($$('canvas[data-relevo]'),reduz);}catch(e){console.error(e);return null;}})();

function ajustarNome(){
  const s=$('#nome'),W=hero.clientWidth,H=hero.clientHeight;
  nome.style.fontSize='100px';
  const porLargura=100*(W*.93)/s.offsetWidth,ceu=H*pico()-64;
  const fs=Math.min(porLargura,ceu*1.32);
  nome.style.fontSize=fs+'px';
  nome.style.top=H*pico()-fs*.80+'px'; // a base das letras encosta no pico
}

/* Crista da experiência, feita de grãos */
const cr=$('#crista'),cx=cr.getContext('2d'),cargos=$$('.cargos li'),exp=$('.experiencia');
const MUITOS=26000,POUCOS=4200;
const areia=(()=>{try{return criarGraos($('#graos'),MUITOS);}catch(e){console.error(e);return null;}})();
let graos=[],vertical=false,cw=0,ch=0,tempoAreia=20,luz=reduz?1.1:0,ultimaLuz=-1;
const alturaCrista=u=>.86-.44*u-.05*Math.sin(u*8.5+.6)-.03*Math.sin(u*17); // fração da altura
const pontoV=u=>30+12*Math.sin(u*13);
function medirCrista(){
  vertical=innerWidth<=820;
  if(vertical)exp.style.setProperty('--altura',$('.cargos').offsetHeight+'px');
  cw=cr.clientWidth;ch=cr.clientHeight;
  const d=Math.min(devicePixelRatio||1,1.5);cr.width=cw*d;cr.height=ch*d;cx.setTransform(d,0,0,d,0,0);
  areia?.medir(cw,ch);
  // sem WebGL, os grãos são desenhados aqui, parados
  const n=areia?0:vertical?POUCOS:MUITOS;graos=[];
  for(let i=0;i<n;i++){
    const u=Math.random(),p=Math.pow(Math.random(),2.3);
    graos.push(vertical
      ?{u,x:pontoV(u)-p*34,y:u*ch,p,r:Math.random()}
      :{u,x:u*cw,y:alturaCrista(u)*ch+p*ch*.42*(.6+.4*Math.sin(u*21+p*5)),p,r:Math.random()});
  }
  for(const li of cargos){const u=+li.style.getPropertyValue('--u');// o texto se apoia no ponto mais alto da crista em toda a sua largura
    const larg=Math.min(.21,300/cw);let topo=1;for(let d=0;d<=larg;d+=.01)topo=Math.min(topo,alturaCrista(Math.min(1,u+d)));
    li.style.setProperty('--y',topo*100+'%');}
  ultimaLuz=-1;
}
const mist=(a,b,t)=>a+(b-a)*t;
function corEm(u){const t=lim((u-.25)/.45);return [mist(50,255,t)|0,mist(130,112,t)|0,mist(255,34,t)|0];}
function desenharCrista(){
  cx.clearRect(0,0,cw,ch);
  for(const g of graos){
    const f=lim((luz-g.u)*7),perto=Math.exp(-Math.pow((g.u-luz)*7,2));
    const a=(vertical?1:lim((ch-g.y)/160))*(1-g.p)*(.14+f*.6+perto*.9)*(.35+.65*g.r);if(a<.02)continue;
    const c=f+perto>.05?corEm(g.u):[120,114,140];
    cx.fillStyle=`rgba(${c[0]},${c[1]},${c[2]},${Math.min(1,a)})`;
    const t=g.r>.9?2:1.4;cx.fillRect(g.x,g.y,t,t);
  }
  // fio de luz sobre a crista
  cx.lineCap='round';
  const N=140;
  for(const [l,al] of [[14,.07],[6,.16],[1.8,.95]]){
    cx.lineWidth=l;
    for(let i=0;i<N;i++){
      const u=i/N;if(u>luz)break;
      const v=Math.min((i+1.1)/N,luz),c=corEm(u),b=al*(.55+.45*Math.exp(-Math.pow((u-luz)*5,2)));
      cx.strokeStyle=`rgba(${c[0]+40},${c[1]+50},${Math.min(255,c[2]+40)},${b})`;
      cx.beginPath();
      if(vertical){cx.moveTo(pontoV(u),u*ch);cx.lineTo(pontoV(v),v*ch);}
      else{cx.moveTo(u*cw,alturaCrista(u)*ch);cx.lineTo(v*cw,alturaCrista(v)*ch);}
      cx.stroke();
    }
  }
}
/* O mouse sobre a areia: segue com um pequeno atraso e a força some aos poucos */
const mao={cx:0,cy:0,dentro:false,x:0,y:0,sx:0,sy:0,f:0};
function moverMao(dt,r){
  const x=mao.cx-r.left,y=mao.cy-r.top,ativa=mao.dentro&&!pausado&&!reduz&&x>-130&&x<r.width+130&&y>-130&&y<r.height+130;
  if(ativa&&mao.f<.02){mao.x=x;mao.y=y;}
  const k=1-Math.exp(-dt*9),ox=mao.x,oy=mao.y;
  if(ativa){mao.x+=(x-mao.x)*k;mao.y+=(y-mao.y)*k;}
  const s=.045/Math.max(dt,.004),e=1-Math.exp(-dt*7);
  mao.sx+=(lim((mao.x-ox)*s,-22,22)-mao.sx)*e;mao.sy+=(lim((mao.y-oy)*s,-22,22)-mao.sy)*e;
  mao.f+=((ativa?1:0)-mao.f)*(1-Math.exp(-dt*(ativa?6:3)));
  if(!ativa&&mao.f<.002)mao.f=0;
}
function quadroCrista(dt){
  const r=cr.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)return;
  const alvo=reduz?1.1:vertical?lim((innerHeight*.62-r.top)/r.height,0,1.05)
    :lim((innerHeight*.72-r.top)/(r.height*.82),0,1.05);
  luz+=(alvo-luz)*(1-Math.exp(-dt*6));
  const mudou=Math.abs(luz-ultimaLuz)>=.0008;
  moverMao(dt,r);
  if(areia&&(!pausado||mudou||mao.f>0)){areia.desenhar(tempoAreia,luz,vertical,vertical?POUCOS:MUITOS,mao);}
  if(!mudou)return;
  ultimaLuz=luz;desenharCrista();
  cargos.forEach((li,i)=>li.classList.toggle('aceso',luz>=(vertical?(li.offsetTop+10)/ch:+li.style.getPropertyValue('--u')+.01)));
}

/* Header: a faixa de areia aparece quando a página anda, e a luz na borda mostra quanto já passou */
const raiz=document.documentElement,faixa=criarFaixa($('#faixa')),toque={x:0,f:0};
const secoes=$$('.hero nav a:not(.marca)').map(a=>[a,document.getElementById(a.hash.slice(1))]);
let ultimoP=-1;
function quadroFaixa(dt){
  const desceu=scrollY>12;raiz.classList.toggle('desceu',desceu);
  const titulo=(aberto?aberto.querySelector('h1'):nome).getBoundingClientRect();
  raiz.classList.toggle('com-marca',titulo.bottom<56);
  if(!aberto){
    let atual=null;for(const [a,s] of secoes)if(s.getBoundingClientRect().top<innerHeight*.5)atual=a;
    for(const [a] of secoes)if((a===atual)!==a.hasAttribute('aria-current')){if(a===atual)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');}
  }
  if(!desceu){ultimoP=-1;return;}
  const p=lim(scrollY/Math.max(1,raiz.scrollHeight-innerHeight)),dentro=mao.dentro&&mao.cy<72&&!pausado&&!reduz;
  if(dentro){if(toque.f<.02)toque.x=mao.cx;toque.x+=(mao.cx-toque.x)*(1-Math.exp(-dt*12));}
  toque.f+=((dentro?1:0)-toque.f)*(1-Math.exp(-dt*(dentro?9:5)));if(!dentro&&toque.f<.005)toque.f=0;
  if(!pausado||p!==ultimoP||toque.f>0){ultimoP=p;faixa.desenhar(tempoAreia,p,toque);}
}

/* Laço único */
let ant=performance.now(),rolou=scrollY,rajada=0;
const sai=t=>{const s=t*t*(3-2*t);return s+(1-Math.pow(1-t,2)-s)*.45;}; // parte devagar e assenta com calma
function quadro(t){
  requestAnimationFrame(quadro);
  const ms=t-ant,dt=lim(ms/1000,0,.05);ant=t;
  const v=Math.abs(scrollY-rolou)/Math.max(dt,.008)/innerHeight;rolou=scrollY;
  rajada+=(lim(v*.5,0,1.4)-rajada)*(1-Math.exp(-dt*(v>rajada?8:1.6)));
  const rh=hero.getBoundingClientRect(),rf=fim.getBoundingClientRect();
  const noFim=rf.top<innerHeight,visivel=(rh.width>0&&rh.bottom>0)||noFim;
  if(noFim!==(palco===fim)&&visivel){
    palco=noFim?fim:hero;
    if(noFim)$('#palcoFim').append(cv);else nome.after(cv);
    acendeuEm=null;acender=2600;dunas?.medir();sujo=true;
  }
  if(visivel){
    if(acendeuEm===null)acendeuEm=t+(noFim?0:250);
    if(noFim){
      const p=lim((innerHeight-rf.top)/rf.height);
      estado.espelho=-1;estado.dissolve=0;estado.pico=(innerWidth<=820?.66:.62)+(reduz?0:(1-p)*.12);
      estado.frente=reduz?1.6:-1.2+2.8*lim((p-.25)/.7);
    }else{
      const p=lim(-rh.top/rh.height);
      estado.espelho=1;estado.dissolve=.42;estado.pico=pico()-(reduz?0:p*.10);
      estado.frente=reduz?1.6:-1.3+2.9*sai(lim((t-acendeuEm)/acender));
      if(!reduz)nome.style.transform=`translateY(${p*46}%)`; // o nome se põe atrás das dunas
    }
    estado.vento=.85+rajada;
    // com a areia pausada, só redesenha quando algo muda
    const acendendo=!reduz&&t<acendeuEm+acender+300;
    if(dunas&&(!pausado||sujo||acendendo||v>0)){sujo=false;dunas.quadro(dt,ms,!pausado);}
  }
  relevos?.quadro(dt,t/1000,!pausado);
  if(!pausado)tempoAreia+=dt*(1+rajada);
  quadroCrista(dt);
  quadroFaixa(dt);
}

addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  mao.cx=e.clientX;mao.cy=e.clientY;mao.dentro=true;
  if(!dunas)return;
  const r=cv.getBoundingClientRect();
  dunas.ponteiro(...(e.clientY>r.top&&e.clientY<r.bottom?[e.clientX-r.left,e.clientY-r.top]:[null]));
  if(!reduz)sujo=true;
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{mao.dentro=false;dunas?.ponteiro(null);});

const bt=$('#pausa');
const rotulo=()=>{bt.firstChild.data=tr(pausado?'Animar':'Pausar');};
// a troca de idioma acontece em areia; com movimento reduzido ou areia pausada, o texto muda direto
let virada;const prepararVirada=()=>{if(virada===undefined)try{const doHeader=criarVirada(true),daPagina=criarVirada();virada=doHeader&&daPagina&&{doHeader,daPagina};}catch(e){console.error(e);virada=null;}return virada;};
if(!reduz)(window.requestIdleCallback||(f=>setTimeout(f,1500)))(prepararVirada);
iniciarIdioma(()=>{rotulo();medir();},(els,trocar)=>{const v=!pausado&&!reduz&&prepararVirada();if(!v){trocar();return;}
  const noHeader=e=>!!e.closest('nav'),a=v.doHeader(els.filter(noHeader)),b=v.daPagina(els.filter(e=>!noHeader(e)));trocar();a();b();});rotulo();
bt.addEventListener('click',()=>{pausado=!pausado;rotulo();});

let volta;
$('#copiar').addEventListener('click',async()=>{
  const b=$('#copiar'),a=$('#aviso');
  try{await navigator.clipboard.writeText($('#email').textContent.trim());b.classList.add('ok');a.textContent=tr('E-mail copiado');}
  catch{getSelection().selectAllChildren($('#email'));a.className='';a.textContent=tr('Não deu para copiar. O endereço ficou selecionado.');}
  clearTimeout(volta);volta=setTimeout(()=>{b.classList.remove('ok');a.textContent='';a.className='so-leitor';},4000);
});

/* Cases: o endereço (#multiplik, #siconfix) decide o que aparece */
const casa=$('#casa'),casos=$$('[data-case]');let aberto=null;
function mostrar(h){
  const caso=casos.find(c=>c.dataset.case===h)||null,antes=aberto;
  if(h==='contato'&&antes){fim.scrollIntoView();return;}
  if(caso===antes&&!caso)return;
  casa.hidden=!!caso;casos.forEach(c=>c.hidden=c!==caso);aberto=caso;
  document.title=(caso?caso.querySelector('h1').textContent+' · ':'')+'Marco Lima, UX/UI designer';
  medir();
  // ao voltar, retoma o projeto de onde a pessoa saiu
  const alvo=caso?null:((h===''||h==='trabalhos')&&antes?$(`.obra a[href="#${antes.dataset.case}"]`):document.getElementById(h));
  if(alvo)alvo.scrollIntoView({behavior:'instant',block:'start'});else scrollTo({top:0,behavior:'instant'});
  if(caso)caso.querySelector('h1').focus({preventScroll:true});
}
function rota(){
  const h=location.hash.slice(1),caso=casos.find(c=>c.dataset.case===h);
  if(caso===aberto||(!caso&&!aberto))return;
  if(h==='contato'||reduz||!document.startViewTransition||!(caso&&!aberto)){mostrar(h);return;}
  const de=$(`.obra a.capa[href="#${h}"]`),para=caso.querySelector('.capa');
  de.style.viewTransitionName='capa';
  document.startViewTransition(()=>{de.style.viewTransitionName='';para.style.viewTransitionName='capa';mostrar(h);relevos?.quadro(1,performance.now()/1000,true);})
    .finished.finally(()=>para.style.viewTransitionName='');
}
addEventListener('hashchange',rota);
// dentro de um case, o rodapé volta ao topo do próprio case
$('.base a[href="#inicio"]').addEventListener('click',e=>{if(!aberto)return;e.preventDefault();scrollTo({top:0,behavior:reduz?'instant':'smooth'});});

function medir(){faixa.medir(raiz.clientWidth);ultimoP=-1;if(!casa.hidden){ajustarNome();medirCrista();}dunas?.medir();relevos?.medir();sujo=true;}
let larg=innerWidth,alt=innerHeight;
addEventListener('resize',()=>{ // a barra do celular muda só a altura: ignora
  if(innerWidth===larg&&Math.abs(innerHeight-alt)<120)return;larg=innerWidth;alt=innerHeight;medir();});
// na chegada, as dunas emergem da escuridão antes de a luz passar
if(!reduz)cv.animate([{filter:'brightness(0)'},{filter:'brightness(1)'}],{duration:2200,easing:'ease-out'});
medir();if(location.hash)rota();document.fonts.ready.then(medir);
requestAnimationFrame(quadro);
