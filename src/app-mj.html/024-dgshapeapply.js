



/* jetons calés au centre des cases quand le donjon est actif */


/* mon jeton : l'écho de la table (en retard) n'écrase pas ma position locale pendant que je bouge */


/* ---------- passages : escaliers et zones TP, reliés par code (destination possible sur une autre scène) ---------- */


/* ---------- sélection : ce qui est posé sur une case (végétation, lumière, passage, portes) et sa suppression ---------- */

/* support : tout le comptoir (cases voisines du même type et du même style) */





/* arrivée par une porte : on sort du côté creusé, dos à la porte */





/* case libre la plus proche de l'arrivée (personne n'arrive sur la tête d'un autre) */

/* MJ : un aventurier vient de poser le pied sur un passage */


/* ---------- Hub : salle de béton 5 × 5 sous une lampe, où les aventuriers attendent et se voient ---------- */
function hubDg(){ const c={}; for(let i=0;i<5;i++) for(let j=0;j<5;j++) c[i+','+j]='hub|i'; return {on:true,hub:true,th:'hub',c,d:{},m:{}}; }
function hubScene(){ snapshot(); const pl=S.tokens.filter(t=>t.type==='player'&&!t.inveh).map(t=>clone(t)); const n=S.scenes.filter(x=>x.dg&&x.dg.hub).length;
  S.scenes.push({id:nid(),title:!S.scenes.length?'Prologue':n?`Table ${n+1}`:'Table',content:'',bg:'',bgW:0,bgH:0,geo:null,light:true,ground:GROUND0(),drawings:[],tokens:[],order:[],dg:hubDg()}); loadScene(S.scenes.length-1);
  const spots=[[1,1],[3,1],[1,3],[3,3],[2,1],[1,2],[3,2],[2,3],[0,0],[4,0],[0,4],[4,4],[2,0],[0,2],[4,2],[2,4]];
  pl.forEach((t,k)=>{ if(tok(t.id)) return; const [i,j]=spots[k%spots.length]; t.x=(i+.5)*CELL; t.y=(j+.5)*CELL; const dx=2-i, dy=2-j; t.dir=Math.abs(dx)>=Math.abs(dy)?(dx>0?1:3):(dy>0?2:0); t.scene=true; delete t.inveh; S.tokens.push(t); if(!S.order.includes(t.id)) S.order.push(t.id); });
  if(typeof PL!=='undefined') PL.forEach(P=>{ if(P.online&&!S.tokens.some(x=>x.owner===P.pid&&x.type==='player')) placePlayer(P.pid,2.5*CELL,2.5*CELL); });   /* les aventuriers connectés s'assoient */
  closeLeft(); renderAllBoard(); renderTracker(); renderScenes(); centerOn(2.5*CELL,2.5*CELL,1.2); markDirty(); sync(); }


function hubOff(){ const H=S.hub; if(!H) return; S.hub=null; S.dg=H.dg; S.tokens=H.tokens; S.order=H.order; S.hour=H.hour; S.weather=H.weather; S.turn=H.turn??-1;
  hubPaint(); renderAllBoard(); renderTracker(); fitBoard(); toast('Retour à la scène'); markDirty(); sync(); }
function hubPaint(){ document.documentElement.classList.toggle('inhub',!!(MAP_OFF||S.hub||(S.dg&&S.dg.hub))); }

/* ---------- Table ronde du hub : on joue sans carte. Les pastilles des personnages autour de la table,
   les objets posés dessus ; on les glisse sur une pastille pour les donner (ou sur la sienne pour les prendre). ---------- */
