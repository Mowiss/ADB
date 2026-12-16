function doorP(k,o){ FPS.dst=FPS.dst||{}; const now=performance.now(); let a=FPS.dst[k]; const open=!!o.open;
  if(!a){ a=FPS.dst[k]={open,t0:0}; } if(a.open!==open){ a.open=open; a.t0=now; }
  const e=Math.min(1,(now-a.t0)/420); if(e<1) FPS.fkRun=1; const q=e<.5?2*e*e:1-Math.pow(-2*e+2,2)/2; return open?q:1-q; }
function fpsLater(){ if(!FPS.raf) FPS.raf=requestAnimationFrame(()=>{ FPS.raf=0; fpsDraw(); }); }
function fpsDraw(){ if(!FPS.el||FPS.el.hidden||!FPS.cam) return; { const now=performance.now(), dt=Math.min(.05,(now-(FPS.tk||now))/1000); FPS.tk=now; if(fpsTick(dt)) FPS.fkRun=1; else FPS.tk=0; }
  if(document.documentElement.classList.contains('fps2d')){ if(FPS.fkRun&&FPS.joy){ FPS.fkRun=0; fpsLater(); } return; }   /* vue 2D : on ne calcule pas la 3D */ const cv=FPS.el.querySelector('canvas'), r=cv.getBoundingClientRect(); if(!r.width) return;
  const Q=FPS.q||(FPS.q=1), W=Math.max(200,Math.round(Math.min(640,r.width*.85)*Q))   /* plus fin qu'avant (largeur ×0,85 au lieu de ×0,5) ; la qualité s'adapte */, H=Math.round(W*r.height/r.width); if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; FPS.img=null; }
  let cam=FPS.cam; const A=FPS.anim; if(A){ const k=Math.min(1,(performance.now()-A.t0)/A.dur), e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    cam={x:A.f.x+(A.to.x-A.f.x)*e,y:A.f.y+(A.to.y-A.f.y)*e,a:A.f.a+(A.to.a-A.f.a)*e,z:(A.f.z||0)+((A.to.z||0)-(A.f.z||0))*e}; if(k<1) fpsLater(); else { FPS.anim=null; FPS.cam=A.to; if(FPS.queue){ const q=FPS.queue; FPS.queue=null; fpsAct(q); } } }
  const spec=fpsSpectating(); FPS.el.classList.toggle('spec',spec);
  if(spec){ const a=fightCur(), q=a&&FPS.dp&&FPS.dp.get(a.id), ax=a?(q?q.x:a.x)/CELL:cam.x, ay=a?(q?q.y:a.y)/CELL:cam.y;
    const tgt=(Math.hypot(ax-cam.x,ay-cam.y)>.3)?Math.atan2(ax-cam.x,-(ay-cam.y)):cam.a; if(FPS.specA==null) FPS.specA=cam.a;
    let dd=tgt-FPS.specA; dd=Math.atan2(Math.sin(dd),Math.cos(dd)); FPS.specA+=dd*.1; if(Math.abs(dd)>.003) fpsLater(); cam={...cam,a:FPS.specA}; }
  else if(FPS.specA!=null&&!FPS.anim){ let f=FPS.specA, t=FPS.cam.a; f=t+Math.atan2(Math.sin(f-t),Math.cos(f-t)); FPS.specA=null; FPS.anim={f:{...FPS.cam,a:f},to:{...FPS.cam},t0:performance.now(),dur:450}; cam={...cam,a:f}; fpsLater(); }
  FPS.lastCam=cam; { const t0=performance.now(); FRC={at:new Map(),cl:new Map()}; try{ fpsRender(cv,cam,FPS.self); } finally{ FRC=null; } const ms=performance.now()-t0; FPS.rt=FPS.rt==null?ms:FPS.rt*.8+ms*.2;   /* résolution adaptative : l'appareil lent calcule moins de pixels */
    const nowA=performance.now(); if(!FPS.qT||nowA-FPS.qT>600){ FPS.qT=nowA; if(FPS.rt>30&&FPS.q>.55){ FPS.q=Math.max(.55,Math.round((FPS.q-.1)*20)/20); } else if(FPS.rt<18&&FPS.q<1){ FPS.q=Math.min(1,Math.round((FPS.q+.05)*20)/20); } } }
  fpsWeather(); fpsFx();
  const cp=FPS.el.querySelector('.fps-cmp'); if(cp){ const d=(((Math.round(FPS.cam.a/(Math.PI/2))%4)+4)%4); cp.textContent=['Nord','Est','Sud','Ouest'][d]; } }
/* déplacements : avancer, reculer, pas de côté, quart de tour */
function fpsAct(k){ if(!FPS.cam) return; if(fpsSpectating()){ toast('Ce n\'est pas votre tour'); return; } if(FPS.anim){ FPS.queue=k; return; } const c=FPS.cam, d=(((Math.round(c.a/(Math.PI/2))%4)+4)%4), V4=[[0,-1],[1,0],[0,1],[-1,0]];
  if(c.z==null) c.z=dgH(Math.floor(c.x),Math.floor(c.y)); let to={...c};
  if(k==='tl'||k==='tr'){ to.a=c.a+(k==='tl'?-1:1)*Math.PI/2; }
  else { const m={fw:d,bk:(d+2)%4,sl:(d+3)%4,sr:(d+1)%4}[k]; const [ax,ay]=V4[m], ni=Math.floor(c.x)+ax, nj=Math.floor(c.y)+ay;
    const ci=Math.floor(c.x), cj=Math.floor(c.y), o=dgDoor(ci,cj,ni,nj);
    if(dgH(ni,nj)-dgH(ci,cj)>.5001){ fpsBump(); toast('Trop haut pour grimper'); return; }
    const me=FPS.mode==='play'&&S.tokens.find(t=>t.id===FPS.self);
    if(me&&S.dexLock&&me.dxa&&me.dxm!=null&&!dexReach(me.dxa,me.dxm).has(ni+','+nj)){ fpsBump(); toast('Hors de votre zone de déplacement (DEX)'); return; }
    if(!dgPass(ci,cj,ni,nj)||((FPS.mode==='play'||FPS.sim)&&S.tokens.some(t=>t.id!==FPS.self&&!t.inveh&&!t.hidden&&!dgDead(t)&&!dgDown(t)&&['player','mob','npc'].includes(t.type)&&Math.floor(t.x/CELL)===ni&&Math.floor(t.y/CELL)===nj))){ fpsBump(); return; }
    to.x=ni+.5; to.y=nj+.5; to.z=dgH(ni,nj); }
  FPS.anim={f:{...c},to,t0:performance.now(),dur:k==='tl'||k==='tr'?190:230}; fpsLater(); fpsStep(k==='tl'||k==='tr');
  if(FPS.mode!=='play'&&k!=='tl'&&k!=='tr') setTimeout(()=>fpsPrevArrive(to),260);
  if(FPS.mode==='play'){ const nd=(((Math.round(to.a/(Math.PI/2))%4)+4)%4); up({t:'dmove',x:to.x*CELL,y:to.y*CELL,dir:nd}); if(window.DGTEST&&k!=='tl'&&k!=='tr') dgTestMove(to.x*CELL,to.y*CELL,nd); else if(window.DGTEST){ const me=S.tokens.find(t=>t.id===FPS.self); if(me) me.dir=nd; } } }
