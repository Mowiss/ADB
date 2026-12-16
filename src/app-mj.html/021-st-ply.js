const ST_PLY={brulure:'burn',saignement:'bleed',etourdi:'stun',hypostasie:'hypoesthesia',pastop:'pasTop',entrave:'snare',maladie:'sick',frenesie:'frenzy',pompette:'pompette1',pinte:'pompette2',eclate:'pompette3',crado:'crado',terrifie:'terrified',piteux:'piteux',encombre:'encumbered',trempe:'soaked',fracture:'fracture'};
function toggleSt(t,k){ if(t.type==='player'&&t.owner&&ST_PLY[k]&&typeof netTo==='function'&&PL.get(t.owner)&&PL.get(t.owner).online){ const on=!effSt(t).includes(k); netTo(t.owner,{t:'fx',key:ST_PLY[k],on}); toast(on?'État envoyé sur sa fiche':'État retiré de sa fiche');
    { const A=new Set(t.ast||[]); if(on){ if(ST_DRUNK.includes(k)) ST_DRUNK.forEach(d=>A.delete(d)); A.add(k); } else A.delete(k); t.ast=[...A]; tokenEl(t); renderCard(); if(typeof hubRender==='function') hubRender(true); if(typeof tminRefresh==='function') tminRefresh(); sync(); }   /* affiché tout de suite, sans attendre le retour de la fiche */ return; }
  const L=new Set(t.st||[]); if(L.has(k)) L.delete(k); else { if(ST_DRUNK.includes(k)) ST_DRUNK.forEach(d=>L.delete(d)); L.add(k); }
  t.st=[...L]; if(!t.st.length) delete t.st; tokenEl(t); renderCard(); markDirty(); sync(); }
/* frénésie : un 💨 toutes les 2 secondes, dans une direction au hasard */
setInterval(()=>{ document.querySelectorAll('.tk.st-frenesie .puff').forEach(el=>{ el.style.setProperty('--a',(Math.random()*360|0)+'deg'); el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); }); },2000);
/* ===== Sang : gerbe à la mort, traces du saignement ===== */
const HPPREV=new Map(), BLEED=new Map();
function splatBurst(t,col,cnt){ const w=document.createElement('div'); w.className='splat'; w.style.left=t.x+'px'; w.style.top=t.y+'px'; if(col) w.style.setProperty('--bc',col); const sc=(t.s||1)*(cnt?.6:1), r=rnd(Date.now()|0);
  let h=''; for(let i=0;i<(cnt||22);i++){ const a=r()*Math.PI*2, d=(30+r()*70)*sc; h+=`<i style="--x:${(Math.cos(a)*d).toFixed(0)}px;--y:${(Math.sin(a)*d).toFixed(0)}px;--w:${(3+r()*7)*sc}px;animation-delay:${(r()*.08).toFixed(2)}s"></i>`; }
  w.innerHTML=h; $('world').appendChild(w); setTimeout(()=>w.remove(),900); }
function addBlood(b){ (S.blood=S.blood||[]).push(b); if(S.blood.length>1500) S.blood.splice(0,S.blood.length-1500); renderBlood(); markDirty(); syncLater(); }
/* machines : droïdes et MOBs robotiques (huile et boulons au lieu du sang, épave à la mort) */
function isRobot(t){ return !!t&&(t.robot||t.race==='droide'||/dro[iï]d|robot|\bbot\b|bots?$|^[a-zé]*bot|m[ée]ca|automate|cyborg|androïde|android|t[ée]l[ée]bot/i.test(t.name||'')); }
/* PV qui changent : croix vertes qui montent (soin) ; tremblement + éclaboussures (blessure) */
function hpFx(t,d){ if(!d) return; if(typeof hubNow==='function'&&hubNow()){ if(d<0&&!isPlayer&&t.hp>0) hubBleed(t,-d); if(d<0&&typeof goreHit==='function') goreHit(t,-d,false); setTimeout(()=>hubHpFx(t.id,d),80); return; }   /* table : soin / blessure sur la pastille */
  const spots=()=>{ const L=[]; if(t.x!=null){ L.push({w:true,x:t.x,y:t.y}); } return L; };
  if(d>0){ spots().forEach(p=>{ const w=document.createElement('div'); w.className='healfx'+(p.w?'':' fix'); w.style.left=p.x+'px'; w.style.top=(p.w?p.y-20*(t.s||1):p.y+30)+'px';
      let h=''; for(let i=0;i<7;i++) h+=`<i style="--x:${((Math.random()-.5)*(p.w?56:70)*(t.s||1)).toFixed(0)}px;--d:${(Math.random()*.5).toFixed(2)}s;--h:${(55+Math.random()*45).toFixed(0)}px">✚</i>`;
      w.innerHTML=h; (p.w?$('world'):document.body).appendChild(w); setTimeout(()=>w.remove(),2300); }); return; }
  const rob=isRobot(t); 
  const el=document.querySelector(`.tk[data-id="${t.id}"]`); if(el){ el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); setTimeout(()=>el.classList.remove('hit'),500); }
  if(typeof hubNow==='function'&&hubNow()){ if(!isPlayer&&t.hp>0) hubBleed(t,-d); hubHit(t); return; }   /* table de jeu : ça saigne sur la table */
  splatBurst(t,rob?'#9aa3ad':'#a10f12',10);
  if(!isPlayer&&t.hp>0){ const n=Math.min(7,2+Math.round(-d)); for(let i=0;i<n;i++){ const a=Math.random()*6.28, r=(14+Math.random()*40)*(t.s||1);
      addBlood({k:rob?'n':'d',x:Math.round(t.x+Math.cos(a)*r),y:Math.round(t.y+Math.sin(a)*r),r:rob?4+Math.round(Math.random()*3):2+Math.round(Math.random()*4),n:(Math.random()*1e5)|0}); } } }
