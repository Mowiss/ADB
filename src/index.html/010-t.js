const T = 5.0;
// --- Scénographie (secondes) ---
const LET = {start:0.10, stagger:0.15, dur:0.46};      // 1. lettres tracées une à une
const ARC = {start:1.66, dur:1.00};                     // 2. barres du d et du r -> cercle
const AST = {start:2.50, dur:0.85};                     // 3. astéroïde qui vient se figer
const STAR = {start:3.40, stagger:0.12, dur:0.42};      // 4. étoiles une à une
const RED = {start:4.42, dur:0.58};                     // 5. la rouge en dernier
const STAR_ORDER = D.stars.slice().sort((p,q)=>{const k=n=>{const [x,y]=n.split('_').slice(1).map(Number);return ({311:0,523:1,603:2,621:3,614:4,904:5,574:6,710:7})[x];};return k(p)-k(q);});
const PHASES = [
  {a:LET.start,b:LET.start+8*LET.stagger+LET.dur,t:'1 · Lettres'},
  {a:ARC.start,b:ARC.start+ARC.dur,t:'2 · Cercle'},
  {a:AST.start,b:AST.start+AST.dur,t:'3 · Astéroïde'},
  {a:STAR.start,b:STAR.start+7*STAR.stagger+STAR.dur,t:'4 · Étoiles'},
  {a:RED.start,b:T,t:'5 · Rouge',cls:'red'}
];

const cv=document.getElementById('cv'), ctx=cv.getContext('2d');
cv.width=D.W; cv.height=D.H;
const scratch=document.createElement('canvas'), sx=scratch.getContext('2d');
const L={}; let loaded=0;
let need=D.layers.length+D.layers.filter(l=>l.ord).length;
const done=()=>{if(++loaded===need) prep();};
D.layers.forEach(l=>{const im=new Image(); im.onload=done; im.src=l.src; l.img=im; L[l.n]=l;
  if(l.ord){const o=new Image(); o.onload=done; o.src=l.ord; l.ordImg=o;}});
function pixels(img,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(img,0,0);return x.getImageData(0,0,w,h);}
function prep(){
  D.layers.forEach(l=>{ if(l.n==='red') return; const c=document.createElement('canvas'); c.width=l.w; c.height=l.h; const x=c.getContext('2d'); x.drawImage(l.img,0,0); x.globalCompositeOperation='source-in'; x.fillStyle='#14161d'; x.fillRect(0,0,l.w,l.h); l.img=c; });
  D.layers.forEach(l=>{ if(!l.ordImg) return;
    l.base=pixels(l.img,l.w,l.h);
    const od=pixels(l.ordImg,l.w,l.h).data, n=l.w*l.h; l.ordv=new Float32Array(n);
    for(let i=0;i<n;i++) l.ordv[i]=(od[i*4]-1)/254;
    l.work=new ImageData(new Uint8ClampedArray(l.base.data),l.w,l.h);
  });
  ready();
}
const LETTERS=['a1','l','d','e','b','a2','r','a3','n'];

const clamp=v=>v<0?0:v>1?1:v;
const prog=(t,s,d)=>clamp((t-s)/d);
const eInOut=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
const eOutQuart=p=>1-Math.pow(1-p,4);
const eOutBack=p=>{const c=1.9,c3=c+1;return 1+c3*Math.pow(p-1,3)+c*Math.pow(p-1,2);};
const rad=d=>d*Math.PI/180;

function plain(l){ctx.drawImage(l.img,l.x,l.y);}