/* point de la carte 2D sous le doigt dans la vue 3D : sol, pied du mur ou personnage visé */
function fpsWorldAt(cx,cy){ if(!FPS.el||FPS.el.hidden||!FPS.lastCam||!FPS.dz) return null; const cv=FPS.el.querySelector('canvas'), r=cv.getBoundingClientRect();
  if(cx<r.left||cx>r.right||cy<r.top||cy>r.bottom) return null;
  for(const b of FPS.el.querySelectorAll('.fps-pad,.fps-joy,.fps-x,.fps-cmp,.fps-lvl')){ const q=b.getBoundingClientRect(); if(cx>=q.left&&cx<=q.right&&cy>=q.top&&cy<=q.bottom) return null; }
  const u=(cx-r.left)/r.width, v=(cy-r.top)/r.height, h=(FPS.hits||[]).filter(o=>u>=o.x0&&u<=o.x1&&v>=o.y0&&v<=o.y1).sort((a,b)=>a.r-b.r)[0];
  if(h) return [h.t.x,h.t.y];
  const cam=FPS.lastCam, W=cv.width, H=cv.height, col=Math.max(0,Math.min(W-1,Math.floor(u*W))), row=Math.max(0,Math.min(H-1,Math.floor(v*H))), cX=2*col/W-1, K=FPS.K||.72;
  const rdx=Math.sin(cam.a)+Math.cos(cam.a)*K*cX, rdy=-Math.cos(cam.a)+Math.sin(cam.a)*K*cX, dz=FPS.dz[row*W+col]; if(!isFinite(dz)||dz>40) return null; const d=Math.max(.05,dz-.05);
  return [(cam.x+d*rdx)*CELL,(cam.y+d*rdy)*CELL]; }
/* ouvrir / fermer la porte d'en face */
function fpsFacing(){ const c=FPS.cam, d=(((Math.round(c.a/(Math.PI/2))%4)+4)%4), V4=[[0,-1],[1,0],[0,1],[-1,0]], i=Math.floor(c.x), j=Math.floor(c.y); return [i,j,i+V4[d][0],j+V4[d][1]]; }
function fpsDoor(){ if(!FPS.cam||FPS.anim) return false; const [i,j,ni,nj]=fpsFacing(), o=dgDoor(i,j,ni,nj);
  if(!o||dgHid(o)){ const ek=dgEK(i,j,ni,nj), sk=ek+'|'+swSide(ek,i,j); if(S.dg&&S.dg.sw&&S.dg.sw[sk]){ if(FPS.mode==='play'&&!window.DGTEST) up({t:'dsw',k:sk}); else swToggle(sk); toast('Clic !'); return true; } fpsBump(); return false; }
  if(o.lk){ fpsBump(); toast('🔒 Porte verrouillée'); return true; }
  if(!o.open&&dgDoorBlind(dgEK(i,j,ni,nj))){ fpsBump(); toast('La porte ne s\'ouvre pas'); return true; }   /* rien derrière (mur, bloc de pierre) : elle reste fermée */
  if(FPS.mode==='play'){ o.open=!o.open; if(o.open&&window.DGTEST) dgAutoClose(dgEK(i,j,ni,nj)); fpsLater(); up({t:'ddoor',x:(i+.5)*CELL,y:(j+.5)*CELL,nx:(ni+.5)*CELL,ny:(nj+.5)*CELL}); } else dgToggleDoor(dgEK(i,j,ni,nj)); return true; }
/* toucher l'écran : ramasser l'objet visé (à portée de main) ou manœuvrer la porte */
function fpsTap(e,cv){ const r=cv.getBoundingClientRect(), u=(e.clientX-r.left)/r.width, v=(e.clientY-r.top)/r.height;
  const h=(FPS.hits||[]).filter(o=>u>=o.x0&&u<=o.x1&&v>=o.y0&&v<=o.y1).sort((a,b)=>a.r-b.r)[0];
  if(h&&FPS.mode==='play'&&S.atkOn&&atkTarget(tok(h.t.id))&&atkAsk(h.t.id)) return;
  if(h&&FPS.mode==='play'&&(dgItem(h.t)||h.t.shop)){ if(h.r>1.6){ toast('Trop loin, approchez-vous'); return; } openAsk(h.t.id,[r.left+(h.x0+h.x1)/2*r.width,r.top+h.y0*r.height]); return; }
  if(h&&FPS.mode==='prev'&&tok(h.t.id)){ const t=tok(h.t.id);
    if(t.inbox||dgItem(t)||t.shop){ if(FPS.sim&&h.r>1.6){ toast('Trop loin, approchez-vous'); return; } prevAsk(t,[r.left+(h.x0+h.x1)/2*r.width,r.top+h.y0*r.height]); return; }
    return; }
  if(!h) fpsDoor(); }
/* aperçu du MJ : mêmes bulles que le joueur (Ouvrir ? / Prendre), sans rien modifier sur la table */
function prevAtk(t){ let w=$('atksheet'); if(!w){ w=document.createElement('div'); w.id='atksheet'; document.body.appendChild(w); }
  w.innerHTML=`<span class="as-f">${faceHTML(t,'sm')}</span><b>${esc(t.name||(t.kind==='bomb'?'Baril':'Cible'))}</b><button type="button" class="as-go">${IB('sword',1.8)}Attaquer</button><button type="button" class="as-x" title="Fermer">${IB('x',2)}</button>`; w.hidden=false;
  w.querySelector('.as-x').onclick=()=>{ w.hidden=true; };
  w.querySelector('.as-go').onclick=()=>{ w.hidden=true; const n=3, th=8, R=Array.from({length:n},()=>1+Math.floor(Math.random()*10)), ok=R.filter(r=>r>=th).length;
    if(!S.fight) fightBanner(); toast(`Aperçu : attaque de test sur ${t.name||'la cible'} · ${R.join(' ')} → ${ok?ok+' succès':'échec'}${S.atkOn?'':' (option des combats joueurs désactivée)'}`); }; }
function prevAsk(t,at){ if(t.shop&&typeof shopDlg==='function'){ shopDlg(t.id); return; } let a=$('prevask'); if(!a){ a=document.createElement('div'); a.id='prevask'; document.body.appendChild(a); }
  a.style.left=at[0]+'px'; a.style.top=(at[1]-8)+'px'; const nm=t.name||'Objet';
  a.innerHTML=t.inbox?`<button type="button" class="oa-go">${IB('chest',1.8)}Ouvrir ?</button><button type="button" class="oa-x" title="Laisser fermé">${IB('x',2)}</button>`
    :`<b class="oa-n">${esc(nm)}</b><button type="button" class="oa-go">${IB('o_backpack',1.8)}Prendre</button><button type="button" class="oa-x" title="Laisser">${IB('x',2)}</button>`; a.hidden=false;
  a.querySelector('.oa-go').onclick=()=>{ a.hidden=true; toast(t.inbox?`Aperçu : le contenant révèle « ${nm} »`:`Aperçu : « ${nm} » irait dans le sac du joueur`); };
  a.querySelector('.oa-x').onclick=()=>{ a.hidden=true; }; clearTimeout(prevAsk.T); prevAsk.T=setTimeout(()=>{ a.hidden=true; },6000); }