function splat(t){ if(typeof hubNow==='function'&&hubNow()){ if(typeof goreHit==='function') setTimeout(()=>goreHit(t,8,true),60); if(!isPlayer) hubBleed(t,6,true); hubHit(t); return; } if(isRobot(t)){ splatBurst(t,'#1a1a1c'); if(!isPlayer){ addBlood({k:'b',x:Math.round(t.x),y:Math.round(t.y),r:Math.round(30*(t.s||1)),n:hashStr(t.id+Date.now())%100000}); for(let i=0;i<6;i++){ const a=Math.random()*6.28, r=(20+Math.random()*50)*(t.s||1); addBlood({k:'n',x:Math.round(t.x+Math.cos(a)*r),y:Math.round(t.y+Math.sin(a)*r),r:4+Math.round(Math.random()*3),n:(Math.random()*1e5)|0}); } } return; }
  splatBurst(t); if(!isPlayer) addBlood({k:'s',x:Math.round(t.x),y:Math.round(t.y),r:Math.round(34*(t.s||1)),n:hashStr(t.id+Date.now())%100000}); }
function bleedTrail(t){ if(isPlayer) return; const E=effSt(t); if(E.includes('maladie')) trail(t,'m'); if(E.includes('trempe')) trail(t,'w'); if(!E.includes('saignement')) return; trail(t,'d'); }
function trail(t,k){ const id=t.id+k, p=BLEED.get(id);
  if(!p){ BLEED.set(id,[t.x,t.y]); return; } const dd=Math.hypot(t.x-p[0],t.y-p[1]); if(dd<38) return; BLEED.set(id,[t.x,t.y]);
  /* gouttes semées le long du chemin parcouru */
  const n=Math.min(8,2+Math.round(dd/30)); for(let i=0;i<n;i++){ const u=(i+Math.random())/n; addBlood({k,x:Math.round(p[0]+(t.x-p[0])*u+(Math.random()-.5)*18),y:Math.round(p[1]+(t.y-p[1])*u+(Math.random()-.5)*18),r:3+Math.round(Math.random()*4),n:(Math.random()*1e5)|0}); } }