const hubNow=()=>MAP_OFF||!!(S.dg&&S.dg.hub);
const hubIsItem=t=>(t.kind==='item'||t.item)&&!t.inbox&&!t.box;
const hubIsShop=t=>t.kind==='shop'||!!t.shop;
/* sols (test) : une texture en perspective sous la table, fondue dans le décor */
const TB_SOL={none:{lbl:'Aucun'}};   /* test du sol abandonné */
/* décors de table : un panorama (qui boucle quand on tourne) et un sol */
const TB_DECOR={noir:{lbl:'Salle noire'},vide:{lbl:'Espace vide',deco:'res/hub/decor/vide.webp',ar:2576/1104},videch:{lbl:'Espace vide',deco:'res/hub/decor/vide-chantier.webp',ar:2576/1104},plaine:{lbl:'Edenia',deco:'res/hub/decor/plaine.webp',night:'res/hub/decor/plaine-nuit.webp',ar:2576/1104},lande:{lbl:'Naraka',deco:'res/hub/decor/lande.webp',night:'res/hub/decor/lande-nuit.webp',ar:2576/1104},flamingo:{lbl:'San Flamingo',deco:'res/hub/decor/sanflamingo2.webp',night:'res/hub/decor/sanflamingo2-nuit.webp',ar:2576/1104},cite17:{lbl:'Cité 17',deco:'res/hub/decor/cite17.webp',night:'res/hub/decor/cite17-nuit.webp',ar:2576/1104},tartaros:{lbl:'Tartaros',deco:'res/hub/decor/tartaros.webp',night:'res/hub/decor/tartaros-nuit.webp',ar:2576/1104},pandemonium:{lbl:'Pandémonium',deco:'res/hub/decor/pandemonium.webp',night:'res/hub/decor/pandemonium-nuit.webp',ar:2576/1104},ocean:{lbl:'Océan',deco:'res/hub/decor/ocean.webp',night:'res/hub/decor/ocean-nuit.webp',ar:2576/1104},oblivion:{lbl:'Pinewood',deco:'res/hub/decor/oblivion.webp',night:'res/hub/decor/oblivion-nuit.webp',ar:2576/1104},verindia:{lbl:'Verindia',deco:'res/hub/decor/verindia.webp',night:'res/hub/decor/verindia-nuit.webp',ar:2576/1104},tenok:{lbl:'Ténoktiklhan',deco:'res/hub/decor/tenoktiklhan.webp',night:'res/hub/decor/tenoktiklhan-nuit.webp',ar:2000/1125},waste:{lbl:'Wastcity',deco:'res/hub/decor/wastecity.webp',night:'res/hub/decor/wastecity-nuit.webp',ar:2576/1449},cite42:{lbl:'Cité 42',deco:'res/hub/decor/cite42.webp',night:'res/hub/decor/cite42-nuit.webp',ar:2576/1449},facility:{lbl:'Facility',deco:'res/hub/decor/facility.webp',night:'res/hub/decor/facility-nuit.webp',ar:2576/1104},dungeon:{lbl:'Dungeon',deco:'res/hub/decor/dungeon.webp',night:'res/hub/decor/dungeon-nuit.webp',ar:2576/1449},starship:{lbl:'Starship',deco:'res/hub/decor/starship.webp',night:'res/hub/decor/starship-nuit.webp',ar:2576/1104},cryos:{lbl:'Cryos',deco:'res/hub/decor/cryos.webp',night:'res/hub/decor/cryos-nuit.webp',ar:2576/1449},kalde:{lbl:'Kaldemarii',deco:'res/hub/decor/kaldemarii.webp',night:'res/hub/decor/kaldemarii-nuit.webp',ar:2576/1104},foret:{lbl:'Forêt profonde',deco:'res/hub/decor/foret.webp',night:'res/hub/decor/foret-nuit.webp',ar:2576/1104},rainbow:{lbl:'Rainbow Town',deco:'res/hub/decor/rainbow.webp',night:'res/hub/decor/rainbow-nuit.webp',ar:2576/1104},bistrot:{lbl:'Bistrot Cyber',deco:'res/hub/decor/bistrot.webp',night:'res/hub/decor/bistrot-nuit.webp',ar:2576/1104},solar:{lbl:'Appartement Solar',deco:'res/hub/decor/solar.webp',night:'res/hub/decor/solar-nuit.webp',ar:2576/1104},labo:{lbl:'Labo bio',deco:'res/hub/decor/labo.webp',night:'res/hub/decor/labo-nuit.webp',ar:2576/1449}};
const HB={sig:'',drag:null,geo:null,ph:{}};
/* physique des cartons : glissement avec frottement, rebond sur le rebord, collisions entre boîtes */
const HB_FR=.02, HB_LAM=-Math.log(HB_FR);
function hubBody(t){ let b=HB.ph[t.id]; const [tx,ty]=hubItemPos(t);
  if(!b){ b=HB.ph[t.id]={x:tx,y:ty,vx:0,vy:0,tx,ty,r:.08};
    if(HB.phInit) hubLook(tx,ty);
    if(HB.phInit){ if(t.ta!=null){ const x0=Math.cos(+t.ta)*.92, y0=Math.sin(+t.ta)*.92, dx=tx-x0, dy=ty-y0; b.x=x0; b.y=y0; b.vx=dx*HB_LAM; b.vy=dy*HB_LAM; b.toss=performance.now(); }   /* lancé depuis la place du joueur vers le centre */
      else b.fall=performance.now(); } }   /* nouveau butin : il tombe du ciel */
  else if(b.tx!==tx||b.ty!==ty){ b.tx=tx; b.ty=ty; if(!b.own){ const dx=tx-b.x, dy=ty-b.y; if(Math.hypot(dx,dy)>.02){ b.vx=dx*HB_LAM; b.vy=dy*HB_LAM; } } }   /* déplacé ailleurs : il glisse jusque-là */
  return b; }
