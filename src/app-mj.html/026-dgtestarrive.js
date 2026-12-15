function dgTestArrive(){ if(!DGT.sc) return; const me=S.tokens.find(t=>t.id==='me'); if(!me) return; const i=Math.floor(me.x/CELL), j=Math.floor(me.y/CELL), k=i+','+j; if(k===DGT.cell) return; const pc=String(DGT.cell||'').split(',').map(Number); DGT.cell=k;
  const m=dgPassAt(pc.length===2?pc[0]:null,pc[1],i,j); if(!m||!m.to) return; let dest=null; DGT.sc.forEach((sc,si)=>{ for(const kk in ((sc.dg&&sc.dg.m)||{})) if(sc.dg.m[kk].code===m.to&&!dest) dest={si,c:kk.split(',').map(Number)}; for(const kk in ((sc.dg&&sc.dg.d)||{})) if(sc.dg.d[kk]&&sc.dg.d[kk].code===m.to&&!dest){ const r=dgDoorArr(sc.dg,kk); dest={si,c:r.k.split(',').map(Number),a:r.a}; } });
  if(!dest){ toast(`Destination ${m.to} introuvable`,true); return; }
  const dmk=(DGT.sc[dest.si].dg.m||{})[dest.c.join(',')], da=dest.a!=null?dest.a*Math.PI/4:dmk&&dmk.a!=null?dmk.a*Math.PI/4:null;
  fpsFade(m.k); setTimeout(()=>{ FPS.mv=0; const keep=FPS.cam?FPS.cam.a:0; if(dest.si!==DGT.si) dgTestScene(dest.si,dest.c); else { me.x=(dest.c[0]+.5)*CELL; me.y=(dest.c[1]+.5)*CELL; DGT.cell=dest.c.join(','); FPS.cam=null; followMe(); }
    const a=da!=null?da:keep; if(FPS.cam) FPS.cam.a=a; const me2=S.tokens.find(t=>t.id==='me'); if(me2) me2.ang=a; fpsLater(); fpsUnfade(); },340); }
function dgTestLoadOld(){ window.DGTEST=true; DGT.sc=null; if(!ME) ME='test'; const c={}, d={}, m={}, box=(x0,y0,w,h,st)=>{ for(let i=x0;i<x0+w;i++) for(let j=y0;j<y0+h;j++) c[i+','+j]=st; };
  /* une boucle qui traverse tous les styles : pierre → crypte → prairie → ruelle → ruines → désert → jungle → station → pierre */
  box(0,0,5,5,'pierre'); box(5,2,5,1,'pierre'); box(-3,1,3,3,'crypte');
  box(10,0,6,6,'crypte'); box(16,0,8,8,'prairie|s|i');
  box(19,8,2,12,'ruelle|s'); box(15,20,8,7,'ruines|s');
  box(5,22,10,3,'desert|s'); box(8,25,3,2,'desert|s'); box(0,18,5,9,'jungle|s');
  box(2,14,1,4,'station'); box(0,9,5,5,'station'); box(2,5,1,4,'station');
  d[dgEK(4,2,5,2)]={open:false}; d[dgEK(9,2,10,2)]={open:false}; d[dgEK(15,3,16,3)]={open:false}; d[dgEK(0,2,-1,2)]={s:1,f:1,open:false};
  d[dgEK(19,7,19,8)]={open:false}; d[dgEK(20,7,20,8)]={open:false}; d[dgEK(2,8,2,9)]={open:true}; d[dgEK(2,13,2,14)]={open:false};
  m['2,12']={k:'tp',code:'TEST1',to:'TEST2'}; m['22,6']={k:'tp',code:'TEST2',to:'TEST1'};
  m['13,5']={k:'down',code:'TEST3',to:'TEST4'}; m['21,25']={k:'up',code:'TEST4',to:'TEST3'};
  const veg={'17,1':'foret-arbre','22,1':'foret-arbre','17,6':'foret-buisson','23,5':'foret-herbe','16,4':'foret-herbe','21,7':'alien-arbre','18,7':'alien-buisson',
    '6,22':'desert-arbre','11,23':'desert-buisson','13,24':'desert-herbe','9,22':'desert-herbe','0,18':'marais-arbre','4,19':'marais-buisson','1,21':'marais-herbe','3,25':'foret-buisson','4,26':'glace-arbre','0,25':'glace-herbe','16,25':'glace-buisson'};
  const lum={'0,0':'candelabre','4,4':'candelabre','12,1':'brasero','14,4':'lanterne','19,10':'cyber','20,15':'cyber','19,19':'moderne','16,21':'bricole','21,24':'brasero','2,10':'moderne','8,23':'lanterne','2,19':'brasero'};
  S.dg={on:true,th:'pierre',c,d,m,veg,lum}; dgAutoWalls(S.dg); S.hour=21; S.weather=''; S.combat=null; S.fight=null; S.dexLock=false; FPS.skys=null; FPS.dst={};
  const race=(typeof VEHME!=='undefined'&&VEHME&&VEHME.race)||'humain', P=(id,name,race,sexe,x,y,dir)=>({id,type:'player',name,race,sexe,owner:'x'+id,hp:10,hpMax:10,x:(x+.5)*CELL,y:(y+.5)*CELL,s:1,dir});
  S.tokens=[{id:'me',type:'player',name:'Vous',owner:ME,race,sexe:'h',hp:10,hpMax:10,x:2.5*CELL,y:2.5*CELL,dir:1,s:1},
    P('tp1','Kara','humain','f',7,2,3), P('tp2','Grom','troll','h',18,2,2), P('tp3','Ursa','troll','f',21,4,3),
    P('tp4','Bzzt','droide','h',20,13,0), P('tp5','Kiku','droide','f',19,17,0), P('tp6','Azar','demon','h',9,23,1), P('tp7','Lilith','demon','f',12,24,3),
    {id:'tm1',type:'mob',name:'Cyber-Gobelin',img:'mobs/cyber-gobelin.webp',hp:6,hpMax:6,x:13.5*CELL,y:2.5*CELL,s:1,ico:'skull'},
    {id:'tm2',type:'mob',name:'Gnome Chapardeur',img:'mobs/gnome-chapardeur.webp',hp:8,hpMax:8,x:2.5*CELL,y:22.5*CELL,s:1,ico:'skull'},
    {id:'tn1',type:'npc',name:'Vieux sage',hp:5,hpMax:5,x:20.5*CELL,y:2.5*CELL,s:1,ico:'user'},
    {id:'tv1',type:'prop',kind:'vehicle',name:'Moto',ico:'car',x:17.5*CELL,y:22.5*CELL,s:1.6,veh:{factor:1,seats:2,pax:0}},
    {id:'ti1',type:'prop',kind:'item',inbox:true,ct:'caisse',name:'Caisse',x:-2.5*CELL,y:2.5*CELL,s:1,ico:'chest',data:{name:'Médikit'}},
    {id:'ti2',type:'prop',kind:'item',inbox:true,ct:'jarre',name:'Jarre',x:14.5*CELL,y:.5*CELL,s:1,ico:'chest',data:{name:'Pièces'}},
    {id:'ti3',type:'prop',kind:'item',inbox:true,ct:'coffre',name:'Coffre',x:1.5*CELL,y:25.5*CELL,s:1,ico:'chest',data:{name:'Trésor'}},
    {id:'ti4',type:'prop',kind:'item',inbox:true,ct:'tech',name:'Caisse tech',x:22.5*CELL,y:20.5*CELL,s:1,ico:'chest',data:{name:'Batterie'}},
    {id:'ti5',type:'prop',kind:'item',inbox:true,ct:'viande',name:'Restes',x:9.5*CELL,y:25.5*CELL,s:1,ico:'chest',data:{name:'Os'}}];
  S.order=[]; S.turn=-1; FPS.cam=null; FPS.dp=null; FPS.sprites&&FPS.sprites.clear(); renderTokens(); followMe(); toast('🔷 Mode test : complexe chargé (tous les styles)'); }
