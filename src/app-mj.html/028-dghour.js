const dgHour=()=>{ if(window.TM_INTRO&&TM_INTRO.on&&S.hour==null){ const d=new Date(); return d.getHours()+d.getMinutes()/60; } return S.hour!=null?+S.hour:(S.light===false?23:13); };
function dgDay(h){ const e=Math.sin((h-6)/12*Math.PI); return Math.max(0,Math.min(1,(e+.12)/.42)); }
const SKYK=[[0,'#04060e','#121a33'],[4.5,'#070b1c','#1c2647'],[5.6,'#2a2f5e','#e3895a'],[6.6,'#4a78c2','#f2c48a'],[8,'#3d82d6','#bfe0f5'],[16.5,'#3d82d6','#cfe7f7'],[18.2,'#4a5fa8','#f4a66a'],[19.2,'#2a2652','#d9624a'],[20.3,'#0b0f24','#2a2d55'],[24,'#04060e','#121a33']];
const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
function skyCols(h){ for(let i=0;i<SKYK.length-1;i++){ const a=SKYK[i], b=SKYK[i+1]; if(h>=a[0]&&h<=b[0]){ const t=(h-a[0])/(b[0]-a[0]), m=(u,v)=>{ const A=hx(u), B=hx(v); return `rgb(${A.map((x,k)=>Math.round(x+(B[k]-x)*t)).join(',')})`; }; return [m(a[1],b[1]),m(a[2],b[2])]; } } return ['#3d82d6','#cfe7f7']; }
/* ciel « réaliste pixelisé » : dégradé atmosphérique, halo du soleil, nuages en bruit fractal éclairés,
   montagnes lointaines, étoiles et voie lactée ; tramage ordonné pour l'aspect pixel art.
   La météo (pluie, orage) couvre le ciel. Un panorama res/themes/ciel.png le remplace s'il existe. */
function skyNoise(seed){ const P=new Uint8Array(512); let sd=seed; for(let i=0;i<256;i++) P[i]=i; for(let i=255;i>0;i--){ sd=(sd*16807)%2147483647; const j=sd%(i+1); [P[i],P[j]]=[P[j],P[i]]; } for(let i=0;i<256;i++) P[i+256]=P[i];
  const f=t=>t*t*(3-2*t), g=(i,j)=>P[(P[i&255]+j)&255]/255;
  /* bruit de valeur, périodique en x (période px) pour que le panorama se raccorde */
  const n=(x,y,px)=>{ const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi, a=((xi%px)+px)%px, b=(a+1)%px, u=f(xf), v=f(yf);
    return (g(a,yi)*(1-u)+g(b,yi)*u)*(1-v)+(g(a,yi+1)*(1-u)+g(b,yi+1)*u)*v; };
  return (x,y,px,oct)=>{ let s=0, w=.5, fr=1; for(let o=0;o<oct;o++){ s+=w*n(x*fr,y*fr,px*fr); w*=.5; fr*=2; } return s/(1-Math.pow(.5,oct)); }; }
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function fpsSky(){ const h=((dgHour()%24)+24)%24, wx=S.weather||'', key=(Math.round(h*4)/4).toFixed(2)+'|'+wx; FPS.skys=FPS.skys||{}; if(FPS.skys[key]) return FPS.skys[key];
  const day=dgDay(h), SW=1024, SH=64, im=thImg('..',day<.35?'themes/ciel-nuit':'themes/ciel');
  if(im){ const c=document.createElement('canvas'); c.width=SW; c.height=SH; const x=c.getContext('2d'); x.imageSmoothingEnabled=false; x.drawImage(im,0,0,SW,SH); return FPS.skys[key]={d:new Uint32Array(x.getImageData(0,0,SW,SH).data.buffer.slice(0)),w:SW,h:SH}; }
  const NZ=FPS.nz||(FPS.nz=skyNoise(1337)), D=new Uint32Array(SW*SH), oc=wx==='storm'||wx==='demo'?.92:wx==='rain'||wx==='acid'?.82:wx==='cold'?.7:0;
  const [tc,hc]=skyCols(h).map(c=>c[0]==='#'?hx(c):c.match(/\d+/g).map(Number));
  const grey=day>.35?[[96,104,116],[150,156,164]]:[[18,20,28],[40,44,56]]; if(wx==='storm'||wx==='demo'){ grey[0]=grey[0].map(v=>v*.65); grey[1]=grey[1].map(v=>v*.7); }
  const top=tc.map((v,i)=>v+(grey[0][i]-v)*oc), hor=hc.map((v,i)=>v+(grey[1][i]-v)*oc);
  const se=Math.sin((h-6)/12*Math.PI), sa=Math.PI/2+(h-6)/12*Math.PI, su=(((sa/(2*Math.PI))%1)+1)%1;
  const mh=(h+12)%24, me=Math.sin((mh-6)/12*Math.PI), mu=(su+.5)%1;
  const elev=y=>(1-y/SH)/1.25;                          /* hauteur au-dessus de l'horizon (même échelle que le rendu) */
  const warm=Math.max(0,1-Math.abs(se)*4)*(se>-.25?1:0)*(1-oc);   /* lumière rasante : aube et crépuscule */
  const ridge=(x,L)=>{ const f=L?40:22, n=NZ(x/SW*f,L*7.3+3,f,5); return (L?.05:.1)+Math.pow(n,1.6)*(L?.22:.42); };
  for(let y=0;y<SH;y++){ const t=y/(SH-1), tt=Math.pow(t,.8), e=elev(y);
    for(let x=0;x<SW;x++){ const u=x/SW; let r=top[0]+(hor[0]-top[0])*tt, g=top[1]+(hor[1]-top[1])*tt, b=top[2]+(hor[2]-top[2])*tt;
      /* halo du soleil */
      let du=Math.abs(u-su); if(du>.5) du=1-du; const ds=Math.hypot(du*6.2832*.8,e-se);
      if(se>-.15&&wx!=='comet'&&wx!=='align'){ const k=Math.min(1,(Math.exp(-ds*5)*.45+Math.exp(-ds*18)*.55)*(1-oc*.85)), sc=warm>.2?[255,165,90]:[255,246,225]; r+=(sc[0]-r)*k; g+=(sc[1]-g)*k; b+=(sc[2]-b)*k;
        if(ds<.045&&oc<.6){ r=255; g=warm>.3?190:248; b=warm>.3?120:225; } }
      /* étoiles et voie lactée */
      const night=Math.max(0,1-day*1.6)*(1-oc);
      if(night>0){ const mw=Math.exp(-Math.pow((y/SH)-(.35+.25*Math.sin(u*6.2832)),2)*28)*NZ(u*24,y/SH*8,24,3); const sv=mw*night*55; r+=sv*.8; g+=sv*.85; b+=sv;
        const hs=((x*73856093)^(y*19349663))>>>0; if(hs%1499<(y<SH*.85?5:0)){ const k=(.35+(hs%100)/150)*night*255; r+=k; g+=k; b+=k; } }
      /* lune */
      if(me>-.1&&wx!=='comet'&&wx!=='align'){ let dm=Math.abs(u-mu); if(dm>.5) dm=1-dm; const dd=Math.hypot(dm*6.2832*.8,e-me); if(dd<.032&&oc<.85){ const cr=NZ(u*600,y*.9,600,2); const k=.75+.25*cr; r=232*k; g=230*k; b=210*k; } else { const k=Math.exp(-dd*14)*.25*(1-day)*(1-oc); r+=k*170; g+=k*180; b+=k*210; } }
      /* nuages : bruit fractal en perspective (aplatis vers l'horizon), éclairés par le dessus */
      const pz=1/(1.1-t), cx=u*18, cy=pz*1.1;
      const n=NZ(cx+h*.05,cy,18,5), cov=.42+oc*.55, a=Math.min(1,Math.max(0,(n-(1-cov))*3.2))*(t<.96?1:Math.max(0,(1-t)*25));
      if(a>0){ const lit=Math.min(1,Math.max(0,(NZ(cx+h*.05+.06,cy-.12,18,4)-n)*6+.55));
        const base=day>.35?[235,238,242]:[60,64,80], dark=day>.35?[150,158,172]:[22,24,34]; let cr=dark[0]+(base[0]-dark[0])*lit, cg=dark[1]+(base[1]-dark[1])*lit, cb=dark[2]+(base[2]-dark[2])*lit;
        if(warm>0){ cr+=warm*60*(1-lit*.3); cg+=warm*10; cb-=warm*40; }
        if(oc){ const k=wx==='storm'?.55:.72; cr*=k; cg*=k; cb*=k*1.04; }
        r+=(cr-r)*a; g+=(cg-g)*a; b+=(cb-b)*a; }
      /* montagnes lointaines (deux plans, voile atmosphérique) */
      for(const L of [0,1]){ const hgt=ridge(x,L)*(1-oc*.25); if(1-t<hgt){ const fog=L?.35:.62, mc=day>.35?(L?[70,86,96]:[110,126,140]):(L?[14,16,24]:[22,26,36]); r=mc[0]+(hor[0]-mc[0])*fog; g=mc[1]+(hor[1]-mc[1])*fog; b=mc[2]+(hor[2]-mc[2])*fog; } }
      /* tramage ordonné + palette réduite : effet pixel art */
      const q=(BAYER[(y&3)*4+(x&3)]/16-.5)*14, Q=v=>Math.max(0,Math.min(255,Math.round((v+q)/12)*12));
      { const T=WXTINT[wx]; if(T){ r*=T[0]; g*=T[1]; b*=T[2]; } }
      D[y*SW+x]=0xff000000|(Q(b)<<16)|(Q(g)<<8)|Q(r); } }
  if(wx==='comet') skyComet(D,SW,SH,elev); else if(wx==='align') skyAlign(D,SW,SH,elev);
  return FPS.skys[key]={d:D,w:SW,h:SH}; }
const WXTINT={acid:[.55,1.12,.5],demo:[.85,.55,1.15],hot:[1.18,.95,.72],cold:[.88,.95,1.1],align:[.55,.5,.62]};
/* comète millénaire : grosse comète pixel à la place du soleil et de la lune */
function skyComet(D,SW,SH,elev){ const cu=.08, ce=.6, R=x=>{ const v=Math.sin(x*12.9898)*43758.5453; return v-Math.floor(v); }, put=(u,e,c,a)=>{ const x=((Math.round(u*SW)%SW)+SW)%SW, y=Math.round((1-e*1.25)*SH); if(y<0||y>=SH||a<=0) return; a=Math.min(1,a); const i=y*SW+x, o=D[i]; D[i]=0xff000000|((((o>>16)&255)*(1-a)+c[2]*a)<<16)|((((o>>8)&255)*(1-a)+c[1]*a)<<8)|(((o&255)*(1-a)+c[0]*a)|0); };
  /* deux queues (poussières dorées, ions bleus) qui s'évasent, en gros pixels */
  for(let k=0;k<1600;k++){ const t=k/1600, w=.006+Math.pow(t,1.3)*.13; for(let j=-18;j<=18;j++){ const jj=j/18, a=Math.pow(1-t,1.6)*(1-jj*jj)*(.5+R(k*7+j)*.5);
      put(cu+t*.24-jj*w*.12,ce-t*.16+jj*w,[255,214,150],a*.85); put(cu+t*.2-jj*w*.06,ce-t*.24+jj*w*.6,[130,205,255],a*.55); } }
  for(let a=0;a<6.3;a+=.02) for(let r=0;r<.075;r+=.002){ const k=Math.max(0,1-r/.075); put(cu+Math.cos(a)*r*.2,ce+Math.sin(a)*r,[255,250,235],k*k*1.4); } }
/* alignement boréal : éclipse, planètes alignées en arc */
function skyAlign(D,SW,SH,elev){ const AS=.16, disc=(u0,e0,R,col,ring)=>{ for(let y=0;y<SH;y++){ const e=(1-y/SH)/1.25; if(Math.abs(e-e0)>R*2) continue; for(let x=Math.floor((u0-R*2*AS)*SW);x<=Math.ceil((u0+R*2*AS)*SW);x++){ const xx=((x%SW)+SW)%SW, du=(x/SW-u0)/AS, de=e-e0, d=Math.hypot(du,de); const i=y*SW+xx;
      if(ring&&d<R*2&&d>=R){ const k=Math.pow(1-(d-R)/R,2.2), o=D[i]; D[i]=0xff000000|(Math.min(255,((o>>16)&255)+215*k)<<16)|(Math.min(255,((o>>8)&255)+238*k)<<8)|Math.min(255,(o&255)+255*k); }
      else if(d<R){ const sh=ring?1:Math.max(.18,Math.min(1,.55-(du+de*.6)/R*.6)), n=ring?0:(Math.sin(de/R*9+u0*40)*.08); D[i]=0xff000000|((Math.min(255,col[2]*(sh+n))|0)<<16)|((Math.min(255,col[1]*(sh+n))|0)<<8)|(Math.min(255,col[0]*(sh+n))|0); } } } };
  const u0=.25, e0=.55; disc(u0,e0,.06,[6,5,9],1);   /* soleil éclipsé et sa couronne */
  /* Ventrixya, Daaghda, Argos, Saturnis, la lune : alignés de part et d'autre */
  [[-4,.022,[205,120,90]],[-3,.03,[120,165,215]],[-2,.026,[215,190,140]],[2,.024,[150,205,165]],[3,.034,[230,224,214]],[4,.018,[195,110,175]]].forEach(([k,r,c])=>disc(u0+k*.045,e0-k*.03-Math.abs(k)*.012,r,c,0)); }