/* position à l'écran d'un jeton vu en 3D (bulle « Prendre / Ouvrir », manque de place) */
/* effets actifs (brûlure, saignement, maladie…) : les mêmes animations que sur la carte, posées sur le sprite en 3D */
/* contenant ouvert en 3D : il éclate en morceaux à sa place, l'objet sort du sol et monte flotter */
function fpsBurst(id,ct){ (FPS.rise=FPS.rise||{})[id]=performance.now(); const PAL={tech:['#5b6670','#8a96a0','#2fd4e8','#3a434b'],jarre:['#b4602e','#d9824a','#7a3a1a','#e8a46a'],coffre:['#7a4a22','#a8743c','#d4a24a','#4a2c12']}[ct]||['#8a5a2c','#b5803e','#d9a65a','#5a3818'];
  let h=''; for(let i=0;i<22;i++){ const a=Math.random()*Math.PI*2, d=.5+Math.random()*.9, sz=.05+Math.random()*.08; h+=`<i style="--x:${(Math.cos(a)*d).toFixed(2)};--y:${(-.3-Math.random()*.5).toFixed(2)};--g:${(.35+Math.random()*.3).toFixed(2)};--r:${(Math.random()*720-360).toFixed(0)}deg;--w:${sz.toFixed(3)};--h:${(sz*(.5+Math.random())).toFixed(3)};background:${PAL[i%PAL.length]};animation-delay:${(Math.random()*.05).toFixed(2)}s"></i>`; }
  (FPS.bursts=FPS.bursts||[]).push({id,h,t:performance.now()}); FPS.sprites&&FPS.sprites.clear(); fpsLater(); }
function fpsFx(){ if(!FPS.el||typeof stHTML!=='function') return; let box=FPS.el.querySelector('.fps-fx'); if(!box){ box=document.createElement('div'); box.className='fps-fx'; FPS.el.insertBefore(box,FPS.el.querySelector('.fps-hands')); }
  const cv=FPS.el.querySelector('canvas'), r=cv.getBoundingClientRect(), b=FPS.el.getBoundingClientRect(), seen=new Set();
  FPS.bursts=(FPS.bursts||[]).filter(B=>performance.now()-B.t<1200); FPS.bursts.forEach(B=>{ const h=(FPS.hits||[]).find(o=>o.t.id===B.id); if(!h) return; const id='b'+B.id+B.t; seen.add(id);
    let el=box.querySelector(`[data-fid="${id}"]`); if(!el){ el=document.createElement('div'); el.className='fxburst'; el.dataset.fid=id; el.innerHTML=B.h; box.appendChild(el); }
    const ph=(h.y1-h.y0)*r.height; el.style.left=(r.left-b.left+(h.x0+h.x1)/2*r.width)+'px'; el.style.top=(r.top-b.top+h.y1*r.height)+'px'; el.style.setProperty('--u',Math.max(20,ph*1.6)+'px'); FPS.fkRun=1; });
  (FPS.hits||[]).forEach(h=>{ const t=tok(h.t.id); if(!t||!dgItem(t)||t.box||t.inbox||h.r>2.6) return; const id='h'+t.id; seen.add(id);   /* halo du butin : seulement quand on s'approche */
    let el=box.querySelector(`[data-fid="${id}"]`); if(!el){ el=document.createElement('div'); el.className='ihalo'; el.dataset.fid=id; el.innerHTML='<i></i><b></b>'; box.prepend(el); }
    const ph=(h.y1-h.y0)*r.height, sz=Math.min(260,Math.max(40,ph*2.4)); el.style.left=(r.left-b.left+(h.x0+h.x1)/2*r.width)+'px'; el.style.top=(r.top-b.top+(h.y0+h.y1)/2*r.height)+'px'; el.style.width=el.style.height=sz+'px'; el.style.opacity=(.85*Math.max(0,Math.min(1,(2.6-h.r)/1.2))).toFixed(2); });
  (FPS.hits||[]).forEach(h=>{ const t=tok(h.t.id); if(!t||!ALIVE(t)||dgDead(t)||dgDown(t)) return; const L=effSt(t); if(!L.length) return; seen.add(t.id);
    let el=box.querySelector(`[data-fid="${t.id}"]`); const sig=L.slice().sort().join(',');
    if(!el){ el=document.createElement('div'); el.className='tk fx3'; el.dataset.fid=t.id; box.appendChild(el); }
    if(el.dataset.sig!==sig){ el.dataset.sig=sig; el.innerHTML=stHTML(t); }
    const ph=(h.y1-h.y0)*r.height; el.style.left=(r.left-b.left+(h.x0+h.x1)/2*r.width)+'px'; el.style.top=(r.top-b.top+(h.y0+(h.y1-h.y0)*.58)*r.height)+'px'; el.style.setProperty('--s',(ph*.62/72).toFixed(3)); el.style.zIndex=Math.round(1000-h.r*10); });
  box.querySelectorAll('[data-fid]').forEach(el=>{ if(!seen.has(el.dataset.fid)) el.remove(); }); }
/* noms des personnages en 3D : du vrai texte, net à toutes les tailles, posé au-dessus de chaque sprite */
function fpsNames(){ const el=FPS.el; if(!el) return; const cv=el.querySelector('canvas'); if(!cv) return; let L=el.querySelector('.fps-names'); if(!L){ L=document.createElement('div'); L.className='fps-names'; el.appendChild(L); }
  const r=cv.getBoundingClientRect(), R=el.getBoundingClientRect(), seen=new Set();
  (FPS.hits||[]).forEach(h=>{ const t=h.t, nm=(t.name||'').slice(0,24); if(!nm||!['player','mob','npc'].includes(t.type)) return; seen.add(String(t.id)); let n=L.querySelector(`[data-n="${t.id}"]`); if(!n){ n=document.createElement('span'); n.dataset.n=t.id; L.appendChild(n); }
    if(n.textContent!==nm) n.textContent=nm; const hp=(h.y1-h.y0)*r.height, fs=Math.max(10,Math.min(17,hp*.085));
    n.style.cssText=`left:${(r.left-R.left)+(h.x0+h.x1)/2*r.width}px;top:${(r.top-R.top)+h.y0*r.height-fs*1.9}px;font-size:${fs.toFixed(1)}px;z-index:${Math.round(1000-h.r*10)}`; });
  [...L.children].forEach(n=>{ if(!seen.has(n.dataset.n)) n.remove(); }); }
function fpsScreenOf(id,mid){ if(!FPS.el||FPS.el.hidden||!FPS.el.isConnected) return null; const h=(FPS.hits||[]).find(o=>o.t.id===id); if(!h) return null; const r=FPS.el.querySelector('canvas').getBoundingClientRect(); return [r.left+(h.x0+h.x1)/2*r.width,r.top+(mid?(h.y0+h.y1)/2:h.y0)*r.height]; }
/* fin d'un appui sur la vue 3D du joueur : toucher (objet, porte) ou glisser (se déplacer) */
function fpsRelease(e,s0){ if(!FPS.el||FPS.el.hidden) return; if(document.documentElement.classList.contains('fps2d')){ if(Math.hypot(e.clientX-s0.x,e.clientY-s0.y)<8&&!e.target.closest('.fps-joy,.fps-pad,button')){ const [wx,wy]=toWorld(e.clientX,e.clientY); atkTapWorld(wx,wy); } return; } const cv=FPS.el.querySelector('canvas'), r=cv.getBoundingClientRect();
  if(s0.x<r.left||s0.x>r.right||s0.y<r.top||s0.y>r.bottom) return;
  for(const b of FPS.el.querySelectorAll('.fps-pad,.fps-joy,.fps-x,.fps-lvl')){ const q=b.getBoundingClientRect(); if(s0.x>=q.left&&s0.x<=q.right&&s0.y>=q.top&&s0.y<=q.bottom) return; }
  const ddx=e.clientX-s0.x, ddy=e.clientY-s0.y, m=Math.max(Math.abs(ddx),Math.abs(ddy));
  FPS.dragX=null; if(m<8) fpsTap(e,cv); }
