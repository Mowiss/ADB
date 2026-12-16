function dgShapeApply(Q,sub){ if(!Q.size) return; if(sub) dgRoomSub(Q); else dgRoomAdd(Q,dgPP()); dgChanged(); }
function dgPolyEnd(){ const P=DG.poly; DG.poly=null; if(P&&P.length>=3) dgShapeApply(dgShapeCells('poly',0,0,P),dgSubMode()); else drawDgLater(); }
function dgPaintEnd(g){ if(g&&g.supd){ markDirty(); sync(); } if(g&&g.path){ if(g.path.p.length<2){ const D=dgEnsure(); D.paths=D.paths.filter(x=>x!==g.path); } FPS.pm=null; drawDgLater(); fpsLater(); markDirty(); sync(); } if(g&&DG.tool==='sel'&&!g.fs&&(g.zm||g.zs)){ const [a,b]=g.from, [c,d]=g.to||g.from;
    if(g.zm){ const off=DG.zoff; DG.zoff=null; if(off&&(off[0]||off[1])) dgZoneMove(off[0],off[1]); else drawDgLater(); return; }
    DG.zdrag=0; if(a===c&&b===d){ DG.zone=null; const e=dgEdgeAt(g.wx,g.wy), fx=g.wx/CELL, fy=g.wy/CELL, near=Math.min(Math.abs(fy-Math.round(fy)),Math.abs(fx-Math.round(fx)))<.2, D=S.dg||{};
      { const sk=swAt(g.wx,g.wy); if(sk){ DG.edgeSel=null; dgDock(()=>swEdit(sk)); drawDgLater(); return; } const pk=picAt(g.wx,g.wy); if(pk){ DG.edgeSel=null; dgDock(()=>picEdit(pk)); drawDgLater(); return; } }
      if(near&&D.d&&D.d[e.k]){ DG.edgeSel=null; dgDock(()=>dgDoorEdit(e.k)); drawDgLater(); return; }
      { const ck=dgK(Math.floor(fx),Math.floor(fy)); if(!near&&D.m&&D.m[ck]){ DG.edgeSel=null; DG.glow=[Math.floor(fx),Math.floor(fy)]; dgDock(()=>dgMarkEdit(ck)); drawDgLater(); return; } }   /* zone TP, escalier, panneau : ses réglages */
      const nearW=Math.min(Math.abs(fy-Math.round(fy)),Math.abs(fx-Math.round(fx)))<.34&&D.ew&&D.ew[e.k]&&D.ew[e.k].win; DG.cfgFn=null; DG.edgeSel=(near||nearW)&&D.ew&&D.ew[e.k]?e.k:null; DG.glowE=DG.edgeSel; DG.glow=null;   /* une fenêtre se prend un peu plus largement qu'un mur */ drawDgLater(); renderDgPanel(); return; }
    drawDgLater(); renderDgPanel(); return; }
  if(g&&g.from&&(DG.tool==='sel'||g.fs)){ const [a,b]=g.from, [c,d]=g.to||g.from; DG.hover=null;
    if(a===c&&b===d){ dgDock(()=>dgSelClick((a+.5)*CELL,(b+.5)*CELL)); return; }
    const D=dgEnsure(), f=dgK(a,b), t=dgK(c,d); let n=0; ['veg','ob','lum'].forEach(z=>{ if(D[z]&&D[z][f]&&!D[z][t]){ D[z][t]=D[z][f]; delete D[z][f]; n++; } });
    if(n){ DG.sel=[c,d]; FPS.sprites.clear(); drawDgLater(); fpsLater(); markDirty(); sync(); } else drawDgLater(); return; } if(g&&g.rc){ const r=g.rc; DG.rect=null; DG.prev=null; dgShapeApply(dgShapeCells(r.all?'rect':(r.sh||'rect'),r.a,r.b),!!(r.all||r.sub)); return; } const L=g&&g.wl; if(!L) return; DG.wline=null; const D=dgEnsure(), E=D.ew=D.ew||{}, add=DG.tool==='wall', ks=[];
  if(L.a[0]===L.b[0]&&L.a[1]===L.b[1]) ks.push(dgEdgeAt(L.x,L.y).k);
  else if(L.a[1]===L.b[1]){ for(let i=Math.min(L.a[0],L.b[0]);i<Math.max(L.a[0],L.b[0]);i++) ks.push(`${i},${L.a[1]},h`); }
  else for(let j=Math.min(L.a[1],L.b[1]);j<Math.max(L.a[1],L.b[1]);j++) ks.push(`${L.a[0]},${j},v`);
  const win=DG.tool==='win', one=ks.length===1&&L.a[0]===L.b[0]&&L.a[1]===L.b[1];
  const rem=!add||DG.shiftDown, eCells=k=>{ const [x,y,o]=k.split(','), i=+x, j=+y; return o==='h'?[dgK(i,j-1),dgK(i,j)]:[dgK(i-1,j),dgK(i,j)]; };   /* Mur : un clic sur un mur l'enlève ; Maj (ou « Retirer ») enlève tout le tronçon */
  ks.forEach(k=>{ if(DG.tool==='iwall'){ E[k]={inv:1}; return; } if(win){ if(one&&E[k]&&E[k].win) delete E[k].win; else E[k]=Object.assign(E[k]&&!E[k].inv?E[k]:{t:DG.wt||dgPM()||'blanc',h:DG.wh||2},{win:1},{ws:DG.ws||'crypte'}); return; }
    if(rem){ delete E[k]; return; } if(one&&E[k]&&!E[k].inv&&!E[k].win){ delete E[k]; return; } const [ca,cb]=eCells(k); if(!dgHasC(ca)&&!dgHasC(cb)) return; E[k]={t:DG.wt||dgPM()||'blanc',h:DG.wh||2}; });
  FPS.sprites.clear(); drawDgLater(); fpsLater(); markDirty(); sync(); }