function bloodShape(b){ if(b.k==='c'){ const r=rnd(b.n||1), a=(r()*180).toFixed(0), L=b.r*2.6, W=b.r;   /* douille de laiton */
    return `<g data-sh="${b.n}" transform="rotate(${a} ${b.x} ${b.y})"><rect x="${(b.x-L/2).toFixed(1)}" y="${(b.y-W/2).toFixed(1)}" width="${L.toFixed(1)}" height="${W.toFixed(1)}" rx="${(W*.3).toFixed(1)}" fill="#d9a634" stroke="#6b4a10" stroke-width="${(W*.22).toFixed(2)}"/><rect x="${(b.x-L/2).toFixed(1)}" y="${(b.y-W/2).toFixed(1)}" width="${(L*.22).toFixed(1)}" height="${W.toFixed(1)}" fill="#a9781e"/><rect x="${(b.x-L*.1).toFixed(1)}" y="${(b.y-W*.38).toFixed(1)}" width="${(L*.5).toFixed(1)}" height="${(W*.22).toFixed(1)}" fill="#f6dc8a" opacity=".8"/></g>`; }
  if(b.k==='n'){ const r=rnd(b.n||1), a0=r()*1.05, R=b.r, pts=[]; for(let i=0;i<6;i++){ const a=a0+i*Math.PI/3; pts.push((b.x+Math.cos(a)*R).toFixed(1)+' '+(b.y+Math.sin(a)*R).toFixed(1)); }
    return `<path d="M${pts.join('L')}Z" fill="#8d959e" stroke="#3b4048" stroke-width="${(R*.28).toFixed(1)}"/><circle cx="${b.x}" cy="${b.y}" r="${(R*.42).toFixed(1)}" fill="#2a2e34"/>`; }
  const r=rnd(b.n||1), col=b.k==='s'?'#7c0b0e':b.k==='b'||b.k==='o'?'#141210':b.k==='m'?'#5a3a17':b.k==='w'?'#3d8fd8':b.k==='g'||b.k==='G'?'#3f8f1a':'#8a0f12';
  if(b.k==='d'||b.k==='m'||b.k==='w'||b.k==='g'||b.k==='o'){ let h=`<circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="${col}" opacity=".85"/>`; for(let i=0;i<2;i++){ const a=r()*6.28, d=b.r*(1.4+r()); h+=`<circle cx="${(b.x+Math.cos(a)*d).toFixed(1)}" cy="${(b.y+Math.sin(a)*d).toFixed(1)}" r="${(b.r*(.25+r()*.3)).toFixed(1)}" fill="${col}" opacity=".8"/>`; } return h; }
  const R=b.r, pts=[]; const n=14; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, rr=R*(.55+r()*.5); pts.push([b.x+Math.cos(a)*rr,b.y+Math.sin(a)*rr]); }
  let d='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z', h=`<path d="${d}" fill="${col}" opacity=".88" stroke="${col}" stroke-width="${(R*.25).toFixed(1)}" stroke-linejoin="round"/>`;
  for(let i=0;i<16;i++){ const a=r()*Math.PI*2, dd=R*(1+r()*1.6), rr=R*(.05+r()*.16), x=b.x+Math.cos(a)*dd, y=b.y+Math.sin(a)*dd;
    h+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="${col}" opacity=".85"/>`;
    if(r()<.45) h+=`<path d="M${(b.x+Math.cos(a)*R*.7).toFixed(1)} ${(b.y+Math.sin(a)*R*.7).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${col}" stroke-width="${(rr*1.1).toFixed(1)}" stroke-linecap="round" opacity=".8"/>`; }
  return h; }
function renderBlood(){ const g=$('blood'); if(!g) return; g.innerHTML=(S.blood||[]).map(bloodShape).join(''); }
function eraseBlood(p){ const L=S.blood||[]; const k=L.findIndex(b=>Math.hypot(b.x-p.x,b.y-p.y)<=(b.k==='s'?b.r*1.6:b.r*2.5)+10); if(k<0) return false; L.splice(k,1); renderBlood(); markDirty(); syncLater(); return true; }

/* ===== Lucioles : une nuée de points lumineux ===== */
function swarmHTML(t){ if(t.stamp!=='lucioles'||lightState(t)==='off') return ''; const r=rnd(hashStr(t.id)); let h='<div class="swarm">';
  const R=()=>((r()-.5)*70).toFixed(0)+'px';
  for(let i=0;i<16;i++) h+=`<b style="--x1:${R()};--y1:${R()};--x2:${R()};--y2:${R()};--x3:${R()};--y3:${R()};--x4:${R()};--y4:${R()};--d:${(1.6+r()*2.4).toFixed(2)}s;--g:${(.5+r()*1.4).toFixed(2)}s;--t:-${(r()*3).toFixed(2)}s"></b>`;
  return h+'</div>'; }
function faceHTML(t,cls){
  if(t.stamp&&typeof MAP!=='undefined'){ const s=t.s||1, f=cls==='sm'?1:Math.min(3,72*s*.06)*.6/(3*s)/1.1; return MAP.stampMarkup(t.stamp,f); }
  const ico=()=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${cls==='sm'?1.8:1.6}" stroke-linecap="round" stroke-linejoin="round">${IC[t.ico]||IC[TYPES[t.type]?.def||'skull']}</svg>`;
  /* image en ligne (bestiaire du livre) : si elle ne charge pas, l'icône reprend sa place */
  if(t.kind==='bomb'&&!t.img) return `<img src="res/sprites/baril.png" alt="" style="object-fit:contain">`;
  if(t.kind==='shop'&&!t.img) return `<img src="res/sprites/commerce.png" alt="" style="object-fit:contain">`;   /* commerce : la caisse */
  if(t.img) return /^https?:/.test(t.img)?`<img src="${esc(t.img)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()" hidden onload="this.hidden=false;this.nextElementSibling&&this.nextElementSibling.remove()">${ico()}`:`<img src="${t.img}" alt="">`;
  if(t.ico==='emoji'&&t.emo) return `<svg viewBox="0 0 24 24" class="emo"><text x="12" y="13" text-anchor="middle" dominant-baseline="central" font-size="17">${esc(t.emo)}</text></svg>`;
  if(t.ico==='initials'&&t.name){ const s=t.name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase(); return `<span class="ini">${esc(s)}</span>`; }
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${cls==='sm'?1.8:1.6}" stroke-linecap="round" stroke-linejoin="round">${IC[t.ico]||IC[TYPES[t.type].def]}</svg>`;
}
const hpRatio=t=>t.hpMax?clamp(t.hp/t.hpMax,0,1):1;
const hpCls=p=>p<=.25?'crit':p<=.5?'low':'';
function tokenHTML(t){
  const p=hpRatio(t), C=2*Math.PI*46, alive=ALIVE(t);
  return `${alive?`<svg class="ring" viewBox="0 0 100 100"><circle class="bgc" cx="50" cy="50" r="46"/><circle class="hp ${hpCls(p)}" cx="50" cy="50" r="46" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-p)).toFixed(1)}"/></svg>`:''}
    <div class="face"${t.stamp?` style="--sd:-${(hashStr(t.id)%50)/10}s;--sa:${SWAY[t.stamp]||0}deg"`:""}>${faceHTML(t)}</div>${emberHTML(t)}${swarmHTML(t)}${stHTML(t)}${t.type==='player'?'<i class="mineo"></i>':''}
    ${alive?`<div class="dead">${SKULL}</div><svg class="turn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${IC.hand}</svg>`:''}
    ${t.type==='prop'&&t.note?'<i class="ndot"></i>':''}
    ${t.type==='light'?`<div class="halo" style="width:${t.r*2}px;height:${t.r*2}px"></div>`:''}
    ${lightHTML(t)}
    ${t.name&&t.type!=='light'?`<div class="nm">${esc(t.name)}</div>`:''}`;
}
function tokenEl(t){
  let el=document.querySelector(`.tk[data-id="${t.id}"]`);
  if(!el){ el=document.createElement('div'); el.dataset.id=t.id; $('tokens').appendChild(el); if(!isPlayer) bindToken(el); }
  el.className=`tk ${t.type}`+(t.hidden?' hid':'')+(t.inbox?' inbox':'')+(t.inveh?' inveh':'')+(t.box?' box':'')+(t.kind==='deco'?' deco':'')+(t.kind==='bomb'||t.kind==='shop'?' spr':'')+(SWAY[t.stamp]?' sway':'')+(ALIVE(t)&&t.hp<=0?' down':'')+(cardId===t.id?' open':'')+(SEL.has(t.id)?' sel':'')+(curTurnId()===t.id?' current':'')+(isPlayer&&ME&&t.owner===ME&&t.kind!=='vehicle'?' mine':'')+(t.stamp==='lucioles'?' flies'+(lightState(t)==='off'?' off':''):'')+stClasses(t);
  if(ALIVE(t)){ const was=HPPREV.get(t.id); HPPREV.set(t.id,t.hp); if(was!==undefined&&was>0&&t.hp<=0) splat(t); else if(was!==undefined&&t.hp!=null&&was!==t.hp&&(was>0||t.hp>0)) hpFx(t,t.hp-was); }
  if(isPlayer&&ME&&t.owner===ME&&!el._mine){ el._mine=1; bindMine(el); }
  el.style.left=t.x+'px'; el.style.top=t.y+'px'; el.style.setProperty('--s',t.s||1);
  el.innerHTML=tokenHTML(t);
  if(t.shop){ const n=(t.shop.stock||[]).filter(x=>x.on!==false).reduce((a,x)=>a+(+x.qty||0),0), b=document.createElement('span'); b.className='vpax shopn'; b.textContent=n; el.appendChild(b); }
  if(t.kind==='vehicle'){ const n=S.tokens.filter(p=>p.inveh===t.id).length, b=document.createElement('span'); b.className='vpax'; b.textContent=`${n}/${(t.veh&&t.veh.seats)||0}`; el.appendChild(b); el.insertAdjacentHTML('beforeend',vehFxHTML(t)); if(!isPlayer&&n) el.insertAdjacentHTML('beforeend',vehRingHTML(t)); }
  return el;
}
function renderTokens(){
  const keep=new Set(S.tokens.map(t=>t.id));
  document.querySelectorAll('.tk').forEach(el=>{ if(!keep.has(el.dataset.id)) el.remove(); });
  [...SEL].forEach(id=>{ if(!keep.has(id)) SEL.delete(id); });
  S.tokens.forEach(tokenEl); markTurn(); if(isPlayer){ vehBtnPaint(); const w=$('shopdlg'); if(w&&w.dataset.id) shopDlg(w.dataset.id); }
}
function moveTokenEl(t){ bleedTrail(t);   if(t.kind==='vehicle') S.tokens.forEach(p=>{ if(p.inveh===t.id){ p.x=t.x; p.y=t.y; } }); const el=document.querySelector(`.tk[data-id="${t.id}"]`); if(el){ el.style.left=t.x+'px'; el.style.top=t.y+'px'; el.style.setProperty('--s',t.s||1); if(t.stamp&&el.dataset.ss!==String(t.s||1)){ el.dataset.ss=String(t.s||1); const f=el.querySelector('.face'); if(f) f.innerHTML=faceHTML(t); const g=el.querySelector('.glow,.beam'); if(g){ const d=lightHTML(t); if(d) g.outerHTML=d; } } } }
function renderBoard(){
  if(S.bg&&!S.bgW){ S.bgW=S.bgH=4000; }   // ancienne table : fond sur 4000 × 4000
  const bg=$('bg'), gr=$('grid');
  if(S.bg&&S.bgKind==='video'){ bg.style.backgroundImage=''; let v=bg.querySelector('video');
    if(!v||v.getAttribute('src')!==S.bg){ bg.innerHTML=`<video src="${esc(S.bg)}" muted loop autoplay playsinline disablepictureinpicture></video>`; v=bg.querySelector('video'); v.muted=true; const pl=v.play(); if(pl) pl.catch(()=>{}); } }
  else { bg.style.backgroundImage=''; let im=bg.querySelector('img.bgi');
    if(!S.bg){ if(bg.firstChild) bg.innerHTML=''; }
    else if(!im||im.getAttribute('src')!==S.bg){ bg.innerHTML=''; im=document.createElement('img'); im.className='bgi'; im.alt=''; im.draggable=false; im.decoding='async'; im.src=S.bg; bg.appendChild(im); } }
  /* fondu des bords : une marge proportionnelle à la carte */
  if(S.bg&&S.bgW){ const e=Math.round(Math.min(S.bgW,S.bgH)*.07);
    [bg,gr].forEach(el=>{ el.classList.add('fade'); el.style.setProperty('--mx',`linear-gradient(to right,transparent,#000 ${e}px,#000 calc(100% - ${e}px),transparent)`); el.style.setProperty('--my',`linear-gradient(to bottom,transparent,#000 ${e}px,#000 calc(100% - ${e}px),transparent)`); }); }
  else [bg,gr].forEach(el=>el.classList.remove('fade'));
  renderGeo(); renderGround(); renderWeather(); 
  bg.style.width=gr.style.width=(S.bg?S.bgW:0)+'px'; bg.style.height=gr.style.height=(S.bg?S.bgH:0)+'px'; gr.hidden=!S.bg; board.classList.toggle('inf',!S.bg&&!S.geo); board.classList.toggle('geo',!!S.geo); board.classList.toggle('img',!!S.bg);
  document.body.classList.toggle('nogrid',S.grid===false);
  $('fow').hidden=true;  mapWxPaint();
}
/* Brouillard : les joueurs et les lumières découpent l'obscurité */


