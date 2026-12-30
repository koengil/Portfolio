// Troca de idioma em areia: o texto antigo se desfaz em grãos, o vento os leva e eles pousam no texto novo.
// O texto real troca na hora, escondido; por cima, uma tela desenha a passagem e some no fim.
const COMUM=`#version 300 es
precision highp float;precision highp int;
uniform vec2 T;uniform float t,W,D;
float sorte(vec2 p){uvec2 q=uvec2(ivec2(floor(p/1.5)));uint h=q.x*1597334677u^q.y*3812015801u;h=(h^(h>>15u))*2246822519u;return float((h^(h>>13u))&65535u)/65535.;}
// a virada varre a tela da esquerda para a direita; cada grão tem seu próprio instante
float solta(vec2 p){return .32*clamp(p.x/W,0.,1.)+.24*sorte(p);}
float pousa(vec2 p){return solta(p)+.66;}
`;
export const DURACAO=1.24;
const VQ=COMUM+`out vec2 p;void main(){vec2 u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);p=u*T;gl_Position=vec4(u.x*2.-1.,1.-u.y*2.,0.,1.);}`;
const FQ=COMUM+`in vec2 p;uniform sampler2D A,B;out vec4 o;
void main(){o=texture(A,p/T)*step(t,solta(p))+texture(B,p/T)*step(pousa(p),t);}`;
const VG=COMUM+`in vec4 a;in vec4 c;out vec4 cor;
void main(){
  float s0=solta(a.xy),s1=max(pousa(a.zw),s0+.3),s=(t-s0)/(s1-s0),h=sorte(a.xy*3.1+7.),g=sorte(a.zw*2.3+91.);
  if(s<=0.||s>=1.){gl_Position=vec4(2.,2.,0.,1.);gl_PointSize=0.;cor=vec4(0.);return;}
  float e=s*s*(3.-2.*s),ar=sin(3.14159*s);
  vec2 p=mix(a.xy,a.zw,e)+ar*vec2(14.+58.*h,-(6.+52.*g*g));
  p+=ar*vec2(sin(t*7.+a.y*.05+h*6.),cos(t*6.+a.x*.035+g*6.))*7.;
  vec3 areia=mix(vec3(91.,155.,255.),vec3(255.,122.,46.),smoothstep(.2,.8,p.x/W+(h-.5)*.25))/255.;
  float al=c.a*mix(1.,.85,ar);
  cor=vec4(mix(c.rgb,areia,min(1.,ar*1.5))*al,al);
  gl_Position=vec4(p.x/T.x*2.-1.,1.-p.y/T.y*2.,0.,1.);gl_PointSize=(1.2+.9*h*ar)*D;
}`;
const FG=`#version 300 es
precision mediump float;in vec4 cor;out vec4 o;void main(){o=cor;}`;