/* ---------- déplacement libre : 1 case = 1 m ; le personnage est un cercle ; on tourne au doigt, on avance / recule avec les deux boutons ---------- */
const FPSI_UP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>', FPSI_DN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
const FPS_R=.28, FPS_V=2.4, FPS_TURN=2.3;
function fpsDragTurn(x){ if(!FPS.cam||FPS.dragX==null) return; const dx=x-FPS.dragX; FPS.dragX=x; if(!dx) return; FPS.anim=null; FPS.cam.a+=dx*.0075; FPS.turned=performance.now(); fpsLater(); fpsSendMove(false); }
function fpsBlocked(ci,cj,ni,nj){ if(FPS.mode==='prev'&&(FPS.lvl||0)>0) return false;   /* caméra aérienne : passe les murs et sort des limites */
  if(!dgPass(ci,cj,ni,nj)) return true;
  const me=FPS.mode==='play'&&S.tokens.find(t=>t.id===FPS.self); if(me&&S.dexLock&&me.dxa&&me.dxm!=null&&!dexReach(me.dxa,me.dxm).has(ni+','+nj)){ if(!FPS.dexMsg||performance.now()-FPS.dexMsg>1500){ FPS.dexMsg=performance.now(); toast('Hors de votre zone de déplacement (DEX)'); } return true; } return false; }
function fpsMoveBy(dist,side){ const c=FPS.cam; if(!c||(!dist&&!side)) return; side=side||0; if(fpsSpectating()){ FPS.mv=0; toast('Ce n\'est pas votre tour'); return; }
  const R=FPS_R+WALL_HW, x0=c.x, y0=c.y, ci=Math.floor(x0), cj=Math.floor(y0); let x=x0+Math.sin(c.a)*dist+Math.cos(c.a)*side, y=y0-Math.cos(c.a)*dist+Math.sin(c.a)*side;
  if(x-R<ci&&fpsBlocked(ci,cj,ci-1,cj)) x=Math.max(x,ci+R); if(x+R>ci+1&&fpsBlocked(ci,cj,ci+1,cj)) x=Math.min(x,ci+1-R);
  const ci2=Math.floor(x); if(y-R<cj&&fpsBlocked(ci2,cj,ci2,cj-1)) y=Math.max(y,cj+R); if(y+R>cj+1&&fpsBlocked(ci2,cj,ci2,cj+1)) y=Math.min(y,cj+1-R);
  if(Math.floor(y)!==cj&&Math.floor(x)!==ci&&fpsBlocked(ci,Math.floor(y),Math.floor(x),Math.floor(y))){ x=x0; }
  if(FPS.mode==='play'||FPS.sim){ for(const t of S.tokens){ if(t.id===FPS.self||t.inveh||t.hidden||dgDead(t)||dgDown(t)||!['player','mob','npc'].includes(t.type)) continue; const tx=t.x/CELL, ty=t.y/CELL, dn=Math.hypot(x-tx,y-ty); if(dn<.55&&dn<Math.hypot(x0-tx,y0-ty)){ x=x0; y=y0; break; } } }
  if(Math.abs(x-x0)<1e-4&&Math.abs(y-y0)<1e-4){ if(!FPS.bumped){ FPS.bumped=1; fpsBump(); } return; } FPS.bumped=0;
  const nc=Math.floor(x)!==ci||Math.floor(y)!==cj; c.x=x; c.y=y; c.z=dgAt(Math.floor(x),Math.floor(y))?dgH(Math.floor(x),Math.floor(y)):(c.z||0); FPS.lastMove=performance.now();
  FPS.walk=(FPS.walk||0)+Math.hypot(dist,side); if(FPS.walk>.9){ FPS.walk=0; fpsStep(false); }
  if(FPS.mode!=='play'&&nc&&!(FPS.lvl>0)) fpsPrevArrive(c,ci,cj);
  if(FPS.mode==='play'&&nc&&!window.DGTEST){ const m=dgPassAt(ci,cj,Math.floor(x),Math.floor(y)); if(m&&m.to) fpsFade(m.k); }
  fpsSendMove(nc); }
/* passage : fondu blanc (zone TP, escalier qui monte), fondu noir (escalier qui descend, panneau) */
function fpsFade(k){ if(!FPS.el) return; let f=FPS.el.querySelector('.fps-fade'); if(!f){ f=document.createElement('div'); f.className='fps-fade'; FPS.el.appendChild(f); }
  f.style.background=k==='tp'||k==='up'?'#fff':'#000'; f.classList.add('on'); FPS.fading=1; FPS.mv=0; FPS.joy=null; clearTimeout(FPS.fadeT); FPS.fadeT=setTimeout(fpsUnfade,2500); }
function fpsUnfade(){ clearTimeout(FPS.fadeT); FPS.fading=0; const f=FPS.el&&FPS.el.querySelector('.fps-fade'); if(f) setTimeout(()=>f.classList.remove('on'),60); }
function fpsSendMove(force){ if(FPS.mode!=='play'||!FPS.cam) return; const now=performance.now(); if(!force&&FPS.sent&&now-FPS.sent<90){ clearTimeout(FPS.sendT); FPS.sendT=setTimeout(()=>fpsSendMove(true),95); return; } FPS.sent=now;
  const c=FPS.cam, nd=(((Math.round(c.a/(Math.PI/2))%4)+4)%4), m={t:'dmove',x:Math.round(c.x*CELL),y:Math.round(c.y*CELL),dir:nd,ang:+c.a.toFixed(3)};
  up(m); if(window.DGTEST){ const me=S.tokens.find(t=>t.id===FPS.self); if(me){ me.x=m.x; me.y=m.y; me.dir=nd; me.ang=m.ang; dgTestArrive(); } } }
/* joueur : vue 2D (le plan, vu de dessus) ou 3D ; en 2D le joystick reste, et pousse dans la direction montrée */
function fpsV2d(){ try{ return localStorage.getItem('adb-v2d')==='1'; }catch(e){ return false; } }
function fpsTick(dt){ let go=false; if(FPS.joy&&document.documentElement.classList.contains('fps2d')){ const J=FPS.joy, m=Math.min(1,Math.hypot(J.x,J.y)); FPS.cam.a=Math.atan2(J.x,-J.y); fpsMoveBy(m*FPS_V*dt); const me=S.tokens.find(t=>t.id===FPS.self); if(me&&typeof tokenEl==='function'){ me.x=FPS.cam.x*CELL; me.y=FPS.cam.y*CELL; const ta=FPS.cam.a; if(FPS.vang==null) FPS.vang=me.ang!=null?me.ang:ta; let da=ta-FPS.vang; da=Math.atan2(Math.sin(da),Math.cos(da)); FPS.vang+=da*Math.min(1,dt*14); me.ang=FPS.vang; FPS.mvT=performance.now();   /* le jeton pivote en douceur vers où il va */
      me.dir=(((Math.round(ta/(Math.PI/2))%4)+4)%4); const el=document.querySelector(`.tk[data-id="${me.id}"]`); if(el){ el.style.left=me.x+'px'; el.style.top=me.y+'px'; const d=el.querySelector('.dgdir'); if(d) d.style.setProperty('--r',(FPS.vang*180/Math.PI).toFixed(1)+'deg'); else tokenEl(me); } } applyView(); return true; }   /* le jeton suit tout de suite, tourné vers où il va */ if(FPS.rot){ FPS.cam.a+=FPS.rot*FPS_TURN*dt; FPS.turned=performance.now(); fpsSendMove(false); go=true; } if(FPS.mv){ fpsMoveBy(FPS.mv*FPS_V*dt); go=true; } if(FPS.joy){ const J=FPS.joy; fpsMoveBy(-J.y*FPS_V*dt,J.x*FPS_V*.7*dt); go=true; } return go; }