function fpsWeather(){ const el=FPS.el; if(!el) return; let cv=el.querySelector('.fps-wx'); const wx=S.weather||'', cam=FPS.cam, out=cam&&!!dgAt(Math.floor(cam.x),Math.floor(cam.y))&&dgOpenSky(Math.floor(cam.x),Math.floor(cam.y));   /* dehors = pas de plafond posé */
  if(!cv){ cv=document.createElement('canvas'); cv.className='fps-wx'; el.querySelector('canvas').after(cv); }
  const fall=['rain','storm','acid','demo','cold'].includes(wx), on=!!(wx&&!el.hidden&&((fall&&out)||wx==='align'||(wx==='hot'&&out)));   /* sous un plafond : pas d'intempérie à l'écran (la pluie se voit par les fenêtres) */
  const main=el.querySelector('canvas'); cv.hidden=!on||wx==='hot';
  main.style.filter=on&&(out||wx==='align')?({storm:'brightness(.72) saturate(.75)',demo:'brightness(.7) saturate(.8) hue-rotate(-12deg)',acid:'brightness(.82) saturate(.9)',hot:'url(#fpsheat) saturate(1.1) brightness(1.05)',cold:'brightness(.92) saturate(.75)',align:'brightness(.9) contrast(1.08)'}[wx]||'brightness(.85) saturate(.85)'):'';
  if(wx==='hot'&&on&&!document.getElementById('fpsheat')){ const sv=document.createElementNS('http://www.w3.org/2000/svg','svg'); sv.setAttribute('width','0'); sv.setAttribute('height','0'); sv.style.position='absolute';
    sv.innerHTML='<filter id="fpsheat"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.035" numOctaves="1" seed="3"><animate attributeName="baseFrequency" dur="3s" values="0.004 0.035;0.004 0.05;0.004 0.035" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="7"/></filter>'; document.body.appendChild(sv); }
  if(!on||wx==='hot'){ cancelAnimationFrame(FPS.wxr); FPS.wxr=0; return; } if(FPS.wxr&&FPS.wxk===wx+out) return; cancelAnimationFrame(FPS.wxr); FPS.wxk=wx+out; let mc=null, mv=-1;
  const drops=[]; let flash=0, next=performance.now()+3000+Math.random()*5000;
  const tick=now=>{ if(!FPS.el||FPS.el.hidden||cv.hidden||(S.weather||'')!==wx){ FPS.wxr=0; return; } const r=cv.getBoundingClientRect(), W=Math.round(r.width/3), H=Math.round(r.height/3); if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; }
    const x=cv.getContext('2d'); x.clearRect(0,0,W,H);
    if(fall){ const snow=wx==='cold', storm=wx==='storm'||wx==='demo', XW=W+H*.3, n=Math.round((snow?90:storm?220:140)*Math.max(1,XW*H/(160*160)));
      if(drops.length>n) drops.length=n; while(drops.length<n) drops.push({x:Math.random()*XW,y:Math.random()*H,v:snow?.35+Math.random()*.5:4+Math.random()*4,l:3+Math.random()*5,p:Math.random()*6.28});
      if(snow){ x.fillStyle='rgba(250,252,255,.9)'; drops.forEach(d=>{ d.y+=d.v; d.x+=Math.sin(now/700+d.p)*.25-.1; if(d.y>H){ d.y=-2; d.x=Math.random()*XW; } x.fillRect(d.x|0,d.y|0,d.l>5?2:1,d.l>5?2:1); }); }
      else { x.strokeStyle=wx==='acid'?'rgba(120,255,70,.8)':wx==='demo'?'rgba(190,110,255,.75)':'rgba(200,215,235,.55)'; x.lineWidth=1; x.beginPath();
        drops.forEach(d=>{ d.y+=d.v; d.x-=d.v*.25; if(d.y>H){ d.y=-d.l; d.x=Math.random()*XW; } x.moveTo(d.x|0,d.y|0); x.lineTo((d.x+d.l*.25)|0,(d.y-d.l)|0); }); x.stroke();
        if(wx==='demo'){ drops.forEach((d,i)=>{ if((i+((now/90)|0))%9===0){ x.fillStyle=i%2?'rgba(255,220,255,.95)':'rgba(255,240,160,.95)'; x.fillRect(d.x|0,d.y|0,1,1); } }); } }
      if(storm&&now>next){ flash=1; next=now+(wx==='demo'?2500:4000)+Math.random()*8000; }
      if(flash>0){ x.fillStyle=wx==='demo'?`rgba(200,140,255,${flash*.7})`:`rgba(235,240,255,${flash*.75})`; x.fillRect(0,0,W,H); flash=Math.max(0,flash-.06); }
      if(!out){ const m=FPS.wxm; if(!m){ x.clearRect(0,0,W,H); } else { if(!mc||mv!==m.v){ mv=m.v; mc=mc||document.createElement('canvas'); if(mc.width!==m.W||mc.height!==m.H){ mc.width=m.W; mc.height=m.H; } const g=mc.getContext('2d'), id=g.createImageData(m.W,m.H), A=new Uint32Array(id.data.buffer); for(let i=0;i<m.M.length;i++) if(m.M[i]) A[i]=0xffffffff; g.putImageData(id,0,0); }
        x.globalCompositeOperation='destination-in'; x.imageSmoothingEnabled=true; x.drawImage(mc,0,0,W,H); x.globalCompositeOperation='source-over'; } } }
    if(wx==='align'){ /* éblouissement : halos et reflets d'objectif sur les sources lumineuses (et le ciel dehors) */
      const cvm=el.querySelector('canvas').getBoundingClientRect(), pts=(FPS.lumh||[]).filter(h=>h.r<14).map(h=>[h.x*W,h.y*H,1/Math.max(1,h.r*.5)]);
      if(FPS.ecl) pts.push([FPS.ecl.x*W,FPS.ecl.y*H,.9]);
      const pulse=.85+.15*Math.sin(now/300);
      pts.forEach(([px,py,k])=>{ k*=pulse; const g=x.createRadialGradient(px,py,0,px,py,H*.35*k+6); g.addColorStop(0,`rgba(255,250,230,${.75*k})`); g.addColorStop(.25,`rgba(255,230,180,${.3*k})`); g.addColorStop(1,'rgba(255,220,160,0)'); x.fillStyle=g; x.fillRect(0,0,W,H);
        x.fillStyle=`rgba(255,245,220,${.35*k})`; x.fillRect(px-W*.25*k,py,W*.5*k,1);
        const cx=W/2, cy=H/2; [[.4,4,'190,230,255'],[.7,7,'255,190,140'],[1.3,3,'200,255,210'],[1.6,9,'180,200,255']].forEach(([t,rr,c])=>{ const gx=px+(cx-px)*t*2, gy=py+(cy-py)*t*2; x.fillStyle=`rgba(${c},${.22*k})`; x.beginPath(); for(let i=0;i<6;i++){ const an=i/6*6.283; x.lineTo(gx+Math.cos(an)*rr*k*1.6,gy+Math.sin(an)*rr*k*1.6); } x.fill(); }); }); }
    FPS.wxr=requestAnimationFrame(tick); };
  FPS.wxr=requestAnimationFrame(tick); }
const dgItem=t=>t.type==='prop'&&t.kind!=='shop'&&t.kind!=='vehicle'&&t.kind!=='bomb';   /* le baril n'est pas un butin : posé au sol, pas de lévitation */
/* textures et images des passages */
function mkTex(){ if(FPS.mkt) return FPS.mkt; const N=64, NT=128, mk=draw=>{ const c=document.createElement('canvas'); c.width=c.height=N; const x=c.getContext('2d'); draw(x); const o=document.createElement('canvas'); o.width=o.height=NT; const y=o.getContext('2d'); y.imageSmoothingEnabled=false; y.drawImage(c,0,0,NT,NT); return new Uint32Array(y.getImageData(0,0,NT,NT).data.buffer.slice(0)); };
  const down=mk(x=>{ x.fillStyle='#000'; x.fillRect(0,0,N,N); for(let s=0;s<7;s++){ const l=60-s*8; x.fillStyle=`rgb(${l+40},${l+36},${l+30})`; x.fillRect(4,4+s*8,56,6); x.fillStyle=`rgb(${l+15},${l+12},${l+8})`; x.fillRect(4,10+s*8,56,2); } x.fillStyle='#3a3a3e'; x.fillRect(0,0,4,N); x.fillRect(60,0,4,N); });
  const tp=mk(x=>{ x.fillStyle='#1d2a33'; x.fillRect(0,0,N,N); const g=x.createRadialGradient(32,32,2,32,32,30); g.addColorStop(0,'#e9fdff'); g.addColorStop(.35,'#47e4ff'); g.addColorStop(.7,'#0d5d7a'); g.addColorStop(1,'#1d2a33'); x.fillStyle=g; x.fillRect(0,0,N,N);
    x.strokeStyle='#bff7ff'; x.lineWidth=2; x.beginPath(); x.arc(32,32,24,0,7); x.stroke(); x.beginPath(); x.arc(32,32,14,0,7); x.stroke(); for(let a=0;a<8;a++){ x.beginPath(); x.moveTo(32+Math.cos(a*.785)*14,32+Math.sin(a*.785)*14); x.lineTo(32+Math.cos(a*.785)*24,32+Math.sin(a*.785)*24); x.stroke(); } });
  return FPS.mkt={down,tp}; }
function mkSprite(kind){ FPS.mks=FPS.mks||{}; if(FPS.mks[kind]) return FPS.mks[kind]; const c=document.createElement('canvas'), x=c.getContext('2d');
  if(kind==='lamp'){ c.width=64; c.height=160; x.fillStyle='#202020'; x.fillRect(31,0,2,40); x.fillStyle='#3d3a35'; x.fillRect(28,38,8,5); x.fillStyle='#57534c'; x.fillRect(29,43,6,4);
    for(let y=47;y<70;y++){ const k=(y-47)/23, w=7+k*19; for(let xx=Math.round(32-w);xx<Math.round(32+w);xx++){ const u=(xx-(32-w))/(2*w), l=Math.round(70+120*Math.max(0,1-Math.abs(u-.38)*2.2)+((xx*7+y*3)%5)*3); x.fillStyle=`rgb(${l},${l-3},${l-9})`; x.fillRect(xx,y,1,1); } }
    x.fillStyle='#fff8e2'; x.fillRect(7,70,50,2); x.fillStyle='#ffe7a8'; x.fillRect(11,72,42,2);
  }
  else if(kind==='up'){ c.width=128; c.height=128; for(let s=0;s<8;s++){ const w=124-s*9, y=128-(s+1)*15, l=120-s*9; x.fillStyle=`rgb(${l},${l-6},${l-14})`; x.fillRect(64-w/2,y,w,15); x.fillStyle=`rgb(${l+35},${l+30},${l+20})`; x.fillRect(64-w/2,y,w,3); x.fillStyle='#1b1b1e'; x.fillRect(64-w/2,y+14,w,1); }
    x.fillStyle='#08080a'; x.fillRect(64-28,0,56,10); }
  else if(kind==='sign'){ const w=40, h=60, o=document.createElement('canvas'); o.width=w; o.height=h; const g=o.getContext('2d'); let sd=7; const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;
    const P=(xx,yy,ww,hh,c)=>{ g.fillStyle=c; g.fillRect(xx,yy,ww,hh); };
    /* poteau */ P(18,8,5,52,'#3b2414'); P(19,8,3,52,'#6b4425'); P(19,8,1,52,'#84552f'); for(let y=12;y<60;y+=7) P(20,y,1,3,'#4c2f1a'); P(15,57,11,3,'#2e1c10'); P(13,58,4,2,'#476b2a'); P(24,57,5,3,'#4f7a2e');
    /* planche-flèche vers la droite */
    const plank=(y0,dir,len)=>{ const x0=dir>0?6:40-6-len; for(let yy=0;yy<8;yy++) for(let xx=0;xx<len+6;xx++){ const tip=dir>0?xx-len:len-xx+0, ax=dir>0?x0+xx:x0+len-xx+6-6;
        const lim=dir>0?(xx<len?true:Math.abs(yy-3.5)<=(len+6-xx)*.75):(xx<len?true:Math.abs(yy-3.5)<=(len+6-xx)*.75); if(!lim) continue;
        const X=dir>0?6+xx:31-xx, edge=yy===0||yy===7, l=edge?62:92+((xx*3+yy*7)%11)-(yy===3||yy===4?6:0)+(rnd()<.06?-25:0);
        g.fillStyle=`rgb(${l+40},${l+8},${Math.max(0,l-30)})`; g.fillRect(X,y0+yy,1,1); }
      const M=v=>dir>0?6+v:31-v; g.fillStyle='#d8d0bf'; g.fillRect(M(3),y0+3,1,1); g.fillRect(M(len-6),y0+3,1,1);
      g.fillStyle='rgba(30,15,5,.55)'; for(let k=0;k<4;k++) g.fillRect(Math.min(M(7+k*4),M(9+k*4)),y0+3,3,1); };
    plank(10,1,26); plank(24,-1,22);
    c.width=80; c.height=120; x.imageSmoothingEnabled=false; x.drawImage(o,0,0,80,120); c._hf=.85; }
  else return null;
  c._k='mk'+kind; return FPS.mks[kind]=c; }
/* image d'un personnage : sa pastille debout, avec son nom */
/* colonne de la zone TP : particules qui montent en boucle (16 images, ~14 i/s) */
function tpFrame(){ const NF=16, f=Math.floor(performance.now()/70)%NF; FPS.tpf=FPS.tpf||[]; if(FPS.tpf[f]) return FPS.tpf[f];
  const c=document.createElement('canvas'); c.width=64; c.height=128; const x=c.getContext('2d'); let sd=3; const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;
  for(let i=0;i<150;i++){ const px=8+rnd()*48, sp=.5+rnd(), ph=rnd(), wob=rnd()*6.28, len=2+(rnd()*4|0), wht=rnd()<.3;
    const u=((ph+f/NF*sp)%1), yy=128-u*128, a=Math.sin(u*Math.PI)*(1-u*.4); if(a<.15) continue;
    x.globalAlpha=Math.min(1,a*1.3); x.fillStyle=wht?'#ffffff':'#7ff0ff'; x.fillRect((px+Math.sin(wob+u*9)*2.5)|0,yy|0,1+(i%3===0),len); }
  x.globalAlpha=1; c._k='mktp'; return FPS.tpf[f]=c; }
/* sprites de MOB pour la zone de jeu : res/mobs/<clé>.png (la version HD du bestiaire reste dans mobs/<clé>.webp) */
/* taille en hauteur de case (sinon : proportionnelle au sprite, 361 px ≈ un humain) */
const MOBSZ={'cyber-gobelin':.55,'gnome-chapardeur':.45};
const MOBSPR=['cyber-gobelin','gnome-chapardeur','vampire','netrunner','demon','droide','elfe'];
const slugMob=n=>String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function mobSprKey(t){ if(t.type!=='mob'&&t.type!=='npc') return null; const m=/mobs\/([\w-]+)\.webp/.exec(t.img||''); let k=m&&m[1]; if(k&&MOBSPR.includes(k)) return k;
  k=slugMob(t.name).replace(/-\d+$/,''); return MOBSPR.includes(k)?k:null; }
function mobSprImg(k){ const id='m:'+k; let im=DGIM[id]; if(!im){ im=DGIM[id]=new Image(); im.onload=()=>{ FPS.sprites.clear(); fpsLater(); }; im.onerror=()=>{ im._bad=1; FPS.sprites.clear(); fpsLater(); }; im.src='res/mobs/'+k+'.png'; }
  if(im._bad) return false; return im.complete&&im.naturalWidth?im:null; }
