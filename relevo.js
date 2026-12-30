// Capas dos trabalhos: as telas do projeto pousam na areia, que ganha relevo em volta,
// iluminada por uma luz quente que atravessa a peça e uma fria do lado oposto.
const VERT=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const FRAG=`#version 300 es
precision highp float;uniform sampler2D A,I;uniform vec2 R;uniform vec2 L;uniform float F,T,PX;out vec4 o;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float asp;
// r: forma nítida, g/b/a: a mesma forma com desfoque curto, médio e longo
vec4 am(vec2 p){return texture(A,vec2(p.x/asp,1.-p.y));}
float alt(vec2 p){
  vec4 m=am(p);
  // sulcos de rastelo que contornam a forma
  float sulco=sin(p.y*105.+p.x*10.+m.a*34.+vn(p*2.2)*4.)*(1.-smoothstep(.02,.5,m.b));
  return m.g*.030+m.b*.050+sulco*.0042+vn(p*3.)*.035;
}
void main(){
  asp=R.x/R.y;vec2 p=gl_FragCoord.xy/R.y;float e=.0025;
  float h=alt(p);vec2 d=vec2(alt(p+vec2(e,0))-h,alt(p+vec2(0,e))-h)/e;
  vec2 cel=floor(gl_FragCoord.xy/PX);float r1=h21(cel),r2=h21(cel+71.);
  d+=(vec2(r1,r2)-.5)*.22;
  vec3 n=normalize(vec3(-d*1.5,1.));
  // luzes rasantes: só acendem as encostas viradas para elas
  vec2 lq=vec2(L.x*asp,L.y)-p,lf=vec2(asp-L.x*asp,1.-L.y)-p;
  float aq=1./(1.+4.2*dot(lq,lq)),af=1./(1.+4.2*dot(lf,lf));
  vec3 Q=vec3(1.,.127,.007),Z=vec3(.0135,.174,1.);
  float dq=pow(max(dot(n,normalize(vec3(lq,.24))),0.),2.2)*aq,df=pow(max(dot(n,normalize(vec3(lf,.24))),0.),2.2)*af;
  // onde as duas se cruzam, vence a mais forte: evita o roxo leitoso
  float so=dq/(dq+df+1e-4);so=smoothstep(.18,.82,so);
  vec3 c=Q*dq*so*1.35+Z*df*(1.-so)*1.5+vec3(.006,.004,.010);
  c*=.4+1.2*r1;
  vec4 m=am(p);
  float g=length(vec2(am(p+vec2(e,0)).r-am(p-vec2(e,0)).r,am(p+vec2(0,e)).r-am(p-vec2(0,e)).r));
  float tq=aq*aq,tf=af*af,mix1=smoothstep(.3,.7,tq/(tq+tf));
  vec3 lc=mix(Z,Q,mix1);float forca=max(tq,tf);
  float fio=smoothstep(.15,.9,g),halo=exp(-pow((m.b-.42)*4.2,2.));
  c+=lc*forca*(fio*1.9+halo*.16*(.5+r1))+vec3(.4)*fio*forca*forca;
  c+=step(.9972,r2)*lc*forca*(.5+.5*sin(T*2.+r1*90.))*1.6;
  c*=F*1.75;
  float lu=max(c.r,max(c.g,c.b));c=mix(1.-exp(-c),c*(1.-exp(-lu))/max(lu,1e-4),.6);
  c=pow(c,vec3(1./2.2));
  // a tela do projeto pousa na areia: luz leve por cima e grãos invadindo a borda
  vec4 im=texture(I,vec2(p.x/asp,1.-p.y));
  float borda=smoothstep(.50,.62,m.g+(r1-.5)*.42);
  vec3 tela=im.rgb*(.80+.20*clamp(max(aq,af)*1.4,0.,1.))*mix(vec3(1.),vec3(1.04,.98,.93),mix1);
  c=mix(c,tela*smoothstep(0.,1.,F),im.a*borda*(1.-fio*.6));
  o=vec4(c,1.);
}`;

// As telas reais de cada projeto, já recortadas com fundo transparente.
const ARQUIVOS={multiplik:['tela-multiplik-home','tela-multiplik-carteira'],siconfix:['tela-siconfix'],veres:['tela-veres']};
const carregar=n=>new Promise((ok,erro)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=erro;i.src=`img/${n}.webp`;});
// Pousa a imagem com centro em (cx, cy), altura h e giro
const pousar=(x,im,cx,cy,h,giro)=>{const w=h*im.width/im.height;x.save();x.translate(cx,cy);x.rotate(giro);x.drawImage(im,-w/2,-h/2,w,h);x.restore();};
const COMPOR={
  multiplik(x,W,H,[home,carteira]){
    if(W<H*1.2){const h=Math.min(H*.76,W*1.18);pousar(x,home,W*.30,H*.45,h,-.07);pousar(x,carteira,W*.73,H*.58,h,.06);}
    else{pousar(x,home,W*.5-H*.31,H*.54,H*.93,-.08);pousar(x,carteira,W*.5+H*.31,H*.50,H*.93,.06);}
  },
  siconfix(x,W,H,[tela]){
    if(W>H*1.3){const h=W*.78*tela.height/tela.width;pousar(x,tela,W*.5,H*.12+h/2,h,0);}
    else{const h=H*.98;pousar(x,tela,W*.10+h*tela.width/tela.height/2,H*.14+h/2,h,0);}
  },
  veres(x,W,H,[telas]){const h=Math.max(H*.86,W*.9);pousar(x,telas,W*.11+h*telas.width/telas.height/2,H*.15+h/2,h,0);}
};