/* mains du personnage selon sa race */
function fpsHands(){ if(!FPS.el) return; const im=FPS.el.querySelector('.fps-hands'); if(!im) return; const r=FPS.mode==='play'&&typeof VEHME!=='undefined'&&VEHME&&VEHME.race, src=r&&(HANDS[r]||HANDS.humain);
  if(!src){ im.hidden=true; return; } if(im.dataset.r!==r){ im.dataset.r=r; im.src=src; } im.hidden=false; }
function fpsStep(turn){ const im=FPS.el&&FPS.el.querySelector('.fps-hands'); if(im&&!im.hidden&&im.animate) im.animate(turn?[{transform:'translateX(-50%)'},{transform:'translateX(-50%) translateX(3%) rotate(.6deg)'},{transform:'translateX(-50%)'}]:[{transform:'translateX(-50%)'},{transform:'translateX(-50%) translateY(4%)'},{transform:'translateX(-50%)'}],{duration:turn?190:230,easing:'ease-in-out'}); }
function fpsBump(){ const el=FPS.el&&FPS.el.querySelector('canvas'); if(el&&el.animate) el.animate([{transform:'translateY(0)'},{transform:'translateY(4px)'},{transform:'translateY(0)'}],{duration:160}); }
function fpsBuild(host,mode){ let el=host.querySelector('.fps'); if(!el){ el=document.createElement('div'); el.className='fps';
    el.innerHTML=`<canvas></canvas><img class="fps-hands" alt="" hidden><div class="fps-cmp">Nord</div><div class="fps-joy" aria-label="Se déplacer"><i></i></div><div class="fps-pad">${['tl','fw','tr','sl','bk','sr'].map(k=>`<button type="button" data-fk="${k}" title="${{tl:'Tourner à gauche (Q)',fw:'Avancer (Z)',tr:'Tourner à droite (D)',sl:'Pas à gauche (A)',bk:'Reculer (S)',sr:'Pas à droite (E)'}[k]}">${dgI(k)}</button>`).join('')}</div>${mode==='prev'?'<button type="button" class="fps-x" title="Fermer l\'aperçu">'+IB('x',2)+'</button><button type="button" class="fps-x fps-sim" title="Vue MJ (tout voir) / vue joueur (perception, collisions)"></button><div class="fps-lvl" title="Élever la caméra"><button type="button" data-lv="1" aria-label="Monter"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg></button><b>0</b><button type="button" data-lv="-1" aria-label="Descendre"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button></div>':''}`;
    host.appendChild(el);
    /* joystick : on pousse le petit rond ; haut = avancer, bas = reculer, côtés = pas de côté */
    { const J=el.querySelector('.fps-joy'), K=J.querySelector('i'); let tid=null, pid=null;
      const set=(cx,cy)=>{ const r=J.getBoundingClientRect(), R=r.width/2, dx=cx-(r.left+R), dy=cy-(r.top+R), d=Math.hypot(dx,dy), k=d>R?R/d:1, x=dx*k, y=dy*k;
        K.style.transform=`translate(${x}px,${y}px)`; const m=Math.min(1,d/R); FPS.joy=m<.18?null:{x:x/R,y:y/R}; J.classList.add('on'); fpsLater(); };
      const end=()=>{ tid=null; pid=null; FPS.joy=null; K.style.transform=''; J.classList.remove('on'); };
      J.addEventListener('touchstart',e=>{ e.preventDefault(); e.stopPropagation(); const t=e.changedTouches[0]; tid=t.identifier; set(t.clientX,t.clientY); },{passive:false});
      J.addEventListener('touchmove',e=>{ e.preventDefault(); e.stopPropagation(); for(const t of e.changedTouches) if(t.identifier===tid) set(t.clientX,t.clientY); },{passive:false});
      const tend=e=>{ for(const t of e.changedTouches) if(t.identifier===tid){ e.preventDefault(); end(); } }; J.addEventListener('touchend',tend,{passive:false}); J.addEventListener('touchcancel',tend,{passive:false});
      J.addEventListener('pointerdown',e=>{ e.stopPropagation(); if(e.pointerType==='touch') return; e.preventDefault(); pid=e.pointerId; try{ J.setPointerCapture(pid); }catch(er){} set(e.clientX,e.clientY); });
      J.addEventListener('pointermove',e=>{ e.stopPropagation(); if(e.pointerId===pid) set(e.clientX,e.clientY); }); J.addEventListener('pointerup',e=>{ e.stopPropagation(); if(e.pointerId===pid) end(); }); J.addEventListener('pointercancel',e=>{ e.stopPropagation(); if(e.pointerId===pid) end(); });
      J.addEventListener('contextmenu',e=>e.preventDefault()); }
    el.querySelectorAll('[data-fk]').forEach(b=>b.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); fpsAct(b.dataset.fk); }));
    const cv=el.querySelector('canvas'); let sw=null;
    if(mode==='prev') cv.addEventListener('pointerdown',e=>{ sw={x:e.clientX,y:e.clientY}; FPS.dragX=e.clientX; try{ cv.setPointerCapture(e.pointerId); }catch(er){} });
    if(mode==='prev') cv.addEventListener('pointermove',e=>{ if(sw) fpsDragTurn(e.clientX); });
    if(mode==='prev') cv.addEventListener('pointerup',e=>{ if(!sw) return; const m=Math.hypot(e.clientX-sw.x,e.clientY-sw.y); sw=null; FPS.dragX=null; if(m<8) fpsTap(e,cv); });
    if(mode==='prev'){ el.querySelector('.fps-x').onclick=()=>{ el.remove(); FPS.el=null; FPS.mode=null; drawDgLater(); FPS.sim=false; const pa=$('prevask'); if(pa) pa.hidden=true; };
      const sb=el.querySelector('.fps-sim'), sp=()=>{ sb.innerHTML=FPS.sim?'<i>🎲</i>':'<i>👁</i>'; sb.classList.toggle('on',!!FPS.sim); }; sp();
      const LV=el.querySelector('.fps-lvl'), lu=()=>{ const v=FPS.lvl||0; LV.querySelector('b').textContent=v; LV.querySelector('[data-lv="1"]').disabled=v>=5; LV.querySelector('[data-lv="-1"]').disabled=v<=0; }; lu();   /* élévation de la caméra : chaque cran monte et regarde un peu plus vers le bas */
      LV.querySelectorAll('[data-lv]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); FPS.lvl=Math.max(0,Math.min(5,(FPS.lvl||0)+(+b.dataset.lv))); lu(); fpsLater(); });
      sb.onclick=()=>{ FPS.sim=!FPS.sim; sp(); toast(FPS.sim?'Vue joueur : perception (PER × 2), collisions':'Vue MJ : tout est visible'); FPS.sprites.clear(); fpsLater(); }; } }
  FPS.el=el; FPS.mode=mode; return el; }
document.addEventListener('keydown',e=>{ if(!FPS.el||FPS.el.hidden||e.target.closest&&e.target.closest('input,textarea,[contenteditable]')) return;
  if(e.key===' '){ e.preventDefault(); e.stopPropagation(); fpsDoor(); return; }
  const kk=e.key.toLowerCase(), mv={z:1,w:1,arrowup:1,s:-1,arrowdown:-1}[kk], rt={q:-1,arrowleft:-1,a:-1,d:1,arrowright:1,e:1}[kk]; if(!mv&&!rt) return; e.preventDefault(); e.stopPropagation(); if(mv) FPS.mv=mv; if(rt) FPS.rot=rt; fpsLater(); },true);