/* choses qui pendent du plafond de crypte (racines, toiles, chaînes, mousse) : sprites plats dessinés en pixel art */
const HANG={};
function hangImg(k){ if(HANG[k]) return HANG[k]; const w=24, h=48, c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); let sd=k.length*31+7; const rnd=()=>(sd=(sd*9301+49297)%233280)/233280; const P=(a,b,cl)=>{ x.fillStyle=cl; x.fillRect(a|0,b|0,1,1); };
  if(k==='racines'){ for(let r=0;r<5;r++){ let a=4+rnd()*16, L=18+rnd()*28; for(let y=0;y<L;y++){ a+=rnd()*1.4-.7; P(a,y,y<3?'#2a1c10':`hsl(28,${30+rnd()*10}%,${18+rnd()*10}%)`); if(rnd()<.08){ let b=a; for(let q=0;q<5;q++){ b+=rnd()<.5?1:-1; P(b,y+q,'#3a2614'); } } } } }
  else if(k==='chaine'){ for(let y=0;y<44;y+=4){ const o=(y/4)%2; x.strokeStyle=o?'#5b5f66':'#7a7f88'; x.lineWidth=1; x.strokeRect(10+(o?1:0),y,o?2:4,4); } x.fillStyle='#6a6e76'; x.fillRect(7,42,10,3); x.fillRect(8,44,2,4); x.fillRect(14,44,2,4); }
  else if(k==='toile'){ x.strokeStyle='rgba(225,225,220,.75)'; x.lineWidth=1; const cx=12, cy=4; for(let a=0;a<7;a++){ const an=Math.PI*(.05+a/7*.9); x.beginPath(); x.moveTo(cx,cy); x.lineTo(cx+Math.cos(an)*14,cy+Math.sin(an)*26); x.stroke(); } for(let r=1;r<5;r++){ x.beginPath(); for(let a=0;a<=7;a++){ const an=Math.PI*(.05+a/7*.9), rr=r*5.5; const px=cx+Math.cos(an)*rr*.55, py=cy+Math.sin(an)*rr; a?x.lineTo(px,py):x.moveTo(px,py); } x.stroke(); } x.fillStyle='#111'; x.fillRect(11,18,3,3); }
  else if(k==='lambeau'){ for(let y=0;y<4;y++) for(let q=4;q<20;q++) P(q,y,'#3a2c22'); P(3,1,'#6a5a48'); P(20,1,'#6a5a48'); for(let q=5;q<19;q++){ const L=26+rnd()*16+Math.sin(q*.9)*4; for(let y=4;y<L;y++){ const d=Math.sin(q*.7+y*.15)*.5+.5; P(q,y,`hsl(${352+rnd()*6},${55+rnd()*10}%,${14+d*12+rnd()*3}%)`); } } }   /* étendard rouge en lambeaux */
  else if(k==='cage'){ x.fillStyle='#4a4a52'; x.fillRect(11,0,2,14); x.strokeStyle='#5a5a64'; x.lineWidth=1; x.beginPath(); x.ellipse(12,16,7,3,0,0,7); x.stroke(); for(let q=0;q<5;q++){ x.fillRect(5+q*3.5,16,1,22); } x.beginPath(); x.ellipse(12,38,7,3,0,0,7); x.stroke(); x.fillStyle='#d8cfb8'; x.fillRect(10,30,4,4); x.fillStyle='#111'; x.fillRect(10,31,1,1); x.fillRect(13,31,1,1); }   /* cage pendue, un crâne dedans */
  else if(k==='feuilles'||k==='lianes'){ const lf=k==='feuilles'; for(let r=0;r<(lf?5:3);r++){ let a=3+rnd()*18; const L=(lf?14:26)+rnd()*(lf?18:20); for(let y=0;y<L;y++){ a+=rnd()*1-.5; P(a,y,`hsl(30,${28+rnd()*10}%,${16+rnd()*8}%)`); if(y>2&&rnd()<(lf?.42:.22)){ const sd2=rnd()<.5?-1:1, g=`hsl(${95+rnd()*25},${45+rnd()*15}%,${26+rnd()*18}%)`; for(let q=1;q<4;q++){ P(a+sd2*q,y+q*.6,g); P(a+sd2*q,y+q*.6+1,g); } } } } }   /* tiges et feuilles qui pendent du plancher */
  else { for(let r=0;r<9;r++){ let a=2+rnd()*20, L=8+rnd()*26; for(let y=0;y<L;y++){ a+=rnd()*.8-.4; P(a,y,`hsl(${85+rnd()*25},${35+rnd()*15}%,${16+rnd()*14+(1-y/L)*6}%)`); } } }
  c._k='hang'; c._hf=.62; return HANG[k]=c; }
function fpsSprite(t){ const cv=fpsSprite0(t); if(!cv||!dgDown(t)) return cv; if(cv._down) return cv._down;
  /* à terre : le sprite est couché à l'horizontale, un peu au-dessus du sol (sans l'étiquette du nom) */
  const lh=cv._lh||0, W=cv.width, H=cv.height-lh, D=cv.getContext('2d').getImageData(0,lh,W,H).data; let x0=W,x1=-1,y0=H,y1=-1;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(D[(y*W+x)*4+3]>100){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; } if(x1<0) return cv;
  const bw=x1-x0+1, bh=y1-y0+1, o=document.createElement('canvas'); o.width=bh; o.height=bw; const g=o.getContext('2d'); g.imageSmoothingEnabled=false; g.translate(bh,0); g.rotate(Math.PI/2); g.drawImage(cv,x0,lh+y0,bw,bh,0,0,bw,bh);
  const Hb=(cv._hf||.62)*bh/cv.height; o._k='perso'; o._hf=Hb*bw/bh; o._lift=.06; return cv._down=o; }