function dgPaint(wx,wy,g){ DG._g=g; if(DG.tool==='deco'||DG.tool==='x') return;
  if(DG.tool==='sup'){ const [i,j]=dgCell(wx,wy), k=dgK(i,j); if(!dgAt(i,j)||dgWB(i,j)&&!dgSup(i,j)) return; const [kd,st]=(DG.supk||'bar:bois').split(':'), D=dgEnsure(); D.sup=D.sup||{};   /* support : on le peint case par case ; les cases voisines du même style forment un seul comptoir */
    const o=D.sup[k]; if(!o||o.k!==kd||o.s!==st){ D.sup[k]={k:kd,s:st}; g.supd=1; drawDgLater(); fpsLater(); } return; }
  if(DG.tool==='picd'){ if(g.last) return; g.last=1; const key=wallSlot(wx,wy); if(!key){ toast('Un cadre s\'accroche sur un mur, depuis une case voisine',true); return; } const D=dgEnsure(); D.pic=D.pic||{};
    if(D.pic[key]) D.pic[key].f=DG.pick||D.pic[key].f; else D.pic[key]={f:DG.pick||'c'}; drawDgLater(); fpsLater(); markDirty(); sync(); return; }
  if(DG.tool==='scrd'){ if(g.last) return; g.last=1; const [i,j]=dgCell(wx,wy), k=dgK(i,j); if(!dgOpen(i,j)&&!dgSup(i,j)){ toast('Un écran se pose sur le sol, un bar ou une table',true); return; }
    const D=dgEnsure(); D.scr=D.scr||{}; if(D.scr[k]) D.scr[k].s=DG.scrk||D.scr[k].s; else D.scr[k]={s:DG.scrk||'plat',on:false}; delete SCRC[k]; FPS.sprites.clear(); drawDgLater(); fpsLater(); markDirty(); sync(); return; }
  if(DG.tool==='swd'){ if(g.last) return; g.last=1; const [i,j]=dgCell(wx,wy), fx=wx/CELL-i, fy=wy/CELL-j, C=[[i,j-1,fy],[i,j+1,1-fy],[i-1,j,fx],[i+1,j,1-fx]].sort((a,b)=>a[2]-b[2]);   /* le mur le plus proche du clic, côté de cette case */
    const E=C.map(([a,b])=>dgEK(i,j,a,b)).find(ek=>{ const w=dgEWk(ek); return w&&!w.inv&&!(S.dg.d&&S.dg.d[ek]); });
    if(!dgAt(i,j)||!E){ toast('Un interrupteur se fixe sur un mur, depuis une case voisine',true); return; } const D=dgEnsure(); D.sw=D.sw||{}; const key=E+'|'+swSide(E,i,j);
    if(!D.sw[key]) D.sw[key]={s:DG.swk||'moderne1',on:false,links:[]}; else D.sw[key].s=DG.swk||D.sw[key].s; FPS.sprites.clear(); drawDgLater(); fpsLater(); markDirty(); sync(); return; }
  if(DG.tool==='bombd'){ if(g.last) return; g.last=1; const [i,j]=dgCell(wx,wy); if(!dgOpen(i,j)){ toast(dgSup(i,j)?'Seuls les petits objets se posent sur un bar ou une table':'Un baril se pose sur du sol',true); return; }
    const t=bombToken(); t.x=Math.round((i+.5)*CELL); t.y=Math.round((j+.5)*CELL); addToken(t); FPS.sprites.clear(); fpsLater(); if(typeof openCard==='function') openCard(t.id); return; }
  if(DG.tool==='shopd'){ if(g.last) return; g.last=1; const [i,j]=dgCell(wx,wy); if(!dgAt(i,j)){ toast('Un commerce se pose sur du sol',true); return; }   /* déco interactive : commerce = un Commerçant posé au centre de la case */
    const cx=(i+.5)*CELL, cy=(j+.5)*CELL, ex=shopAt(cx,cy); if(ex){ if(typeof openCard==='function') openCard(ex.id); return; }
    const t=shopToken(); t.x=Math.round(cx); t.y=Math.round(cy); addToken(t); FPS.sprites.clear(); fpsLater(); return; }
  if(g.fs){ const c=dgCell(wx,wy); if(!g.last){ g.last=1; g.from=c; g.to=c; DG.sel=c; drawDgLater(); return; } g.to=c; DG.hover=c; drawDgLater(); return; }
  if(DG.tool==='erase'){ const c=dgCell(wx,wy);
    if(!g.rc) g.rc={a:c,b:c,all:1}; else g.rc.b=c; DG.rect=g.rc; DG.hover=null; drawDgLater(); return; }   /* Effacer : clic, étirer, lâcher → tout ce qui est dans le rectangle disparaît */
  if(DG.tool==='tpl'){ if(!g.last){ g.last=1; const o=DG_TPLC[DG.tk]||(DG_TPLC[DG.tk]=dgTplBuild(DG.tk)); dgZonePaste(dgCell(wx,wy),o); DG.zone=null; } return; }
  if(DG.tool==='rect'&&DG.shape==='poly'){ if(g.last) return; g.last=1; const v=[Math.round(wx/CELL),Math.round(wy/CELL)], P=DG.poly||(DG.poly=[]), L=P[P.length-1];
    if(P.length>=3&&v[0]===P[0][0]&&v[1]===P[0][1]){ dgPolyEnd(); return; } if(L&&L[0]===v[0]&&L[1]===v[1]){ if(P.length>=3) dgPolyEnd(); return; } P.push(v); drawDgLater(); return; }
  if(DG.tool==='rect'){ const c=dgCell(wx,wy); if(!g.rc) g.rc={a:c,b:c}; else g.rc.b=c; g.rc.sh=DG.shape||'rect'; g.rc.sub=dgSubMode(); DG.prev=g.rc.sh==='circ'?dgShapeCells('circ',g.rc.a,g.rc.b):null; DG.rect=g.rc; DG.hover=null; drawDgLater(); return; }
  if(DG.tool==='sel'&&!g.fs){ const c=dgCell(wx,wy);
    if(!g.last){ g.last=1; g.from=c; g.to=c; const z=DG.zone, inZ=z&&c[0]>=z.a0&&c[0]<=z.a1&&c[1]>=z.b0&&c[1]<=z.b1;
      if(inZ) g.zm=1; else if(dgDecoAt(wx,wy)){ DG.sel=c; DG.zone=null; DG.edgeSel=null; } else { g.zs=1; g.wx=wx; g.wy=wy; DG.zone=null; DG.edgeSel=null; DG.sel=null; DG.cfgFn=null; if(typeof closeCard==='function') closeCard(); } drawDgLater(); return; }
    g.to=c; DG.hover=c; if(g.zm) DG.zoff=[c[0]-g.from[0],c[1]-g.from[1]]; else if(g.zs){ DG.zone=dgZN({a:g.from,b:c}); DG.zdrag=1; } drawDgLater(); return; }
  if(DG.tool==='path'){ const D=dgEnsure(), P=[wx/CELL,wy/CELL]; D.paths=D.paths||[];
    if(!g.last){ g.last=1; g.path={w:DG.pw||1.4,p:[P]}; if(DG.ps&&DG.ps!=='terre') g.path.s=DG.ps; D.paths.push(g.path); }
    else { const q=g.path.p[g.path.p.length-1]; if(Math.hypot(P[0]-q[0],P[1]-q[1])<.35) return; g.path.p.push(P); }
    D.pv=(D.pv||0)+1; drawDgLater(); return; }
  if(DG.tool==='brush'||DG.tool==='carve'||DG.tool==='ceilp'){ const [ci,cj]=dgCell(wx,wy), P=DG.tool==='carve'?{sol:DG.sX||'blanc'}:DG.tool==='ceilp'?{cl:DG.cX||'blanc'}:DG.bT==='mur'?{mur:DG.bX||'blanc'}:DG.bT==='plafond'?{cl:DG.bX||'blanc'}:{sol:DG.bX||'blanc'}, st=(i,j)=>{ const [a,b]=dgBrush(i,j); for(let x=a;x<a+DG.n;x++) for(let y=b;y<b+DG.n;y++) dgPaintCell(x,y,P); };
    if(g.last){ let [x0,y0]=g.last; const dx=Math.abs(ci-x0), dy=Math.abs(cj-y0), sx=x0<ci?1:-1, sy=y0<cj?1:-1; let er=dx-dy; while(x0!==ci||y0!==cj){ const e2=2*er; if(e2>-dy){ er-=dy; x0+=sx; } if(e2<dx){ er+=dx; y0+=sy; } st(x0,y0); } } else st(ci,cj);
    g.last=[ci,cj]; DG.hover=[ci,cj]; FPS.sprites.clear(); drawDgLater(); fpsLater(); syncLater(); markDirty(); return; } if(DG.tool==='sel'||g.fs){ const c=dgCell(wx,wy); if(!g.last){ g.last=1; g.from=c; g.to=c; DG.sel=c; drawDgLater(); return; } g.to=c; DG.hover=c; drawDgLater(); return; }   /* clic : réglages ; glisser : déplacer le décor */ if(DG.tool==='lum'){ if(!g.last){ g.last=1; lumClick(wx,wy); } return; } if(DG.tool==='ob'){ if(!g.last){ g.last=1; obClick(wx,wy); } return; }
  if(DG.tool==='veg'){ if(!g.last){ g.last=1; vegClick(wx,wy); } return; }
  if(['sup','sdown','tp','sign'].includes(DG.tool)){ if(!g.last){ g.last=1; dgMarkClick(wx,wy); } return; }
  if(DG.tool==='door'||DG.tool==='secret'||DG.tool==='tpdoor'){ if(!g.last){ g.last=1; dgDoorClick(wx,wy); } return; }
  if(['wall','unwall','win','iwall'].includes(DG.tool)){ const v=[Math.round(wx/CELL),Math.round(wy/CELL)];   /* clic maintenu → relâché : mur en ligne droite */
    if(!g.wl) g.wl={a:v,b:v,x:wx,y:wy}; else { const A=g.wl.a; g.wl.b=Math.abs(v[0]-A[0])>=Math.abs(v[1]-A[1])?[v[0],A[1]]:[A[0],v[1]]; }
    DG.wline=g.wl; DG.hover=null; drawDgLater(); return; }
  const [ci,cj]=dgCell(wx,wy), carve=DG.tool==='carve';
  if(g.last){ let [x0,y0]=g.last; const dx=Math.abs(ci-x0), dy=Math.abs(cj-y0), sx=x0<ci?1:-1, sy=y0<cj?1:-1; let er=dx-dy;
    while(x0!==ci||y0!==cj){ const e2=2*er; if(e2>-dy){ er-=dy; x0+=sx; } if(e2<dx){ er+=dx; y0+=sy; } dgStamp(x0,y0,carve); } }
  else dgStamp(ci,cj,carve);
  g.last=[ci,cj]; DG.hover=[ci,cj]; drawDgLater(); syncLater(); markDirty(); }