document.addEventListener('keyup',e=>{ const kk=(e.key||'').toLowerCase(); if({z:1,w:1,arrowup:1,s:1,arrowdown:1}[kk]) FPS.mv=0; if({q:1,arrowleft:1,a:1,d:1,arrowright:1,e:1}[kk]) FPS.rot=0; },true);
window.addEventListener('blur',()=>{ FPS.mv=0; FPS.rot=0; });
window.addEventListener('resize',()=>fpsLater());
/* joueur : la vue suit son jeton */
function fpsSync(){ if(!isPlayer||!NETVIEW) return; const me=ME&&S.tokens.find(t=>t.owner===ME&&t.type==='player');
  const want=!MAP_OFF&&dgOn()&&!S.dg.hub&&!S.combat&&me&&!me.inveh&&!(typeof CASTV!=='undefined'&&CASTV); let el=document.querySelector('#board .fps');
  if(!want){ if(el) el.hidden=true; document.documentElement.classList.remove('fpsmode','fps2d'); return; }
  el=fpsBuild(board,'play'); el.hidden=false; document.documentElement.classList.add('fpsmode'); document.documentElement.classList.toggle('fps2d',fpsV2d()); if(fpsV2d()) applyView(); FPS.self=me.id; FPS.per=typeof VEHME!=='undefined'&&VEHME&&VEHME.per!=null?+VEHME.per:null; fpsHands();
  const c={x:me.x/CELL,y:me.y/CELL,a:(me.dir||0)*Math.PI/2,z:dgH(Math.floor(me.x/CELL),Math.floor(me.y/CELL))};
  if(FPS.cam&&FPS.mode==='play'&&Math.hypot(FPS.cam.x-c.x,FPS.cam.y-c.y)>1.6){ FPS.anim=null; if(me.ang!=null) FPS.cam.a=+me.ang; if(FPS.fading) fpsUnfade(); else { const cv=el.querySelector('canvas'); if(cv.animate) cv.animate([{filter:'brightness(4) saturate(0)'},{filter:'none'}],{duration:600,easing:'ease-out'}); } }
  const busy=FPS.mv||(FPS.lastMove&&performance.now()-FPS.lastMove<700), far=FPS.cam&&Math.hypot(FPS.cam.x-c.x,FPS.cam.y-c.y)>1.6;
  if(!FPS.cam||FPS.mode!=='play'){ FPS.cam={x:c.x,y:c.y,z:c.z,a:me.ang!=null?+me.ang:c.a}; }
  else if((!busy||far)&&(Math.abs(FPS.cam.x-c.x)>.01||Math.abs(FPS.cam.y-c.y)>.01)){ FPS.cam.x=c.x; FPS.cam.y=c.y; FPS.cam.z=c.z; FPS.anim=null; }
  fpsLater(); }
/* MJ : aperçu depuis le jeton ouvert, un aventurier, ou le centre du donjon */
/* aperçu du MJ : escaliers, zones TP et panneaux emmènent aussi la caméra (vers une autre scène si besoin) */
function fpsPrevArrive(to,pi,pj){ const i=Math.floor(to.x), j=Math.floor(to.y), m=dgPassAt(pi,pj,i,j); if(!m) return;
  if(!m.to){ toast(`${MK_LBL[m.k]} ${m.code||''} : aucune destination (« Mène à »)`); return; }
  const dest=dgCodes().find(c=>c.code===m.to); if(!dest){ toast(`Destination ${m.to} introuvable`,true); return; }
  const [di,dj]=dest.k.split(',').map(Number), dmk=(((dest.si===S.scene?S.dg:(S.scenes[dest.si]||{}).dg)||{}).m||{})[dest.k], a=dest.a!=null?dest.a*Math.PI/4:dmk&&dmk.a!=null?dmk.a*Math.PI/4:(FPS.cam?FPS.cam.a:0); fpsFade(m.k); setTimeout(()=>{
  if(dest.si!==S.scene){ const sc=S.scenes[dest.si]; loadScene(dest.si); toast(`${MK_LBL[m.k]} → « ${(sc&&sc.title)||'Scène '+(dest.si+1)} »`); }
  FPS.sprites.clear(); FPS.anim=null; FPS.cam={x:di+.5,y:dj+.5,a,z:dgH(di,dj)}; const el=$('fpsprev'); if(el) el.hidden=false; fpsLater(); fpsUnfade(); },340); }
function fpsPreview(){ if(!dgOn()||!Object.keys(S.dg.c||{}).length){ toast('Creusez d\'abord une zone jouable',true); return; }
  let t=cardId&&tok(cardId); if(!t||!dgOpen(...dgCell(t.x,t.y))) t=S.tokens.find(x=>x.type==='player'&&dgOpen(...dgCell(x.x,x.y)));
  let cam; if(t) cam={x:Math.floor(t.x/CELL)+.5,y:Math.floor(t.y/CELL)+.5,a:(t.dir||0)*Math.PI/2,z:dgH(Math.floor(t.x/CELL),Math.floor(t.y/CELL))};
  else { const k=Object.keys(S.dg.c)[0].split(',').map(Number); cam={x:k[0]+.5,y:k[1]+.5,a:0}; }
  let host=$('fpsprev'); if(!host){ host=document.createElement('div'); host.id='fpsprev'; document.body.appendChild(host); }
  const el=fpsBuild(host,'prev'); el.hidden=false; FPS.self=null;   /* la caméra est indépendante : elle voit aussi les jetons des joueurs */ FPS.per=t&&t.stats&&t.stats.PER!=null?+t.stats.PER:null; FPS.cam=cam; FPS.anim=null; fpsLater(); }