function dgTestMove(x,y,dir){ const me=S.tokens.find(t=>t.owner===ME&&t.type==='player'); if(!me) return; me.x=x; me.y=y; me.dir=dir;
  const [i,j]=dgCell(x,y), mk=dgMk(i,j); if(mk&&mk.to){ const k=Object.keys(S.dg.m).find(k=>S.dg.m[k].code===mk.to); if(k){ const [a,b]=k.split(',').map(Number); setTimeout(()=>{ me.x=(a+.5)*CELL; me.y=(b+.5)*CELL; fpsSync(); },260); } } }

/* ---------- volet du MJ ---------- */
/* ---------- sélection dans le volet : ce qui a des réglages s'y configure (porte, fenêtre, mur, décor, lumière, jeton) ---------- */
function dgDocked(){ const d=$('dgdrw'); return !!(d&&d.classList.contains('open')&&tool==='dgn'&&DG.tool==='sel'); }
function dgDock(fn){ if(!dgDocked()){ fn(); return; } DG.cfgFn=fn; DG.zone=null; DG.edgeSel=null; if(typeof closeCard==='function') closeCard(); renderDgPanel(); }
function dgRunCfg(){ const slot=$('dg-cfg'); if(!slot||!DG.cfgFn) return; let used=false; const od=window.openDialog;
  window.openDialog=h=>{ used=true; slot.innerHTML=`<div class="dg-cfgin">${h}</div>`; slot.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{ DG.cfgFn=null; DG.sel=null; DG.glow=null; DG.glowE=null; renderDgPanel(); drawDgLater(); }); };
  DG.cfgRe=1; try{ DG.cfgFn(); }catch(e){ console.warn(e); } finally{ window.openDialog=od; DG.cfgRe=0; }
  if(!used){ DG.cfgFn=null; slot.innerHTML=''; }
  slot.onclick=e=>{ if(e.target.closest('select,input,textarea,label')||!e.target.closest('button')) return; setTimeout(()=>{ if(DG.cfgFn) dgRunCfg(); else renderDgPanel(); drawDgLater(); },0); }; }
/* jeton (joueur, PNJ, mob) : sa fiche se range dans le volet tant que la construction est ouverte */
function dgDockCard(){ const c=$('card'), slot=$('dg-cardslot'); if(!c) return; if(slot&&cardId&&dgDocked()&&!$('dg-back')){ renderDgPanel(); return; } if(slot&&cardId&&dgDocked()){ if(c.parentNode!==slot) slot.appendChild(c); c.classList.add('docked'); c.classList.remove('volet'); DG.cfgFn=null; DG.zone=null; DG.edgeSel=null; const s2=$('dg-cfg'); if(s2) s2.innerHTML=''; }
  else if(c.parentNode!==document.body){ document.body.appendChild(c); c.classList.remove('docked'); } }