/* jetons calés au centre des cases quand le donjon est actif */
function dgSnap(t){ if(!dgOn()||!['player','mob','npc'].includes(t.type)) return false; const [i,j]=dgCell(t.x,t.y), x=(i+.5)*CELL, y=(j+.5)*CELL; if(t.x===x&&t.y===y) return false; t.x=x; t.y=y; return true; }
function dgDirEl(t){ if(!dgOn()||t.type!=='player'||t.dir==null) return ''; const mine=typeof FPS!=='undefined'&&FPS.self===t.id&&FPS.vang!=null, a=mine?FPS.vang*180/Math.PI:(t.ang!=null?t.ang*180/Math.PI:(t.dir||0)*90); return `<i class="dgdir" style="--r:${a.toFixed(1)}deg"></i>`; }
/* mon jeton : l'écho de la table (en retard) n'écrase pas ma position locale pendant que je bouge */
function fpsKeepMine(t){ if(typeof FPS==='undefined'||!FPS.cam||FPS.mode!=='play'||!t||t.id!==FPS.self) return false; if(!FPS.mvT||performance.now()-FPS.mvT>1200) return false; const x=FPS.cam.x*CELL, y=FPS.cam.y*CELL; if(Math.hypot(t.x-x,t.y-y)>CELL*1.6) return false; t.x=x; t.y=y; if(FPS.vang!=null) t.ang=FPS.vang; return true; }