const SOBRA=140;
// fixa: a virada do header, que acompanha a rolagem; a outra corre junto com a página
export function criarVirada(fixa=false){
  const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.className=fixa?'virada fixa':'virada';
  const gl=cv.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true});if(!gl)return null;
  let perdido=false;cv.addEventListener('webglcontextlost',()=>{perdido=true;fim();});
  const prog=(v,f)=>{
    const p=gl.createProgram();
    for(const [k,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);
      if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o);}
    gl.bindAttribLocation(p,0,'a');gl.bindAttribLocation(p,1,'c');gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    const u={};for(const n of ['T','t','W','D','A','B'])u[n]=gl.getUniformLocation(p,n);return {p,u};
  };
  const folha=prog(VQ,FQ),graos=prog(VG,FG);
  const vazio=gl.createVertexArray(),va=gl.createVertexArray(),bp=gl.createBuffer(),bc=gl.createBuffer();
  gl.bindVertexArray(va);
  gl.bindBuffer(gl.ARRAY_BUFFER,bp);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,bc);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const tex=[0,1].map(()=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return x;});
  const nitida=document.createElement('canvas'),cn=nitida.getContext('2d');            // vira textura
  const rasa=document.createElement('canvas'),crs=rasa.getContext('2d',{willReadFrequently:true}); // de onde saem os grãos

  let W=0,H=0,D=1,n=0,quadroId=0,escondidos=[];
  function fim(){cancelAnimationFrame(quadroId);quadroId=0;for(const e of escondidos)e.classList.remove('virando');escondidos=[];cv.remove();}

  const opacidade=e=>{let o=1;for(;e&&e!==document.body;e=e.parentElement){const s=getComputedStyle(e);if(s.visibility==='hidden'||s.display==='none')return 0;o*=+s.opacity;}return o;};
  // Desenha na folha os textos de um elemento, palavra por palavra, onde o navegador os pôs
  function escrever(el,topo,ops){
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    const an=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),faixa=document.createRange();
    while(an.nextNode()){
      const no=an.currentNode,pai=no.parentElement;if(!no.data.trim()||pai.offsetWidth<=2)continue;
      let op=ops.get(pai);if(op===undefined)ops.set(pai,op=opacidade(pai));if(op<.05)continue;
      const s=getComputedStyle(pai),fonte=`${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,esp=s.letterSpacing==='normal'?'0px':s.letterSpacing;
      for(const c of [cn,crs]){c.font=fonte;c.fillStyle=s.color;c.globalAlpha=op;if('letterSpacing' in c)c.letterSpacing=esp;}
      const asc=cn.measureText('x').fontBoundingBoxAscent;
      const por=(i,f)=>{
        faixa.setStart(no,i);faixa.setEnd(no,f);const rs=faixa.getClientRects();if(!rs.length)return;
        if(f-i>1&&(rs.length>1||!('letterSpacing' in cn))){for(let k=i;k<f;k++)por(k,k+1);return;}
        const r=rs[0],y=r.top-topo;if(!r.width||y>H||y+r.height<0)return;
        for(const c of [cn,crs])c.fillText(no.data.slice(i,f),r.left,y+asc);
        x0=Math.min(x0,r.left);y0=Math.min(y0,y);x1=Math.max(x1,r.right);y1=Math.max(y1,y+r.height);
      };
      for(const m of no.data.matchAll(/\S+/g))por(m.index,m.index+m[0].length);
    }
    return x1>x0?[x0,y0,x1,y1]:null;
  }
  // Pixels com tinta, coluna por coluna: assim os dois textos se casam da esquerda para a direita
  function tinta(cx){
    if(!cx)return null;
    const x=Math.max(0,Math.floor(cx[0])-2),y=Math.max(0,Math.floor(cx[1])),w=Math.min(W,Math.ceil(cx[2])+3)-x,h=Math.min(H,Math.ceil(cx[3]))-y;
    if(w<1||h<1)return null;
    const d=crs.getImageData(x,y,w,h).data,pts=[];let maior=0;for(let i=3;i<d.length;i+=4)if(d[i]>maior)maior=d[i];
    for(let i=0;i<w;i++)for(let j=0;j<h;j++){const k=(j*w+i)*4;if(d[k+3]>maior*.45&&d[k+3]>8)pts.push(x+i+.5,y+j+.5,d[k],d[k+1],d[k+2],d[k+3]);}
    return pts.length?pts:null;
  }
  const limpar=()=>{for(const [c,k] of [[nitida,D],[rasa,1]]){c.width=Math.round(W*k);c.height=Math.round(H*k);}cn.setTransform(D,0,0,D,0,0);};
  const subir=i=>{gl.bindTexture(gl.TEXTURE_2D,tex[i]);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,nitida);};
  const encostar=()=>{if(!fixa)cv.style.top=Math.round(scrollY-SOBRA)+'px';return cv.getBoundingClientRect().top;};
  function desenhar(t){
    gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    for(const {p,u} of [folha,graos]){
      gl.useProgram(p);gl.uniform2f(u.T,W,H);gl.uniform1f(u.t,t);gl.uniform1f(u.W,W);gl.uniform1f(u.D,D);
      if(p===folha.p){gl.uniform1i(u.A,0);gl.uniform1i(u.B,1);tex.forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);});gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(vazio);gl.drawArrays(gl.TRIANGLES,0,3);}
      else if(n){gl.bindVertexArray(va);gl.drawArrays(gl.POINTS,0,n);}
    }
  }

  // Fotografa o texto antigo dos elementos e devolve a função que, com o novo já na página, começa a passagem
  return function virar(elementos){
    const nada=()=>{};fim();if(perdido)return nada;
    W=document.documentElement.clientWidth;H=fixa?180:innerHeight+2*SOBRA;D=Math.min(devicePixelRatio||1,2);
    cv.width=Math.round(W*D);cv.height=Math.round(H*D);cv.style.width=W+'px';cv.style.height=H+'px';
    document.body.append(cv);
    let topo=encostar();limpar();
    const ops=new Map(),itens=[];
    for(const el of elementos){
      const r=el.getBoundingClientRect();if(!r.width||r.bottom<topo||r.top>topo+H)continue;
      const de=tinta(escrever(el,topo,ops));if(de)itens.push({el,de});
    }
    if(!itens.length){fim();return nada;}
    subir(0);limpar();subir(1);n=0;desenhar(0);
    escondidos=itens.map(i=>i.el);for(const e of escondidos)e.classList.add('virando');
    // um quadro depois a página já se acomodou: mede o texto novo e começa
    return ()=>{quadroId=requestAnimationFrame(()=>{
      topo=encostar();limpar();const novas=new Map();
      for(const i of itens)i.para=tinta(escrever(i.el,topo,novas));
      subir(1);
      const total=itens.reduce((s,i)=>s+Math.max(i.de.length,i.para?.length||0)/6,0),cabe=Math.min(1,(W<=820?26000:80000)/total);
      const pos=[],cor=[];
      for(const {de,para} of itens){
        if(!para)continue;const a=de.length/6,b=para.length/6,q=Math.ceil(Math.max(a,b)*cabe);
        for(let i=0;i<q;i++){
          const j=6*Math.min(a-1,Math.floor((i+Math.random())/q*a)),k=6*Math.min(b-1,Math.floor((i+Math.random())/q*b));
          pos.push(de[j],de[j+1],para[k],para[k+1]);cor.push(de[j+2],de[j+3],de[j+4],de[j+5]);
        }
      }
      n=pos.length/4;
      gl.bindBuffer(gl.ARRAY_BUFFER,bp);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pos),gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER,bc);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(cor),gl.DYNAMIC_DRAW);
      let t=0,ant=0;
      const passo=agora=>{
        if(ant)t+=Math.min(.05,(agora-ant)/1000);ant=agora;
        if(t>=DURACAO){fim();return;}
        desenhar(t);quadroId=requestAnimationFrame(passo);
      };
      desenhar(0);quadroId=requestAnimationFrame(passo);
    });};
  };
}