function renderDgPanel(){ const box=$('dg-body'); if(!box) return;
  { const c=$('card'); if(c&&box.contains(c)){ document.body.appendChild(c); c.classList.remove('docked'); } }
  try{ if(typeof FOLD!=='undefined'&&!localStorage.getItem('adb-fold-dg3')){ ['Passages','Plus'].forEach(t=>FOLD.add('dgdrw|'+t)); ['Végétation','Mobilier','Modèles','Peindre'].forEach(t=>FOLD.delete('dgdrw|'+t)); localStorage.setItem('adb-fold',JSON.stringify([...FOLD])); localStorage.setItem('adb-fold-dg3','1'); } }catch(e){}
  const wb=(id,ico,lbl,act)=>`<button type="button" class="wxb${act?' on':''}" id="${id}" title="${lbl}" aria-pressed="${act?'true':'false'}">${ico}<span>${lbl}</span></button>`;
  const T=tool==='dgn'?DG.tool:'', TH=Object.entries(DG_TH).filter(([k,t])=>!t.hidden);
  const hr=(id,v,lbl)=>`<div class="crange"><span class="cap">${lbl}</span><input type="range" min="1" max="8" step=".5" value="${v}" id="${id}" aria-label="${lbl}"><b id="${id}v">${String(v).replace('.',',')}</b></div>`;
  const pal=(part,cur,extra,attr)=>`<div class="dg-pal">${(extra||[]).map(([v,l,ic])=>`<button type="button" class="dg-x${cur===v?' on':''}" data-${attr||'pv'}="${v}" title="${l}" aria-label="${l}">${ic}</button>`).join('')}${TH.filter(([k,t])=>dgImgSet(k,part)&&(part==='floor'||(k!=='bitume'&&!DG_TH[k].water&&!(part==='ceil'&&(k==='interieur'||t.noCeil))))).map(([k,t])=>`<button type="button" class="${cur===k?'on':''}" data-${attr||'pv'}="${k}" title="${palLbl(k,part)}" aria-label="${palLbl(k,part)}"><img src="${dgThumb(k,part)}" alt=""></button>`).join('')}</div><div class="dg-palnm">${esc(((extra||[]).find(x=>x[0]===cur)||[])[1]||(DG_TH[cur]?palLbl(cur,part):''))}</div>`;   /* le nom de la texture choisie, sous la palette */
  const seg=(attr,L,cur)=>`<div class="wxrow dg-seg">${L.map(([v,l,ic])=>`<button type="button" class="wxb${cur===v?' on':''}" data-${attr}="${v}">${ic||''}<span>${l}</span></button>`).join('')}</div>`;
  const size=`<div class="crange"><span class="cap">Taille</span><input type="range" min="1" max="15" step="1" value="${DG.n}" id="dg-n" aria-label="Taille du pinceau"><b id="dg-nv">${DG.n} × ${DG.n}</b></div>`;
  const NONE=['','Aucun','<i>—</i>'], SKY=['-','Ciel ouvert',dgI('sky',1.6)];
  const SV=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const doorStyles=(cur,attr)=>dgDoorPick(cur,attr), doorStyles0=(cur,attr)=>`<div class="vegpick dg-styl">${dgDoorStyles().map(([k,l])=>`<button type="button" class="vegb${cur===k?' on':''}" data-${attr}="${k}" title="${esc(l)}"><img src="${dgThumb(k,'door')}" alt=""><small>${esc(l)}</small></button>`).join('')}</div>`;
  const winStyles=(cur,attr)=>`<div class="vegpick dg-styl">${dgWinStyles().map(([k,l])=>`<button type="button" class="vegb${cur===k?' on':''}" data-${attr}="${k}" title="${esc(l)}"><img src="${winThumb(k)}" alt=""><small>${esc(l)}</small></button>`).join('')}</div>`;
  const bT=DG.bT||'sol', isB=T==='brush', murT=['wall','iwall','unwall'].includes(T)||(isB&&bT==='mur'), solT=isB&&bT==='sol', plaT=isB&&bT==='plafond', doorT=T==='door'||T==='secret', decoT=['veg','lum','ob','deco','shopd','bombd','sup','swd','scrd','picd'].includes(T);
  let sub='', ttl='';
  if(T==='sel'){ const E=(S.dg&&S.dg.ew)||{}; let w=DG.edgeSel&&E[DG.edgeSel]; if(w&&w.wg&&w.wg.a&&w.wg.a!==DG.edgeSel&&E[w.wg.a]){ DG.edgeSel=w.wg.a; w=E[DG.edgeSel]; }   /* une part de baie : on règle toute la baie */
    if(DG.zone){ ttl='Zone'; const acts=[['dz-copy','Copier','<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'],['dz-cut','Couper','<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16L19 4M16 16L5 4"/>']].concat(DG.clip?[['dz-paste','Coller','<path d="M9 4h6v3H9z"/><path d="M9 5H6v15h12V5h-3"/>']]:[],[['dz-rot','Tourner','<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>'],['dz-del','Supprimer','<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>']]);
      sub=`<div class="wxrow dg-acts">${acts.map(([id,l,d])=>`<button type="button" class="wxb" id="${id}">${SV(d)}<span>${l}</span></button>`).join('')}</div>`; }
    else if(w&&!w.inv){ ttl=w.win?'Fenêtre':'Mur';
      sub=(w.win?`<span class="cap">Style de la fenêtre</span>${winStyles(w.ws||'','ews')}
        <span class="cap">Derrière la vitre</span><div class="vegpick"><button type="button" class="vegb${!wvTheme(w.view)?' on':''}" data-ewv="" title="On voit ce qu'il y a derrière"><b>Transparent</b></button>${Object.entries(WVT).map(([k,T])=>`<button type="button" class="vegb${wvTheme(w.view)===k?' on':''}" data-ewv="${k}" title="${T.l} : jour, nuit ou temps gris selon la scène"><img src="res/vues/${T.v[wvState().v]}.webp" alt="" style="object-fit:cover"><small>${T.l}</small></button>`).join('')}</div>
        ${wvTheme(w.view)?`<span class="cap">Partie du panorama</span><div class="wxrow dpseg">${[[-1,'Gauche'],[0,'Centre'],[1,'Droite']].map(([v,l])=>`<button type="button" class="wxb${(+w.vz||0)===v?' on':''}" data-ewz="${v}"><span>${l}</span></button>`).join('')}</div>`:''}
        <span class="cap">Taille de la baie (cases de large × de haut)</span><div class="wgmat">${[3,2,1].map(r=>[1,2,3].map(c=>{ const g=w.wg||{n:1,h:1}; return `<button type="button" class="${c<=g.n&&r<=g.h?'on':''}" data-wgn="${c}" data-wgh="${r}" title="${c} × ${r}"></button>`; }).join('')).join('')}</div><small class="meta">${(w.wg||{n:1}).n} × ${(w.wg||{h:1}).h} — la baie s'étend vers la droite (ou vers le bas sur un mur vertical)</small>
        <button class="btn ghost wide" type="button" id="ew-nowin">Reboucher la fenêtre</button>`:'')
        +(w.win?'':(()=>{ const hz=DG.edgeSel.endsWith(',h'), F=DG.ewFace||'both', cur=F==='a'?(w.ta||w.t):F==='b'?(w.tb||w.t):w.t, th=v=>`<img src="${dgThumb(v,'wall')}" alt="">`;
          return `<span class="cap">Texture du mur</span><div class="dg-slots">${[['both','Les deux',w.t],['a',hz?'Côté haut':'Côté gauche',w.ta||w.t],['b',hz?'Côté bas':'Côté droit',w.tb||w.t]].map(([k,l,v])=>`<button type="button" class="${F===k?'on':''}" data-ewf="${k}"><span>${l}</span><b>${th(v)}</b></button>`).join('')}</div>${pal('wall',cur,[],'ewt')}`; })()+`${hr('ew-h',+w.h||2,'Hauteur')}<button class="btn ghost wide danger" type="button" id="dz-wdel">${IB('bin')}Supprimer le mur</button>`); }
    else if(w&&w.inv){ ttl='Mur invisible'; sub=`<button class="btn ghost wide danger" type="button" id="dz-wdel">${IB('bin')}Supprimer</button>`; }
    else if(DG.clip) sub=`<div class="wxrow dg-acts"><button type="button" class="wxb" id="dz-paste">${SV('<path d="M9 4h6v3H9z"/><path d="M9 5H6v15h12V5h-3"/>')}<span>Coller</span></button></div>`; }
  else if(T==='rect'){ const sl=DG.pSlot||'sol', cur={sol:dgPS(),mur:dgPM(),plafond:dgPC()||''}, th=(v,part)=>v==='-'?dgI('sky',1.4):v?`<img src="${dgThumb(v,part)}" alt="">`:'<i>—</i>';
    sub=seg('pmo',[['add','Construire',SV('<path d="M12 5v14M5 12h14"/>')],['sub','Creuser',SV('<path d="M5 12h14"/>')]],DG.pmode||'add')
      +`<div class="dg-slots">${[['sol','Sol','floor'],['mur','Murs','wall'],['plafond','Plafond','ceil']].map(([k,l,part])=>`<button type="button" class="${sl===k?'on':''}" data-ps="${k}"><span>${l}</span><b>${th(cur[k],part)}</b></button>`).join('')}</div>`
      +hr('dg-h',DG.wh||2,'Hauteur des murs')+(sl==='plafond'&&cur.plafond&&cur.plafond!=='-'?hr('dg-pch',DG.pch||DG.wh||2,'Hauteur du plafond'):'')+pal(sl==='mur'?'wall':sl==='plafond'?'ceil':'floor',cur[sl],sl==='plafond'?[NONE,SKY]:[NONE])
      +`<span class="cap">Modèles</span><div class="wxrow dg-tpl">${DG_TPL.map(([k,l])=>`<button type="button" class="wxb" data-tpl="${k}"><span>${l}</span></button>`).join('')}</div>`; }
  else if(T==='tpl') sub=`<div class="wxrow dg-tpl">${DG_TPL.map(([k,l])=>`<button type="button" class="wxb${DG.tk===k?' on':''}" data-tpl="${k}"><span>${l}</span></button>`).join('')}</div>`;
  else if(solT){ const bX=DG.bX||dgDefTex('floor'); sub=size+pal('floor',bX); }
  else if(plaT){ const bX=DG.bX||dgDefTex('ceil'); sub=size+(bX!=='-'?hr('dg-ch',DG.ch||2,'Hauteur du plafond'):'')+pal('ceil',bX,[SKY]); }
  else if(murT){ const m=isB?'paint':T; sub=seg('mm',[['wall','Tracer',dgI('wall',1.6)],['iwall','Invisible',dgI('iwall',1.6)],['unwall','Retirer',dgI('nowall',1.6)],['paint','Peindre',dgI('paint',1.6)]],m)
      +(m==='paint'?size+pal('wall',DG.bX||dgDefTex('wall')):m==='wall'?hr('dg-h',DG.wh||2,'Hauteur')+pal('wall',DG.wt||dgPM()):''); }
  else if(doorT) sub=doorStyles(DG.ds||dgDefDoor(),'dsv');
  else if(T==='win') sub=winStyles(DG.ws||'crypte','wsv');
  else if(decoT){ const cat=DG.dcat||'veg';
    sub=seg('dcat',[['veg','Végétation'],['mob','Mobilier'],['sup','Supports'],['int','Interactif']],cat)+(cat==='sup'?`<span class="cap">Bars</span><div class="vegpick">${Object.entries(SUP).map(([k,l])=>`<button type="button" class="vegb${T==='sup'&&DG.supk==='bar:'+k?' on':''}" data-supk="bar:${k}" title="Bar ${l}"><img src="res/sup/${k}.png" alt=""><small>${l}</small></button>`).join('')}</div><span class="cap">Tables</span><div class="vegpick">${Object.entries(SUP).map(([k,l])=>`<button type="button" class="vegb${T==='sup'&&DG.supk==='table:'+k?' on':''}" data-supk="table:${k}" title="Table ${l}"><img src="res/sup/${k}-table.png" alt=""><small>${l}</small></button>`).join('')}</div>`:cat==='int'?`<div class="vegpick"><button type="button" class="vegb${T==='shopd'?' on':''}" data-int="shop" title="Commerce · petit objet : un commerçant, son stock se règle sur sa fiche ; se pose aussi sur un bar ou une table"><img src="res/sprites/commerce.png" alt=""><small>Commerce · petit</small></button><button type="button" class="vegb${T==='bombd'?' on':''}" data-int="bomb" title="Baril explosif · gros objet : minuteur, dégâts, rayon et effet se règlent sur sa fiche"><img src="res/sprites/baril.png" alt=""><small>Baril explosif · gros</small></button></div><span class="cap">Interrupteurs</span><div class="vegpick">${SWS.map(([k,l])=>`<button type="button" class="vegb${T==='swd'&&DG.swk===k?' on':''}" data-swk="${k}" title="${l} · se fixe sur un mur, côté de la case cliquée"><img src="res/inter/sw-${k}.png" alt=""></button>`).join('')}</div><span class="cap">Cadres</span><div class="vegpick">${Object.entries(PICF).map(([k,F])=>`<button type="button" class="vegb${T==='picd'&&DG.pick===k?' on':''}" data-pick="${k}" title="Cadre ${F.l.toLowerCase()} · s'accroche au mur, côté de la case cliquée"><img src="res/fame/${F.n}.png" alt=""></button>`).join('')}</div><span class="cap">Écrans</span><div class="vegpick">${Object.entries(SCR).map(([k,d])=>`<button type="button" class="vegb${T==='scrd'&&DG.scrk===k?' on':''}" data-scrk="${k}" title="${d.l} · petit objet : allumé, éteint ou GIF"><img src="res/inter/scr-${k}.png" alt=""><small>Petit</small></button>`).join('')}</div><span class="cap">Lumières</span><div class="vegpick">${Object.entries(LUM).map(([k,d])=>`<button type="button" class="vegb${T==='lum'&&DG.lk===k?' on':''}" data-lum="${k}" title="${d.l} · ${d.p?'petit objet : aussi sur un bar ou une table':'gros objet'}"><img src="res/lum/${k}.png" alt=""><small>${d.p?'Petit':'Gros'}</small></button>`).join('')}</div>`:cat==='veg'?`<div class="vegpick">${Object.keys(VEG_BIO).map(b=>Object.keys(VEG_K).map(k=>{ const key=b+'-'+k; return `<button type="button" class="vegb${T==='veg'&&DG.vk===key?' on':''}" data-veg="${key}" title="${VEG_K[k]} · ${VEG_BIO[b]}"><img src="res/vege/${key}.png" alt=""></button>`; }).join('')).join('')}</div>`
      :`<div class="vegpick">${Object.entries(OBJ).map(([k,d])=>`<button type="button" class="vegb${T==='ob'&&DG.ok===k?' on':''}" data-ob="${k}" title="${d.l} · ${SZ_L[objSz(k)].toLowerCase()}"><img src="res/sprites/${k}.png" alt=""><small>${objSz(k)==='p'?'Petit':'Gros'}</small></button>`).join('')}</div>`); }
  else if(T==='path') sub=seg('pst',[['terre','Terre'],['noire','Terre noire'],['claire','Terre claire']],DG.ps||'terre')+hr('dg-pw',DG.pw||1.4,'Largeur du sentier');
  const TN={sel:'Sélection',rect:'Pièce',tpl:'Modèles',wall:'Murs',iwall:'Murs',unwall:'Murs',door:'Porte',secret:'Porte',win:'Fenêtre',path:'Sentier',erase:'Effacer',veg:'Déco',lum:'Déco',ob:'Déco',deco:'Déco',shopd:'Déco',bombd:'Déco',swd:'Déco',scrd:'Déco',picd:'Déco',sup:'Déco',sup:'Passages',sdown:'Passages',sign:'Passages',tp:'Passages'};
  const tname=ttl?`Sélection · ${ttl}`:solT?'Sol':plaT?'Plafond':murT?'Murs':TN[T]||'Sélection';
  const CFG=T==='sel'&&!!(DG.cfgFn||DG.edgeSel||(typeof cardId!=='undefined'&&cardId&&dgDocked()));   /* objet sélectionné : le volet devient celui de ses réglages */
  if(CFG) box.innerHTML=`<div class="dg-cfghd"><button class="btn ghost" type="button" id="dg-back">${IB('left',2)}Construire</button></div>
    ${sub?`<div class="dg-sub">${sub}</div>`:''}<div id="dg-cfg" class="dg-cfg"></div><div id="dg-cardslot"></div>`;
  else box.innerHTML=`<div class="subttl">Construire</div>
    <div class="dg-tgrid">${wb('dg-sel',IB('hand'),'Sélection',T==='sel'||!T)}${wb('dg-rect',dgI('fit',1.7),'Pièce',T==='rect'||T==='tpl')}${wb('dg-bsol',dgI('floor',1.7),'Sol',solT)}${wb('dg-wall',dgI('wall',1.7),'Murs',murT)}${wb('dg-bpla',dgI('ceilt',1.7),'Plafond',plaT)}${wb('dg-door',dgI('door',1.7),'Porte',doorT)}${wb('dg-wwin',dgI('winw',1.7),'Fenêtre',T==='win')}${wb('dg-deco',SV('<path d="M12 3c-3 4-6 6-6 10a6 6 0 0 0 12 0c0-4-3-6-6-10z"/><path d="M12 21v-6"/>'),'Déco',decoT)}${wb('dg-path',dgI('pathw',1.7),'Sentier',T==='path')}${wb('dg-erase',IB('eraser'),'Effacer',T==='erase')}</div>
    <div class="dg-tname">${tname}</div>
    ${sub?`<div class="dg-sub">${sub}</div>`:''}
    ${T==='sel'?`<div id="dg-cfg" class="dg-cfg"></div><div id="dg-cardslot"></div>`:''}
    <button class="btn ghost wide dg-3d" type="button" id="dg-3d">${IB('eye')}Aperçu 3D</button>
    <div class="subttl">Passages</div>
    <div class="wxrow">${wb('dg-sup',dgI('sup',1.7),'Escalier ↑',T==='sup')}${wb('dg-sdown',dgI('sdown',1.7),'Escalier ↓',T==='sdown')}${wb('dg-sign',dgI('sign',1.7),'Panneau',T==='sign')}${wb('dg-tp',dgI('tp',1.7),'Zone TP',T==='tp')}</div>
    <div class="subttl">Plus</div>
    <button class="btn ghost wide danger" type="button" id="dg-clear">${IB('bin')}Tout reboucher</button>`;
  const clearSel=()=>{ DG.sel=null; DG.zone=null; DG.edgeSel=null; DG.cfgFn=null; };
  const pick=m=>{ DG.rect=null; DG.poly=null; if(m!=='sel') clearSel(); if(!dgOn()){ dgEnsure().on=true; } DG.tool=(DG.tool===m&&m!=='sel'&&tool==='dgn')?'sel':m; if(tool!=='dgn') setTool('dgn'); drawDgLater(); renderDgPanel(); };
  const on=(id,f)=>{ const b=$(id); if(b) b.onclick=f; };
  on('dg-back',()=>{ DG.cfgFn=null; DG.edgeSel=null; DG.sel=null; DG.glow=null; DG.glowE=null; DG.swSel=null; if(typeof closeCard==='function') closeCard(); renderDgPanel(); drawDgLater(); });
  const fx=()=>{ FPS.sprites.clear(); FPS.capK=null; drawDgLater(); fpsLater(); markDirty(); sync(); };
  box.querySelectorAll('[data-ob]').forEach(b=>b.onclick=()=>{ DG.ok=b.dataset.ob; DG.tool='ob'; renderDgPanel(); });
  box.querySelectorAll('[data-lum]').forEach(b=>b.onclick=()=>{ DG.lk=b.dataset.lum; DG.tool='lum'; renderDgPanel(); });
  box.querySelectorAll('[data-veg]').forEach(b=>b.onclick=()=>{ DG.vk=b.dataset.veg; DG.tool='veg'; renderDgPanel(); });
  box.querySelectorAll('[data-supk]').forEach(b=>b.onclick=()=>{ DG.supk=b.dataset.supk; DG.tool='sup'; renderDgPanel(); });
  box.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{ DG.pick=b.dataset.pick; DG.tool='picd'; renderDgPanel(); });
  box.querySelectorAll('[data-scrk]').forEach(b=>b.onclick=()=>{ DG.scrk=b.dataset.scrk; DG.tool='scrd'; renderDgPanel(); });
  box.querySelectorAll('[data-swk]').forEach(b=>b.onclick=()=>{ DG.swk=b.dataset.swk; DG.tool='swd'; renderDgPanel(); });
  box.querySelectorAll('[data-int]').forEach(b=>b.onclick=()=>{ DG.tool=b.dataset.int==='bomb'?'bombd':'shopd'; renderDgPanel(); });
  box.querySelectorAll('[data-dcat]').forEach(b=>b.onclick=()=>{ DG.dcat=b.dataset.dcat; renderDgPanel(); });
  box.querySelectorAll('[data-pst]').forEach(b=>b.onclick=()=>{ DG.ps=b.dataset.pst; renderDgPanel(); });
  box.querySelectorAll('[data-tpl]').forEach(b=>b.onclick=()=>{ if(T==='tpl'&&DG.tk===b.dataset.tpl){ pick('rect'); return; } DG.tk=b.dataset.tpl; DG.tool='tpl'; renderDgPanel(); });
  on('dg-sel',()=>pick('sel')); on('dg-rect',()=>pick('rect')); on('dg-wall',()=>pick(murT?T:'wall')); on('dg-door',()=>pick(doorT?T:'door')); on('dg-wwin',()=>pick('win')); on('dg-path',()=>pick('path')); on('dg-erase',()=>pick('erase'));
  on('dg-deco',()=>pick(decoT?T:'deco'));
  on('dg-3d',()=>{ const b=$('b-prev'); if(b) b.click(); });
  const brush=t=>{ if(isB&&DG.bT===t){ pick('sel'); return; } DG.bXs=DG.bXs||{}; if(DG.bT&&DG.bX) DG.bXs[DG.bT]=DG.bX; DG.bT=t; DG.bX=DG.bXs[t]||dgDefTex(t==='mur'?'wall':t==='plafond'?'ceil':'floor'); DG.tool='x'; pick('brush'); };
  on('dg-bsol',()=>brush('sol')); on('dg-bpla',()=>brush('plafond'));
  box.querySelectorAll('[data-mm]').forEach(b=>b.onclick=()=>{ const v=b.dataset.mm; if(v==='paint'){ DG.bXs=DG.bXs||{}; if(DG.bT&&DG.bX) DG.bXs[DG.bT]=DG.bX; DG.bT='mur'; DG.bX=DG.bXs.mur||dgDefTex('wall'); DG.tool='brush'; } else DG.tool=DG.wm=v; renderDgPanel(); drawDgLater(); });
  box.querySelectorAll('[data-dk]').forEach(b=>b.onclick=()=>{ const v=b.dataset.dk; DG.grl=v==='grl'?1:0; DG.tool=v==='secret'?'secret':'door'; renderDgPanel(); });
  box.querySelectorAll('[data-pmo]').forEach(b=>b.onclick=()=>{ DG.pmode=b.dataset.pmo; renderDgPanel(); drawDgLater(); });
  box.querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{ DG.pSlot=b.dataset.ps; renderDgPanel(); });
  box.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{ const v=b.dataset.pv; for(const k in DG_TPLC) delete DG_TPLC[k];
    if(isB) DG.bX=v; else if(murT) DG.wt=v; else if(T==='rect'){ const sl=DG.pSlot||'sol'; DG[sl==='sol'?'pS':sl==='mur'?'pM':'pC']=v; } renderDgPanel(); });
  if($('dg-h')) $('dg-h').oninput=e=>{ DG.wh=+e.target.value; $('dg-hv').textContent=String(DG.wh).replace('.',','); for(const k in DG_TPLC) delete DG_TPLC[k]; };
  if($('dg-pw')) $('dg-pw').oninput=e=>{ DG.pw=+e.target.value; $('dg-pwv').textContent=String(DG.pw).replace('.',','); };
  if($('dg-pch')) $('dg-pch').oninput=e=>{ DG.pch=+e.target.value; $('dg-pchv').textContent=String(DG.pch).replace('.',','); };
  if($('dg-ch')) $('dg-ch').oninput=e=>{ DG.ch=+e.target.value; $('dg-chv').textContent=String(DG.ch).replace('.',','); };
  on('dg-sup',()=>pick('sup')); on('dg-sdown',()=>pick('sdown')); on('dg-tp',()=>pick('tp')); on('dg-sign',()=>pick('sign'));
  box.querySelectorAll('[data-dsv]').forEach(b=>b.onclick=()=>{ DG.ds=b.dataset.dsv; DG.grl=0; DG.tool='door'; renderDgPanel(); });
  box.querySelectorAll('[data-wsv]').forEach(b=>b.onclick=()=>{ DG.ws=b.dataset.wsv; DG.tool='win'; renderDgPanel(); });
  on('dz-copy',()=>dgZoneCopy()); on('dz-cut',()=>dgZoneCopy(true)); on('dz-paste',()=>dgZonePaste()); on('dz-rot',dgZoneRotate); on('dz-del',dgZoneDel);
  /* mur ou fenêtre sélectionnés */
  const ew=DG.edgeSel&&S.dg&&S.dg.ew&&S.dg.ew[DG.edgeSel];
  on('dz-wdel',()=>{ if(S.dg.ew) delete S.dg.ew[DG.edgeSel]; if(S.dg.d) delete S.dg.d[DG.edgeSel]; DG.edgeSel=null; fx(); renderDgPanel(); });
  if(ew){ box.querySelectorAll('[data-ewf]').forEach(b=>b.onclick=()=>{ DG.ewFace=b.dataset.ewf; renderDgPanel(); });
    box.querySelectorAll('[data-ewt]').forEach(b=>b.onclick=()=>{ const v=b.dataset.ewt, F=DG.ewFace||'both'; if(F==='a') ew.ta=v; else if(F==='b') ew.tb=v; else { ew.t=v; delete ew.ta; delete ew.tb; } fx(); renderDgPanel(); });
    box.querySelectorAll('[data-ewv]').forEach(b=>b.onclick=()=>{ if(b.dataset.ewv) ew.view=b.dataset.ewv; else delete ew.view; winGrpSync(DG.edgeSel); fx(); renderDgPanel(); });
    box.querySelectorAll('[data-wgn]').forEach(b=>b.onclick=()=>{ winGrpSet(DG.edgeSel,+b.dataset.wgn,+b.dataset.wgh); fx(); renderDgPanel(); });
    box.querySelectorAll('[data-ewz]').forEach(b=>b.onclick=()=>{ ew.vz=+b.dataset.ewz; fx(); renderDgPanel(); });
    if($('ew-wz')) $('ew-wz').oninput=e=>{ ew.wz=+e.target.value; $('ew-wzv').textContent=Math.round(ew.wz*100)+' %'; fx(); };
    box.querySelectorAll('[data-ews]').forEach(b=>b.onclick=()=>{ if(b.dataset.ews) ew.ws=b.dataset.ews; else delete ew.ws; winGrpSync(DG.edgeSel); fx(); renderDgPanel(); });
    on('ew-nowin',()=>{ winGrpSet(DG.edgeSel,1,1); delete ew.win; delete ew.ws; delete ew.wg; fx(); renderDgPanel(); });
    if($('ew-h')) $('ew-h').oninput=e=>{ ew.h=+e.target.value; $('ew-hv').textContent=String(ew.h).replace('.',','); fx(); }; }
  if($('dg-n')) $('dg-n').oninput=e=>{ brushSize(+e.target.value); $('dg-nv').textContent=`${DG.n} × ${DG.n}`; drawDgLater(); };
  on('dg-clear',()=>confirmDialog('Tout reboucher','Toute la zone creusée de cette scène redevient de la roche.','Tout reboucher',()=>{ const D=dgEnsure(); D.c={}; D.w={}; D.cl={}; D.ew={}; D.d={}; D.veg={}; D.lum={}; D.ob={}; D.m={}; D.paths=[]; clearSel(); dgChanged(); renderDgPanel(); }));
  if(T==='sel'){ if(DG.cfgFn) dgRunCfg(); if(typeof cardId!=='undefined'&&cardId) dgDockCard(); } }