/* ---------- passages : escaliers et zones TP, reliés par code (destination possible sur une autre scène) ---------- */
const MK_LBL={up:'Escalier qui monte',down:'Escalier qui descend',tp:'Zone TP',sign:'Panneau',door:'Porte'};
const mkIco=k=>dgI(k==='tp'?'tp':k==='sign'?'sign':k==='up'?'sup':'sdown',1.7);
/* ---------- sélection : ce qui est posé sur une case (végétation, lumière, passage, portes) et sa suppression ---------- */
const dgDecoAt=(wx,wy)=>{ const D=S.dg||{}, k=dgK(...dgCell(wx,wy)); return !!((D.veg&&D.veg[k])||(D.ob&&D.ob[k])||(D.lum&&D.lum[k])||(D.sup&&D.sup[k])||(D.scr&&D.scr[k])); };
/* support : tout le comptoir (cases voisines du même type et du même style) */
function supGroup(k){ const D=S.dg||{}, SP=D.sup||{}, o=SP[k]; if(!o) return []; const G=new Set([k]), st=[k];
  while(st.length){ const [i,j]=st.pop().split(',').map(Number); [[1,0],[-1,0],[0,1],[0,-1]].forEach(([u,v])=>{ const n=(i+u)+','+(j+v), q=SP[n]; if(q&&!G.has(n)&&q.k===o.k&&q.s===o.s){ G.add(n); st.push(n); } }); }
  return [...G]; }
