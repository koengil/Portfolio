// Header: uma faixa da cor da noite com borda de duna. A luz corre pela borda conforme a página avança.
const ALTO=104,MEIO=67,TONS=24;
const mistura=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
const tom=u=>`rgb(${mistura([91,155,255],[255,122,46],Math.max(0,Math.min(1,(u-.25)/.5)))})`;
const tons=Array.from({length:TONS},(_,i)=>tom((i+.5)/TONS));

export function criarFaixa(cv){
  const cx=cv.getContext('2d');let W=0,D=1,graos=[],k=1;
  const borda=u=>MEIO+6.5*Math.sin(u*7.4*k+.4)+2.6*Math.sin(u*17*k+1.3);
  return {
    medir(w){
      const d=Math.min(devicePixelRatio||1,2);if(w===W&&d===D)return;
      W=w;D=d;cv.width=Math.round(W*D);cv.height=ALTO*D;k=Math.max(.45,Math.min(1.25,W/1200));
      graos=Array.from({length:Math.round(Math.min(1500,W*1.05))},()=>({u:Math.random(),p:Math.pow(Math.random(),2.2),r:Math.random(),s:Math.random()}));
    },
    // p: quanto da página já passou; toque: {x,f}, o mouse sobre o header
    desenhar(t,p,toque){
      if(!W)return;
      cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,W,ALTO);
      const trilha=(de,ate)=>{for(let x=de;;x=Math.min(ate,x+8)){cx.lineTo(x,borda(x/W));if(x>=ate)break;}};
      cx.globalAlpha=1;cx.fillStyle='#121117';cx.beginPath();cx.moveTo(0,0);trilha(0,W);cx.lineTo(W,0);cx.fill();
      for(const g of graos){
        const u=(g.u+t*(.0025+.006*g.s))%1,x=u*W,perto=toque.f*Math.exp(-Math.pow((x-toque.x)/80,2)),aceso=Math.max(0,Math.min(1,(p-u)*14));
        let y=borda(u)-1-g.p*24,a=(1-g.p)*(.12+aceso*.6+perto*.7)*(.4+.6*g.r)*(1+.3*Math.sin(t*(.8+g.s)+g.r*40));
        if(g.r>.93){const v=(t*(.12+.14*g.s)+g.s*7)%1;y=borda(u)+v*(12+12*g.s);a=(1-v)*(.05+aceso*.75+perto*.6);} // alguns grãos caem da borda
        else y-=perto*5*g.s;
        if(a<.02)continue;
        cx.globalAlpha=Math.min(1,a);cx.fillStyle=aceso+perto>.04?tons[Math.min(TONS-1,Math.floor(u*TONS))]:'#8f8aa0';
        const l=g.s>.8?1.7:1.2;cx.fillRect(x,y,l,l);
      }
      const luz=cx.createLinearGradient(0,0,W,0);for(const u of [.25,.5,.75])luz.addColorStop(u,tom(u));
      cx.lineCap='round';cx.lineJoin='round';
      const fio=(de,ate,l,a,c)=>{if(ate-de<1)return;cx.globalAlpha=a;cx.lineWidth=l;cx.strokeStyle=c;cx.beginPath();trilha(de,ate);cx.stroke();};
      fio(0,W,1,.16,'#8f8aa0');
      const fim=Math.min(1,p)*W;fio(0,fim,7,.16,luz);fio(0,fim,1.8,.95,luz);
      if(toque.f>.02)fio(Math.max(0,toque.x-44),Math.min(W,toque.x+44),3,.55*toque.f,luz);
    }
  };
}