/* ---------- outils communs : type de scène, heure, taille de pinceau ---------- */
/* taille unique : pinceau du donjon (n × n cases) et gomme du brouillard (n m) */
function brushSize(n){ n=Math.max(1,Math.min(15,Math.round(n))); DG.n=n; if(typeof FOG!=='undefined') FOG.r=n; }
/* scène 2D (vue du dessus, outils de dessin) ou 3D (donjon, vue à la première personne) */
function sceneIs3D(){ return true; }   /* la 2D est retirée : toutes les scènes sont des donjons 3D */
/* ---------- DEX lock : chaque aventurier se déplace de DEX × 2 cases par tour ---------- */
function dexMax(t){ const P=t.owner&&typeof PL!=='undefined'?PL.get(t.owner):null, d=+((P&&P.sheet&&P.sheet.stats&&P.sheet.stats.DEX)??(t.stats&&t.stats.DEX)??0); return Math.max(1,d*2); }
/* zone de la phase : toutes les cases à DEX × 2 pas (ou moins) de la case de départ du tour ; on s'y promène librement */
const dexCell=t=>[Math.floor(t.x/CELL),Math.floor(t.y/CELL)];
function dexReach(a,max){ const R=new Set([a[0]+','+a[1]]); let fr=[a];
  for(let st=0;st<max&&fr.length;st++){ const nx=[]; fr.forEach(([i,j])=>[[1,0],[-1,0],[0,1],[0,-1]].forEach(([u,v])=>{ const k=(i+u)+','+(j+v); if(!R.has(k)&&dgPass(i,j,i+u,j+v)){ R.add(k); nx.push([i+u,j+v]); } })); fr=nx; } return R; }
