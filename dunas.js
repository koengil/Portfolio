const COMUM = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform float T;            // tempo lento: migração das dunas
uniform float W;            // tempo do vento
uniform vec4 V;             // meia-largura, meia-altura, deslocamento vertical, tamanho do pixel
uniform vec4 M;             // ponteiro (s, inclinação) e velocidade
uniform float LUZ, GRAO, VENTO, DPR;
uniform vec3 QUENTE, FRIA;
uniform vec3 X;             // espelho (1 ou -1), altura da dissolução, frente da luz
const int N=6;
const float H0=1.3, Z0=.9, Z1=20., SM=1.25;
const float ZK[6]=float[6](15.,10.5,7.2,5.,3.5,2.3);
float g(float x,float c,float w){x=(x-c)/w;return exp(-x*x);}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
// Silhueta de cada duna, desenhada em espaço de tela (s = x/z)
float crista(int k,float s){
  float o=.012*sin(s*7.+T*.9+float(k)*2.1);
  if(k==0) return -.03+.08*g(s,-.55,.24)+.07*g(s,.64,.26)+o;
  if(k==1) return -.06+.17*g(s,.34,.19)+.11*g(s,.86,.22)+.07*g(s,-.88,.26)+o;
  if(k==2) return -.15+.31*g(s,-.14+.015*sin(T*.5),.25)+.14*g(s,.24,.2)+o;
  if(k==3) return -.23+.17*g(s,-.72,.34)+.05*g(s,.1,.25)+o;
  if(k==4) return -.37+.23*g(s,.56,.38)+o;
  return -.52+.13*g(s,-.38,.42)+o;
}
float planta(int k,float x){ // a crista serpenteia em planta
  float z=ZK[k],a=float(k)*1.9;
  return z*(1.+.10*sin(x/z*4.2+a+T*.35)+.035*sin(x/z*9.+a*2.-T*.5));
}
float H(vec2 p){
  float h=0.;
  for(int k=0;k<N;k++){
    float z=ZK[k],d=(p.y-planta(k,p.x))/z;
    float a=max(H0+z*crista(k,p.x/z),0.);
    float q=d<0.?exp(-pow(-d/.36,1.25)):exp(-pow(d/.15,1.25));
    float b=a*q,m=max(.16-abs(h-b),0.)/.16;
    h=max(h,b)+m*m*.04;
  }
  return h+.05*sin(p.x*1.1+p.y*.8)*sin(p.y*1.3-p.x*.4);
}
// 1 no topo da duna, 0 no vale: a luz morre ao descer a encosta
float encosta(vec2 p,float h){
  float r=0.;
  for(int k=0;k<N;k++){float z=ZK[k],d=(p.y-planta(k,p.x))/z,a=max(H0+z*crista(k,p.x/z),.05);
    float q=exp(-pow(abs(d)/(d<0.?.36:.15),1.25));r=max(r,q*smoothstep(.6,1.,a*q/max(h,.05)));}
  return r;
}
float vz(float z){return log(z/Z0)/log(Z1/Z0);}
float zv(float v){return Z0*pow(Z1/Z0,v);}
// x: mistura fria→quente, y: intensidade da linha
float acesa(float s){return 1.-smoothstep(X.z-.35,X.z,s);}
vec2 linhaBase(int k,float s){
  float p=.65+.5*vn(vec2(s*4.-W*.25,float(k)*7.));
  if(k==0) return vec2(smoothstep(-.1,.25,s),.3*p);
  if(k==1) return vec2(smoothstep(-.35,.0,s),.8*p);
  if(k==2) return vec2(smoothstep(-.2,.0,s),1.*p);
  if(k==3) return vec2(smoothstep(-.12,.2,s),(.04+1.1*g(s,-.72,.26))*p);
  if(k==4) return vec2(1.-smoothstep(-.1,.14,s),(.03+1.45*g(s,.62,.34))*p);
  return vec2(smoothstep(-.7,-.25,s)*(1.-smoothstep(.35,.7,s)),.16*p);
}
vec2 linha(int k,float s){vec2 l=linhaBase(k,s);l.y*=acesa(s);return l;}
vec3 cor(float m){return mix(FRIA,QUENTE,m)+.12*m*(1.-m);}
`;
const TELA = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
// Relevo pré-calculado em (s, log z): cada raio da câmera vira uma única coluna
const RELEVO = COMUM + `
uniform vec2 R; out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/R;float z=zv(u.y),s=(u.x*2.-1.)*SM;
  o=vec4((H(vec2(s*z,z))-H0)/z,0,0,1);}`;
const AREIA = COMUM + `
uniform vec2 R; uniform sampler2D B; out vec4 o;
float tx(float s,float z){return texture(B,vec2(s/SM*.5+.5,vz(z))).r;}
float sombra(vec3 P,vec3 L){
  float r=1.,t=.05*P.z;
  for(int i=0;i<14;i++){vec3 q=P+L*t;if(q.z<Z0||q.z>Z1)break;
    float h=q.y-(H0+q.z*tx(q.x/q.z,q.z));
    r=min(r,.5+7.*h/t);if(r<0.)break;t*=1.33;}
  return smoothstep(0.,1.,r);
}
void main(){
  vec2 p=gl_FragCoord.xy/R*2.-1.;
  float s=p.x*V.x*X.x,sl=p.y*V.y+V.z;
  float cu=s/SM*.5+.5,a=0.,b=0.;bool hit=false;
  const float ST=1./110.;
  for(int i=0;i<110;i++){b=a+ST;if(texture(B,vec2(cu,b)).r>=sl){hit=true;break;}a=b;}
  vec3 c=vec3(0);float z=Z1,grao=1.;
  if(hit){
    for(int i=0;i<7;i++){float m=(a+b)*.5;if(texture(B,vec2(cu,m)).r>=sl)b=m;else a=m;}
    z=zv(b);vec2 q=vec2(s*z,z);vec3 P=vec3(q.x,H0+sl*z,z);
    float e=.004*z,h=H(q);
    vec2 d=vec2(H(q+vec2(e,0))-h,H(q+vec2(0,e))-h)/e;
    // ondulações do vento na areia
    float w=vn(q*1.1)*.75+vn(q*4.)*.12;
    float dens=36.;
    float fase=(q.x*.55+q.y*.95+w+d.x*.5)*dens-W*.6;
    float vis=1.-smoothstep(.7,2.6,fwidth(fase));
    float rp=cos(fase)*vis*(.35+.65*vn(q*2.3+4.));
    vec2 dd=d+vec2(.5,.85)*rp*.30*GRAO;
    // grãos com tamanho constante na tela, presos à superfície
    float lod=exp2(floor(log2(z*V.w*1.7)));
    vec2 cel=floor((q-vec2(W*.012,0))/lod);
    float r1=h21(cel),r2=h21(cel+71.);
    dd+=(vec2(r1,r2)-.5)*.26*GRAO;
    vec3 n=normalize(vec3(-dd.x,1.,-dd.y));
    vec3 Lq=normalize(vec3(.78,.42,-.22)),Lf=normalize(vec3(-.85,.34,-.18));
    float sq=sombra(P,Lq);
    float zonaF=.10+1.1*smoothstep(.0,-.5,s)+.38*smoothstep(.3,.85,s)*smoothstep(6.,3.,z);
    float zonaQ=.05+1.15*g(s,.17,.36)+.25*smoothstep(.4,.9,s)*smoothstep(4.,8.,z);
    float dq=pow(max(dot(n,Lq),0.),2.2)*sq,df=pow(max(dot(n,Lf),0.),2.4);
    float en=encosta(q,h),frente=mix(.42,1.,smoothstep(1.4,4.5,z))*(.10+1.05*en*en);
    c=QUENTE*dq*zonaQ*1.55*frente+FRIA*df*zonaF*1.5*frente;
    c+=vec3(.010,.007,.017)+(QUENTE*.022*zonaQ+FRIA*.022*zonaF)*n.y*(.4+en);
    grao=mix(1.,.4+1.2*r1,clamp(GRAO*.75,0.,1.));
    c*=grao;
    // brilho isolado de cristais
    float br=step(.9965,r2)*(.5+.5*sin(W*2.+r1*90.));
    c+=br*GRAO*(QUENTE*dq*zonaQ+FRIA*df*zonaF)*3.5;
    // véu de areia correndo rente ao chão
    float veu=vn(vec2(q.x*1.2-W*.55,q.y*7.+vn(q*2.)*2.));
    c*=1.+.5*VENTO*smoothstep(.55,.95,veu);
    // luz do ponteiro
    vec2 mp=vec2(s,sl)-M.xy;float ml=exp(-dot(mp,mp)/.012);
    c+=cor(smoothstep(-.3,.2,M.x))*ml*(.12+.5*max(dot(n,normalize(vec3(-mp*4.,.5).xzy*vec3(1,1,-1))),0.))*grao;
    c*=mix(.10,1.,acesa(s));
    c=mix(c,vec3(.02,.016,.03),.35*smoothstep(8.,20.,z));
  }
  // linhas de luz correndo pelas cristas
  for(int k=0;k<N;k++){
    float zc=ZK[k];for(int j=0;j<3;j++)zc=planta(k,s*zc);
    float dy=sl-tx(s,zc);
    float ve=hit?smoothstep(.72,.9,z/zc):1.;
    if(ve<=0.)continue;
    vec2 li=linha(k,s);vec3 lc=cor(li.x);
    float ad=abs(dy),lw=max(.0013,V.w*.9);
    float nu=exp(-ad*ad/(lw*lw))+.4*exp(-ad/(lw*2.4));
    float ha=.26*exp(-ad/.014)+.10*exp(-ad/.055);
    float gr=dy<0.?grao:1.;
    c+=LUZ*li.y*ve*(lc*(nu*1.25+ha*gr)+vec3(.55)*nu*li.y*.7);
  }
  c*=1.5;float lu=max(c.r,max(c.g,c.b));c=mix(1.-exp(-c),c*(1.-exp(-lu))/max(lu,1e-4),.6);
  c=pow(c,vec3(1./2.2));
  c+=(h21(gl_FragCoord.xy)-.5)/255.;
  float al=hit?1.:0.;
  // a base da cena se desfaz em grãos até virar o fundo da página
  if(X.y>0.){float k=smoothstep(0.,X.y,gl_FragCoord.y/R.y);
    float q=smoothstep(-.3,.3,k*1.6-.3-h21(gl_FragCoord.xy+9.));al*=q;c*=q*mix(.5,1.,k);}
  else if(hit)al=1.;
  o=vec4(hit?c:max(c-.004,0.),al);
}`;
const GRAOS_V = COMUM + `
uniform sampler2D B; out vec4 vC;
void main(){
  float id=float(gl_VertexID);
  float a=h11(id+.5),b=h11(id*1.7+13.),c=h11(id*2.3+41.),d=h11(id*3.1+97.);
  float t=W*(.10+.13*c)+a*9.,ciclo=floor(t),life=fract(t);
  int k=int(floor(b*5.99));
  float s=(h21(vec2(id,ciclo))*2.-1.)*(V.x+.1);
  float z=ZK[k];for(int j=0;j<3;j++)z=planta(k,s*z);
  float y=texture(B,vec2(s/SM*.5+.5,vz(z))).r;
  vec2 li=linha(k,s);
  float alt=d*d*d;
  vec2 q=vec2(s+life*(.05+.16*c)*(.4+.6*VENTO),
    y+.001+alt*.055*sin(life*2.6)*(.3+.7*VENTO)+.006*alt*sin(life*14.+a*40.)-life*life*.03*(1.-alt));
  vec2 m=q-M.xy;float f=exp(-dot(m,m)/.010);
  q+=(M.zw*.55+normalize(m+1e-4)*.03*min(length(M.zw)*12.,1.))*f*(.3+c);
  float topo=-9.;float vf=vz(z*.93);
  for(int i=0;i<18;i++)topo=max(topo,texture(B,vec2(q.x/SM*.5+.5,vf*float(i)/17.)).r);
  float vis=smoothstep(-.0015,.0015,q.y-topo);
  float al=smoothstep(0.,.08,life)*pow(1.-life,1.4)*vis*min(li.y,1.)*(.25+.75*c);
  vC=vec4(pow(cor(li.x)+.10,vec3(1./2.2)),al*(.35+.65*min(LUZ,1.5)));
  gl_Position=al<.004?vec4(2,2,2,1):vec4(q.x/V.x*X.x,(q.y-V.z)/V.y,0,1);
  gl_PointSize=DPR*(1.+1.5*d*d*d+.5*smoothstep(8.,2.,z));
}`;
const GRAOS_F = `#version 300 es
precision mediump float;in vec4 vC;out vec4 o;
void main(){float r=length(gl_PointCoord-.5);o=vec4(vC.rgb*vC.a*smoothstep(.55,.2,r),0);}`;


// Cena das dunas. `estado` é lido a cada quadro; quem usa a cena só altera os valores.
export function criarDunas(cv, estado){
  const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});
  if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;
  const BW=1024,BH=512,NG=innerWidth<700?20000:42000;
  let progs,tex,fb,escala=1,W=20,T=2,vista=[.9,.5,0,.001],largura=1,altura=1,media=16,quadros=0;
  const pont={x:9,y:9,vx:0,vy:0},alvo={x:9,y:9};
  const NOMES=['T','W','V','M','LUZ','GRAO','VENTO','DPR','QUENTE','FRIA','X','R','B'];
  function prog(v,f){
    const p=gl.createProgram();
    for(const [t,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
      const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));
    return {p,u:Object.fromEntries(NOMES.map(n=>[n,gl.getUniformLocation(p,n)]))};
  }
  function montar(){
    gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');
    progs={relevo:prog(TELA,RELEVO),areia:prog(TELA,AREIA),graos:prog(GRAOS_V,GRAOS_F)};
    gl.bindVertexArray(gl.createVertexArray());
    tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16F,BW,BH);
    for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  }
  function medir(){
    largura=cv.clientWidth||1;altura=cv.clientHeight||1;
    const d=Math.min(devicePixelRatio||1,1.6)*escala;
    const w=Math.round(largura*d),h=Math.round(altura*d);
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
    const asp=largura/altura,hx=asp>1.5?.9:Math.max(.42,.9*asp/1.5),hy=hx/asp;
    vista=[hx,hy,0,2*hy/h];
  }
  // deslocamento vertical da câmera que deixa o pico na fração pedida da altura
  const camera=()=>.17-(1-2*estado.pico)*vista[1];
  function usar(o){
    gl.useProgram(o.p);const u=o.u;
    gl.uniform1f(u.T,T);gl.uniform1f(u.W,W);
    gl.uniform4f(u.V,vista[0],vista[1],camera(),vista[3]);
    gl.uniform4f(u.M,pont.x,pont.y,pont.vx,pont.vy);
    gl.uniform1f(u.LUZ,1);gl.uniform1f(u.GRAO,.9);gl.uniform1f(u.VENTO,estado.vento);
    gl.uniform1f(u.DPR,cv.width/largura);
    gl.uniform3f(u.QUENTE,1,.127,.007);gl.uniform3f(u.FRIA,.0135,.174,1);
    gl.uniform3f(u.X,estado.espelho,estado.dissolve,estado.frente);
    gl.uniform1i(u.B,0);
  }
  cv.addEventListener('webglcontextlost',e=>e.preventDefault());
  cv.addEventListener('webglcontextrestored',montar);
  montar();medir();
  return {
    medir,
    ponteiro(x,y){ // pixels relativos à tela da cena; null quando sai
      if(x==null){alvo.x=alvo.y=9;return;}
      alvo.x=(x/largura*2-1)*vista[0]*estado.espelho;alvo.y=(1-y/altura*2)*vista[1]+camera();
    },
    quadro(dt,ms,animar){
      if(gl.isContextLost())return;
      if(animar){W+=dt*(.15+.95*estado.vento);T+=dt*(.03+.07*estado.vento);}
      const px=pont.x,py=pont.y;
      if(alvo.x>8){pont.x=pont.y=9;pont.vx=pont.vy=0;}
      else if(px>8){pont.x=alvo.x;pont.y=alvo.y;}
      else{
        const k=1-Math.exp(-dt*9),q=1-Math.exp(-dt*6),lim=n=>Math.max(-.25,Math.min(.25,n));
        pont.x+=(alvo.x-px)*k;pont.y+=(alvo.y-py)*k;
        pont.vx+=(lim((pont.x-px)*9)-pont.vx)*q;pont.vy+=(lim((pont.y-py)*9)-pont.vy)*q;
      }
      gl.disable(gl.BLEND);gl.bindTexture(gl.TEXTURE_2D,null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,BW,BH);
      usar(progs.relevo);gl.uniform2f(progs.relevo.u.R,BW,BH);gl.drawArrays(gl.TRIANGLES,0,3);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);
      gl.bindTexture(gl.TEXTURE_2D,tex);
      usar(progs.areia);gl.uniform2f(progs.areia.u.R,cv.width,cv.height);gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
      usar(progs.graos);gl.drawArrays(gl.POINTS,0,NG);
      if(animar&&ms<200){media+=(ms-media)*.05;
        if(++quadros>90&&media>25&&escala>.5){escala=Math.max(.5,escala*.82);quadros=0;media=16;medir();}}
    }
  };
}