/* clavier de la construction : Maj (creuser / retirer), sélection (Suppr, Ctrl+C/X/V, R), polygone (Entrée / Échap) */
document.addEventListener('keydown',e=>{ if(isPlayer||tool!=='dgn') return; if(e.key==='Shift'&&!DG.shiftDown){ DG.shiftDown=true; drawDgLater(); }
  if((typeof dlg!=='undefined'&&dlg.open)||(e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]'))) return;
  const k=e.key.toLowerCase(), m=e.ctrlKey||e.metaKey, stop=()=>{ e.preventDefault(); e.stopPropagation(); };
  if(DG.tool==='rect'&&DG.poly){ if(k==='enter'){ stop(); dgPolyEnd(); return; } if(k==='escape'){ stop(); DG.poly=null; drawDgLater(); return; } }
  if(DG.tool!=='sel') return;
  if((k==='delete'||k==='backspace')&&(DG.zone||DG.edgeSel)){ stop(); if(DG.zone) dgZoneDel(); else { if(S.dg.ew) delete S.dg.ew[DG.edgeSel]; if(S.dg.d) delete S.dg.d[DG.edgeSel]; DG.edgeSel=null; dgChanged(); renderDgPanel(); } return; }
  if(m&&k==='c'&&DG.zone){ stop(); dgZoneCopy(); return; } if(m&&k==='x'&&DG.zone){ stop(); dgZoneCopy(true); return; } if(m&&k==='v'&&DG.clip){ stop(); dgZonePaste(); return; }
  if(!m&&!e.altKey&&k==='r'&&DG.zone){ stop(); dgZoneRotate(); return; }
  if(k==='escape'&&(DG.zone||DG.edgeSel)){ DG.zone=null; DG.edgeSel=null; drawDgLater(); renderDgPanel(); } },true);
document.addEventListener('keyup',e=>{ if(e.key==='Shift'&&DG.shiftDown){ DG.shiftDown=false; if(typeof drawDgLater==='function') drawDgLater(); } });
window.addEventListener('blur',()=>{ DG.shiftDown=false; });

/* volet TABLE (MJ) : qui est assis, ce qui est posé */
const TBOPEN=new Set();   /* sections du volet Table : repliées à l'ouverture */
function renderTablePanel(){ const box=$('ltable-body'); if(!box) return; const L=hubChars(), I=S.tokens.filter(t=>hubIsItem(t)||hubIsShop(t));
  const row=(t,it)=>{ const cls=it?' it':t.type==='player'?'':t.type==='npc'?' npc':' foe';
    return `<div class="row${cls}" data-id="${t.id}"><span class="f">${faceHTML(t,'sm')}</span><b>${esc(t.name||(it?'Objet':''))}</b>${!it&&t.hpMax?`<small>${t.hp??t.hpMax} / ${t.hpMax} PV</small>`:''}${it||t.type!=='player'?`<button class="ib" type="button" data-rm title="${it?'Retirer de la table':'Faire quitter la table'}">${IB('bin',1.8)}</button>`:''}</div>`; };
  const curD=((S.dg&&S.dg.tbl)||{}).k||'vide';
  box.innerHTML=`<div class="tbp">
    <details class="tbsec" data-k="wx" ${TBOPEN.has('wx')?'open':''}><summary class="cap2">Météo<i></i>${esc((WXS.find(w=>w[0]===(S.weather||''))||[,,''])[2])}</summary><div class="wxrow wxgrid">${WXS.map(([k,ic,l])=>`<button type="button" class="wxb${(S.weather||'')===k?' on':''}" data-twx="${k}" title="${l}" aria-pressed="${(S.weather||'')===k}">${IB(ic)}<span>${l}</span></button>`).join('')}</div></details>
    <details class="tbsec" data-k="hr" ${TBOPEN.has('hr')?'open':''}><summary class="cap2">Heure<i></i><span id="tb-hr">${typeof hhmm==='function'?hhmm(typeof dgHour==='function'?dgHour():(S.hour??14)):''}</span></summary><div class="tbclk">${typeof clockHTML==='function'?clockHTML()+tspdHTML():''}</div></details>
    <div>
      </div></div>`;
  box.querySelectorAll('details.tbsec').forEach(d=>d.ontoggle=()=>{ d.open?TBOPEN.add(d.dataset.k):TBOPEN.delete(d.dataset.k); });
  box.querySelectorAll('[data-twx]').forEach(b=>b.onclick=()=>{ setWeather(b.dataset.twx); renderTablePanel(); });
  if(box.querySelector('.tbclk #dg-clk')){ clockWire(); tspdWire(); }   /* l'heure se règle ici (plus d'horloge à part) */
  box.querySelectorAll('[data-sol]').forEach(b=>b.onclick=()=>{ if(!S.dg) S.dg=hubDg(); const k=b.dataset.sol; if(k==='none') delete S.dg.solk; else S.dg.solk=k; markDirty(); sync(); hubRender(true); renderTablePanel(); });
  { const bi=box.querySelector('.tbimp'); if(bi) bi.onclick=()=>{ const f=document.createElement('input'); f.type='file'; f.accept='image/*'; f.multiple=true; f.onchange=async()=>{ const F=[...f.files]; if(!F.length) return; S.decos=S.decos||[]; let last=null;   /* fonds importés : une bibliothèque, un par scène si on veut */
      for(const fl of F){ try{ const u=URL.createObjectURL(fl), im=new Image(); await new Promise((ok,ko)=>{ im.onload=ok; im.onerror=ko; im.src=u; }); URL.revokeObjectURL(u);
        const r=Math.min(1,1600/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*r); c.height=Math.round(im.height*r); c.getContext('2d').drawImage(im,0,0,c.width,c.height);
        let d=c.toDataURL('image/webp',.8); if(!/^data:image\/webp/.test(d)) d=c.toDataURL('image/jpeg',.82);
        last={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),lbl:(fl.name||'Fond').replace(/\.[a-z0-9]+$/i,'').slice(0,22),deco:d,ar:+(c.width/c.height).toFixed(3)}; S.decos.push(last); }catch(e){ toast('Image illisible : '+fl.name); } }
      if(last){ if(!S.dg) S.dg=hubDg(); S.dg.tbl={k:'p_'+last.id,sol:'',ar:last.ar}; markDirty(); sync(); hubRender(true); renderTablePanel(); toast(F.length>1?`${F.length} fonds importés`:'Fond importé'); } }; f.click(); }; }
  box.querySelectorAll('[data-pdec]').forEach(b=>b.onclick=e=>{ const id=b.dataset.pdec, d=(S.decos||[]).find(x=>x.id===id); if(!d) return;
    if(e.target.closest('.tbdel')){ S.decos=S.decos.filter(x=>x.id!==id); if(S.dg&&S.dg.tbl&&S.dg.tbl.k==='p_'+id) S.dg.tbl=null; markDirty(); sync(); hubRender(true); renderTablePanel(); return; }
    if(!S.dg) S.dg=hubDg(); S.dg.tbl={k:'p_'+id,sol:'',ar:d.ar}; markDirty(); sync(); hubRender(true); renderTablePanel(); });
  box.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>{ const d=TB_DECOR[b.dataset.dec]; if(!S.dg) S.dg=hubDg(); S.dg.tbl=d.deco?{k:b.dataset.dec,deco:d.deco,sol:d.sol||'',ar:d.ar||2}:null; markDirty(); sync(); hubRender(true); renderTablePanel(); });
  if($('tb-mob')) $('tb-mob').onclick=()=>openJet({view:'home',secBoard:false,secCreate:false,secBest:true,cfg:null}); if($('tb-obj')) $('tb-obj').onclick=()=>openLeft('litem'); if($('tb-shop')) $('tb-shop').onclick=()=>shopDialog(); if(0){ const t=shopToken(); t.x=2.5*CELL; t.y=2.5*CELL; const a=Math.random()*6.28; t.hx=+(Math.cos(a)*.15).toFixed(3); t.hy=+(Math.sin(a)*.15).toFixed(3); addToken(t); markDirty(); sync(); toast('Un commerçant s\'installe : garnissez son stock dans Items › Commerce'); };
  if($('tb-clear')) $('tb-clear').onclick=()=>confirmDialog('Débarrasser la table',`Les ${I.length} objet${I.length>1?'s':''} posé${I.length>1?'s':''} sur la table disparaissent.`,'Débarrasser',()=>{ I.filter(hubIsItem).forEach(t=>removeToken(t.id)); markDirty(); sync(); renderTablePanel(); });
  if($('tb-shopx')) $('tb-shopx').onclick=()=>{ const L=S.tokens.filter(hubIsShop); confirmDialog('Fermer les boutiques',`Les ${L.length} boutique${L.length>1?'s':''} quitte${L.length>1?'nt':''} la table, avec leur stock.`,'Fermer',()=>{ L.forEach(t=>removeToken(t.id)); markDirty(); sync(); hubRender(true); renderTablePanel(); toast('Boutiques fermées'); }); };
  if($('tb-wash')) $('tb-wash').onclick=()=>{ S.dg.tbb=[]; markDirty(); sync(); hubRender(true); renderTablePanel(); };
  box.querySelectorAll('.row').forEach(r=>r.onclick=e=>{ const id=r.dataset.id; if(e.target.closest('[data-rm]')){ removeToken(id); markDirty(); sync(); renderTablePanel(); return; } toggleCard(id); }); }