function supEdit(k){ const D=S.dg||{}, o=D.sup&&D.sup[k]; if(!o) return; const G=supGroup(k), done=()=>{ SUPB.delete(o); drawDgLater(); FPS.sprites.clear(); fpsLater(); markDirty(); sync(); };
  openDialog(`<div class="dphead"><h3>${o.k==='table'?'Table':'Bar'} · ${SUP[o.s]||o.s}</h3></div>${G.length>1?`<p class="meta" style="text-align:left;margin:0 0 8px">${G.length} cases : les réglages s'appliquent à tout ${o.k==='table'?'l\'ensemble':'le comptoir'}.</p>`:''}
    <div class="wxrow dpseg"><button type="button" class="wxb${o.k==='bar'?' on':''}" data-spk="bar"><span>Bar</span></button><button type="button" class="wxb${o.k==='table'?' on':''}" data-spk="table"><span>Table</span></button></div>
    <span class="cap" style="display:block;margin-top:10px">Style</span><div class="vegpick">${Object.entries(SUP).map(([s2,l])=>`<button type="button" class="vegb${o.s===s2?' on':''}" data-sps="${s2}" title="${l}"><img src="res/sup/${o.k==='table'?s2+'-table':s2}.png" alt=""><small>${l}</small></button>`).join('')}</div>
    <div class="actions"><button class="btn ghost danger" type="button" id="sp-del1">${IB('bin')}Cette case</button>${G.length>1?`<button class="btn danger" type="button" id="sp-delg">${IB('bin')}Tout ${o.k==='table'?'l\'ensemble':'le comptoir'}</button>`:''}<span style="flex:1"></span><button class="btn" type="button" data-close>OK</button></div>`);
  const all=f=>{ G.forEach(n=>{ const q=D.sup[n]; if(q){ f(q); SUPB.delete(q); } }); done(); if(typeof dlg!=='undefined'&&dlg.open) supEdit(k); };   /* dans le volet, il se redessine seul */
  document.querySelectorAll('[data-spk]').forEach(b=>b.onclick=()=>all(q=>q.k=b.dataset.spk));
  document.querySelectorAll('[data-sps]').forEach(b=>b.onclick=()=>all(q=>q.s=b.dataset.sps));
  $('sp-del1').onclick=()=>{ delete D.sup[k]; done(); dlg.close(); if(typeof renderDgPanel==='function') renderDgPanel(); };
  if($('sp-delg')) $('sp-delg').onclick=()=>{ G.forEach(n=>delete D.sup[n]); done(); dlg.close(); if(typeof renderDgPanel==='function') renderDgPanel(); }; }
function dgSelItems(i,j){ const D=S.dg||{}, k=dgK(i,j), L=[];
  if(D.veg&&D.veg[k]){ const [b,t]=D.veg[k].split('-'); L.push({id:'veg',img:`res/vege/${D.veg[k]}.png`,l:`${VEG_K[t]||'Végétation'} · ${VEG_BIO[b]||''}`,del:()=>delete D.veg[k]}); }
  if(D.ob&&D.ob[k]) L.push({id:'ob',img:`res/sprites/${D.ob[k]}.png`,l:(OBJ[D.ob[k]]||{}).l||'Objet',del:()=>delete D.ob[k]});
  if(D.scr&&D.scr[k]){ const o=D.scr[k]; L.push({id:'scr',img:`res/inter/scr-${o.s}.png`,l:`${(SCR[o.s]||{}).l||'Écran'} · ${o.on?'allumé':'éteint'}`,edit:()=>scrEdit(k),del:()=>{ delete D.scr[k]; }}); }
  if(D.sup&&D.sup[k]){ const o=D.sup[k]; L.push({id:'sup',img:`res/sup/${o.k==='table'?o.s+'-table':o.s}.png`,l:`${o.k==='table'?'Table':'Bar'} · ${SUP[o.s]||o.s}`,edit:()=>supEdit(k),del:()=>{ delete D.sup[k]; }}); }
  if(D.m&&D.m[k]){ const m=D.m[k]; L.push({id:'mk',ico:'⇄',l:`${MK_LBL[m.k]||'Passage'}${m.code?' · '+m.code:''}`,edit:()=>dgMarkEdit(k),del:()=>{ delete D.m[k]; }}); }
  if(D.lum&&D.lum[k]){ const P=lumProps(D.lum[k]); L.push({id:'lum',img:`res/lum/${lumK(D.lum[k])}.png`,l:`${(P&&P.d.l)||'Lumière'} · ${{on:'allumée',off:'éteinte',broken:'cassée'}[(P&&P.st)||'on']}`,edit:()=>lumEdit(k),del:()=>delete D.lum[k]}); }
  return L; }