function drawLetter(l,p){
  if(p<=0) return; if(p>=1){plain(l);return;}
  const soft=0.07, f=p*(1+soft), src=l.base.data, dst=l.work.data, o=l.ordv;
  for(let i=0,n=o.length;i<n;i++){
    const k=(f-o[i])/soft; dst[i*4+3]= k>=1?src[i*4+3]:k<=0?0:src[i*4+3]*k;
  }
  scratch.width=l.w; scratch.height=l.h; sx.putImageData(l.work,0,0);
  ctx.drawImage(scratch,l.x,l.y);
  // pointe de plume qui suit le tracé
  let pt=l.pen[0]; for(const q of l.pen){ if(q[2]<=p) pt=q; else break; }
  const a=Math.min(1,Math.sin(Math.PI*p)*1.5), r=11;
  const g=ctx.createRadialGradient(pt[0],pt[1],0,pt[0],pt[1],r);
  g.addColorStop(0,`rgba(20,22,29,${a})`); g.addColorStop(.4,`rgba(20,22,29,${a*.4})`); g.addColorStop(1,'rgba(20,22,29,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(pt[0],pt[1],r,0,Math.PI*2); ctx.fill();
}

// bouchon : le morceau de cercle à l'emplacement de l'astéroïde (rayons relevés sur le logo de part et d'autre)
function astDist(t){ const p=prog(t,AST.start,AST.dur); if(p<=0) return Infinity; const e=0.35*p+0.65*(1-(1-p)*(1-p)); return 1100*(1-e); }
function drawFiller(t){
  ctx.save(); ctx.beginPath(); ctx.arc(D.ax,D.ay,D.Rc+0.6,0,Math.PI*2); ctx.clip();
  const dist=astDist(t);
  if(dist<1e4){ // l'astéroïde chasse le trait au fur et à mesure : on retire la zone qu'il a balayée
    const r=D.Rc+1.2, c=[D.ax+DIR[0]*dist,D.ay+DIR[1]*dist], nx=-DIR[1], ny=DIR[0], far=3000, ang=Math.atan2(ny,nx);
    ctx.beginPath(); ctx.rect(0,0,D.W,D.H);
    ctx.moveTo(c[0]+nx*r,c[1]+ny*r);
    ctx.lineTo(c[0]+nx*r+DIR[0]*far,c[1]+ny*r+DIR[1]*far);
    ctx.lineTo(c[0]-nx*r+DIR[0]*far,c[1]-ny*r+DIR[1]*far);
    ctx.lineTo(c[0]-nx*r,c[1]-ny*r);
    ctx.arc(c[0],c[1],r,ang+Math.PI,ang+2*Math.PI,true);
    ctx.closePath(); ctx.clip('evenodd');
  }
  const A0=276,A1=346, rin=a=>190.0+(187.7-190.0)*(a-A0)/(A1-A0), rout=a=>208.0+(206.1-208.0)*(a-A0)/(A1-A0);
  ctx.beginPath();
  for(let a=A0;a<=A1;a+=0.5) ctx.lineTo(D.cx+rout(a)*Math.cos(rad(a)),D.cy+rout(a)*Math.sin(rad(a)));
  for(let a=A1;a>=A0;a-=0.5) ctx.lineTo(D.cx+rin(a)*Math.cos(rad(a)),D.cy+rin(a)*Math.sin(rad(a)));
  ctx.closePath(); ctx.fillStyle='#14161d'; ctx.fill(); ctx.restore();
}
function drawArc(l,a0,a1,p,filler){
  if(p<=0) return;
  if(p>=1){plain(l); if(filler) drawFiller(filler); return;}
  const e=a0+(a1-a0)*p;
  ctx.save(); ctx.beginPath(); ctx.moveTo(D.cx,D.cy);
  ctx.arc(D.cx,D.cy,D.Rout+60,rad(a0-14),rad(e)); ctx.closePath(); ctx.clip();
  plain(l); if(filler) drawFiller(filler); ctx.restore();
  // tête lumineuse qui court sur le cercle
  const hx=D.cx+D.R*Math.cos(rad(e)), hy=D.cy+D.R*Math.sin(rad(e));
  const a=Math.min(1,Math.sin(Math.PI*p)*1.6);
  const g=ctx.createRadialGradient(hx,hy,0,hx,hy,26);
  g.addColorStop(0,`rgba(20,22,29,${a})`); g.addColorStop(.35,`rgba(20,22,29,${a*.35})`); g.addColorStop(1,'rgba(20,22,29,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(hx,hy,26,0,Math.PI*2); ctx.fill();
}

const DIR=(()=>{const x=238,y=-258,n=Math.hypot(x,y);return [x/n,y/n];})(); // vers le haut-droite, axe des traînées
let DEBRIS=[]; const makeDebris=(()=>{let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const out=[], base=Math.atan2(-DIR[1],-DIR[0]);
  for(let i=0;i<22;i++){
    const ang=rad(311+(rnd()-.5)*50), rr=D.Rin+rnd()*(D.Rout-D.Rin);
    const x=D.cx+rr*Math.cos(ang), y=D.cy+rr*Math.sin(ang);
    if(Math.hypot(x-D.ax,y-D.ay)>D.Rc){i--;continue;}
    const dir=base+(rnd()-.5)*1.9, v=160+rnd()*420;
    const wx=x-D.ax, wy=y-D.ay, pr=wx*DIR[0]+wy*DIR[1], pp=wx*wx+wy*wy-pr*pr, sHit=pr+Math.sqrt(Math.max(0,D.Rc*D.Rc-pp));
    let born=AST.start+AST.dur; for(let k=0;k<=400;k++){const tt=AST.start+AST.dur*k/400; if(astDist(tt)<=sHit){born=tt;break;}}
    out.push({x,y,vx:Math.cos(dir)*v,vy:Math.sin(dir)*v,s:2+rnd()*5,r:rnd()*6,vr:(rnd()-.5)*14,life:.45+rnd()*.4,born});
  }
  return out;});
function drawDebris(t){
  ctx.fillStyle='#14161d';
  for(const d of DEBRIS){
    const k=t-d.born; if(k<0||k>d.life) continue;
    const q=k/d.life, x=d.x+d.vx*k*(1-q*.35), y=d.y+d.vy*k*(1-q*.35);
    ctx.save(); ctx.globalAlpha=1-q; ctx.translate(x,y); ctx.rotate(d.r+d.vr*k);
    const sz=d.s*(1-q*.5); ctx.fillRect(-sz/2,-sz/2,sz,sz*.7); ctx.restore();
  }
}
function drawAsteroid(t){
  const l=L.ast, p=prog(t,AST.start,AST.dur);
  if(p<=0) return;
  if(p>=1){
    // figé : léger tressaillement amorti juste après l'arrivée, puis immobile
    const k=t-(AST.start+AST.dur), w=k<0.28?Math.sin(k*70)*7*Math.exp(-k*16):0;
    ctx.drawImage(l.img,l.x+DIR[0]*w,l.y+DIR[1]*w);
    if(k<0.45){ // onde d'impact
      const q=k/0.45, r=40+q*90;
      ctx.strokeStyle=`rgba(20,22,29,${(1-q)*0.55})`; ctx.lineWidth=3*(1-q)+0.5;
      ctx.beginPath(); ctx.arc(D.ax,D.ay,r,0,Math.PI*2); ctx.stroke();
    }
    return;
  }
  const e=0.35*p+0.65*(1-(1-p)*(1-p)), dist=1100*(1-e), alpha=clamp(p/0.12);
  for(let i=3;i>=1;i--){ // sillage
    const d2=dist+i*55*(1-e);
    ctx.globalAlpha=alpha*0.12*(4-i)*(1-e);
    ctx.drawImage(l.img,l.x+DIR[0]*d2,l.y+DIR[1]*d2);
  }
  ctx.globalAlpha=alpha;
  ctx.drawImage(l.img,l.x+DIR[0]*dist,l.y+DIR[1]*dist);
  ctx.globalAlpha=1;
}

function drawPop(l,p,glint,color){
  if(p<=0) return; if(p>=1){plain(l);return;}
  const s=Math.max(0,eOutBack(p)), cx=l.cx, cy=l.cy;
  ctx.save(); ctx.translate(cx,cy); ctx.scale(s,s); ctx.translate(-cx,-cy);
  ctx.globalAlpha=clamp(p*3); plain(l); ctx.restore();
  const r0=(l.core[2]-l.core[0])/2+1, a=Math.sin(Math.PI*p);
  if(glint){ // scintillement en croix
    const len=r0*(2.2+3.2*a);
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(rad(45*p));
    ctx.fillStyle=`rgba(20,22,29,${a*0.9})`;
    for(let k=0;k<2;k++){ctx.beginPath();ctx.moveTo(-len,0);ctx.quadraticCurveTo(0,-1.6,len,0);ctx.quadraticCurveTo(0,1.6,-len,0);ctx.fill();ctx.rotate(Math.PI/2);}
    ctx.restore();
  }
  const R=r0*(1.4+4*p), g=ctx.createRadialGradient(cx,cy,r0*.6,cx,cy,R);
  g.addColorStop(0,color.replace('A',a*0.55)); g.addColorStop(1,color.replace('A',0));
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.fill();
}

function render(t){
  ctx.clearRect(0,0,D.W,D.H);
  const arcP=eInOut(prog(t,ARC.start,ARC.dur));
  drawArc(L.arcUp,D.upA[0],D.upA[1],arcP,t<AST.start+AST.dur?t:0);
  drawArc(L.arcDown,D.dnA[0],D.dnA[1],arcP);
  LETTERS.forEach((n,i)=>drawLetter(L[n],prog(t,LET.start+i*LET.stagger,LET.dur)));
  drawAsteroid(t);
  drawDebris(t);
  STAR_ORDER.forEach((n,i)=>drawPop(L[n],prog(t,STAR.start+i*STAR.stagger,STAR.dur),true,'rgba(20,22,29,A)'));
  drawPop(L.red,prog(t,RED.start,RED.dur),false,'rgba(255,40,40,A)');
}


  let onReadyCb=null, isReady=false;
  function ready(){ DEBRIS=makeDebris(); isReady=true; if(onReadyCb) onReadyCb(); }
  function play(skip){
    return new Promise(res=>{
      const go=()=>{ if(skip){ render(T); res(); return; } let t0=null, stop=false; const sp=document.getElementById('splash');
        const end=()=>{ sp.onclick=null; res(); };
        sp.onclick=()=>{ stop=true; render(T); end(); };
        function tick(now){ if(stop) return; if(t0===null) t0=now; const t=(now-t0)/1000; render(Math.min(t,T)); if(t<T+0.45) requestAnimationFrame(tick); else end(); }
        requestAnimationFrame(tick); };
      if(isReady) go(); else onReadyCb=go;
    });
  }
  return {play};
})();


  let started=false;
  const start=()=>{
    const role=q.get('role'), mode=(q.get('mode')||'').toLowerCase();
    const table=(q.get('table')||'').trim(); if(table){ window.__adbJoin=table; window.__adbRelay=(q.get('relay')||'').trim()||null; window.__adbSrv=(q.get('srv')||'').trim()||null; $('splash').hidden=true; launch('ply'); return; }
    if(role==='player'||mode==='mj'||mode==='mdd'){ $('splash').hidden=true; launch('mj'); return; }
    if(mode==='aventurier'||mode==='joueur'){ $('splash').hidden=true; launch('ply'); return; }
    /* rechargement pour une mise à jour : le logo a déjà été joué, on passe directement au choix */
    let maj=false; try{ maj=sessionStorage.getItem('aldebaran.maj')==='1'; sessionStorage.removeItem('aldebaran.maj'); }catch(e){}
    if(started) return; started=true;
    Logo.play(maj).then(choose);
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