function dexAnchor(t){ t.dxa=dexCell(t); }
/* ---------- combats lancés par un joueur : PA, attaque, bandeau FIGHT ---------- */
function dexDist(a,b,max){ if(a[0]===b[0]&&a[1]===b[1]) return 0; const seen=new Set([a[0]+','+a[1]]); let fr=[a];
  for(let st=1;st<=max&&fr.length;st++){ const nx=[]; for(const [i,j] of fr) for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){ const k=(i+u)+','+(j+v); if(seen.has(k)||!dgPass(i,j,i+u,j+v)) continue; if(i+u===b[0]&&j+v===b[1]) return st; seen.add(k); nx.push([i+u,j+v]); } fr=nx; } return Infinity; }
const paMax=t=>t.dxm!=null?Math.max(0,+t.dxm):Math.max(0,dexMax(t)-(t.paU||0));   /* PA du tour (DEX × 2) moins les attaques déjà portées */
function paLeft(t){ if(!t) return 0; const m=paMax(t), c=dexCell(t), d=dexDist(t.dxa||c,c,m); return Math.max(0,m-(isFinite(d)?d:m)); }
const atkTarget=t=>!!t&&!t.hidden&&!t.inveh&&(((t.type==='mob'||t.type==='npc')&&ALIVE(t))||t.kind==='bomb');
const myTok=()=>S.tokens.find(t=>t.type==='player'&&!t.inveh&&((typeof ME!=='undefined'&&ME&&t.owner===ME)||(FPS.self&&t.id===FPS.self)))||null;
const myTurn=()=>{ const me=myTok(), c=S.fight&&fightCur(); return !!(me&&c&&c.id===me.id); };
function atkAsk(id){ return false; if(!isPlayer||!S.atkOn) return false; const t=tok(id), me=myTok(); if(!atkTarget(t)||!me) return false;
  if(S.fight&&!myTurn()){ toast('Ce n\'est pas votre tour'); return true; }
  if(S.fight&&paLeft(me)<1){ toast('Plus de PA : cliquez sur Fini'); return true; }
  const contact=Math.hypot(t.x-me.x,t.y-me.y)/CELL<=1.6;
  let w=$('atksheet'); if(!w){ w=document.createElement('div'); w.id='atksheet'; document.body.appendChild(w); }
  w.innerHTML=`<span class="as-f">${faceHTML(t,'sm')}</span><b>${esc(t.name||(t.kind==='bomb'?'Baril':'Cible'))}</b><button type="button" class="as-go">${IB('sword',1.8)}Attaquer</button><button type="button" class="as-x" title="Fermer">${IB('x',2)}</button>`; w.hidden=false;
  w.querySelector('.as-go').onclick=()=>{ w.hidden=true; up({t:'atkpick',tid:t.id,name:t.name||'',contact:contact?1:0}); };
  w.querySelector('.as-x').onclick=()=>{ w.hidden=true; }; return true; }
