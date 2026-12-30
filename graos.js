// Grãos da crista da experiência. O movimento é calculado na placa de vídeo:
// a areia escorre devagar ao longo da duna e alguns grãos se soltam da crista com o vento.
const VS=`#version 300 es
in vec3 a;                        // posição na crista, profundidade, sorteio do grão
uniform vec2 T,M,S;uniform float d,t,L,V,F; // M: mouse, S: para onde ele vai, F: força
out vec4 cor;
float crista(float u){return .86-.44*u-.05*sin(u*8.5+.6)-.03*sin(u*17.);}
void main(){
  float p=a.y,r=a.z,s=fract(r*57.31+a.x*13.7);
  // perto da superfície o grão anda mais depressa do que no fundo
  float u=fract(a.x+t*(.0035+.0095*s)*(1.-.65*p));
  vec2 q;float base;
  if(V>.5){
    q=vec2(30.+12.*sin(u*13.)-p*34.,u*T.y);base=smoothstep(0.,.03,u)*smoothstep(1.,.97,u);
    q.x+=sin(t*(.5+s)+s*40.)*1.6;
  }else{
    q=vec2(u*T.x,crista(u)*T.y+p*T.y*.42*(.6+.4*sin(u*21.+p*5.)));base=clamp((T.y-q.y)/160.,0.,1.);
    q+=vec2(sin(t*(.4+s)+s*40.),cos(t*(.5+s*.8)+s*70.))*(1.2+2.2*p);
  }
  // um em cada vinte e cinco salta da crista, sobe pouco e volta
  float vida=fract(t*(.10+.12*s)+s*9.),salto=step(.96,r)*step(p,.3)*sin(vida*3.14159);
  if(V>.5)q.x+=salto*9.;else q+=vec2(vida*26.*step(.96,r)*step(p,.3),-salto*(8.+10.*s));
  // o mouse abre a areia de leve: cada grão se afasta e é puxado no sentido do gesto
  vec2 af=q-M;float raio=V>.5?70.:130.,toque=F*exp(-dot(af,af)/(raio*raio));
  q+=(af/(length(af)+24.)*(V>.5?12.:32.)+S*(V>.5?.4:1.))*toque*(.45+.8*s);
  float f=clamp((L-u)*7.,0.,1.),perto=exp(-pow((u-L)*7.,2.));
  float brilho=1.+.35*sin(t*(.7+1.6*s)+s*90.);
  float al=min(1.,base*(1.-p)*(.14+f*.6+perto*.9)*(.35+.65*r)*brilho*(1.+.9*toque));
  float m=clamp((u-.25)/.45,0.,1.);
  vec3 c=f+perto>.05?mix(vec3(50.,130.,255.),vec3(255.,112.,34.),m)/255.:vec3(.47,.447,.549);
  cor=vec4(c*al,al);
  gl_Position=vec4(q.x/T.x*2.-1.,1.-q.y/T.y*2.,0.,1.);
  gl_PointSize=(r>.9?2.:1.4)*d;
}`;
const FS=`#version 300 es
precision mediump float;in vec4 cor;out vec4 o;void main(){o=cor;}`;

export function criarGraos(cv,max){
  const dados=new Float32Array(max*3);
  for(let i=0;i<max;i++){dados[i*3]=Math.random();dados[i*3+1]=Math.pow(Math.random(),2.3);dados[i*3+2]=Math.random();}
  let gl,U,ultimo=null,vivo=false,W=0,H=0,D=1;
  function montar(){
    gl=cv.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true});if(!gl)return false;
    const pr=gl.createProgram();
    for(const [tipo,src] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){
      const s=gl.createShader(tipo);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(s));return false;}
      gl.attachShader(pr,s);
    }
    gl.bindAttribLocation(pr,0,'a');gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return false;
    gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,dados,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    U={};for(const n of ['T','M','S','d','t','L','V','F'])U[n]=gl.getUniformLocation(pr,n);
    return vivo=true;
  }
  if(!montar())return null;
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();vivo=false;});
  const desenhar=(tempo,luz,vertical,n,m)=>{
    ultimo=[tempo,luz,vertical,n,m];if(!vivo||!W)return;
    gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.T,W,H);gl.uniform1f(U.d,D);gl.uniform1f(U.t,tempo);gl.uniform1f(U.L,luz);gl.uniform1f(U.V,vertical?1:0);
    gl.uniform2f(U.M,m.x,m.y);gl.uniform2f(U.S,m.sx,m.sy);gl.uniform1f(U.F,m.f);
    gl.drawArrays(gl.POINTS,0,Math.min(n,max));
  };
  cv.addEventListener('webglcontextrestored',()=>{if(montar()&&ultimo)desenhar(...ultimo);});
  return {desenhar,
    medir(w,h){W=w;H=h;D=Math.min(devicePixelRatio||1,1.5);cv.width=Math.round(w*D);cv.height=Math.round(h*D);}
  };
}