/* sang sur la table (et à côté) : rouge (humains, elfes, démons, bêtes), vert (trifides, trolls), huile noire et boulons (robots) */
function hubBloodKind(t){ if(t&&t.type==='npc'&&!t.race&&typeof NPC_BASE!=='undefined'){ const nm=String(t.name||'').replace(/\s+\d+$/,'').trim(), b=NPC_BASE.flatMap(g=>g[1]).find(x=>x.name===nm); if(b) t.race=npcRace(b); }   /* PNJ posé avant que sa race soit notée */
  if(isRobot(t)) return 'rob'; const s=((t.race||'')+' '+(t.name||'')+' '+(t.cat||'')).toLowerCase(); if(/trifid|troll|peau-?verte|gobelin|orc|ork/.test(s)||t.emo==='👽') return 'green'; const b=(S.bestiary||[]).find(x=>x.name===String(t.name||'').replace(/\s+\d+$/,'').trim()); return b&&b.emo==='👽'?'green':'red'; }
function hubBleed(t,n,dead){ if(!hubNow()||(typeof TMIN!=='undefined'&&TMIN.on)) return;   /* vue minimale : le sang est sur l'écran de chacun, pas dans l'état partagé */ if(!S.dg) S.dg=hubDg(); const a=hubSeatA(t.id); if(a==null) return; const K=hubBloodKind(t), T=S.dg.tbb=S.dg.tbb||[], rnd0=()=>(Math.random()*1e5)|0;
  const at=(r,j)=>{ const b=a+(Math.random()-.5)*j; return [Math.round(Math.cos(b)*r*100),Math.round(Math.sin(b)*r*100)]; };
  const drop=K==='rob'?'o':K==='green'?'g':'d', big=K==='rob'?'b':K==='green'?'G':'s';
  const N=Math.min(dead?12:7,2+Math.round(n));
  for(let i=0;i<N;i++){ const onTable=Math.random()<.62, [x,y]=at(onTable?.72+Math.random()*.24:1.05+Math.random()*.35,.9);
    if(K==='rob'&&Math.random()<.45) T.push({k:'n',x,y,r:3+Math.round(Math.random()*2),n:rnd0()}); else T.push({k:drop,x,y,r:2+Math.round(Math.random()*3),n:rnd0()}); }
  if(dead||n>=3){ const [x,y]=at(dead?.88:.82,.4); T.push({k:big,x,y,r:dead?16:9+Math.round(Math.random()*4),n:rnd0()}); }
  if(T.length>400) T.splice(0,T.length-400); markDirty(); syncLater(); hubRender(); }
function hubHit(t){ setTimeout(()=>hubHpFx(t.id,-1,1),80); return; const s=document.querySelector(`.hubt .hs[data-id="${CSS.escape(t.id)}"] .pw`); if(!s) return; s.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(-3px)'},{transform:'translateX(0)'}],{duration:380}); }
/* commerçant : la caisse enregistreuse tombe du ciel, s'écrase sur la table et soulève la poussière */

/* ---------- Décors : la mosaïque, ouverte depuis le bouton en haut de l'écran ---------- */
function decMos(){ let M=$('decmos'); if(M){ M.remove(); decMosBtn(); return; }
  M=document.createElement('div'); M.id='decmos'; M.setAttribute('role','dialog'); M.setAttribute('aria-label','Décors'); document.body.appendChild(M);
  const close=()=>{ M.classList.add('out'); setTimeout(()=>{ M.remove(); decMosBtn(); },220); document.removeEventListener('keydown',esc_); };
  const esc_=e=>{ if(e.key==='Escape') close(); }; document.addEventListener('keydown',esc_);
  const pick=tbl=>{ if(!S.dg) S.dg=hubDg(); S.dg.tbl=tbl; markDirty(); sync(); hubRender(true); if($('ltable')&&$('ltable').classList.contains('open')) renderTablePanel(); close(); };
  const paint=()=>{ const curD=((S.dg&&S.dg.tbl)||{}).k||(window.TM_INTRO?TM_INTRO.k:'');
    const tile=(attr,lbl,img,on,del)=>`<button type="button" class="dm-t${on?' on':''}" ${attr} aria-pressed="${on}"><span class="dm-i">${img?`<img src="${esc(img)}" alt="" loading="lazy" draggable="false">`:''}</span><span class="dm-l">${esc(lbl)}</span>${del?`<i class="dm-x" data-dmdel="${del}" role="button" aria-label="Retirer ce fond">${IB('x',2)}</i>`:''}</button>`;
    M.innerHTML=`<div class="dm-p"><div class="dm-h"><h3>Décors</h3><button type="button" class="dm-c" aria-label="Fermer">${IB('x',2)}</button></div><div class="dm-g">
      ${Object.entries(TB_DECOR).filter(([k,d])=>d.deco&&!/^(noir|vide|videch)$/.test(k)).map(([k,d])=>tile(`data-dmk="${k}"`,d.lbl,d.deco,k===curD)).join('')}
      ${(S.decos||[]).map(d=>tile(`data-dmp="${d.id}"`,d.lbl,d.deco,curD==='p_'+d.id,d.id)).join('')}
      <button type="button" class="dm-t dm-imp" data-dmimp><span class="dm-i">${IB('plus',1.6)}</span><span class="dm-l">Importer une image</span></button></div></div>`;
    M.querySelector('.dm-c').onclick=close;
    M.querySelectorAll('[data-dmk]').forEach(b=>b.onclick=()=>{ const k=b.dataset.dmk, d=TB_DECOR[k]; pick({k,deco:d.deco,sol:d.sol||'',ar:d.ar||2}); });
    M.querySelectorAll('[data-dmp]').forEach(b=>b.onclick=e=>{ const id=b.dataset.dmp, d=(S.decos||[]).find(x=>x.id===id); if(!d) return;
      if(e.target.closest('[data-dmdel]')){ S.decos=S.decos.filter(x=>x.id!==id); if(S.dg&&S.dg.tbl&&S.dg.tbl.k==='p_'+id) S.dg.tbl=null; markDirty(); sync(); hubRender(true); paint(); return; }
      pick({k:'p_'+id,sol:'',ar:d.ar}); });
    M.querySelector('[data-dmimp]').onclick=()=>{ const f=document.createElement('input'); f.type='file'; f.accept='image/*'; f.multiple=true; f.onchange=async()=>{ const F=[...f.files]; if(!F.length) return; S.decos=S.decos||[]; let last=null;
      for(const fl of F){ try{ const u=URL.createObjectURL(fl), im=new Image(); await new Promise((ok,ko)=>{ im.onload=ok; im.onerror=ko; im.src=u; }); URL.revokeObjectURL(u);
        const r=Math.min(1,1600/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*r); c.height=Math.round(im.height*r); c.getContext('2d').drawImage(im,0,0,c.width,c.height);
        let d=c.toDataURL('image/webp',.8); if(!/^data:image\/webp/.test(d)) d=c.toDataURL('image/jpeg',.82);
        last={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),lbl:(fl.name||'Fond').replace(/\.[a-z0-9]+$/i,'').slice(0,22),deco:d,ar:+(c.width/c.height).toFixed(3)}; S.decos.push(last); }catch(e){ toast('Image illisible : '+fl.name); } }
      if(last){ toast(F.length>1?`${F.length} fonds importés`:'Fond importé'); pick({k:'p_'+last.id,sol:'',ar:last.ar}); } }; f.click(); }; };
  paint(); M.onclick=e=>{ if(e.target===M) close(); }; decMosBtn(); }
function decMosBtn(){ const on=!!$('decmos'); document.querySelectorAll('[data-decmos]').forEach(b=>{ b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); }); }