/* tap en vue 2D (joueur) : la cible la plus proche du doigt */
function atkTapWorld(wx,wy){ if(!isPlayer||!S.atkOn) return false; const h=S.tokens.filter(t=>atkTarget(t)&&Math.hypot(t.x-wx,t.y-wy)<38*(t.s||1)+8).sort((a,b)=>Math.hypot(a.x-wx,a.y-wy)-Math.hypot(b.x-wx,b.y-wy))[0]; return h?atkAsk(h.id):false; }
/* PA restants et bouton Fini, pendant mon tour */
function atkHud(){ if(!isPlayer) return; let h=$('atkhud'); const on=!!(S.fight&&myTurn());
  if(!on){ if(h) h.hidden=true; return; } if(!h){ h=document.createElement('div'); h.id='atkhud'; document.body.appendChild(h); h.addEventListener('click',e=>{ if(e.target.closest('.ah-end')){ up({t:'endturn'}); h.hidden=true; toast('Tour terminé'); } }); }
  if(!h.dataset.k){ h.dataset.k='1'; h.innerHTML=`<button type="button" class="ah-end">Fini</button>`; } h.hidden=false; }   /* plus de décompte de PA : juste « Fini » */
/* bandeau : deux bandes noires se referment, FIGHT !!! en impact */
let FB_prev=null;
function fightWatch(){ const on=!!(S.fight&&S.fight.c); if(FB_prev===null){ FB_prev=on; return; } if(on&&!FB_prev&&!hubNow()) fightBanner(); FB_prev=on; atkHud(); }
function fightBanner(){ const o=document.createElement('div'); o.className='fightban'; o.innerHTML='<i class="fb-t"></i><i class="fb-b"></i><b>FIGHT !!!</b>'; document.body.appendChild(o); try{ navigator.vibrate&&navigator.vibrate([60,40,120]); }catch(e){} setTimeout(()=>o.remove(),2300); }