function fpsSprite0(t){ if(t.type==='mk'&&t.mk==='hang') return hangImg(t.hk); if(t.type==='mk'&&t.mk==='lum'){ const c=lumFrame(t.id,t.lk,t.lst,performance.now()); if(c&&c._live) FPS.fkRun=1; return c; } if(t.type==='mk'&&t.mk==='ob'){ const o=obImg(t.ok); return o.cv; } if(t.type==='mk'&&t.mk==='scr'){ const o=S.dg&&S.dg.scr&&S.dg.scr[t.sk]; return o?scrCanvas(t.sk,o,performance.now()):null; } if(t.type==='mk'){ if(t.mk==='tp'){ FPS.fkRun=1; return tpFrame(); } return mkSprite(t.mk); } const sk=t.kind==='shop'?'commerce':t.kind==='bomb'?'baril':dgSprK(t), key=t.id+'|'+(t.img||'')+'|'+(t.name||'')+'|'+t.type+'|'+(t.ico||'')+'|'+(sk||''); let s=FPS.sprites.get(t.id); if(s&&s.key===key) return s.ready?s.cv:null;
  const vk=vehKey(t); if(vk){ const id='v:'+vk; let im=DGIM[id]; if(!im){ im=DGIM[id]=new Image(); im.onload=()=>{ FPS.sprites.clear(); fpsLater(); }; im.src='res/vehicules/'+vk+'.png'; } if(!im.complete||!im.naturalWidth) return null;
    const pax=(t.veh.pax!=null?+t.veh.pax:S.tokens.filter(x=>x.inveh===t.id).length), seats=+t.veh.seats||0, key2=key+'|'+vk+'|'+pax+'/'+seats; if(s&&s.key===key2) return s.cv;
    const cv=document.createElement('canvas'), x=cv.getContext('2d'), R=34; cv.width=im.naturalWidth; cv.height=im.naturalHeight+R*2+6; x.imageSmoothingEnabled=false; x.drawImage(im,0,R*2+6);
    /* pastille : passagers / places */
    const bx=cv.width/2, by=R+2; x.fillStyle='rgba(255,255,255,.92)'; x.strokeStyle=pax?'#e07b1a':'#8a8f9f'; x.lineWidth=5; x.beginPath(); x.arc(bx,by,R-3,0,7); x.fill(); x.stroke();
    x.fillStyle='#2f3340'; x.font='800 26px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(pax+'/'+seats,bx,by+1);
    cv._k='veh'; cv._hf=.72*cv.height/im.naturalHeight; FPS.sprites.set(t.id,{key:key2,cv,ready:true}); return cv; }
  const pk=!sk&&persoKey(t); if(pk){ const im=persoImg(pk); if(!im) return null; const key2=key+'|'+pk; if(s&&s.key===key2) return s.cv;
    const cv=document.createElement('canvas'), x=cv.getContext('2d'), nm=''; x.font='700 15px sans-serif'; const lw=nm?Math.ceil(x.measureText(nm).width)+16:0, LH=nm?26:0;
    cv.width=Math.max(im.naturalWidth,lw); cv.height=im.naturalHeight+LH+4; x.imageSmoothingEnabled=false; x.drawImage(im,(cv.width-im.naturalWidth)/2|0,LH+4);
    if(nm){ x.font='700 15px sans-serif'; x.fillStyle='rgba(255,255,255,.94)'; x.beginPath(); x.roundRect?x.roundRect((cv.width-lw)/2,0,lw,LH-2,11):x.rect((cv.width-lw)/2,0,lw,LH-2); x.fill(); x.fillStyle='#222'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(nm,cv.width/2,LH/2); }
    cv._k='perso'; cv._lh=LH+4; cv._hf=.95*cv.height/361; FPS.sprites.set(t.id,{key:key2,cv,ready:true}); return cv; }
  const mk=!sk&&mobSprKey(t); if(mk){ const im=mobSprImg(mk); if(im){ const key2=key+'|m:'+mk; if(s&&s.key===key2) return s.cv;
    const cv=document.createElement('canvas'), x=cv.getContext('2d'), nm=''; x.font='700 15px sans-serif'; const lw=nm?Math.ceil(x.measureText(nm).width)+16:0, LH=nm?26:0;
    cv.width=Math.max(im.naturalWidth,lw); cv.height=im.naturalHeight+LH+4; x.imageSmoothingEnabled=false; x.drawImage(im,(cv.width-im.naturalWidth)/2|0,LH+4);
    if(nm){ x.fillStyle='rgba(255,255,255,.94)'; x.beginPath(); x.roundRect?x.roundRect((cv.width-lw)/2,0,lw,LH-2,11):x.rect((cv.width-lw)/2,0,lw,LH-2); x.fill(); x.fillStyle='#222'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(nm,cv.width/2,LH/2); }
    cv._k='perso'; cv._lh=LH+4; cv._hf=(MOBSZ[mk]?MOBSZ[mk]*cv.height/im.naturalHeight:.95*cv.height/361); FPS.sprites.set(t.id,{key:key2,cv,ready:true}); return cv; } if(im===null) return null; }
  if(sk){ const im=dgImg(sk); if(!im) return null; s={key,cv:document.createElement('canvas'),ready:true,img:1}; s.cv.width=im.naturalWidth; s.cv.height=im.naturalHeight; s.cv.getContext('2d').drawImage(im,0,0); s.cv._k=sk; FPS.sprites.set(t.id,s); return s.cv; }
  s={key,cv:document.createElement('canvas'),ready:false}; FPS.sprites.set(t.id,s); s.cv.width=128; s.cv.height=176;
  const cv0=TYPES[t.type]&&TYPES[t.type].col.match(/--[\w-]+/), col=(cv0&&getComputedStyle(document.documentElement).getPropertyValue(cv0[0]).trim())||'#888';
  const draw=(img,isIco)=>{ const x=s.cv.getContext('2d'); x.clearRect(0,0,128,176);
    x.save(); x.beginPath(); x.ellipse(64,168,40,7,0,0,Math.PI*2); x.fillStyle='rgba(0,0,0,.45)'; x.fill(); x.restore();
    x.save(); x.beginPath(); x.arc(64,64,58,0,Math.PI*2); x.fillStyle='#fff'; x.fill(); x.clip();
    if(img&&isIco) x.drawImage(img,24,24,80,80);
    else if(img){ const r=Math.max(116/img.width,116/img.height); x.drawImage(img,64-img.width*r/2,64-img.height*r/2,img.width*r,img.height*r); }
    else { x.fillStyle=col; x.fillRect(0,0,128,128); x.fillStyle='#fff'; x.font='700 46px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText((t.name||'?').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase(),64,66); }
    x.restore(); x.lineWidth=7; x.strokeStyle=col; x.beginPath(); x.arc(64,64,58,0,Math.PI*2); x.stroke();
    if(t.name){ x.font='700 17px sans-serif'; const w=Math.min(124,x.measureText(t.name).width+16); x.fillStyle='rgba(255,255,255,.92)'; x.beginPath(); x.roundRect?x.roundRect(64-w/2,130,w,24,12):x.rect(64-w/2,130,w,24); x.fill(); x.fillStyle='#222'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(t.name.length>14?t.name.slice(0,13)+'…':t.name,64,143); }
    s.ready=true; fpsLater(); };
  const ico=()=>{ const k=IC[t.ico]?t.ico:(TYPES[t.type]&&TYPES[t.type].def); if(!IC[k]) return draw(null); const im=new Image(); im.onload=()=>draw(im,true); im.onerror=()=>draw(null);
    im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="96" height="96" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`); };
  if(t.img){ const im=new Image(); im.onload=()=>draw(im); im.onerror=ico; im.src=t.img; } else ico();
  return null; }
/* sang en 3D : les taches de la carte, pixellisées (32 px par case), tachent le sol et le pied des murs */
function fpsBlood(){ const L=S.blood||[]; if(!L.length||typeof bloodShape!=='function') return null; const key=L.length+'|'+L[0].n+'|'+L[L.length-1].n+'|'+L[L.length-1].x;
  const o=FPS.bld; if(o&&o.key===key) return o.d?o:null; if(o&&o.key===key+'…') return null;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; L.forEach(b=>{ const m=b.r*2.8+4; x0=Math.min(x0,b.x-m); y0=Math.min(y0,b.y-m); x1=Math.max(x1,b.x+m); y1=Math.max(y1,b.y+m); });
  let k=56/CELL; const w0=x1-x0, h0=y1-y0; k=Math.min(k,2048/w0,2048/h0); const W=Math.max(1,Math.ceil(w0*k)), H=Math.max(1,Math.ceil(h0*k));
  const N={key:key+'…'}; FPS.bld=N; const im=new Image();
  im.onload=()=>{ const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); x.drawImage(im,0,0,W,H); FPS.bld={key,d:new Uint32Array(x.getImageData(0,0,W,H).data.buffer.slice(0)),w:W,h:H,x0,y0,k}; fpsLater(); };
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${x0} ${y0} ${w0} ${h0}">${L.map(bloodShape).join('')}</svg>`); return null; }
/* murs épais : demi-épaisseur (en cases) et faces des bouts */
const WALL_HW=.07;
function fpsWallCaps(){ const E=S.dg&&S.dg.ew||{}, key=JSON.stringify(E); if(FPS.capK===key&&FPS.caps) return FPS.caps; const out=[], h=WALL_HW;
  const has=k=>{ const w=E[k]; return w&&!w.inv; };
  for(const k in E){ const w=E[k]; if(w.inv) continue; const [a,b,o]=k.split(','), i=+a, j=+b;
    if(o==='v'){ /* arête verticale x=i, de y=j à j+1 */ [[j,`${i},${j-1},v`,[`${i-1},${j},h`,`${i},${j},h`]],[j+1,`${i},${j+1},v`,[`${i-1},${j+1},h`,`${i},${j+1},h`]]].forEach(([y,nxt,perp])=>{ if(has(nxt)||perp.some(has)) return; out.push({s:[i-h,y,i+h,y],t:w.t,h:+w.h||1,o:(i*7+y*3)%8/8}); }); }
    else { [[i,`${i-1},${j},h`,[`${i},${j-1},v`,`${i},${j},v`]],[i+1,`${i+1},${j},h`,[`${i+1},${j-1},v`,`${i+1},${j},v`]]].forEach(([x,nxt,perp])=>{ if(has(nxt)||perp.some(has)) return; out.push({s:[x,j-h,x,j+h],t:w.t,h:+w.h||1,o:(x*5+j*3)%8/8}); }); } }
  FPS.capK=key; FPS.caps=out; return out; }
/* style des fenêtres selon le mur : bois, métal ou pierre */
const WINST={}; function winStyle(t){ if(WINST[t]) return WINST[t]; const c=(r,g,b)=>0xff000000|(b<<16)|(g<<8)|r;
  const wood={frame:c(92,58,30),sill:c(130,88,48),fw:.05,mun:1}, metal={frame:c(48,54,62),sill:c(80,88,98),fw:.035,mun:0}, neon={frame:c(40,20,52),sill:c(255,60,172),fw:.035,mun:0}, stone={frame:c(118,112,100),sill:c(170,162,146),fw:.07,mun:0};
  return WINST[t]=({planches:wood,rondins:wood,plage:wood,crypte:wood,jungle:wood,prairie:wood,station:metal,hub:metal,ruelle:neon,trottoir:neon,interieur:metal,blanc:metal,bitume:neon,pierre:stone,ruines:stone,desert:stone})[t]||stone; }
/* façade cyberpunk (murs Ruelle) : une image de 3 étages (boutiques au rez-de-chaussée), étages répétés au-delà de 3 m,
   avec un peu de relief : fenêtres en creux, enseignes et climatiseurs en saillie */
const FAC={ready:false,M:3,W:3*1998/1116};
(function(){ const R=[[1045,105,1280,255],[235,420,405,565],[570,420,745,565],[1040,410,1285,565],[1520,420,1735,565],[0,105,80,255],[230,105,405,255],[570,105,800,255],[1880,105,1998,255],[0,420,80,565],[1880,420,1998,565],[1545,100,1685,225],[540,875,795,1015],[990,830,1190,1110],[1450,830,1690,1110],[0,820,95,1110],[1900,820,1998,1110],[1250,855,1375,1110]],
  P=[[192,668,432,758],[488,672,835,758],[1205,668,1448,752],[1435,768,1718,828],[0,698,142,762],[1855,698,1998,762],[142,103,202,398],[162,420,202,655],[1393,38,1447,308],[1398,340,1448,602],[866,578,916,822],[1245,795,1385,852],[292,0,402,78],[1025,10,1135,88],[1178,558,1285,640],[192,778,292,852],[1298,100,1368,162],[468,768,868,838],[1465,225,1840,330],[1465,525,1840,620]];
  FAC.rects=[R,P]; })();
function facLoad(){ if(FAC.im) return; const im=FAC.im=new Image(); im.onload=()=>{ const w=512, h=Math.round(w*im.naturalHeight/im.naturalWidth), c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.drawImage(im,0,0,w,h);
    FAC.px=new Uint32Array(x.getImageData(0,0,w,h).data.buffer.slice(0)); FAC.w=w; FAC.h=h; const m=new Uint8Array(w*h);
    FAC.rects.forEach((L,k)=>L.forEach(([a,b,c2,d])=>{ const x0=Math.round(a/1998*w), y0=Math.round(b/1116*h), x1=Math.round(c2/1998*w), y1=Math.round(d/1116*h); for(let yy=y0;yy<y1;yy++) for(let xx=x0;xx<x1;xx++) m[yy*w+xx]=k+1; }));
    FAC.m=m; FAC.ready=true; FPS.sprites&&FPS.sprites.clear(); fpsLater(); }; im.src='res/themes/ruelle/facade.webp'; }
/* grand froid : pellicule de neige par plaques sur les sols à ciel ouvert */
function snowAt(x,y){ const N=FPS.nz||(FPS.nz=skyNoise(1337)); const v=N(x*1.3,y*1.3,64,3); return v<.46?0:Math.min(.85,(v-.46)*6); }
function fpsRender(cv,cam,selfId){ const EWM=S.dg&&S.dg.ew||null, DRM=S.dg&&S.dg.d||null, HSW=!!(S.dg&&S.dg.sw&&Object.keys(S.dg.sw).length), HPI=!!(S.dg&&S.dg.pic&&Object.keys(S.dg.pic).length);   /* tables d'arêtes de l'image */ const ci=Math.floor(cam.x), cj=Math.floor(cam.y), here=dgAt(ci,cj)||dgInfo(1), W=cv.width, H=cv.height; if(!W||!H) return;
  const x=cv.getContext('2d'); if(!FPS.img||FPS.img.width!==W||FPS.img.height!==H){ FPS.img=x.createImageData(W,H); FPS.buf=new Uint32Array(FPS.img.data.buffer); FPS.dz=new Float32Array(W*H); FPS.gd=new Float32Array(W*H); FPS.gs=new Uint8Array(W*H); }
  /* pas d'image étirée : même échelle en largeur et en hauteur ; champ de vision ajusté au format */
  const K=FPS.K=Math.max(.62,Math.min(.8,.72*(W/H)/1.58)), PS=W/(2*K);   /* écran en hauteur : champ de vision assez large (plus d'effet téléobjectif) */
  const B=FPS.buf, DZ=FPS.dz, dx=Math.sin(cam.a), dy=-Math.cos(cam.a), px=Math.cos(cam.a)*K, py=Math.sin(cam.a)*K;
  DZ.fill(Infinity); const GD=FPS.gd, GS=FPS.gs; let GLASS=false; if(FPS.glassOn){ GS.fill(0); FPS.glassOn=0; }
  { const me=FPS.self&&tok(FPS.self), L=me&&typeof effSt==='function'?effSt(me):[], dl=L.includes('eclate')?3:L.includes('pinte')?2:L.includes('pompette')?1:0;   /* ivresse : la vue tangue (et se brouille un peu) */
    if(FPS.el&&FPS.el._dl!==dl){ FPS.el._dl=dl; FPS.el.classList.remove('drunk1','drunk2','drunk3'); if(dl) FPS.el.classList.add('drunk'+dl); } }
  if(FPS.mode==='prev'&&(cam.x!==FPS._cx||cam.y!==FPS._cy||cam.a!==FPS._ca)){ FPS._cx=cam.x; FPS._cy=cam.y; FPS._ca=cam.a; drawDgLater(); }   /* le jeton caméra suit sur la carte */
  const CLV=FPS.mode==='prev'?(FPS.lvl||0):0, eye=(cam.z!=null?cam.z:dgH(ci,cj))+.5+CLV*1.6;
  const BLANK=here.th==='blanc', dl=dgDay(dgHour()), night=dl<.35, out=dgOpenSky(ci,cj), amb=BLANK?.97:out?(.14+.58*dl)*({storm:.7,demo:.66,align:.62,rain:.82,acid:.8,cold:.85}[S.weather||'']||1):(night?.07:.2), torch=out?1-.6*dl:(night?1.15:1.3);
  /* DEX lock : cases encore atteignables ce tour, bordées d'un trait au sol */
  let REACH=null; { const me=FPS.mode==='play'&&S.dexLock&&S.tokens.find(t=>t.id===selfId); if(me&&me.dxa&&me.dxm!=null) REACH=dexReach(me.dxa,me.dxm); }
  const RC=0xff38d6ff, RE=.045, inR=(i,j)=>REACH.has(i+','+j);
  /* ombre : au-delà de PER × 2 cases, le noir ; en combat, le cercle s'éclaire lentement (pour qui s'y trouve) */
  const PR=Math.max(2,(FPS.per!=null?+FPS.per:3)*2), FC=S.fight&&S.fight.c, me0=S.tokens.find(t=>t.id===selfId), mx0=me0?me0.x/CELL:cam.x, my0=me0?me0.y/CELL:cam.y;
  if(FC&&!FPS.fk0) FPS.fk0=performance.now(); if(!FC) FPS.fk0=0;
  const fk=FC?Math.min(1,(performance.now()-FPS.fk0)/3500):0, inF=FC&&Math.hypot(mx0-FC.x,my0-FC.y)<=FC.r+.01, noVis=S.dg&&S.dg.hub||(FPS.mode!=='play'&&!FPS.sim);
  const vis=(wx,wy)=>{ if(noVis) return 1; let v=Math.max(0,Math.min(1,(PR+.5-Math.hypot(wx-mx0,wy-my0))/1.6)); if(inF&&fk>0){ const ins=Math.max(0,Math.min(1,(FC.r+.4-Math.hypot(wx-FC.x,wy-FC.y))/.8)); v=Math.max(v,fk*ins)*(1-fk*(1-ins)); } return v; };   /* en combat : la zone s'éclaire, le dehors devient noir */
  if(fk>0&&fk<1) FPS.fkRun=1;
  const HUB=S.dg&&S.dg.hub, lit=d=>Math.min(1,amb+torch/(1+d*d*.09));
  const hubLit=(wx,wy)=>{ const dx=wx-2.5, dy=wy-2.5, d2=dx*dx+dy*dy; return Math.min(1.05,.03+1.15/(1+d2*.32)); };
  const sh=(c,f)=>{ const r=(c&255)*f, g=((c>>8)&255)*f, b=((c>>16)&255)*f; return 0xff000000|(b<<16)|(g<<8)|r; };
  /* lumières posées : apport coloré additionnel, qui éclaire aussi hors de la perception */
  const LT=[], now=performance.now()/1000; for(const k in (S.dg&&S.dg.lum||{})){ const P=lumProps(S.dg.lum[k],now+k.length*.37); if(!P||P.st==='off') continue; const d=P.d, p=k.indexOf(','), lx=+k.slice(0,p)+.5, ly=+k.slice(p+1)+.5; if(Math.hypot(lx-cam.x,ly-cam.y)>40) continue;
    let I=P.I; if(d.fl){ I*=1+.13*Math.sin(now*13+lx*3)*Math.sin(now*7.3+ly); FPS.fkRun=1; } if(P.st==='broken') FPS.fkRun=1; if(I>0) LT.push({x:lx,y:ly,R:P.R,R2:P.R*P.R,c:P.c,I}); }
  for(const k in (S.dg&&S.dg.ew||{})){ const o=S.dg.ew[k]; if(!o||!o.win||!wvTheme(o.view)) continue; const V=WVL[wvState().v]; const [i,j,h]=k.split(','), a=+i, b=+j;
    for(const [lx,ly] of h==='h'?[[a+.5,b+.3],[a+.5,b-.3]]:[[a+.3,b+.5],[a-.3,b+.5]]){ if(!dgAt(Math.floor(lx),Math.floor(ly))||Math.hypot(lx-cam.x,ly-cam.y)>30) continue; const I=V.I*Math.min(1.4,(+o.wz||.8)/.8); LT.push({x:lx,y:ly,R:3.6,R2:12.96,c:V.c,I}); } }   /* le jour (ou les néons) entre par la fenêtre */
  for(const k in (S.dg&&S.dg.d||{})){ const o=S.dg.d[k]; if(!o||o.tpTo==null||!o.open) continue; const [i,j,h]=k.split(','), lx=+i+(h==='h'?.5:0), ly=+j+(h==='h'?0:.5); if(Math.hypot(lx-cam.x,ly-cam.y)>30) continue; LT.push({x:lx,y:ly,R:3.2,R2:10.24,c:[1,.93,.66],I:1.1+.15*Math.sin(now*3+lx)}); FPS.fkRun=1; }   /* halo jaune-blanc qui sort de la porte ouverte */
  const LGR=new Map(); LT.forEach((L,n)=>{ const R=Math.ceil(L.R); for(let i=Math.floor(L.x-R);i<=Math.floor(L.x+R);i++) for(let j=Math.floor(L.y-R);j<=Math.floor(L.y+R);j++){ const k=(i+4096)*8192+j+4096; let a=LGR.get(k); if(!a) LGR.set(k,a=[]); a.push(L); } });   /* lumières rangées par case : chaque pixel ne regarde que les siennes */
  const la=(wx,wy)=>{ const LC=LGR.get((Math.floor(wx)+4096)*8192+Math.floor(wy)+4096); if(!LC) return null; let r=0,g=0,b=0; for(let n=0;n<LC.length;n++){ const L=LC[n], ex=wx-L.x, ey=wy-L.y, d2=ex*ex+ey*ey; if(d2>=L.R2) continue; const k=1-Math.sqrt(d2)/L.R, w=(k*.55+k*k*1.25)*L.I; r+=L.c[0]*w; g+=L.c[1]*w; b+=L.c[2]*w; } return r||g||b?[r,g,b]:null; };
  const shL=(c,f,a)=>{ if(!a) return sh(c,f); const r=Math.min(255,(c&255)*Math.min(1.5,f+a[0])), g=Math.min(255,((c>>8)&255)*Math.min(1.5,f+a[1])), b=Math.min(255,((c>>16)&255)*Math.min(1.5,f+a[2])); return 0xff000000|(b<<16)|(g<<8)|r; };
  const PMK=pathMask(), LON=LT.length>0, COLD=(S.weather||'')==='cold'; let WAT=false; for(const k in (S.dg&&S.dg.c||{})){ if(String(S.dg.c[k]).startsWith('mer')){ WAT=true; FPS.fkRun=1; break; } }
  const h2=H/2-CLV*H*.11, SK=fpsSky(); let anySky=out;
  /* de l'intérieur : masque des pixels qui montrent le dehors (ciel, sol à ciel ouvert, au travers d'une porte ou d'une fenêtre) pour y laisser tomber la pluie */
  const RM=['rain','storm','acid','demo','cold'].includes(S.weather||'')&&!out, M=RM?((FPS.wxm&&FPS.wxm.M.length===W*H)?FPS.wxm.M.fill(0):new Uint8Array(W*H)):null; let lD=-1, lO=0;
  const BL=fpsBlood(), bs=BL?(wx,wy)=>{ const X=((wx*CELL-BL.x0)*BL.k)|0, Y=((wy*CELL-BL.y0)*BL.k)|0; return X<0||Y<0||X>=BL.w||Y>=BL.h?0:BL.d[Y*BL.w+X]; }:null;
  const bmix=(c,b,s)=>{ const a=((b>>>24)/255)*(s==null?1:s)*.92; if(a<=.02) return c; const ia=1-a, a2=a*.7; return 0xff000000|((((c>>16)&255)*ia+((b>>16)&255)*a2)<<16)|((((c>>8)&255)*ia+((b>>8)&255)*a2)<<8)|(((c&255)*ia+(b&255)*a2)|0); };
  let MAXW=1; for(const k in DG_TH) MAXW=Math.max(MAXW,DG_TH[k].wh||1); for(const k in (S.dg&&S.dg.w||{})){ const w=S.dg.w[k]; if(!w.no) MAXW=Math.max(MAXW,+w.h||1); } for(const k in (S.dg&&S.dg.ew||{})) if(!S.dg.ew[k].inv) MAXW=Math.max(MAXW,+S.dg.ew[k].h||1); for(const k in (S.dg&&S.dg.cl||{})) if(!S.dg.cl[k].no) MAXW=Math.max(MAXW,+S.dg.cl[k].h||1); const V2=true, WSILL=1/3, WTOP=1, HW=WALL_HW;   /* sans mur tracé, pas de bordure */
  for(let xx=0;xx<W;xx++){ const cX=2*xx/W-1, rdx=dx+px*cX, rdy=dy+py*cX; let mx=ci, my=cj;
    const ddx=Math.abs(1/rdx), ddy=Math.abs(1/rdy); let stx,sty,sdx,sdy,side=0,n=0,pmx,pmy;
    if(rdx<0){ stx=-1; sdx=(cam.x-mx)*ddx; } else { stx=1; sdx=(mx+1-cam.x)*ddx; }
    if(rdy<0){ sty=-1; sdy=(cam.y-my)*ddy; } else { sty=1; sdy=(my+1-cam.y)*ddy; }
    const put=RM?(y,c,d)=>{ const i=y*W+xx; if(DZ[i]!==Infinity) return; B[i]=c; DZ[i]=d; if(d!==lD){ lD=d; lO=dgOpenSky(Math.floor(cam.x+(d-.06)*rdx),Math.floor(cam.y+(d-.06)*rdy))?1:0; } if(lO) M[i]=1; }:(y,c,d)=>{ const i=y*W+xx; if(DZ[i]!==Infinity) return; B[i]=c; DZ[i]=d; };
    /* face verticale (mur, marche, plafond qui descend, façade) entre les hauteurs z0 et z1 à la distance d */
    const swOver=(sw,d,I0,HZ,Z0)=>{ const I=I0||supImg('../inter/sw-'+sw.s); if(!I) return; const nrm=side===0?Math.abs(rdx):Math.abs(rdy), dp=d-.004/nrm, hz=HZ||.27, wz=hz*I.w/I.h, z0=Z0||.44, z1=z0+hz;
      let u=side===0?cam.y+dp*rdy:cam.x+dp*rdx; u-=Math.floor(u); if(side===0&&rdx>0||side===1&&rdy<0) u=1-u; const ul=(u-(.5-wz/2))/wz; if(ul<0||ul>=1) return;
      const yT=Math.max(0,Math.ceil(h2+(eye-z1)*PS/dp)), yB=Math.min(H-1,Math.floor(h2+(eye-z0)*PS/dp)); if(yB<yT) return; const hx=cam.x+dp*rdx, hy=cam.y+dp*rdy, f=lit(dp)*(side?.82:1)*vis(hx,hy), wa=LON?la(hx,hy):null, xi=Math.min(I.w-1,(ul*I.w)|0);
      for(let y=yT;y<=yB;y++){ const z=eye-(y+.5-h2)*dp/PS; if(z<z0||z>z1) continue; const c=I.px[Math.min(I.h-1,((1-(z-z0)/hz)*I.h)|0)*I.w+xi]; if((c>>>24)<128) continue; put(y,shL(c|0xff000000,f,wa),dp); } };
    const faceSup=(z0,z1,d,sp,mx,my)=>{ const I=supImg(sp.k==='table'?sp.s+'-table':sp.s); if(!I){ const T=fpsTextures(); face(z0,z1,d,T.wall,T.N); return; }
      const yT=Math.max(0,Math.ceil(h2+(eye-z1)*PS/d)), yB=Math.min(H-1,Math.floor(h2+(eye-z0)*PS/d)); if(yB<yT) return;
      const hx=cam.x+d*rdx, hy=cam.y+d*rdy, f=lit(d)*(side?.82:1)*vis(hx,hy), wa=LON?la(hx,hy):null, ax=side===1?0:1, al=ax?hy:hx, uc=al-Math.floor(al);
      const same=(i,j)=>{ const o=dgSup(i,j); return o&&o.k===sp.k&&o.s===sp.s; }, hor=same(mx-1,my)||same(mx+1,my), ver=same(mx,my-1)||same(mx,my+1);
      let X; if(sp.k==='table') X=uc*I.w;
      else if((ax===0&&(hor||!ver))||(ax===1&&ver)){ let a=0, b=0; while(a<40&&same(ax?mx:mx-a-1,ax?my-a-1:my)) a++; while(b<40&&same(ax?mx:mx+b+1,ax?my+b+1:my)) b++;   /* façade : panneau gauche, panneaux du milieu, panneau droit, un demi-case chacun */
        const sv=a+uc, ns=2*(a+b+1), sg=Math.min(ns-1,Math.floor(sv*2)), pn=sg===0?0:sg===ns-1?2:1; X=(pn+(sv*2-sg))/3*I.w; }
      else X=(1+((uc*2)%1))/3*I.w;   /* bout du comptoir */
      const xi=Math.min(I.w-1,X|0);
      for(let y=yT;y<=yB;y++){ const z=eye-(y+.5-h2)*d/PS; if(z<z0||z>z1) continue; const yi=Math.min(I.h-1,((1-(z-z0)/(z1-z0))*I.h)|0); const c=I.px[yi*I.w+xi]; if(sp.k==='table'&&(c>>>24)<128) continue; put(y,shL(c|0xff000000,f,wa),d); } };
    const face=(z0,z1,d,tex,N,off)=>{ const yT=Math.max(0,Math.ceil(h2+(eye-z1)*PS/d)), yB=Math.min(H-1,Math.floor(h2+(eye-z0)*PS/d)); if(yB<yT) return;
      let wx=side===0?cam.y+d*rdy:cam.x+d*rdx; wx-=Math.floor(wx); if(off) wx=Math.max(0,wx-off); let tx=(wx*N)|0; if(side===0&&rdx>0||side===1&&rdy<0) tx=N-tx-1;
      const f=lit(d)*(side?.78:1)*vis(cam.x+d*rdx,cam.y+d*rdy), wa=LON?la(cam.x+d*rdx-(side===0?Math.sign(rdx)*.02:0),cam.y+d*rdy-(side===1?Math.sign(rdy)*.02:0)):null, wa2=wa&&wa.map(v=>v*(side?.78:1));
      const hx=cam.x+d*rdx, hy=cam.y+d*rdy, bb=bs&&z0<.45;
      for(let y=yT;y<=yB;y++){ const z=eye-(y+.5-h2)*d/PS; const ty=((1-(z-Math.floor(z)))*N|0)&(N-1); let c=tex[ty*N+tx];
        if(bb&&z<.45){ const pb=.03+z*.3, b=bs(hx-rdx*pb,hy-rdy*pb); if(b) c=bmix(c,b,(1-z/.45)*.85); }
        put(y,shL(c,f,wa2),d); } };
    /* fenêtre : ouverture au milieu du mur, cadre + croisillons selon le style */
    const faceWin=(z0,z1,d,tex,N,st,WI)=>{ const yT=Math.max(0,Math.ceil(h2+(eye-z1)*PS/d)), yB=Math.min(H-1,Math.floor(h2+(eye-z0)*PS/d)); if(yB<yT) return;
      let u=side===0?cam.y+d*rdy:cam.x+d*rdx; u-=Math.floor(u); let tx=(u*N)|0; if(side===0&&rdx>0||side===1&&rdy<0) tx=N-tx-1;
      const f=lit(d)*(side?.78:1)*vis(cam.x+d*rdx,cam.y+d*rdy), wa=LON?la(cam.x+d*rdx,cam.y+d*rdy):null, U0=.08, U1=.92, FW=st.fw, inU=u>U0&&u<U1, fr=inU&&(u<U0+FW||u>U1-FW);
      for(let y=yT;y<=yB;y++){ const z=eye-(y+.5-h2)*d/PS; let c;
        if(inU&&z>z0+WSILL&&z<z0+WTOP){ const zz=z-z0, edge=fr||zz<WSILL+FW*.8||zz>WTOP-FW*.8, mun=st.mun&&(Math.abs(u-.5)<.018||Math.abs(zz-(WSILL+WTOP)/2)<.014);
          if(edge) c=zz<WSILL+FW*.8?st.sill:st.frame; else if(mun) c=st.frame; else { const i=y*W+xx; if(DZ[i]===Infinity&&!GS[i]){ GD[i]=d; GS[i]=((u*9+zz*5)%1)<.13?2:1; GLASS=true; } continue; } }
        else if(WI&&WI.px){ let uw=side===0?cam.y+d*rdy:cam.x+d*rdx; if(!(side===0&&rdx>0||side===1&&rdy<0)) uw=-uw; const zz=z-z0; c=WI.px[(((1-(((zz/WI.ch)%1)+1)%1)*WI.h|0)%WI.h)*WI.w+(((((uw/WI.cw)%1)+1)%1*WI.w)|0)]; }   /* mur en image autour de la fenêtre */
        else { const ty=((1-(z-Math.floor(z)))*N|0)&(N-1); c=tex[ty*N+tx]; }
        put(y,shL(c,f,wa),d); } };
    /* façade : coordonnée réelle le long du mur, relief (creux / saillie) par décalage de parallaxe */
    const faceFac=(z0,z1,d)=>{ const yT=Math.max(0,Math.ceil(h2+(eye-z1)*PS/d)), yB=Math.min(H-1,Math.floor(h2+(eye-z0)*PS/d)); if(yB<yT) return;
      const flip=!(side===0&&rdx>0||side===1&&rdy<0), nrm=side===0?Math.abs(rdx):Math.abs(rdy), tg=(side===0?rdy:rdx)*(flip?-1:1)/nrm;
      let uw=side===0?cam.y+d*rdy:cam.x+d*rdx; if(flip) uw=-uw; const FW=FAC.w, FH=FAC.h, PX=FAC.px, MK=FAC.m, WM=FAC.W;
      const hx=cam.x+d*rdx, hy=cam.y+d*rdy, f0=lit(d)*(side?.82:1)*vis(hx,hy), wa=LON?la(hx-(side===0?Math.sign(rdx)*.02:0),hy-(side===1?Math.sign(rdy)*.02:0)):null, vv=vis(hx,hy);
      const at=(u,z)=>{ const zz=z<0?0:z<3?z:1+((z-3)%2); let tx=((u/WM)%1+1)%1*FW|0, ty=((1-zz/3)*FH)|0; if(ty<0) ty=0; if(ty>=FH) ty=FH-1; return ty*FW+tx; };
      for(let y=yT;y<=yB;y++){ const z=eye-(y+.5-h2)*d/PS-z0; let i=at(uw,z), k=MK[i], c=PX[i], f=f0, glow=false;
        if(k===1){ const dep=.07, j=at(uw+dep*tg,z+(z+z0-eye)/d*dep/nrm); if(MK[j]===1){ c=PX[j]; glow=true; } else c=sh(PX[i],.35); }        /* fenêtre en creux : on voit l'intérieur décalé, les bords d'embrasure sont sombres */
        else { const dep=.05, j=at(uw-dep*tg,z-(z+z0-eye)/d*dep/nrm); if(MK[j]===2){ c=PX[j]; glow=true; } else if(k===2) c=sh(PX[i],.45); }   /* enseigne en saillie : elle avance, son ombre reste sur le mur */
        if(glow){ const l=Math.max(c&255,(c>>8)&255,(c>>16)&255); if(l>120) f=Math.max(f,Math.min(1,.55+l/400)*vv); }
        put(y,shL(c,f,wa),d); } };
    /* fenêtre en image par-dessus le mur : cadre en saillie (parallaxe + ombre portée), vitre qu'on traverse du regard */
    const vwPx=(VI,u0,z,tg,dz1,Z0,Z1)=>{ const DEP=1.2, VW=4.2, VH=VW*VI.h/VI.w, zc=(Z0+Z1)/2, Uf=u0+(VI.vz||0)+tg*DEP,   /* panorama en 3 zones (gauche, centre, droite) : 3 fenêtres côte à côte font un seul paysage */ Zf=z+dz1*DEP, SB=n=>n<.1?.1*Math.exp((n-.1)/.1):n>.9?1-.1*Math.exp((.9-n)/.1):n,   /* bord perdu : près des bords on tasse l'image au lieu d'étirer le dernier pixel */ ix=Math.min(VI.w-1,(SB((Uf-.5)/VW+.5)*VI.w)|0), iy=Math.min(VI.h-1,(SB(1-(Zf-(zc-VH*.42))/VH)*VI.h)|0); let c=VI.px[iy*VI.w+ix]|0xff000000; if(VI.rain){ FPS.fkRun=1; const col=(ix>>1), ph=(iy*.9+now*95+((col*73856093)>>>0)%97)%26; if(ph<2.2){ const k=.55; c=0xff000000|((((c>>16)&255)*(1-k)+200*k)<<16)|((((c>>8)&255)*(1-k)+210*k)<<8)|(((c&255)*(1-k)+225*k)|0); } else c=0xff000000|((((c>>16)&255)*.86)<<16)|((((c>>8)&255)*.88)<<8)|(((c&255)*.92)|0); } return c; };
    const winOverP=(z0,d,WO,VI,WZ)=>{ const M=.03, MW=WZ?(1-WZ)/2:M, Z0=z0+.28, Z1=Z0+(1-2*M)*WO.h/WO.w, HM=WO.hm, yT=Math.max(0,Math.ceil(h2+(eye-Z1-HM)*PS/d)), yB=Math.min(H-1,Math.floor(h2+(eye-Z0+HM)*PS/d)); if(yB<yT) return;
      const flip=side===0&&rdx>0||side===1&&rdy<0, nrm=side===0?Math.abs(rdx):Math.abs(rdy), tg=Math.max(-3,Math.min(3,(side===0?rdy:rdx)*(flip?-1:1)/nrm)); let u0=side===0?cam.y+d*rdy:cam.x+d*rdx; u0-=Math.floor(u0); if(flip) u0=1-u0;
      const hx=cam.x+d*rdx, hy=cam.y+d*rdy, f=lit(d)*(side?.82:1)*vis(hx,hy), wa=LON?la(hx,hy):null, PX=WO.px, RL=WO.rl;
      const at=(u,z)=>{ u=(u-MW)/(1-2*MW); if(u<0||u>=1||z<Z0||z>=Z1) return -1; return (((1-(z-Z0)/(Z1-Z0))*WO.h|0)*WO.w)+((u*WO.w)|0); };
      for(let y=yT;y<=yB;y++){ const i=y*W+xx, z=eye-(y+.5-h2)*d/PS, dz1=(z-eye)/d/nrm; let hit=false; if(DZ[i]<d-HM-.05) continue;   /* déjà caché par plus proche (mur interposé) */
        for(let h=HM;h>=.02;h-=.008){ const j=at(u0-h*tg,z-dz1*h); if(j>=0&&RL[j]>=h&&(PX[j]>>>24)>200){ B[i]=shL(PX[j],f*(.92+h*.6),wa); DZ[i]=d-h/nrm*.5; hit=true; break; } }   /* chaque élément à sa profondeur */
        if(hit) continue; const j0=at(u0,z), a0=j0<0?0:PX[j0]>>>24;
        if(a0>200){ B[i]=shL(PX[j0],f*.45,wa); continue; }                                   /* flancs des reliefs, dans l'ombre */
        if(a0>60&&a0<=200&&DZ[i]>=d-.01){ if(VI){ B[i]=VI&&vwPx(VI,u0,z,tg,dz1,Z0,Z1); DZ[i]=d+.01; continue; } DZ[i]=Infinity; if(!GS[i]){ GD[i]=d; GS[i]=((u0*9+(z-Z0)*5)%1)<.12?2:1; GLASS=true; } } } };   /* vitre : on voit à travers (ou la vue lointaine) */
    const winOver=(z0,d,WO,VI,WZ,G)=>{ const GN=G&&G.n>1?G.n:1, M=.08/GN, MW=G?M:WZ?(1-WZ)/2:M, Z0=z0+1/3, Z1=z0+(G&&G.h>1?G.h:1),   /* 2/3 du bloc + 1/3 de soubassement ; une baie peut faire 1 à 3 cases de large et de haut */ yT=Math.max(0,Math.ceil(h2+(eye-Z1-.05)*PS/d)), yB=Math.min(H-1,Math.floor(h2+(eye-Z0+.05)*PS/d)); if(yB<yT) return;
      const flip=side===0&&rdx>0||side===1&&rdy<0, nrm=side===0?Math.abs(rdx):Math.abs(rdy), tg=Math.max(-2,Math.min(2,(side===0?rdy:rdx)*(flip?-1:1)/nrm)); let u0=side===0?cam.y+d*rdy:cam.x+d*rdx; u0-=Math.floor(u0); if(flip) u0=1-u0; if(GN>1){ const gi=flip?GN-1-(G.i||0):(G.i||0); u0=(gi+u0)/GN; }   /* baie sur plusieurs cases : chaque arête montre sa part de l'image */
      const UV=GN>1?u0*GN-(GN-1)/2:u0;
      const hx=cam.x+d*rdx, hy=cam.y+d*rdy, f=lit(d)*(side?.82:1)*vis(hx,hy), wa=LON?la(hx,hy):null, P=.045;
      const at=(u,z)=>{ u=(u-MW)/(1-2*MW); if(u<0||u>=1||z<Z0||z>=Z1) return -1; return (((1-(z-Z0)/(Z1-Z0))*WO.h|0)*WO.w)+((u*WO.w)|0); };   /* marge : le cadre en saillie reste dans la case, même de biais */
      for(let y=yT;y<=yB;y++){ const i=y*W+xx, z=eye-(y+.5-h2)*d/PS, dz=(z-eye)/d*P/nrm; if(DZ[i]<d-P-.05) continue;
        const jf=at(u0-P*tg,z-dz), af=jf<0?0:WO.px[jf]>>>24;   /* le cadre avance de P : on le cherche décalé */
        if(af>200){ const c=WO.px[jf], l=Math.max(c&255,(c>>8)&255,(c>>16)&255); B[i]=shL(c,l>150?Math.max(f,.9*vis(hx,hy)):f*1.05,wa); DZ[i]=d-P/nrm*.5; continue; }
        const j0=at(u0,z), a0=j0<0?0:WO.px[j0]>>>24;
        if(a0>200){ B[i]=sh(B[i],.45); continue; }                         /* ombre du cadre sur le mur */
        if(a0>0&&a0<=60&&DZ[i]>=d-.01){ if(VI){ B[i]=vwPx(VI,UV,z,tg,(z-eye)/d/nrm,Z0,Z1); DZ[i]=d+.01; continue; } DZ[i]=Infinity; continue; }   /* barreaux : vide entre les barreaux, sans vitre */
        if(a0>60&&a0<200&&DZ[i]>=d-.01){ if(VI){ B[i]=vwPx(VI,UV,z,tg,(z-eye)/d/nrm,Z0,Z1); DZ[i]=d+.01; continue; } DZ[i]=Infinity; if(!GS[i]){ GD[i]=d; GS[i]=((u0*9+(z-Z0)*5)%1)<.12?2:1; GLASS=true; } } } };   /* vitre : on voit à travers */
    /* porte en relief réel : cadre et boîtier avancent (jusqu'à 7 cm), leurs flancs se voient de biais */
    /* porte en relief réel : le cadre (fixe) et le boîtier / la poignée (sur le battant qui coulisse) avancent ; flancs dans l'ombre */
    /* ouverture de l'arche : pixels hors cadre reliés au bas du passage ; le reste (coins au-dessus de l'arche) est du mur */
    const wallPx=(wk,uw,z)=>{ const WI=WLIMG[wk]; if(WI&&WI.px) return WI.px[wlY(WI,z)*WI.w+wlX(WI,uw)]; const T=fpsTextures(wk), N=T.N; return T.wall[(((1-(z-Math.floor(z)))*N|0)&(N-1))*N+((((uw%1)+1)%1*N|0)&(N-1))]; };   /* le mur où la porte est percée */
    const doorOpen=(TX,lim=.05)=>{ const N=TX.N, DR=TX.drel, O=new Uint8Array(N*N), st=[]; for(let y=N>>2;y<N;y++) st.push(y*N+(N>>1));   /* graines : la colonne du milieu, du quart haut jusqu'au sol */ while(st.length){ const i=st.pop(); if(O[i]||DR[i]>=lim) continue; O[i]=1; const x=i%N, y=(i/N)|0; if(x>0) st.push(i-1); if(x<N-1) st.push(i+1); if(y>0) st.push(i-N); if(y<N-1) st.push(i+N); } return O; };
    const faceDoor=(z0,d,off,TX,wk)=>{ const N=TX.N, yT=Math.max(0,Math.ceil(h2+(eye-z0-1)*PS/d)), yB=Math.min(H-1,Math.floor(h2+(eye-z0)*PS/d)); if(yB<yT) return;
      const flip=side===0&&rdx>0||side===1&&rdy<0, nrm=side===0?Math.abs(rdx):Math.abs(rdy), tg=(side===0?rdy:rdx)*(flip?-1:1)/nrm;
      let w0=side===0?cam.y+d*rdy:cam.x+d*rdx; w0-=Math.floor(w0); if(flip) w0=1-w0; const hx=cam.x+d*rdx, hy=cam.y+d*rdy, f=lit(d)*(side?.82:1)*vis(hx,hy), wa=LON?la(hx,hy):null, DR=TX.drel, FR=.05, OP=TX._op||(TX._op=doorOpen(TX));
      const tn=(u,z)=>{ u=1-u; if(u<0||u>=1||z<0||z>=1) return -1; return ((1-z)*N|0)*N+((u*N)|0); };
      const to=(u,z)=>{ u=1-u+off; if(u<0||u>=1||z<0||z>=1) return -1; return ((1-z)*N|0)*N+((u*N)|0); };   /* battant décalé de l'ouverture */
      for(let y=yT;y<=yB;y++){ const z=eye-(y+.5-h2)*d/PS-z0, k=(z+z0-eye)/d/nrm; let c=-1, ff=f;
        { const h=.055, j=tn(w0-h*tg,z-k*h); if(j>=0&&DR[j]>=FR&&(TX.door[j]>>>24)>127){ c=TX.door[j]; ff=f*1.08; } }
        if(c===-1&&off<1) for(const h of [.044,.033]){ const j=to(w0-h*tg,z-k*h), jn=tn(w0-h*tg,z-k*h); if(j>=0&&DR[j]<FR&&DR[j]>=h-.004&&!(jn>=0&&DR[jn]>=FR)&&(TX.door[j]>>>24)>127){ c=TX.door[j]; ff=f*1.06; break; } }
        if(c===-1){ const i0=tn(w0,z); if(i0<0) continue; if(DR[i0]>=FR){ c=TX.door[i0]; ff=f*.42; }
          else if(!OP[i0]){ const uw=side===0?cam.y+d*rdy:cam.x+d*rdx; c=wallPx(wk||cur.th,(side===0&&rdx>0||side===1&&rdy<0)?uw:-uw,z+z0); ff=f; }   /* coin hors de l'arche : mur plein */
          else { if(off>=1) continue; const i1=to(w0,z); if(i1<0||DR[i1]>=FR||(TX.door[i1]>>>24)<128) continue; c=TX.door[i1]; if(DR[i1]>.01) ff=f*.45; } }
        put(y,shL(c,ff,wa),d); } };
    const faceDoorP=(z0,d,off,P,wk)=>{ const N=P.N, yT=Math.max(0,Math.ceil(h2+(eye-z0-1)*PS/d)), yB=Math.min(H-1,Math.floor(h2+(eye-z0)*PS/d)); if(yB<yT) return;
      const flip=side===0&&rdx>0||side===1&&rdy<0, nrm=side===0?Math.abs(rdx):Math.abs(rdy), tg=(side===0?rdy:rdx)*(flip?-1:1)/nrm;
      let w0=side===0?cam.y+d*rdy:cam.x+d*rdx; const uwW=flip?w0:-w0; w0-=Math.floor(w0); if(flip) w0=1-w0;
      const hx=cam.x+d*rdx, hy=cam.y+d*rdy, f=lit(d)*(side?.82:1)*vis(hx,hy), wa=LON?la(hx,hy):null, DR=P.drel, DD=P.door, HM=P.hm, LF=.02, WI=WLIMG[P.wk], WOK=WI&&WI.px;
      const tn=(u,z)=>{ u=1-u; if(u<0||u>=1||z<0||z>=1) return -1; return ((1-z)*N|0)*N+((u*N)|0); };
      const to=(u,z)=>{ u=1-u+off; if(u<0||u>=1||z<0||z>=1) return -1; return ((1-z)*N|0)*N+((u*N)|0); };
      for(let y=yT;y<=yB;y++){ const z=eye-(y+.5-h2)*d/PS-z0, k=(z+z0-eye)/d/nrm; let c=-1, ff=f;
        { const h=.05, j=tn(w0-h*tg,z-k*h); if(j>=0&&DR[j]>=LF&&(DD[j]>>>24)>127){ c=DD[j]; ff=f*1.04; } }   /* une seule couche de relief : encadrement en saillie, net */
        if(c===-1){ const i0=tn(w0,z); if(i0<0) continue;
          if(DR[i0]<.004&&(DD[i0]>>>24)<128&&!(P._op||(P._op=doorOpen(P,LF)))[i0]){ c=wk?wallPx(wk,uwW,z+z0):WOK?WI.px[wlY(WI,z)*WI.w+wlX(WI,uwW)]:wallPx(cur.th,uwW,z+z0); }   /* autour de la porte : le mur */
          else if(DR[i0]<LF){ if(off>=1) continue; const i1=to(w0,z); if(i1<0||DR[i1]>=LF||DR[i1]<.004||(DD[i1]>>>24)<128) continue; c=DD[i1]; ff=f*.9; }   /* battants */
          else { c=DD[i0]; ff=f*.45; } }   /* flancs des reliefs, dans l'ombre */
        put(y,shL(c,ff,wa),d); } };
    const faceImg=(z0,z1,d,WI,zb)=>{ WI=wlFit(WI,z1-(zb==null?z0:zb)); const zo=zb==null?z0:z0-zb;   /* texture calée sur le sol, même vue par-dessus un bar */ const yT=Math.max(0,Math.ceil(h2+(eye-z1)*PS/d)), yB=Math.min(H-1,Math.floor(h2+(eye-z0)*PS/d)); if(yB<yT) return;
      const flip=!(side===0&&rdx>0||side===1&&rdy<0); let uw=side===0?cam.y+d*rdy:cam.x+d*rdx; if(flip) uw=-uw; const tx=((((uw/WI.cw)%1)+1)%1*WI.w)|0, hx=cam.x+d*rdx, hy=cam.y+d*rdy;
      const f=lit(d)*(side?.82:1)*vis(hx,hy), wa=LON?la(hx-(side===0?Math.sign(rdx)*.02:0),hy-(side===1?Math.sign(rdy)*.02:0)):null;
      const RL=WI.rl, nrm=side===0?Math.abs(rdx):Math.abs(rdy), tg=(side===0?rdy:rdx)*(flip?-1:1)/nrm, DP=WI.dep||0;
      const ix=u=>((((u/WI.cw)%1)+1)%1*WI.w)|0, TP=WI.top, iy=z=>{ if(TP&&z>=WI.ch) z=TP[0]+((z-WI.ch)%(TP[1]-TP[0])); return ((1-(((z/WI.ch)%1)+1)%1)*WI.h|0)%WI.h; };
      for(let y=yT;y<=yB;y++){ const z=eye-(y+.5-h2)*d/PS-z0; let X=tx, Y=iy(z+zo), sh2=1;
        if(WI.mk){ /* comme la façade cyberpunk : un masque (1 = en creux, 2 = en saillie), deux lectures par pixel, rien de plus */
          const MK=WI.mk, i0=Y*WI.w+X, k=MK[i0], kz=(z+z0-eye)/d/nrm;
          if(k===1){ const dp=.07, j=iy(z-kz*-dp+zo)*WI.w+ix(uw+dp*tg); if(MK[j]===1){ X=j%WI.w; Y=(j/WI.w)|0; } else sh2=.4; }      /* portes, vitres : en retrait, bords d'embrasure sombres */
          else { const dp=.1, j=iy(z-kz*dp+zo)*WI.w+ix(uw-dp*tg); if(MK[j]===2){ X=j%WI.w; Y=(j/WI.w)|0; sh2=1.06; } else if(k===2) sh2=.5; } }   /* loggias, balcons, porches : en saillie, leur ombre reste sur le mur */
        else if(RL&&WI.lay){ /* relief en plaques : loggias, balcons, jardinières, porches… sont des découpes nettes posées devant la façade, chacune à sa profondeur (décalage de parallaxe, pas de flou) */
          const kz=(z+z0-eye)/d/nrm, LY=WI.lay; let hit=-1;
          for(let q=0;q<LY.length;q++){ const h=LY[q], Xh=ix(uw-h*tg), Yh=iy(z-kz*h+zo); if(RL[Yh*WI.w+Xh]*WI.lm>=h-.004){ X=Xh; Y=Yh; hit=h; break; } }
          if(hit<0) Y=iy(z+zo);
          const hh=hit<0?0:hit, up=RL[((Y-3+WI.h)%WI.h)*WI.w+X]*WI.lm; sh2=.9+hh*.7; if(up>hh+.02) sh2*=.7; }   /* ombre portée sous ce qui avance */
        else if(RL){ /* relief : les pierres avancent (parallaxe), les joints restent en retrait et dans l'ombre */
          const r0=RL[Y*WI.w+X], back=DP*(1-r0), zz=z+(z+z0-eye)/d*back/nrm*-1, uu=uw-back*tg; X=ix(uu); Y=iy(zz+zo);
          const r1=RL[Y*WI.w+X], up=RL[((Y-2+WI.h)%WI.h)*WI.w+X]; sh2=.68+.42*r1; if(up>r1+.25) sh2*=.7; else if(r1>up+.25) sh2*=1.12; }
        put(y,shL(WI.px[Y*WI.w+X],f*sh2,wa),d); } };
    let cur=here, fh=dgH(mx,my), TT=fpsTextures(cur.th), virt=false, d0=.01, VC=null;
    if(cam.z!=null) fh=Math.min(fh,cam.z);   /* en pleine montée : le sol de départ suit la caméra */
    while(n++<160){ const d1=Math.min(sdx,sdy), N=TT.N;
      { const tb=!virt&&dgSup(mx,my); if(tb&&tb.k==='table'){ const th=fh+SUPH.table, ST=supTex(tb,cur.th);   /* table : son plateau, puis ses pieds du fond */
          if(eye>th){ const yA=Math.max(0,Math.ceil(h2+(eye-th)*PS/d1)), yB=Math.min(H-1,Math.floor(h2+(eye-th)*PS/d0)), SN=ST.N;
            for(let y=yA;y<=yB;y++){ const rd=(eye-th)*PS/(y+.5-h2), wx=cam.x+rd*rdx, wy=cam.y+rd*rdy; put(y,shL(ST.floor[((((wy-Math.floor(wy))*SN)|0)&(SN-1))*SN+((((wx-Math.floor(wx))*SN)|0)&(SN-1))],lit(rd)*vis(wx,wy),LON?la(wx,wy):null),rd); } }
          const s0=side; side=sdx<sdy?0:1; faceSup(fh,th,d1,tb,mx,my); side=s0; } }
      /* toit vu d'au-dessus (caméra plus haute que le plafond) : dessiné avant le sol, qu'il cache */
      { const RC=cur.blk&&!cur.sup?null:virt?VC:dgCeil(mx,my,cur); if(RC&&!RC.no&&(+RC.h||1)<eye){ const ch=+RC.h||1, RT=RC.t&&RC.t!==cur.th?fpsTextures(RC.t):TT, RN=RT.N, RI0=CLIMG[RC.t||cur.th], RI=RI0&&RI0.px?RI0:null, yA=Math.max(0,Math.ceil(h2+(eye-ch)*PS/d1)), yB=Math.min(H-1,Math.floor(h2+(eye-ch)*PS/d0));
        for(let y=yA;y<=yB;y++){ const rd=(eye-ch)*PS/(y+.5-h2), wx=cam.x+rd*rdx, wy=cam.y+rd*rdy; put(y,sh(RI?RI.px[((((wy/RI.ch)%1+1)%1*RI.h)|0)*RI.w+((((wx/RI.cw)%1+1)%1*RI.w)|0)]:RT.ceil[(((wy-Math.floor(wy))*RN)&(RN-1))*RN+(((wx-Math.floor(wx))*RN)&(RN-1))],lit(rd)*.7*vis(wx,wy)),rd); } } }
      /* sol de la case */
      if(eye>fh){ const yA=Math.max(0,Math.ceil(h2+(eye-fh)*PS/d1)), yB=Math.min(H-1,Math.floor(h2+(eye-fh)*PS/d0)), mm=!virt&&dgMk(mx,my), FT=mm&&(mm.k==='down'||mm.k==='tp')?mkTex()[mm.k]:TT.floor, SNW=COLD&&!dgCeil(mx,my);
        const FI=TT.img&&!(mm&&(mm.k==='down'||mm.k==='tp'))?FLIMG[TT.img]:null, FIP=FI&&FI.px?FI:null;   /* hors de la boucle des pixels */
        for(let y=yA;y<=yB;y++){ const rd=(eye-fh)*PS/(y+.5-h2); let wx=cam.x+rd*rdx, wy=cam.y+rd*rdy; const fx=wx-Math.floor(wx), fy=wy-Math.floor(wy), tx=(fx*N)&(N-1), ty=(fy*N)&(N-1);
          if(REACH&&!virt){ const a=inR(mx,my); if((fx<RE&&a!==inR(mx-1,my))||(fx>1-RE&&a!==inR(mx+1,my))||(fy<RE&&a!==inR(mx,my-1))||(fy>1-RE&&a!==inR(mx,my+1))){ put(y,RC,rd); continue; } }
          let pc=0; if(PMK){ const gx=((wx-PMK.x0)*PATH_R)|0, gy=((wy-PMK.y0)*PATH_R)|0; if(gx>=0&&gy>=0&&gx<PMK.W&&gy<PMK.H) pc=PMK.C[gy*PMK.W+gx]; } let fc=(FIP?(FI.anim?FI.px[(((((wy+now*.13)/FI.ch)%1+1)%1*FI.h)|0)*FI.w+(((((wx+Math.sin(wy*2+now)*.06)/FI.cw)%1+1)%1*FI.w)|0)]:FI.px[((((wy/FI.ch)%1+1)%1*FI.h)|0)*FI.w+((((wx/FI.cw)%1+1)%1*FI.w)|0)]):WAT&&cur.th==='mer'&&!mm?FT[(((((wy+now*.13)*N)|0)&(N-1))*N)+((((wx+Math.sin(wy*2+now)*.06)*N)|0)&(N-1))]:FT[ty*N+tx]); if(pc) fc=(pc>>>24)===255?pc:pmix(fc,pc); if(SNW){ const sn=snowAt(wx,wy); if(sn>0){ const ia=1-sn; fc=0xff000000|((((fc>>16)&255)*ia+250*sn)<<16)|((((fc>>8)&255)*ia+246*sn)<<8)|(((fc&255)*ia+242*sn)|0); } } if(bs){ const b=bs(wx,wy); if(b) fc=bmix(fc,b); }
          put(y,shL(fc,(HUB?hubLit(wx,wy):mm&&mm.k==='tp'?1:lit(rd))*vis(wx,wy),LON?la(wx,wy):null),rd); } }
      /* plafond de la case (ou ciel) */
      const CC=cur.blk&&!cur.sup?null:virt?VC:dgCeil(mx,my,cur);
      if(CC){ const ch=+CC.h||1, CT=CC.t&&CC.t!==cur.th?fpsTextures(CC.t):TT, CN=CT.N, CI0=CLIMG[CC.t||cur.th], CI=CI0&&CI0.px?CI0:null; if(ch>eye){ const yA=Math.max(0,Math.ceil(h2+(eye-ch)*PS/d0)), yB=Math.min(H-1,Math.floor(h2+(eye-ch)*PS/d1));
        for(let y=yA;y<=yB;y++){ const rd=(eye-ch)*PS/(y+.5-h2); let wx=cam.x+rd*rdx, wy=cam.y+rd*rdy; const tx=((wx-Math.floor(wx))*CN)&(CN-1), ty=((wy-Math.floor(wy))*CN)&(CN-1); const cc=CI?CI.px[((((wy/CI.ch)%1+1)%1*CI.h)|0)*CI.w+((((wx/CI.cw)%1+1)%1*CI.w)|0)]:CT.ceil[ty*CN+tx]; if((cc>>>24)<128){ anySky=true; continue; } put(y,shL(cc,lit(rd)*.85*vis(wx,wy),LON?la(wx,wy):null),rd); } } }
      else anySky=true;
      VC=CC;
      pmx=mx; pmy=my; if(sdx<sdy){ sdx+=ddx; mx+=stx; side=0; } else { sdy+=ddy; my+=sty; side=1; } d0=d1;
      const EK=dgEK(pmx,pmy,mx,my), EW=EWM?EWM[EK]:null, DR0=EW&&DRM?DRM[EK]:null;   /* une seule clé d'arête par pas */
      const EWT=EW?((pmx<mx||pmy<my)?EW.ta:EW.tb)||EW.t||'blanc':null;   /* mur double face : la face vue depuis la case du regard */
      if(EW&&!EW.inv&&!(DR0&&!dgHid(DR0))){ const ET=fpsTextures(EWT), cap=CC?+CC.h||1:MAXW, NCL=!CC?dgCeil(mx,my,dgAt(mx,my)||{}):null, top=Math.min(Math.max(+EW.h||1,NCL&&!NCL.no?+NCL.h||1:0),cap);   /* vu du dehors, le mur monte au moins jusqu'au plafond du bâtiment : pas de vide entre mur et toit */
        /* mur épais : on touche sa face avant, à une demi-épaisseur de la ligne */
        const dW=side===0?(((stx>0?mx:mx+1)-stx*HW)-cam.x)/rdx:(((sty>0?my:my+1)-sty*HW)-cam.y)/rdy, dd=dW>.02?dW:d0;
        if(HSW||HPI){ const SK=EK+'|'+((pmx<mx||pmy<my)?'a':'b'), SWO=HSW&&S.dg.sw[SK]; if(SWO) swOver(SWO,dd); const PO=HPI&&S.dg.pic[SK]; if(PO){ const PC=picCanvas(PO); if(PC) swOver(PO,dd,PC,.5,.52); } }   /* interrupteur fixé sur ce côté du mur */
        const WS=EW.ws||EWT;   /* style de fenêtre choisi, sinon celui du mur */
        if(EW.win&&WINPOM[WS]&&top>fh){ const WP=winPomLoad(WS), WI=WLIMG[EWT]; if(WI&&WI.px) faceImg(fh,top,dd,WI); else face(fh,top,dd,ET.wall,ET.N); if(WP) winOverP(cur.blk&&cur.pb?cur.pb.h:fh,dd,WP,EW.view?wvZ(EW):null,+EW.wz||0); }
        else if(EW.win){ const WK=WINIMG[WS]?WS:WIN_OF[WS], WO=WK&&winImgLoad(WK); if(WO&&top>fh){ const WI=WLIMG[EWT]; if(WI&&WI.px) faceImg(fh,top,dd,WI); else if(EWT==='ruelle'||EWT==='trottoir'||EWT==='bitume'){ facLoad(); if(FAC.ready) faceFac(fh,top,dd); else face(fh,top,dd,ET.wall,ET.N); } else face(fh,top,dd,ET.wall,ET.N); winOver(cur.blk&&cur.pb?cur.pb.h:fh,dd,WO,EW.view?wvZ(EW):null,+EW.wz||0,EW.wg||null); } else if(top>fh) faceWin(fh,top,dd,ET.wall,ET.N,winStyle(WS),WLIMG[EWT]); }   /* fenêtre : cadre au style du mur, on voit à travers */
        else { if(top>fh){ const WI=WLIMG[EWT]; if(WI&&WI.px) faceImg(fh,top,dd,WI); else if(EWT==='ruelle'||EWT==='trottoir'||EWT==='bitume'){ facLoad(); if(FAC.ready) faceFac(fh,top,dd); else face(fh,top,dd,ET.wall,ET.N); } else face(fh,top,dd,ET.wall,ET.N); } if(top>=cap&&eye<=top) break; } }   /* MUR tracé sur l'arête */
      let WB=dgWB(mx,my); if(WB&&WB.sup&&WB.sup.k==='table'){ const th=Math.min(SUPH.table,(CC?+CC.h||1:MAXW)); if(!virt) faceSup(fh,fh+th,d0,WB.sup,mx,my); WB=null; }   /* table évidée : façade ajourée, le sol continue dessous */
      if(WB){ const WT=WB.sup?supTex(WB.sup,WB.t):fpsTextures(WB.t), cap=CC?+CC.h||1:MAXW, top=Math.min(+WB.h||1,cap); if(top>fh){ const BI=!WB.sup&&WLIMG[WB.t]; if(WB.sup) faceSup(fh,top,d0,WB.sup,mx,my); else if(BI&&BI.px) faceImg(fh,top,d0,BI); else face(fh,top,d0,WT.wall,WT.N); }   /* bloc de mur : la texture image, pas la brique de repli */ if(top>=cap&&eye<=top) break;   /* bloc de MUR (ou support : bar, table) */
        cur={th:WB.t,sky:true,blk:1,sup:WB.sup?1:0,pb:cur.blk?cur.pb:{c:cur,T:TT,h:fh,v:virt}}; fh=+WB.h||1; TT=WT; virt=false; if(d0>60) break; continue; }
      let nf=dgAt(mx,my), wt=null; const door=!virt&&DRM?DRM[EK]||null:null;   /* aussi une porte plaquée contre un mur (rien derrière) */
      if(!nf&&cur.blk){ if(V2&&cur.pb){ nf=cur.pb.c; TT=cur.pb.T; fh=cur.pb.h; cur=nf; }   /* derrière un bâtiment (blocs de mur) : le décor continue, comme avant le bâtiment */ else break; }
      if(!nf){ if(V2||cur.iw||virt||dgWNo(mx,my)){ nf=cur; virt=true; } else wt=TT.wall; } else virt=false;
      let doff=0;
      if(door) dgNormDoor(door);
      const DT=door&&door.st&&DG_TH[door.st]?fpsTextures(door.st):TT;   /* style de porte choisi, sinon celui du décor */
      if(door&&!dgHid(door)){ const p=doorP(EK,door); const DWK=EWT||dgFlank(pmx,pmy,mx,my).t||cur.th; if(DT.pd&&DT.pd.door&&DT.pd.drel) faceDoorP(fh,d0,p,DT.pd,DWK); else if(DT.drel&&DT.door){ const GX=door.gr&&DT.grille&&DT.grille.door&&DT.grille.drel?DT.grille:DT; faceDoor(fh,d0,p,GX,DWK); } else if(p<1){ let u=side===0?cam.y+d0*rdy:cam.x+d0*rdx; u-=Math.floor(u); if(u>=p){ wt=DT.door; doff=p; } }
        if(door.tpTo!=null&&p>0&&!wt){ const yT=Math.max(0,Math.ceil(h2+(eye-fh-1)*PS/d0)), yB=Math.min(H-1,Math.floor(h2+(eye-fh)*PS/d0)); let u=side===0?cam.y+d0*rdy:cam.x+d0*rdx; u-=Math.floor(u);   /* téléportation : l'embrasure ouverte est pleine de lumière jaune-blanc */
          for(let y=yT;y<=yB;y++){ const z=eye-(y+.5-h2)*d0/PS-fh, c2=Math.min(1,Math.min(u,1-u,z,1-z)*5), sh=.72+.28*Math.sin(now*3+z*9+u*7); const w=c2*sh; put(y,0xff000000|((110+120*w|0)<<16)|((205+48*w|0)<<8)|255,d0); } } }
      else if(door&&dgShut(door)) wt=TT.wall;
      const WH=CC?+CC.h||1:1;
      if(door&&!dgHid(door)){ const fl=dgFlank(pmx,pmy,mx,my), lt=Math.min(CC?+CC.h||1:99,Math.max(WH,fl.h)), LX=fl.t&&fl.h>=WH?fpsTextures(fl.t):TT; if(lt>fh+1){ const ft=fl.t||cur.th; const LI=WLIMG[ft]; if(LI&&LI.px) faceImg(fh+1,lt,d0,LI,fh); else if((ft==='trottoir'||ft==='bitume'||ft==='ruelle')&&FAC.ready) faceFac(fh+1,lt,d0); else face(fh+1,lt,d0,LX.wall,LX.N); } }   /* linteau : la porte reste 1 × 1 */
      if(wt){ if(wt===DT.door&&DT.drel) faceDoor(fh,d0,doff,DT); else face(fh,wt===DT.door?fh+1:fh+WH,d0,wt,wt===DT.door?DT.N:N,doff); break; }
      const nfh=virt?(S.dg.h&&S.dg.h[mx+','+my]!=null?+S.dg.h[mx+','+my]:fh):dgH(mx,my), NT=fpsTextures(nf.th);
      if(nfh>fh) face(fh,nfh,d0,NT.side,NT.N);                                   /* marche qui monte */
      const NC=virt?CC:dgCeil(mx,my,nf);
      const NWI=WLIMG[nf.th]&&WLIMG[nf.th].px?WLIMG[nf.th]:null;   /* thème en image : pas la texture de repli rayée */
      if(CC&&NC&&+NC.h<+CC.h){ if(NWI) faceImg(+NC.h,+CC.h,d0,NWI,nfh); else face(+NC.h,+CC.h,d0,NT.wall,NT.N); }                /* plafond qui descend */
      if(!CC&&NC&&!cur.blk&&!V2){ if(NWI) faceImg(+NC.h,+NC.h+.6,d0,NWI,nfh); else face(+NC.h,+NC.h+.6,d0,NT.wall,NT.N); }               /* façade d'un bâtiment */
      cur=nf; fh=nfh; TT=NT; if(d0>60) break; }
  }
  /* ce qui reste : ciel (ou nuit noire sous terre) */
  FPS.ecl=null;
  const su=new Int32Array(W); for(let xx=0;xx<W;xx++){ const cX=2*xx/W-1; let a=(cam.a+Math.atan(cX*K))/(2*Math.PI); a-=Math.floor(a); su[xx]=(a*SK.w)|0; }
  if((S.weather||'')==='align'&&anySky&&!BLANK){ const ex=Math.round(.25*SK.w), ey=Math.round((1-.55*1.25)*h2); let bx=-1; for(let xx=0;xx<W;xx++){ let d=Math.abs(su[xx]-ex); if(d>SK.w/2) d=SK.w-d; if(d<=2){ bx=xx; break; } } if(bx>=0&&ey>=0&&ey<H&&DZ[ey*W+bx]===Infinity) FPS.ecl={x:bx/W,y:ey/H}; }
  for(let y=0;y<H;y++){ const sr=Math.min(SK.h-1,Math.max(0,(y/h2*SK.h)|0))*SK.w, o=y*W; for(let xx=0;xx<W;xx++){ if(DZ[o+xx]!==Infinity) continue; if(M&&anySky) M[o+xx]=1; B[o+xx]=BLANK?(y<h2?0xfff6f6f6:0xffeeeeee):anySky?SK.d[sr+su[xx]]:0xff000000; } }
  FPS.wxm=M?{M,W,H,v:(FPS.wxm&&FPS.wxm.v||0)+1}:null;
  /* bouts des murs épais (fin de mur, bords d'une porte) : petites faces dessinées avec le test de profondeur */
  { const CP=fpsWallCaps(); for(const q of CP){ const [ax,ay,bx,by]=q.s, ex=bx-ax, ey=by-ay, TX=fpsTextures(q.t), N=TX.N, hgt=q.h, CI0=WLIMG[q.t], CIF=CI0&&CI0.px?wlFit(CI0,hgt):null, CW=CIF?Math.hypot(ex,ey)/CIF.cw:0;
      for(let xx=0;xx<W;xx++){ const cX=2*xx/W-1, rdx=dx+px*cX, rdy=dy+py*cX, den=rdx*ey-rdy*ex; if(Math.abs(den)<1e-6) continue;
        const t=((ax-cam.x)*ey-(ay-cam.y)*ex)/den, u=((ax-cam.x)*rdy-(ay-cam.y)*rdx)/den; if(t<=.05||u<0||u>1) continue;
        const top=h2+(eye-hgt)*PS/t, bot=h2+eye*PS/t, yA=Math.max(0,Math.ceil(top)), yB=Math.min(H-1,Math.floor(bot)), f=lit(t)*.7*vis(cam.x+t*rdx,cam.y+t*rdy), tx=((u*.12+q.o)*N|0)&(N-1);
        for(let y=yA;y<=yB;y++){ const i2=y*W+xx; if(DZ[i2]<=t) continue; const z=eye-(y+.5-h2)*t/PS, ty=((1-(z-Math.floor(z)))*N|0)&(N-1); const CI=CIF; B[i2]=sh(CI&&CI.px?CI.px[Math.min(CI.h-1,Math.max(0,((1-z/CI.ch)*CI.h)|0))*CI.w+(((u*CW+q.o)%1)*CI.w|0)]:TX.wall[ty*N+tx],f); DZ[i2]=t; } } } }   /* bout de mur : même image, à la bonne échelle (plus de colonne étirée) */
  /* végétation en X : deux plans croisés par case, testés colonne par colonne */
  { const VV=S.dg&&S.dg.veg; if(VV){ const L2=[]; for(const k in VV){ const p=k.indexOf(','), i=+k.slice(0,p), j=+k.slice(p+1), cx=i+.5-cam.x, cy=j+.5-cam.y, dd=cx*cx+cy*cy; if(dd>900) continue; const o=vegImg(VV[k]); if(!o.px) continue; L2.push({i,j,o,key:VV[k],dd}); }
    for(const g of L2){ const kind=g.key.split('-')[1], hg=VEG_H[kind]*(g.key==='desert-arbre'?.95:1), wd=Math.min(1.45,hg*g.o.w/g.o.h), hw=wd/2/Math.SQRT2, cx=g.i+.5, cy=g.j+.5, sv=vis(cx,cy);
      const BB=g.key==='plage-arbre', vl=Math.hypot(cx-cam.x,cy-cam.y)||1, qx=-(cy-cam.y)/vl*wd/2, qy=(cx-cam.x)/vl*wd/2;   /* palmier : un seul plan face à la caméra */
      const segs=BB?[[cx+qx,cy+qy,cx-qx,cy-qy]]:[[cx-hw,cy-hw,cx+hw,cy+hw],[cx+hw,cy-hw,cx-hw,cy+hw]], IW=g.o.w, IH=g.o.h, PX=g.o.px, zb=0;
      for(const [ax,ay,bx,by] of segs){ const ex=bx-ax, ey=by-ay;
        for(let xx=0;xx<W;xx++){ const cX=2*xx/W-1, rdx=dx+px*cX, rdy=dy+py*cX, den=rdx*ey-rdy*ex; if(Math.abs(den)<1e-6) continue;
          const t=((ax-cam.x)*ey-(ay-cam.y)*ex)/den, u=((ax-cam.x)*rdy-(ay-cam.y)*rdx)/den; if(t<=.08||u<0||u>1) continue;
          const tx=Math.min(IW-1,(u*IW)|0), top=h2+(eye-(zb+hg))*PS/t, bot=h2+(eye-zb)*PS/t, yA=Math.max(0,Math.ceil(top)), yB=Math.min(H-1,Math.floor(bot)), f=lit(t)*sv, hh=bot-top, va=LON?la(cam.x+t*rdx,cam.y+t*rdy):null;
          for(let y=yA;y<=yB;y++){ const i2=y*W+xx; if(DZ[i2]<=t) continue; const c=PX[Math.min(IH-1,((y-top)/hh*IH)|0)*IW+tx]; if((c>>>24)<128) continue; B[i2]=shL(c,f,va); DZ[i2]=t; } } } } } }
  /* personnages et objets (masqués par le décor pixel par pixel) */
  /* perception : PNJ et MOB visibles jusqu'à PER × 10 m, objets jusqu'à PER × 5 m ; les aventuriers se voient toujours */
  const per=FPS.per==null?null:Math.max(1,+FPS.per), rng=t=>t.type==='player'?Infinity:per==null?Infinity:dgItem(t)?Math.max(1,per*5):Math.max(1,per*10);
  /* positions affichées : glissent vers la position réelle (déplacements du MJ vus en continu) */
  const DP=FPS.dp||(FPS.dp=new Map()); let moving=false;
  const pos=t=>{ let q=DP.get(t.id); if(!q){ q={x:t.x,y:t.y}; DP.set(t.id,q); } const ex=t.x-q.x, ey=t.y-q.y, d=Math.hypot(ex,ey);
    if(d<.5||d>CELL*8){ q.x=t.x; q.y=t.y; } else { q.x+=ex*.2; q.y+=ey*.2; moving=true; } return q; };
  const RVH=FPS.rvHide||{}, nowH=performance.now(); const L=S.tokens.filter(t=>t.id!==selfId&&!t.hidden&&!(RVH[t.id]>nowH)&&!t.inveh&&(['player','mob','npc'].includes(t.type)||(t.type==='prop'&&t.kind!=='deco'&&(t.kind!=='vehicle'||vehKey(t))))).map(t=>{ const q=pos(t); return {t,sx:q.x/CELL-cam.x,sy:q.y/CELL-cam.y}; }).map(o=>({...o,d:o.sx*o.sx+o.sy*o.sy})).map(o=>({...o,r:Math.sqrt(o.d),lim:rng(o.t)})).filter(o=>o.r<=o.lim);
  { const CL=S.dg&&S.dg.cl||{}, HK=['racines','chaine','toile','mousse','racines','mousse'], HS=['feuilles','racines','feuilles','lianes','feuilles','lianes'], HN=['chaine','lambeau','toile','chaine','lambeau','cage']; for(const k in CL){ const o=CL[k]; if(o.no||(o.t!=='crypte'&&o.t!=='solarint')) continue;   /* Naraka : rien ne pend */ const sol=o.t==='solarint', nar=o.t==='naraka', p=k.indexOf(','), i=+k.slice(0,p), j=+k.slice(p+1), hs=((i*73856093)^(j*19349663))>>>0; if(hs%100>(sol?60:38)) continue;   /* solarpunk : feuillages et lianes qui pendent */
      const t={id:'hg'+k,type:'mk',mk:'hang',hk:(sol?HS:nar?HN:HK)[(hs>>>8)%6],ch:+o.h||1,x:(i+.25+((hs>>>12)%50)/100)*CELL,y:(j+.25+((hs>>>18)%50)/100)*CELL}, sx=t.x/CELL-cam.x, sy=t.y/CELL-cam.y, d=sx*sx+sy*sy; L.push({t,sx,sy,d,r:Math.sqrt(d),lim:Infinity}); } }
  for(const k in (S.dg&&S.dg.ob||{})){ const p=k.indexOf(','), t={id:'ob'+k,type:'mk',mk:'ob',ok:S.dg.ob[k],x:(+k.slice(0,p)+.5)*CELL,y:(+k.slice(p+1)+.5)*CELL}, sx=t.x/CELL-cam.x, sy=t.y/CELL-cam.y, d=sx*sx+sy*sy; L.push({t,sx,sy,d,r:Math.sqrt(d),lim:Infinity}); }
  for(const k in (S.dg&&S.dg.scr||{})){ const p=k.indexOf(','), t={id:'scr'+k,type:'mk',mk:'scr',sk:k,x:(+k.slice(0,p)+.5)*CELL,y:(+k.slice(p+1)+.5)*CELL}, sx=t.x/CELL-cam.x, sy=t.y/CELL-cam.y, d=sx*sx+sy*sy; L.push({t,sx,sy,d,r:Math.sqrt(d),lim:Infinity}); if(S.dg.scr[k].on) FPS.fkRun=1; }
  for(const k in (S.dg&&S.dg.lum||{})){ const p=k.indexOf(','), t={id:'lum'+k,type:'mk',mk:'lum',lk:lumK(S.dg.lum[k]),lst:(S.dg.lum[k]&&S.dg.lum[k].st)||'on',x:(+k.slice(0,p)+.5)*CELL,y:(+k.slice(p+1)+.5)*CELL}, sx=t.x/CELL-cam.x, sy=t.y/CELL-cam.y, d=sx*sx+sy*sy; L.push({t,sx,sy,d,r:Math.sqrt(d),lim:Infinity}); }
  for(const k in (S.dg&&S.dg.m||{})){ const m=S.dg.m[k]; if(m.k==='down') continue; const p=k.indexOf(','), t={id:'mk'+k,type:'mk',mk:m.k,x:(+k.slice(0,p)+.5)*CELL,y:(+k.slice(p+1)+.5)*CELL}, sx=t.x/CELL-cam.x, sy=t.y/CELL-cam.y, d=sx*sx+sy*sy; L.push({t,sx,sy,d,r:Math.sqrt(d),lim:Infinity}); }
  FPS.hits=[]; FPS.lumh=[];
  const inv=1/(px*dy-dx*py);
  L.forEach(o=>{ const tX=inv*(dy*o.sx-dx*o.sy), tY=inv*(-py*o.sx+px*o.sy); if(tY<=.15) return; const img=fpsSprite(o.t); if(!img) return;
    if(!img._px) img._px=new Uint32Array(img.getContext('2d').getImageData(0,0,img.width,img.height).data.buffer.slice(0));
    let it=dgItem(o.t), sk=img._k, zb=(o.t.mk==='hang'?o.t.ch-.62:dgH(Math.floor(o.t.x/CELL),Math.floor(o.t.y/CELL))+dgSupH(Math.floor(o.t.x/CELL),Math.floor(o.t.y/CELL)))+(img._lift||0), scrX=(W/2)*(1+tX/tY), hh0=0, hh=Math.abs(PS/tY)*(sk?(o.t.mk==='lum'&&dgCeil(Math.floor(o.t.x/CELL),Math.floor(o.t.y/CELL))?.95:(img._hf||SPR_H[sk])):it?.34:.62)*(!it&&o.t.s&&o.t.type!=='mk'&&o.t.type!=='prop'?Math.min(5,Math.max(.4,+o.t.s)):1), ww=hh*img.width/img.height;
    if(it&&!sk){ const r0=FPS.rise&&FPS.rise[o.t.id], e=r0?Math.min(1,(performance.now()-r0)/1800):1, ee=1-Math.pow(1-e,3); zb+=(.3+Math.sin(performance.now()/480+(o.t.x+o.t.y)*.01)*.045)*ee; FPS.fkRun=1; }   /* butin découvert : il flotte dans les airs */
    const shk=FPS.shk&&FPS.shk.get(o.t.id), sa=shk?Math.max(0,1-(performance.now()-shk)/450):0; if(sa>0){ FPS.fkRun=1; scrX+=sa*Math.sin(performance.now()/22)*ww*.1; }   /* touché : le sprite tremble */
    const bot=h2+(eye-zb)*PS/tY, top=bot-hh, x0=Math.round(scrX-ww/2), x1=Math.round(scrX+ww/2);
    let pa=LON&&(o.t.type!=='mk'||o.t.mk==='ob')?la(o.t.x/CELL,o.t.y/CELL):null, sv=o.t.mk==='lum'&&o.t.lst==='on'?1:Math.max(vis(o.t.x/CELL,o.t.y/CELL),pa?Math.min(1,pa[0]+pa[1]+pa[2]):0); if(o.t.type!=='mk'&&sv<.45) return; if(sv<.05) sv=0;   /* décor hors perception : silhouette noire (on la voit sur le ciel) */   /* au loin, le décor se devine en noir ; MOB, PNJ et butin ne se voient pas */
    const f=sv*(o.t.mk==='tp'||o.t.mk==='lamp'||(o.t.mk==='lum'&&o.t.lst==='on')?1:HUB?Math.max(.25,hubLit(o.t.x/CELL,o.t.y/CELL)):Math.max(.35,lit(o.r))), fade=o.lim===Infinity?1:Math.min(1,(o.lim-o.r)/1.5+.15), IW=img.width, IH=img.height, PX=img._px;
    const cxp=Math.max(0,Math.min(W-1,Math.round(scrX))), cyp=Math.max(0,Math.min(H-1,Math.round(top+hh*.5)));
    if(o.t.mk==='lum'&&o.t.lst==='on'&&DZ[cyp*W+cxp]>tY) FPS.lumh.push({x:scrX/W,y:(top+hh*.2)/H,r:o.r}); if(o.t.type!=='mk'&&DZ[cyp*W+cxp]>tY) FPS.hits.push({x0:x0/W,x1:x1/W,y0:top/H,y1:bot/H,t:o.t,r:o.r});
    const yA=Math.max(0,Math.ceil(top)), yB=Math.min(H-1,Math.floor(bot));
    const STt=o.t.st||[], DK=STt.includes('eclate')?3:STt.includes('pinte')?2:STt.includes('pompette')?1:0, tN=performance.now()/1000, TRF=STt.includes('terrifie'), ENC=STt.includes('encombre'), PIT=STt.includes('piteux'), CRD=STt.includes('crado'); if(DK||TRF) FPS.fkRun=1;   /* ivre : ondule ; terrifié : tremble ; encombré : courbé ; piteux : haut violet ; crado : taches brunes */
    const JT=TRF?Math.round((Math.sin(tN*71)+Math.sin(tN*53.3))*ww*.025):0, EXT=(DK?Math.ceil(ww*.12):0)+(ENC?Math.ceil(ww*.22):0)+Math.abs(JT);
    const xA=Math.max(0,x0-EXT), xB=Math.min(W,x1+EXT);
    for(let sx=xA;sx<xB;sx++){
      for(let y=yA;y<=yB;y++){ const i=y*W+sx; if(DZ[i]<=tY) continue; if(fade<1&&((sx*7+y*13)%10)/10>=fade) continue; let vy=(y-top)/hh; if(ENC){ vy=(vy-.1)/.9; if(vy<0) continue; } const wob=(DK?Math.sin(vy*6.5+tN*(1.6+DK*.9))*.035*DK*(1-vy*.6)+Math.sin(tN*(1+DK*.4))*.02*DK*(1-vy):0)+(ENC?.2*(1-vy)*(1-vy):0), uf=(sx-JT-x0)/(x1-x0)-wob; if(uf<0||uf>=1) continue; let c=PX[Math.min(IH-1,(vy*IH)|0)*IW+Math.min(IW-1,(uf*IW)|0)]; if((c>>>24)<128) continue;
        if(PIT&&vy<.6){ const a=(1-vy/.6)*.75; c=(c&0xff000000)|(((((c>>16)&255)*(1-a)+170*a)|0)<<16)|(((((c>>8)&255)*(1-a)+40*a)|0)<<8)|((((c&255)*(1-a)+110*a)|0)); }
        if(CRD){ const n=Math.sin(uf*17.3+vy*3.1)*Math.sin(vy*23.7-uf*5.3)+Math.sin(uf*41+vy*29)*.35; if(n>.55){ c=(c&0xff000000)|(((((c>>16)&255)*.3+22*.7)|0)<<16)|(((((c>>8)&255)*.3+54*.7)|0)<<8)|((((c&255)*.3+86*.7)|0)); } }
        B[i]=shL(c,f,pa); DZ[i]=tY; } } });
  /* vitres : teinte bleutée et reflets sur ce qui est derrière */
  if(GLASS){ FPS.glassOn=1; for(let i=0;i<W*H;i++){ const g=GS[i]; if(!g||DZ[i]<GD[i]) continue; const c=B[i], a=g===2?.42:.2, ia=1-a, rr=g===2?235:175, gg=g===2?245:212, bb=g===2?255:235;
      B[i]=0xff000000|((((c>>16)&255)*ia+bb*a)<<16)|((((c>>8)&255)*ia+gg*a)<<8)|(((c&255)*ia+rr*a)|0); } }
  x.putImageData(FPS.img,0,0); fpsNames(); if(moving||FPS.mv||FPS.rot||FPS.joy||FPS.anim){ FPS.fkRun=0; fpsLater(); } else if(FPS.fkRun){ FPS.fkRun=0; clearTimeout(FPS.idleT); FPS.idleT=setTimeout(fpsLater,90); } }
/* ouverture des portes : le battant coulisse dans le mur (≈ 0,4 s) */