function hubPhysStep(dt){ const ids=S.tokens.filter(t=>hubIsItem(t)&&HB.ph[t.id]&&!(HB.drag&&HB.drag.id===t.id)).map(t=>t.id), B=ids.map(id=>HB.ph[id]); let act=false;
  for(const b of B){ b.x+=b.vx*dt; b.y+=b.vy*dt; const f=Math.pow(HB_FR,dt); b.vx*=f; b.vy*=f; const sp=Math.hypot(b.vx,b.vy); if(sp<.012){ b.vx=b.vy=0; } else act=true;
    const L=Math.hypot(b.x,b.y), lim=1-b.r*.4; if(L>lim){ const nx=b.x/L, ny=b.y/L, vn=b.vx*nx+b.vy*ny; b.x=nx*lim; b.y=ny*lim; if(vn>0){ b.vx-=1.55*vn*nx; b.vy-=1.55*vn*ny; } } }   /* rebord : rebond amorti */
  const SO=Object.entries(HB.shopObs||{}).filter(([id])=>{ const t=tok(id); return t&&hubIsShop(t); }).map(e=>e[1]);
  for(let it=0;it<3;it++) for(const b of B) for(const o of SO){ let dx=b.x-o.x, dy=b.y-o.y, d=Math.hypot(dx,dy); const m=b.r+o.r; if(d>=m) continue; if(d<1e-5){ dx=1; dy=0; d=1; } else { dx/=d; dy/=d; } b.x=o.x+dx*m; b.y=o.y+dy*m; act=act||(m-d)>.0015; const vn=b.vx*dx+b.vy*dy; if(vn<0){ b.vx-=1.5*vn*dx; b.vy-=1.5*vn*dy; } }   /* la caisse ne bouge pas : on la contourne */
  for(let it=0;it<3;it++) for(let i=0;i<B.length;i++) for(let j=i+1;j<B.length;j++){ const a=B[i], c=B[j]; let dx=c.x-a.x, dy=c.y-a.y, d=Math.hypot(dx,dy); const m=a.r+c.r; if(d>=m) continue;
    if(d<1e-5){ dx=Math.cos(i+j); dy=Math.sin(i+j); d=1; } else { dx/=d; dy/=d; } const o=(m-Math.min(d,m))/2; a.x-=dx*o; a.y-=dy*o; c.x+=dx*o; c.y+=dy*o; act=act||o>.0015;
    const rv=(c.vx-a.vx)*dx+(c.vy-a.vy)*dy; if(rv<0){ const k=-(1.45)*rv/2; a.vx-=k*dx; a.vy-=k*dy; c.vx+=k*dx; c.vy+=k*dy; }   /* choc : la boîte percutée part à son tour */
    if(a.own||c.own) a.own=c.own=true; }
  return act; }