function dexLock(on){ S.dexLock=!!on; S.tokens.forEach(t=>{ if(t.type==='player') dexAnchor(t); }); dexPaint(); toast(on?'DEX lock : DEX × 2 cases par tour':'Déplacement libre'); markDirty(); sync(); }
function dexPaint(){ const b=$('b-dex'); if(!b) return; b.setAttribute('aria-pressed',S.dexLock?'true':'false'); b.innerHTML=S.dexLock?'<i>🔒</i>DEX':'<i>👟</i>DEX'; b.title=S.dexLock?'Déplacement limité : DEX × 2 cases par tour (cliquer pour libérer)':'Déplacement libre (cliquer pour limiter à DEX × 2 cases)'; }
function setScene3D(on){ dgEnsure().on=!!on; if(on) S.tokens.forEach(t=>{ if(dgSnap(t)) moveTokenEl(t); });
  if(!on&&tool==='dgn') setTool('dgn'); if(on&&(tool==='map'||tool==='fog')) setTool(tool);
  const crOpen=$('ldraw').classList.contains('open')||$('dgdrw').classList.contains('open'); sceneMode();
  if(crOpen) openLeft(on?'dgdrw':'ldraw',true);
  drawDgLater(); renderAllBoard(); markDirty(); sync(); }
function sceneMode(){ if(!isPlayer&&S.scene>=0&&!dgOn()&&!S.combat) dgEnsure().on=true; hubPaint(); document.documentElement.classList.toggle('sc3d',sceneIs3D()); if(sceneIs3D()&&$('ldraw').classList.contains('open')){ $('ldraw').classList.remove('open'); if(tool==='map') setTool('map'); } if(!sceneIs3D()&&$('dgdrw').classList.contains('open')){ $('dgdrw').classList.remove('open'); if(tool==='dgn') setTool('dgn'); } }
/* heure du jour : pilote le ciel 3D, la lumière et le brouillard de la carte 2D (remplace Jour / Nuit) */
const hhmm=h=>{ let m=Math.round(((h%24)+24)%24*60)%1440; return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); };
function setHour(h,fine){ S.hour=fine?((Math.round(h*60)/60)%24+24)%24:((Math.round(h*4)/4)%24+24)%24; { const e=document.getElementById('tb-hr'); if(e) e.textContent=hhmm(S.hour); } const was=S.light; S.light=dgDay(S.hour)>=.35; dgClockPaint(); fpsLater(); if(was!==S.light){ fondHold=true; try{ renderBoard(); renderTracker(); } finally{ fondHold=false; } } markDirty(); syncLater(); }
function clockHTML(){ return `<div class="dgclock"><svg id="dg-clk" viewBox="0 0 120 120" aria-label="Heure du jour (glisser ou molette)"><defs><linearGradient id="dgclkg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0f5"/><stop offset=".5" stop-color="#f6c58c"/><stop offset="1" stop-color="#1a2244"/></linearGradient></defs>
      <circle cx="60" cy="60" r="54" fill="url(#dgclkg)" stroke="var(--rule)"/>${Array.from({length:24},(_,i)=>{ const a=i/24*2*Math.PI, r1=i%6?49:45; return `<line x1="${60-Math.sin(a)*r1}" y1="${60+Math.cos(a)*r1}" x2="${60-Math.sin(a)*53}" y2="${60+Math.cos(a)*53}" stroke="rgba(0,0,0,.35)" stroke-width="${i%6?1:2}"/>`; }).join('')}
      <circle cx="60" cy="60" r="30" fill="var(--paper)"/><g id="dg-clkh"></g><text id="dg-clkt" x="60" y="66" text-anchor="middle"></text></svg></div>`; }