function dgSelClick(wx,wy){
  const [i,j]=dgCell(wx,wy), L=dgSelItems(i,j); DG.sel=[i,j]; DG.glow=L.length?[i,j]:null; DG.glowE=null; drawDgLater();
  if(!L.length){ if(!DG.cfgRe) toast('Aucun décor sur cette case'); return; }
  if(L.length===1&&L[0].edit){ L[0].edit(); return; }   /* un luminaire seul : ses réglages directement */
  const done=()=>{ drawDgLater(); FPS.sprites.clear(); fpsLater(); markDirty(); sync(); };
  const draw=()=>{ const L=dgSelItems(i,j); if(!L.length){ dlg.close(); return; }
    openDialog(`<h3>Case ${i} · ${j}</h3><div class="selist">${L.map(x=>`<div class="selrow">${x.img?`<img src="${x.img}" alt="">`:`<i>${x.ico}</i>`}<span>${esc(x.l)}</span>${x.edit?`<button class="ib" type="button" data-sed="${x.id}" title="Modifier">${IB('pen')}</button>`:''}<button class="ib" type="button" data-sdel="${x.id}" title="Supprimer">${IB('bin')}</button></div>`).join('')}</div>
      <div class="actions">${L.length>1?`<button class="btn danger" type="button" id="sel-all">${IB('bin')}Tout supprimer</button>`:''}<span style="flex:1"></span><button class="btn" type="button" data-close>OK</button></div>`);
    document.querySelectorAll('[data-sdel]').forEach(b=>b.onclick=()=>{ const x=dgSelItems(i,j).find(x=>x.id===b.dataset.sdel); if(x){ x.del(); done(); draw(); } });
    document.querySelectorAll('[data-sed]').forEach(b=>b.onclick=()=>{ const x=dgSelItems(i,j).find(x=>x.id===b.dataset.sed); if(x) x.edit(); });
    if($('sel-all')) $('sel-all').onclick=()=>{ dgSelItems(i,j).forEach(x=>x.del()); done(); dlg.close(); }; };
  draw(); }
const dgMk=(i,j)=>S.dg&&S.dg.m?S.dg.m[i+','+j]:null;
/* arrivée par une porte : on sort du côté creusé, dos à la porte */
function dgDoorArr(dg,k){ const p=k.split(','), i=+p[0], j=+p[1], h=p[2]==='h', A=h?[i,j-1]:[i-1,j], B=[i,j], op=c=>!!(dg&&dg.c&&dg.c[c[0]+','+c[1]]), b=op(B)||!op(A); const c=b?B:A; return {k:c[0]+','+c[1],a:b?(h?4:2):(h?0:6)}; }
function dgCodes(){ const L=[], add=(dg,si,title)=>{ const M=dg&&dg.m||{}; for(const k in M){ const m=M[k]; if(m.code) L.push({code:m.code,k,si,title,kind:m.k}); }
    const D=dg&&dg.d||{}; for(const k in D){ const o=D[k]; if(o&&o.code){ const r=dgDoorArr(dg,k); L.push({code:o.code,k:r.k,a:r.a,dk:k,si,title,kind:'door'}); } } };
  add(S.dg,S.scene,'cette scène'); (S.scenes||[]).forEach((sc,i)=>{ if(i!==S.scene) add(sc.dg,i,sc.title||`Scène ${i+1}`); }); return L; }
function dgNewCode(){ const used=new Set(dgCodes().map(c=>c.code)); for(let n=0;n<17576;n++){ const c='TP'+String.fromCharCode(65+(n/676|0)%26,65+(n/26|0)%26,65+n%26); if(!used.has(c)) return c; } return 'TP'+Date.now(); }
function dgMarkClick(wx,wy){ const [i,j]=dgCell(wx,wy); if(!dgOpen(i,j)){ toast('Un passage se pose sur une case creusée',true); return; } const D=dgEnsure(); D.m=D.m||{}; const k=dgK(i,j);
  if(!D.m[k]){ D.m[k]={k:DG.tool==='tp'?'tp':DG.tool==='sign'?'sign':DG.tool==='sup'?'up':'down',code:dgNewCode(),to:''}; drawDgLater(); markDirty(); sync(); }
  dgMarkEdit(k); }