function hubPhysCommit(){ let n=0; S.tokens.forEach(t=>{ const b=HB.ph[t.id]; if(!b||!b.own||!hubIsItem(t)) return; b.own=false; const x=+b.x.toFixed(3), y=+b.y.toFixed(3); b.tx=x; b.ty=y; t.hx=x; t.hy=y; n++; if(isPlayer&&!window.DGTEST) up({t:'tmove',id:t.id,hx:x,hy:y}); });
  if(n&&!isPlayer){ markDirty(); sync(); } }
function hubPhysNeed(){ const B=S.tokens.filter(t=>hubIsItem(t)&&HB.ph[t.id]&&!(HB.drag&&HB.drag.id===t.id)).map(t=>HB.ph[t.id]); if(B.some(b=>b.vx||b.vy||b.own)) return true;
  for(let i=0;i<B.length;i++) for(let j=i+1;j<B.length;j++) if(B[i].r+B[j].r-Math.hypot(B[j].x-B[i].x,B[j].y-B[i].y)>.004) return true; const SO=Object.values(HB.shopObs||{}); return B.some(b=>SO.some(o=>b.r+o.r-Math.hypot(b.x-o.x,b.y-o.y)>.004)); }
function hubToss(t,me){ if(!hubNow()||!me) return; const sa=hubSeatA(me.id); if(sa==null) return; const a=Math.random()*Math.PI*2, r=Math.random()*.22;   /* lancé vers le centre de la table */
  t.hx=+(Math.cos(a)*r+Math.cos(sa)*.08).toFixed(3); t.hy=+(Math.sin(a)*r+Math.sin(sa)*.08).toFixed(3); t.ta=+sa.toFixed(3); }
function hubPhysKick(){ if(HB.praf) return; let last=performance.now(); const step=now=>{ const dt=Math.min(.033,(now-last)/1000); last=now; const act=hubPhysStep(dt);
    if(act&&(hubNow()||board.querySelector('.hubt'))){ hubLayout(); HB.praf=requestAnimationFrame(step); } else { HB.praf=0; hubPhysCommit(); } };
  HB.praf=requestAnimationFrame(step); }