function clockWire(){ const ck=$('dg-clk'); if(!ck) return; dgClockPaint();
  const at=e=>{ const r=ck.getBoundingClientRect(), dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2); let a=Math.atan2(-dx,dy); if(a<0) a+=2*Math.PI; setHour(a/(2*Math.PI)*24); };
  ck.onpointerdown=e=>{ e.preventDefault(); ck.setPointerCapture(e.pointerId); at(e); ck.onpointermove=at; };
  ck.onpointerup=ck.onpointercancel=()=>{ ck.onpointermove=null; };
  ck.addEventListener('wheel',e=>{ e.preventDefault(); setHour(dgHour()+(e.deltaY>0?.25:-.25)); },{passive:false}); }
function dgClockPaint(){ const g=$('dg-clkh'), t=$('dg-clkt'); if(!g) return; const h=dgHour(), a=h/24*2*Math.PI, day=dgDay(h), px=60-Math.sin(a)*42, py=60+Math.cos(a)*42;
  g.innerHTML=`<line x1="${60-Math.sin(a)*31}" y1="${60+Math.cos(a)*31}" x2="${px}" y2="${py}" stroke="var(--ink)" stroke-width="2"/>`+(day>.35?`<circle cx="${px}" cy="${py}" r="8" fill="#ffd34d" stroke="#e39b1d" stroke-width="2"/>`:`<circle cx="${px}" cy="${py}" r="7.5" fill="#ecebdc" stroke="#8b8fa8" stroke-width="1.5"/><circle cx="${px+3.5}" cy="${py-2}" r="6" fill="#1a2244"/>`);
  t.textContent=hhmm(h); }
/* ---------- vue à la première personne ---------- */
const HAND_WRIST={troll:.5};   /* hauteur de la base du pouce dans l'image des mains (0 = haut) : le bord de la table s'y aligne sur PC */
const HANDS={"humain": "res/mains/humain.webp", "troll": "res/mains/troll.webp", "demon": "res/mains/demon.webp", "trifide": "res/mains/trifide.webp", "droide": "res/mains/droide.webp"};HANDS.elfe=HANDS.humain;
/* contenants (choisis par le MJ) et dépouille : images vues en 3D */
const DGSPR={"coffre": "res/sprites/coffre.png", "caisse": "res/sprites/caisse.png", "tech": "res/sprites/tech.png", "jarre": "res/sprites/jarre.png", "viande": "res/sprites/viande.png", "epave": "res/sprites/epave.png", "commerce": "res/sprites/commerce.png", "baril": "res/sprites/baril.png"};
const CONT={coffre:'Coffre',caisse:'Caisse',tech:'Caisse tech',jarre:'Jarre',viande:'Tas de chair',epave:'Épave'};
const SPR_H={commerce:.5,baril:.8,mklamp:1.45,mkup:1,mktp:.95,coffre:.48,caisse:.55,tech:.55,jarre:.55,viande:.4,epave:.48};
const DGIM={};
/* aventuriers vus par les autres : sprite en pied selon la race et le sexe (res/persos/<race>-<h|f>.png) */
/* véhicules vus en 3D : sprite par facteur (res/vehicules/facteur<n>.png) + pastille du nombre de passagers */
const VEHSPR=[1];
function vehKey(t){ const f=t.kind==='vehicle'&&t.veh&&+t.veh.factor; return f&&VEHSPR.includes(f)?'facteur'+f:null; }
const PERSOS=['humain-h','humain-f','troll-h','troll-f','droide-h','droide-f','demon-h','demon-f','trifide-h','trifide-f','elfe-h','elfe-f'], PERSO_ALIAS={};
function persoKey(t){ if(t.type!=='player') return null; const r=PERSO_ALIAS[t.race]||t.race||'humain', k=r+'-'+(t.sexe==='f'?'f':'h'); return PERSOS.includes(k)?k:null; }
function persoImg(k){ const id='p:'+k; let im=DGIM[id]; if(!im){ im=DGIM[id]=new Image(); im.onload=()=>{ FPS.sprites.clear(); fpsLater(); }; im.src='res/persos/'+k+'.png'; } return im.complete&&im.naturalWidth?im:null; }
function dgImg(k){ if(!DGSPR[k]) return null; let im=DGIM[k]; if(!im){ im=DGIM[k]=new Image(); im.onload=()=>{ FPS.sprites.clear(); fpsLater(); }; im.src=DGSPR[k]; } return im.complete&&im.naturalWidth?im:null; }
/* aventurier : à 0 PV il est à terre (couché), à −1 PV il devient un tas de chair ; MOB et PNJ meurent à 0 PV */
const dgDead=t=>ALIVE(t)&&t.hp!=null&&(t.type==='player'?t.hp<0:t.hp<=0);
const dgDown=t=>t&&t.type==='player'&&t.hp!=null&&+t.hp===0;
const dgSprK=t=>dgDead(t)?(isRobot(t)?'epave':'viande'):(t.box||t.inbox)?(CONT[t.ct]?t.ct:'coffre'):null;
const FPS={tex:null,texK:'',el:null,cam:null,anim:null,queue:null,sprites:new Map(),raf:0,mode:null};
/* textures dessinées par le MJ : res/themes/<thème>/mur.png, sol.png, plafond.png, porte.png (sinon texture générée) */
const THF={wall:'mur',floor:'sol',ceil:'plafond',door:'porte'}, THIM={};
function thImg(k,f){ const key=k+'/'+f; if(!(key in THIM)){ const im=new Image(); THIM[key]=im; im.onload=()=>{ FPS.tex=null; FPS.skys=null; fpsLater(); }; im.onerror=()=>{ THIM[key]=null; }; im.src='res/themes/'+key+'.png'; }
  const im=THIM[key]; return im&&im.complete&&im.naturalWidth?im:null; }
/* vignette d'une texture (sol, mur ou plafond) pour la palette */
const DGTHUMB={};
/* styles de portes et de fenêtres proposés au dessin ('' = selon le décor) */
/* seules les textures dessinées (images) sont proposées ; « blanc » (le construct) et la mer restent */
/* nom affiché d'une texture selon l'usage (un même thème peut être un sol et une façade) */