function dgMarkEdit(k){ const m=S.dg&&S.dg.m&&S.dg.m[k]; if(!m) return; const codes=dgCodes().filter(c=>!(c.si===S.scene&&c.k===k));
  openDialog(`<h3>${MK_LBL[m.k]}</h3>
    <div class="mkseg">${Object.entries(MK_LBL).filter(([v])=>v!=='door').map(([v,l])=>`<button type="button" class="wxb${m.k===v?' on':''}" data-mk="${v}">${mkIco(v)}<span>${l}</span></button>`).join('')}</div>
    <div class="field"><label class="cap" for="mk-code">Code de ce passage</label><input class="line-in" id="mk-code" value="${esc(m.code||'')}" maxlength="16" style="font-weight:800;letter-spacing:.08em;text-transform:uppercase"></div>
    <div class="field"><label class="cap" for="mk-to">Mène à</label><select class="line-in" id="mk-to"><option value="">— nulle part (arrivée seule) —</option>${codes.map(c=>`<option value="${esc(c.code)}" ${c.code===m.to?'selected':''}>${esc(c.code)} · ${esc(MK_LBL[c.kind]||'')} · ${esc(c.title)}</option>`).join('')}${m.to&&!codes.some(c=>c.code===m.to)?`<option value="${esc(m.to)}" selected>${esc(m.to)} (introuvable)</option>`:''}</select></div>
    <div class="field"><label class="cap">Regard à l'arrivée</label><div class="mkdir">${[7,0,1,6,-1,2,5,4,3].map(v=>v<0?`<button type="button" class="mkd0${m.a==null?' on':''}" data-md="" title="Garder l'orientation">·</button>`:`<button type="button" class="${m.a===v?'on':''}" data-md="${v}" title="Regarder dans cette direction"><i style="transform:rotate(${v*45}deg)">↑</i></button>`).join('')}</div></div>
    <div class="actions"><button class="btn danger" type="button" id="mk-del">${IB('bin')}Supprimer</button><span style="flex:1"></span><button class="btn" type="button" id="mk-ok">OK</button></div>`);
  let kind=m.k, md=m.a; document.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{ md=b.dataset.md===''?null:+b.dataset.md; document.querySelectorAll('[data-md]').forEach(x=>x.classList.toggle('on',x===b)); }); document.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{ kind=b.dataset.mk; document.querySelectorAll('[data-mk]').forEach(x=>x.classList.toggle('on',x===b)); });
  $('mk-del').onclick=()=>{ dlg.close(); delete S.dg.m[k]; drawDgLater(); fpsLater(); markDirty(); sync(); };
  $('mk-ok').onclick=()=>{ const code=String($('mk-code').value||'').trim().toUpperCase().replace(/\s+/g,'');
    if(code&&code!==m.code&&dgCodes().some(c=>c.code===code)){ toast('Ce code existe déjà',true); return; }
    m.k=kind; m.code=code||m.code; m.to=$('mk-to').value; if(md==null) delete m.a; else m.a=md; dlg.close(); drawDgLater(); FPS.sprites.clear(); fpsLater(); markDirty(); sync(); }; }
/* case libre la plus proche de l'arrivée (personne n'arrive sur la tête d'un autre) */
function dgFree(di,dj,toks,self){ const busy=(i,j)=>toks.some(o=>o!==self&&o.id!==(self&&self.id)&&!o.inveh&&['player','mob','npc'].includes(o.type)&&!(o.hp!=null&&o.hp<=0&&ALIVE(o))&&Math.floor(o.x/CELL)===i&&Math.floor(o.y/CELL)===j);
  const seen=new Set([di+','+dj]), Q=[[di,dj]]; while(Q.length){ const [i,j]=Q.shift(); if(!busy(i,j)) return [i,j]; if(seen.size>200) break;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([u,v])=>{ const k=(i+u)+','+(j+v); if(!seen.has(k)){ seen.add(k); Q.push([i+u,j+v]); } }); } return [di,dj]; }