/* ===== Brouillard : zones découvertes (grisées) ===== */




/* les joueurs découvrent en avançant : leur vue et les lumières marquent le terrain */



/* 2e écran (vue joueur castée par le MJ, ou 🗺️ sur l'écran de table d'un joueur) : jetons des personnages et leur perception ; MOB, PNJ et butin seulement s'ils sont perçus */
 
   /* même portée que la vue 3D (2 m par point de Perception) */
/* ligne de vue sur le plan : murs tracés (sauf invisibles et fenêtres), blocs de mur et portes fermées arrêtent le regard */







 
function inLight(t){ if(S.light) return true; return S.tokens.some(l=>((l.type==='player'||l.type==='light')&&!(isPlayer&&l.hidden)&&Math.hypot(l.x-t.x,l.y-t.y)<=(l.r||(l.type==='player'?250:150)))||(lightOf(l)&&lightOf(l).fx!=='beam'&&!(isPlayer&&l.hidden)&&Math.hypot(l.x-t.x,l.y-t.y)<=lightR(l))); }

/* Initiative */
const fightOut=id=>!!(S.fight&&((S.fight.ids&&!S.fight.ids.includes(id))||(S.fight.out||[]).includes(id)));
const orderToks=()=>S.order.map(tok).filter(t=>ALIVE(t)&&!(isPlayer&&t.hidden)&&!fightOut(t.id));   /* en combat : seuls les combattants jouent */
function renderTracker(){ jetRefresh(); if(typeof fightWatch==='function') fightWatch();
  const L=S.fight&&S.fight.ids?S.order.map(tok).filter(t=>ALIVE(t)&&!(isPlayer&&t.hidden)&&S.fight.ids.includes(t.id)):orderToks(), box=$('tracker'), cid=curTurnId();   /* en combat : les sortis restent dans la frise, assombris */
  if(!L.length){ box.innerHTML=`<span class="tr-empty">${isPlayer?'':'INITIATIVE'}</span>`; return; }
  box.innerHTML=L.map((t,i)=>{ const unk=t.type==='mob'&&!inLight(t);
    return `<button type="button" class="tr ${t.type}${t.id===cid?' on':''}${fightOut(t.id)?' out':''}${t.hp<=0?' down':''}${unk?' unk':''}${t.hidden?' hid':''}" data-id="${t.id}" draggable="${!isPlayer}" title="${unk&&isPlayer?'?':esc(t.name||TYPES[t.type].label)}">${unk&&isPlayer?'<span class="ini">?</span>':faceHTML(t,'sm')}${!isPlayer&&S.fight&&t.type!=='player'&&!(typeof hubNow==='function'&&hubNow())?`<i class="trx" data-x="${t.id}" title="Exclure du combat">${IB('x',2.4)}</i>`:''}</button>`; }).join('');
}
const curTurnId=()=>{ const c=orderToks()[S.turn]; return c?c.id:null; };
function markTurn(){ const L=orderToks(), cur=L[S.turn]; document.querySelectorAll('.tk').forEach(el=>el.classList.toggle('current',!!cur&&el.dataset.id===cur.id)); }