// Desfoque por três passagens de caixa, em ponto flutuante para o relevo não criar degraus
function desfocar(o,w,h,raio){
  let a=Float32Array.from(o),b=new Float32Array(o.length);
  const passa=(de,para,n,m,pn,pm)=>{for(let j=0;j<m;j++){let s=0;const at=i=>de[j*pm+Math.max(0,Math.min(n-1,i))*pn];
    for(let i=-raio;i<=raio;i++)s+=at(i);
    for(let i=0;i<n;i++){para[j*pm+i*pn]=s/(2*raio+1);s+=at(i+raio+1)-at(i-raio);}}};
  for(let k=0;k<3;k++){passa(a,b,w,h,1,w);passa(b,a,h,w,w,1);}
  return a;
}
function camadas(c){
  const w=c.width,h=c.height,px=c.getContext('2d').getImageData(0,0,w,h).data,m=new Float32Array(w*h),o=new Float32Array(w*h*4);
  for(let i=0;i<m.length;i++)m[i]=px[i*4+3]/255;
  const u=Math.min(w,h)/640,g=desfocar(m,w,h,Math.max(1,Math.round(2*u))),b=desfocar(m,w,h,Math.round(7*u)),a=desfocar(m,w,h,Math.round(34*u));
  for(let i=0;i<m.length;i++){o[i*4]=m[i];o[i*4+1]=g[i];o[i*4+2]=b[i];o[i*4+3]=a[i];}
  return o;
}

export function criarRelevos(lista,reduz){
  const cv=document.createElement('canvas');
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false});
  const imagens={};
  const camada=(nome,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;
    const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';COMPOR[nome](x,w,h,imagens[nome]);return c;};
  const itens=lista.map(el=>({el,x:el.getContext('2d'),luz:{x:.5,y:.72},alvo:null,tex:null,w:0,h:0,sujo:true}));
  let p,u;
  function montar(){
    p=gl.createProgram();
    for(const [t,s] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,FRAG]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
      if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o);}
    gl.linkProgram(p);gl.useProgram(p);gl.bindVertexArray(gl.createVertexArray());
    u=Object.fromEntries(['R','L','F','T','PX','A','I'].map(n=>[n,gl.getUniformLocation(p,n)]));
    gl.uniform1i(u.A,0);gl.uniform1i(u.I,1);for(const i of itens)i.tex=i.img=null;
  }
  if(gl){montar();cv.addEventListener('webglcontextlost',e=>e.preventDefault());
    cv.addEventListener('webglcontextrestored',()=>{montar();medir();});}
  function medir(){
    for(const i of itens){
      if(!imagens[i.el.dataset.relevo]||!i.el.clientWidth)continue;
      const d=Math.min(devicePixelRatio||1,1.5),cw=i.el.clientWidth||1,ch=i.el.clientHeight||1,k=Math.min(1,1500/(cw*d));
      const w=Math.round(cw*d*k),h=Math.round(ch*d*k);
      if(w===i.w&&h===i.h&&(i.tex||!gl))continue;
      i.w=i.el.width=w;i.h=i.el.height=h;i.sujo=true;
      const nome=i.el.dataset.relevo,cheia=camada(nome,w,h);
      if(!gl){i.x.drawImage(cheia,0,0);continue;}
      const e=1024/Math.max(w,h),f=camada(nome,Math.round(w*e),Math.round(h*e));
      if(i.tex){gl.deleteTexture(i.tex);gl.deleteTexture(i.img);}
      i.img=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,i.img);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,cheia);
      for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
      gl.activeTexture(gl.TEXTURE0);
      i.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,i.tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,f.width,f.height,0,gl.RGBA,gl.FLOAT,camadas(f));
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    }
  }
  for(const i of itens){
    i.el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=i.el.getBoundingClientRect();
      i.alvo={x:(e.clientX-r.left)/r.width,y:1-(e.clientY-r.top)/r.height};});
    i.el.addEventListener('pointerleave',()=>i.alvo=null);
  }
  // cada projeto aparece assim que as próprias telas carregam
  for(const n of new Set(lista.map(e=>e.dataset.relevo)))
    Promise.all(ARQUIVOS[n].map(carregar)).then(l=>{imagens[n]=l;medir();},()=>console.error('Imagem do projeto não carregou:',n));
  return {medir,quadro(dt,t,animar){
    if(!gl||gl.isContextLost())return;
    for(const i of itens){
      const r=i.el.getBoundingClientRect();if(!i.tex||!r.width||r.bottom<0||r.top>innerHeight)continue;
      // a rolagem leva a luz de um lado ao outro da peça
      const pr=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));
      const a=i.alvo||{x:reduz?.7:.02+pr*1.05,y:reduz?.7:.85-pr*.35},k=1-Math.exp(-dt*(i.alvo?10:7));
      const mx=a.x-i.luz.x,my=a.y-i.luz.y;i.luz.x+=mx*k;i.luz.y+=my*k;
      if(!animar&&!i.sujo&&Math.abs(mx)+Math.abs(my)<.002)continue;
      i.sujo=false;
      const F=reduz?1:Math.min(1,Math.max(0,(pr-.04)/.26));
      if(cv.width<i.w||cv.height<i.h){cv.width=Math.max(cv.width,i.w);cv.height=Math.max(cv.height,i.h);}
      gl.viewport(0,0,i.w,i.h);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,i.img);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,i.tex);
      gl.uniform2f(u.R,i.w,i.h);gl.uniform2f(u.L,i.luz.x,i.luz.y);gl.uniform1f(u.F,F*F*(3-2*F));gl.uniform1f(u.T,t);
      gl.uniform1f(u.PX,Math.max(1,i.w/i.el.clientWidth));
      gl.drawArrays(gl.TRIANGLES,0,3);
      i.x.drawImage(cv,0,cv.height-i.h,i.w,i.h,0,0,i.w,i.h);
    }
  }};
}