/* MJ : un aventurier vient de poser le pied sur un passage */
function dgArrive(t,ci,cj,pi,pj){ const [i,j]=ci!=null?[ci,cj]:dgCell(t.x,t.y), m=dgPassAt(pi,pj,i,j); if(!m||!m.to) return false; const dest=dgCodes().find(c=>c.code===m.to); if(!dest){ toast(`${t.name} : destination ${m.to} introuvable`,true); return false; }
  const [di,dj]=dest.k.split(',').map(Number), dm=((dest.si===S.scene?S.dg:(S.scenes[dest.si]||{}).dg)||{}).m||{}, da=dest.a!=null?dest.a:dm[dest.k]&&dm[dest.k].a;
  if(da!=null){ t.ang=da*Math.PI/4; t.dir=((Math.round(da/2)%4)+4)%4; }
  if(dest.si===S.scene){ const [fi,fj]=dgFree(di,dj,S.tokens,t); t.x=(fi+.5)*CELL; t.y=(fj+.5)*CELL; dexAnchor(t); setTimeout(sync,0); moveTokenEl(t); tokenEl(t); send({t:'mv',id:t.id,x:t.x,y:t.y,s:t.s,dir:t.dir||0,ang:t.ang}); fowLater(); markDirty(); return true; }
  const sc=S.scenes[dest.si]; if(!sc) return false; sc.tokens=(sc.tokens||[]).filter(o=>o.id!==t.id);
  const [fi,fj]=dgFree(di,dj,sc.tokens,null); const o=clone(t); o.x=(fi+.5)*CELL; o.y=(fj+.5)*CELL; o.scene=true; sc.tokens.push(o); if(sc.order&&!sc.order.includes(o.id)) sc.order.push(o.id);
  S.tokens=S.tokens.filter(x=>x.id!==t.id); S.order=S.order.filter(id=>id!==t.id); if(cardId===t.id) closeCard();
  const title=sc.title||`Scène ${dest.si+1}`, left=S.tokens.some(x=>x.type==='player'&&x.owner);
  if(t.owner) netTo(t.owner,{t:'sys',text:`${MK_LBL[m.k]} : vous passez vers « ${title} ».`,priv:1});
  if(!left){ toast(`Le groupe passe vers « ${title} »`); gotoScene(dest.si); }
  else { toast(`${t.name} passe vers « ${title} »`); renderTokens(); renderTracker(); markDirty(); sync(); }
  return true; }

/* ---------- Hub : salle de béton 5 × 5 sous une lampe, où les aventuriers attendent et se voient ---------- */
function hubDg(){ const c={}; for(let i=0;i<5;i++) for(let j=0;j<5;j++) c[i+','+j]='hub|i'; return {on:true,hub:true,th:'hub',c,d:{},m:{}}; }
function hubScene(){ snapshot(); const pl=S.tokens.filter(t=>t.type==='player'&&!t.inveh).map(t=>clone(t)); const n=S.scenes.filter(x=>x.dg&&x.dg.hub).length;
  S.scenes.push({id:nid(),title:!S.scenes.length?'Prologue':n?`Table ${n+1}`:'Table',content:'',bg:'',bgW:0,bgH:0,geo:null,light:true,ground:GROUND0(),drawings:[],tokens:[],order:[],dg:hubDg()}); loadScene(S.scenes.length-1);
  const spots=[[1,1],[3,1],[1,3],[3,3],[2,1],[1,2],[3,2],[2,3],[0,0],[4,0],[0,4],[4,4],[2,0],[0,2],[4,2],[2,4]];
  pl.forEach((t,k)=>{ if(tok(t.id)) return; const [i,j]=spots[k%spots.length]; t.x=(i+.5)*CELL; t.y=(j+.5)*CELL; const dx=2-i, dy=2-j; t.dir=Math.abs(dx)>=Math.abs(dy)?(dx>0?1:3):(dy>0?2:0); t.scene=true; delete t.inveh; S.tokens.push(t); if(!S.order.includes(t.id)) S.order.push(t.id); });
  if(typeof PL!=='undefined') PL.forEach(P=>{ if(P.online&&!S.tokens.some(x=>x.owner===P.pid&&x.type==='player')) placePlayer(P.pid,2.5*CELL,2.5*CELL); });   /* les aventuriers connectés s'assoient */
  closeLeft(); renderAllBoard(); renderTracker(); renderScenes(); centerOn(2.5*CELL,2.5*CELL,1.2); markDirty(); sync(); }
function hubToggle(){ if(S.hub) hubOff(); else hubOn(); }
function hubOn(){ if(S.hub) return; closeCard(); closeLeft(); if(tool) setTool(tool);
  S.hub={dg:S.dg?clone(S.dg):null,tokens:clone(S.tokens),order:S.order.slice(),hour:S.hour,weather:S.weather,turn:S.turn};
  const spots=[[1,1],[3,1],[1,3],[3,3],[2,1],[1,2],[3,2],[2,3],[0,0],[4,0],[0,4],[4,4],[2,0],[0,2],[4,2],[2,4]];
  const P=S.tokens.filter(t=>t.type==='player'&&!t.inveh).map(t=>clone(t)); P.forEach((t,k)=>{ const [i,j]=spots[k%spots.length]; t.x=(i+.5)*CELL; t.y=(j+.5)*CELL; const dx=2-i, dy=2-j; t.dir=Math.abs(dx)>=Math.abs(dy)?(dx>0?1:3):(dy>0?2:0); delete t.inveh; });
  S.tokens=P; S.order=P.map(t=>t.id); S.turn=-1; S.dg=hubDg(); S.weather=''; hubPaint(); renderAllBoard(); renderTracker(); centerOn(2.5*CELL,2.5*CELL,1.2); toast('Table de jeu'); markDirty(); sync(); }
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