/* =========================================================
   Outils du plateau (MJ)
   ========================================================= */
let tool=null;     // 'measure' | 'draw' | 'erase'
function setTool(t){
  if(tool==='map'&&t!=='map') mapReset();
  tool=(tool===t)?null:t; closePop(); if(tool!=='map') mapReset();
  document.querySelectorAll('.rb[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===tool?'true':'false'));
  board.classList.toggle('cross',tool==='measure'||tool==='scale'||tool==='fog'||(tool==='map'&&MT.tool!=='eraser'));
  
  board.classList.toggle('fzone',tool==='fzone'); if(typeof fightBtnPaint==='function') fightBtnPaint();  
  board.classList.toggle('erasing',tool==='map'&&MT.tool==='eraser');
  if($('rb-draw')) $('rb-draw').classList.toggle('on-tool',tool==='map'); if($('ldraw')&&$('ldraw').classList.contains('open')) renderDrawPanel();
}
const MODS_OFF=false;
const VEH_OFF=true;   // véhicules désactivés : reviendront avec le module course-poursuite   // Fond de carte et Dessin masqués pour le moment
/* Carte / 3D en veille : toute scène est une table de joueurs (le décor change, pas le plateau) */
const MAP_OFF=true;
/* =========================================================
   Donjon 3D : le MJ creuse des zones jouables dans un bloc plein,
   chaque joueur s'y déplace case par case, en vue à la première personne
   (rendu par lancer de rayons, façon Wizardry / Wolfenstein)
   ========================================================= */


/* style d'une case : « thème » + « |s » (ciel au lieu du plafond) + « |i » (murs invisibles) ; 1 = ancien format */