/* un aventurier n'est à la table que s'il est connecté */
const hubAway=t=>t.type==='player'&&(isPlayer?!!t.off:!(t.owner&&typeof plSeated==='function'&&plSeated(t.owner)));
/* PV à 0 : un aventurier est sonné (noir et blanc), il ne meurt qu'en dessous de 0 ; un MOB meurt à 0 */
const hubDead=t=>t.hp!=null&&(t.type==='player'?t.hp<0:t.hp<=0), hubKO=t=>t.type==='player'&&t.hp!=null&&t.hp===0;
function hubChars(){ return S.tokens.filter(t=>['player','mob','npc'].includes(t.type)&&!t.inveh&&!(isPlayer&&t.hidden)&&!hubAway(t)).sort((a,b)=>(a.type==='player'?0:1)-(b.type==='player'?0:1)); }
function hubMe(){ return isPlayer&&typeof ME!=='undefined'&&ME?S.tokens.find(t=>t.owner===ME&&t.type==='player'&&!t.inveh):null; }
/* places canoniques : la 1re en bas, puis dans le sens horaire ; chaque joueur voit la table tournée, sa place devant lui */
function hubSeatA(id){ const L=hubChars(), k=L.findIndex(t=>t.id===id); return k<0?null:Math.PI/2+2*Math.PI*k/L.length; }
function hubRot(){ const me=hubMe(), a=me&&hubSeatA(me.id); return a==null?0:Math.PI/2-a; }
function hubItemPos(t){ if(t.hx!=null&&t.hy!=null) return [+t.hx,+t.hy]; const h=hashStr(String(t.id)), a=(h%360)*Math.PI/180, r=.15+((h>>9)%45)/100; return [Math.cos(a)*r,Math.sin(a)*r]; }
const hubRotP=(x,y,r)=>[x*Math.cos(r)-y*Math.sin(r),x*Math.sin(r)+y*Math.cos(r)];
/* vue 3D isométrique : la table est vue de biais (K = aplatissement), on tourne autour (HB.yaw) au doigt ou aux flèches */
const HBK=.4, HB_SEAT=1.13, HB_ITEM=.84;
HB.yaw=null; HB.vel=0; HB.keys=0;
/* lumières par décor (positions en % de l'image) : fl = halo + reflet d'objectif, ne = néon qui grésille, gl = lueur, st = étoiles, fy = lucioles, fsh = éclairs */
const TB_FX={
  plaine:[{t:'fl',x:52,y:24,r:.34,c:'#bfe1ff'},{t:'fl',x:70,y:30,r:.22,c:'#ffd7a0',d:-2},{t:'st',n:18,y0:0,y1:22}],
  lande:[{t:'fl',x:36,y:20,r:.3,c:'#cfe6ff'},{t:'gl',x:47,y:31,r:.1,c:'#cfe6ff'},{t:'ne',x:68,y:28,r:.03,c:'#ffb347'},{t:'ne',x:70,y:38,r:.025,c:'#ffb347',d:-1.3},{t:'ne',x:66,y:44,r:.02,c:'#ffb347',d:-2.1},{t:'st',n:26,y0:0,y1:25}],
  flamingo:[{t:'fl',x:48,y:38,r:.34,c:'#ffd29a'},{t:'gl',x:35,y:51,r:.05,c:'#fff1b0',p:3},{t:'gl',x:63,y:51,r:.05,c:'#fff1b0',p:3.4,d:-1}],
  cite17:[{t:'fl',x:73,y:7,r:.3,c:'#fff4d8'},{t:'ne',x:43,y:36,r:.1,c:'#59f2ff'},{t:'ne',x:46,y:11,r:.08,c:'#b28cff',d:-.8},{t:'ne',x:55,y:28,r:.07,c:'#ff7ad9',d:-1.6},{t:'ne',x:18,y:38,r:.05,c:'#ff6ad5',d:-2.2},{t:'ne',x:34,y:57,r:.04,c:'#ff9a3c',d:-.4},{t:'ne',x:54,y:65,r:.05,c:'#fff07a',d:-1.1},{t:'ne',x:87,y:30,r:.06,c:'#ff8a3c',d:-2.6}],
  tartaros:[{t:'fl',x:36.5,y:49,r:.3,c:'#ffd27a'},{t:'ne',x:73,y:40,r:.06,c:'#59f2ff'},{t:'ne',x:79,y:35,r:.05,c:'#ff7ad9',d:-1.2},{t:'ne',x:84,y:48,r:.05,c:'#59f2ff',d:-2}],
  pandemonium:[{t:'ne',x:36.7,y:61.1,r:0.131,c:'#59b2ff',d:-0.0},{t:'ne',x:31.2,y:58.1,r:0.109,c:'#8658f4',d:-0.4},{t:'ne',x:61.2,y:50.8,r:0.099,c:'#6e54e6',d:-0.7},{t:'ne',x:70.4,y:63.9,r:0.085,c:'#5ec6ff',d:-1.1},{t:'ne',x:74.2,y:66.9,r:0.066,c:'#a663ff',d:-1.5},{t:'ne',x:26.5,y:55.5,r:0.064,c:'#5accff',d:-1.9},{t:'ne',x:75.5,y:45.9,r:0.053,c:'#59c5fe',d:-2.2},{t:'ne',x:61.4,y:68.5,r:0.048,c:'#ff4a5a',d:-2.6},{t:'ne',x:85.7,y:45.3,r:0.046,c:'#ff4a6d',d:-3.0},{t:'ne',x:86.0,y:50.7,r:0.045,c:'#ff4a6a',d:-0.3},{t:'ne',x:90.3,y:58.4,r:0.042,c:'#ff4a66',d:-0.7},{t:'ne',x:32.5,y:46.1,r:0.042,c:'#9358f8',d:-1.1},{t:'gl',x:91,y:33,r:.12,c:'#d35cff'}],
  ocean:[{t:'gl',x:72.8,y:32.9,r:.022,c:'#e2c4ff',p:2.5},{t:'gl',x:76.3,y:32.9,r:.022,c:'#e2c4ff',p:2.5},{t:'fsh',x:70},{t:'st',n:6,y0:0,y1:15}],
  cryos:[{t:'gl',x:33,y:5,r:.25,c:'#4dff9a',p:7},{t:'gl',x:60,y:10,r:.22,c:'#b56bff',p:8,d:-3},{t:'ne',x:73,y:30,r:.08,c:'#ff6ad5'},{t:'ne',x:79,y:22,r:.07,c:'#59f2ff',d:-1.3},{t:'ne',x:69,y:36,r:.05,c:'#59f2ff',d:-2},{t:'ne',x:21,y:24,r:.012,c:'#ff3b3b',p:4},{t:'st',n:24,y0:0,y1:30}],
  starship:[{t:'gl',x:59.5,y:60,r:.06,c:'#b8ffe8',p:4},{t:'ne',x:40,y:26,r:.04,c:'#8affd8',d:-1},{t:'ne',x:23.5,y:41,r:.05,c:'#6fd8ff',d:-2},{t:'gl',x:36,y:43,r:.035,c:'#8affd8',p:3.5,d:-.5},{t:'ne',x:2.5,y:51,r:.02,c:'#ff4a4a',p:5},{t:'ne',x:91.5,y:17,r:.015,c:'#ff4a4a',p:5,d:-2.5},{t:'gl',x:85,y:72,r:.05,c:'#4fb8ff',p:6}],
  dungeon:[{t:'gl',x:34,y:41,r:.03,c:'#7dff9a',p:2.2},{t:'gl',x:66,y:36,r:.03,c:'#7dff9a',p:2.6,d:-1},{t:'gl',x:30,y:29,r:.04,c:'#9fe8ff',p:3.4},{t:'gl',x:75,y:23,r:.04,c:'#9fe8ff',p:3.8,d:-1.5},{t:'gl',x:22.5,y:14,r:.03,c:'#7dff9a',p:2.4,d:-.6},{t:'gl',x:63,y:52,r:.03,c:'#7dff9a',p:2.8,d:-2},{t:'fy',n:8,c:'#9fe8ff'}],
  facility:[{t:'ne',x:42.5,y:28,r:.05,c:'#d77bff'},{t:'ne',x:39,y:27,r:.03,c:'#ff7ad9',d:-1},{t:'ne',x:57.5,y:47,r:.03,c:'#5affc8',d:-2},{t:'ne',x:66.5,y:58,r:.03,c:'#ff5a9a',d:-.6},{t:'ne',x:58,y:59,r:.03,c:'#ff7ad9',d:-1.7},{t:'ne',x:92.5,y:50,r:.03,c:'#5affc8',d:-2.4},{t:'gl',x:39,y:69,r:.05,c:'#d8ff8a',p:3},{t:'ne',x:91,y:38,r:.04,c:'#ffd23a',p:5}],
  cite42:[{t:'fl',x:78,y:21,r:.3,c:'#ffffff'},{t:'ne',x:22,y:37,r:.03,c:'#4fc8ff'},{t:'ne',x:31,y:30,r:.03,c:'#4fc8ff',d:-1.2},{t:'ne',x:33,y:58,r:.03,c:'#ff4a4a',p:5},{t:'ne',x:74,y:55,r:.03,c:'#ff4a4a',p:5,d:-2}],
  waste:[{t:'fl',x:64,y:4,r:.34,c:'#ffd9a0'}],
  tenok:[{t:'gl',x:11,y:40,r:.09,c:'#4ff0e0',p:4},{t:'gl',x:11,y:62,r:.07,c:'#4ff0e0',p:5,d:-1.5},{t:'gl',x:35,y:55,r:.06,c:'#4ff0e0',p:4.5,d:-2.5},{t:'st',n:24,y0:0,y1:40}],
  verindia:[{t:'fl',x:52,y:12,r:.22,c:'#fff6d8'},{t:'fy',n:10,c:'#d8ffb0'}],
  oblivion:[{t:'fl',x:56,y:22,r:.22,c:'#e4c8ff'},{t:'gl',x:3,y:58,r:.08,c:'#4fd2ff'},{t:'gl',x:8,y:63,r:.06,c:'#4fd2ff',d:-1},{t:'gl',x:88,y:30,r:.08,c:'#5aa8ff',d:-2},{t:'gl',x:90,y:58,r:.07,c:'#7dff9a',d:-1.5},{t:'gl',x:16,y:45,r:.06,c:'#c08cff',d:-.5},{t:'fy',n:16,c:'#b8ff9a'},{t:'st',n:20,y0:0,y1:30}]
};
function hubFxHTML(k){ const L=TB_FX[k]; if(!L) return ''; const r=rnd(hashStr(k)); let h='';
  L.forEach(f=>{ const st=`--c:${f.c||'#fff'};--d:${f.d||0}s;${f.p?`--p:${f.p}s;`:''}`;
    if(f.t==='st') for(let i=0;i<f.n;i++) h+=`<i class="st" style="left:${(r()*100).toFixed(1)}%;top:${(f.y0+r()*(f.y1-f.y0)).toFixed(1)}%;--d:-${(r()*3).toFixed(2)}s;--p:${(1.8+r()*2.4).toFixed(2)}s"></i>`;
    else if(f.t==='fy') for(let i=0;i<f.n;i++) h+=`<i class="fy" style="--c:${f.c};left:${(5+r()*90).toFixed(1)}%;top:${(45+r()*40).toFixed(1)}%;--d:-${(r()*7).toFixed(2)}s;--p:${(5+r()*5).toFixed(2)}s;--fx:${((r()-.5)*90).toFixed(0)}px;--fyy:${(-20-r()*50).toFixed(0)}px"></i>`;
    else if(f.t==='fsh') h+=`<i class="fsh" style="--x:${f.x}%"></i>`;
    else if(f.t==='fl'){ const fi=h.length; h+=`<i class="fl" data-f="${fi}" data-x="${f.x}" data-y="${f.y}" style="${st}left:${f.x}%;top:${f.y}%;width:${(f.r*100).toFixed(1)}%"><b class="ry"></b></i><i class="sk" data-of="${fi}" style="--c:${f.c}"></i>`;
      [[.35,.05,.5],[.62,.09,.35],[1.15,.05,.45],[1.35,.12,.3],[1.7,.07,.4]].forEach(([t,g,a])=>{ h+=`<i class="gh" data-of="${fi}" data-t="${t}" data-g="${g}" style="--c:${f.c};--a:${a}"></i>`; }); }   /* reflet d'objectif : étoile, traînée et bulles alignées vers le centre */
    else h+=`<i class="${f.t}" style="${st}left:${f.x}%;top:${f.y}%;width:${(f.r*100).toFixed(1)}%"></i>`; });
  return h; }
/* le décor d'une table : toujours la version à jour du catalogue */
/* fonds importés : la table ne garde qu'une référence (p_…), l'image vit une seule fois dans S.decos (MJ) ou dans le cache du joueur */
