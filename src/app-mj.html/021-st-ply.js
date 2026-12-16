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
  const spots=()=>{ const L=[]; if(t.x!=null){ L.push({w:true,x:t.x,y:t.y}); } const f=typeof fpsScreenOf==='function'&&fpsScreenOf(t.id); if(f) L.push({w:false,x:f[0],y:f[1]}); return L; };
  if(d>0){ spots().forEach(p=>{ const w=document.createElement('div'); w.className='healfx'+(p.w?'':' fix'); w.style.left=p.x+'px'; w.style.top=(p.w?p.y-20*(t.s||1):p.y+30)+'px';
      let h=''; for(let i=0;i<7;i++) h+=`<i style="--x:${((Math.random()-.5)*(p.w?56:70)*(t.s||1)).toFixed(0)}px;--d:${(Math.random()*.5).toFixed(2)}s;--h:${(55+Math.random()*45).toFixed(0)}px">✚</i>`;
      w.innerHTML=h; (p.w?$('world'):document.body).appendChild(w); setTimeout(()=>w.remove(),2300); }); return; }
  const rob=isRobot(t); if(typeof FPS!=='undefined'){ FPS.shk=FPS.shk||new Map(); FPS.shk.set(t.id,performance.now()); if(FPS.el&&typeof fpsLater==='function') fpsLater(); }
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
function clearBlood(){ if(!(S.blood||[]).length){ toast('Aucune trace de sang'); return; } S.blood=[]; renderBlood(); markDirty(); sync(); toast('Sang nettoyé'); }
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
    <div class="face"${t.stamp?` style="--sd:-${(hashStr(t.id)%50)/10}s;--sa:${SWAY[t.stamp]||0}deg"`:""}>${faceHTML(t)}</div>${emberHTML(t)}${swarmHTML(t)}${stHTML(t)}${t.type==='player'?'<i class="mineo"></i>':''}${dgDirEl(t)}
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
function moveTokenEl(t){ bleedTrail(t); if(CASTON()) fowLater(); if(typeof FPS!=='undefined'&&FPS.el&&typeof fpsLater==='function') fpsLater(); if(t.kind==='vehicle') S.tokens.forEach(p=>{ if(p.inveh===t.id){ p.x=t.x; p.y=t.y; } }); const el=document.querySelector(`.tk[data-id="${t.id}"]`); if(el){ el.style.left=t.x+'px'; el.style.top=t.y+'px'; el.style.setProperty('--s',t.s||1); if(t.stamp&&el.dataset.ss!==String(t.s||1)){ el.dataset.ss=String(t.s||1); const f=el.querySelector('.face'); if(f) f.innerHTML=faceHTML(t); const g=el.querySelector('.glow,.beam'); if(g){ const d=lightHTML(t); if(d) g.outerHTML=d; } } } }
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
  renderGeo(); renderGround(); renderWeather(); fondRefresh();
  bg.style.width=gr.style.width=(S.bg?S.bgW:0)+'px'; bg.style.height=gr.style.height=(S.bg?S.bgH:0)+'px'; gr.hidden=!S.bg; board.classList.toggle('inf',!S.bg&&!S.geo); board.classList.toggle('geo',!!S.geo); board.classList.toggle('img',!!S.bg);
  document.body.classList.toggle('nogrid',S.grid===false);
  $('fow').hidden=true; renderFoW(); mapWxPaint();
}
/* Brouillard : les joueurs et les lumières découpent l'obscurité */
let fowBeam=0;

/* ===== Brouillard : zones découvertes (grisées) ===== */
const FOG_C=72, FOG={mode:'rev',r:3,ver:0,list:null,obj:null,sig:''};
function seenObj(){ return S.seen||(S.seen={}); }
function seenEdit(wx,wy,R,add){ const o=seenObj(); let n=0; const a=Math.floor((wx-R)/FOG_C), b=Math.floor((wx+R)/FOG_C), c=Math.floor((wy-R)/FOG_C), d=Math.floor((wy+R)/FOG_C);
  const all=!!o['*']; for(let x=a;x<=b;x++) for(let y=c;y<=d;y++){ if(Math.hypot((x+.5)*FOG_C-wx,(y+.5)*FOG_C-wy)>R+FOG_C*.35) continue; const k=x+','+y;
    if(all){ if(add){ if(o[k]===0){ delete o[k]; n++; } } else if(o[k]!==0){ o[k]=0; n++; } }
    else if(add){ if(!o[k]){ o[k]=1; n++; } } else if(o[k]){ delete o[k]; n++; } }
  if(n) FOG.ver++; return n; }
function seenList(){ if(FOG.obj!==S.seen||FOG.lv!==FOG.ver){ FOG.obj=S.seen; FOG.lv=FOG.ver; FOG.list=Object.entries(S.seen||{}).filter(([k,v])=>k!=='*'&&(S.seen['*']?v===0:v)).map(([k])=>k.split(',').map(Number)); } return FOG.list||[]; }
/* les joueurs découvrent en avançant : leur vue et les lumières marquent le terrain */
function fogDiscover(){ if(isPlayer||S.light||S.fogAuto===false) return; const src=S.tokens.filter(t=>!t.hidden&&(t.type==='player'||t.type==='light'||(lightOf(t)&&lightOf(t).fx!=='beam'&&lightState(t)!=='off')));
  const sig=src.map(t=>t.id+':'+Math.round(t.x/24)+','+Math.round(t.y/24)+','+(t.r||0)+(t.lr||0)+(t.s||1)).join('|'); if(sig===FOG.sig) return; FOG.sig=sig;
  let n=0; src.forEach(t=>{ const R=t.type==='player'?(t.r??250):t.type==='light'?(t.r||150):lightR(t)*.8; n+=seenEdit(t.x,t.y,R*.92,true); });
  if(n){ markDirty(); syncLater(); } }
function fogPaint(wx,wy){ const n=seenEdit(wx,wy,FOG.r*PX_M,FOG.mode==='rev'); if(n){ renderFoW(); } }
function fogAll(rev){ S.seen=rev?{'*':1}:{}; FOG.ver++; FOG.sig=''; renderFoW(); markDirty(); sync(); }
/* 2e écran (vue joueur castée par le MJ, ou 🗺️ sur l'écran de table d'un joueur) : jetons des personnages et leur perception ; MOB, PNJ et butin seulement s'ils sont perçus */
let CASTV=false; const CASTON=()=>isPlayer&&(!NETVIEW||CASTV);
const perR=t=>Math.max(2,(t&&t.stats&&t.stats.PER!=null?+t.stats.PER:3)*2)*CELL;   /* même portée que la vue 3D (2 m par point de Perception) */
/* ligne de vue sur le plan : murs tracés (sauf invisibles et fenêtres), blocs de mur et portes fermées arrêtent le regard */
function sightBlock(i,j,ni,nj){ const D=S.dg; if(!D) return false; const k=dgEK(i,j,ni,nj), e=D.ew&&D.ew[k], d=D.d&&D.d[k];
  if(d&&!d.open) return true; if(e&&!e.inv&&!e.win&&!d) return true; const w=D.w&&D.w[ni+','+nj]; return !!(w&&!w.no); }
function sightRay(x,y,dx,dy,R){ let i=Math.floor(x), j=Math.floor(y); const sx=dx>0?1:-1, sy=dy>0?1:-1, tdx=Math.abs(1/(dx||1e-9)), tdy=Math.abs(1/(dy||1e-9)); let tx=(dx>0?i+1-x:x-i)*tdx, ty=(dy>0?j+1-y:y-j)*tdy;
  for(let n=0;n<200;n++){ if(tx<ty){ if(tx>R) return R; if(sightBlock(i,j,i+sx,j)) return tx; i+=sx; tx+=tdx; } else { if(ty>R) return R; if(sightBlock(i,j,i,j+sy)) return ty; j+=sy; ty+=tdy; } } return R; }
function sightPoly(p){ const x=p.x/CELL, y=p.y/CELL, R=perR(p)/CELL, N=360, pts=[]; for(let a=0;a<N;a++){ const t=a/N*Math.PI*2, dx=Math.cos(t), dy=Math.sin(t); pts.push([x+dx*sightRay(x,y,dx,dy,R),y+dy*sightRay(x,y,dx,dy,R)]); } return pts; }
const sees=(p,t)=>{ const x=p.x/CELL, y=p.y/CELL, dx=t.x/CELL-x, dy=t.y/CELL-y, L=Math.hypot(dx,dy); if(L*CELL>perR(p)) return false; if(L<.01||!S.dg) return true; return sightRay(x,y,dx/L,dy/L,L)>=L-.02; };
function renderFoW(){ board.classList.remove('night'); mapWxPaint(); const cv=$('fow');
  if(!CASTON()||!S.tokens.some(t=>t.type==='player'&&!t.hidden&&t.kind!=='vehicle'&&!t.inveh)){ cv.hidden=true; if(isPlayer) document.querySelectorAll('#tokens .tk.unseen').forEach(el=>el.classList.remove('unseen')); return; }
  const P=S.tokens.filter(t=>t.type==='player'&&!t.hidden&&t.kind!=='vehicle'&&!t.inveh);
  document.querySelectorAll('#tokens .tk').forEach(el=>{ const t=tok(el.dataset.id), hid=t&&(t.type==='mob'||t.type==='npc'||(t.type==='prop'&&t.kind!=='deco'))&&!P.some(p=>sees(p,t)); el.classList.toggle('unseen',!!hid); });
  cv.hidden=false; const r=board.getBoundingClientRect(), k=.5, W=Math.max(2,Math.round(r.width*k)), H=Math.max(2,Math.round(r.height*k)); if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; }
  const x=cv.getContext('2d'); x.globalCompositeOperation='source-over'; x.clearRect(0,0,W,H); x.fillStyle='#000'; x.fillRect(0,0,W,H);   /* hors perception : noir complet */
  const X=wx=>(V.x+wx*CELL*V.z)*k, Y=wy=>(V.y+wy*CELL*V.z)*k;
  x.globalCompositeOperation='destination-out'; x.fillStyle='#000';
  P.forEach(p=>{ const pts=sightPoly(p), cx=X(p.x/CELL), cy=Y(p.y/CELL), rr=perR(p)*V.z*k, g=x.createRadialGradient(cx,cy,rr*.82,cx,cy,rr); g.addColorStop(0,'#000'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g;
    x.beginPath(); pts.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b)):x.moveTo(X(a),Y(b))); x.closePath(); x.fill();  x.fillStyle='#000'; x.beginPath(); x.arc(cx,cy,(p.s||1)*CELL*.55*V.z*k,0,7); x.fill(); });   /* le jeton lui-même reste visible */   /* champ de vision : coupé par les murs, angles morts compris */
  x.globalCompositeOperation='source-over'; }
function castFit(){ const me=NETVIEW&&ME?S.tokens.find(t=>t.owner===ME&&t.type==='player'&&t.kind!=='vehicle'):null, P=me?[me]:S.tokens.filter(t=>t.type==='player'&&!t.hidden&&t.kind!=='vehicle'&&!t.inveh); if(!P.length) return;   /* chez un joueur : centré sur son personnage */ let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity; P.forEach(t=>{ const R=perR(t); a=Math.min(a,t.x-R); b=Math.min(b,t.y-R); c=Math.max(c,t.x+R); d=Math.max(d,t.y+R); });
  const r=board.getBoundingClientRect(); V.z=clamp(Math.min(r.width/(c-a),r.height/(d-b))*(me?.8:.92),.1,4); V.x=r.width/2-(a+c)/2*V.z; V.y=r.height/2-(b+d)/2*V.z; applyView(); }
function renderFoWNuit(){
  board.classList.toggle('night',!S.light); const cv=$('fow');
  if(isPlayer) document.querySelectorAll('#tokens .tk').forEach(el=>{ const t=tok(el.dataset.id), hid=!S.light&&t&&(t.type==='mob'||t.type==='npc'||(t.type==='prop'&&t.kind!=='deco'))&&!inLight(t); el.classList.toggle('unseen',!!hid); });
  if(S.light) return; fogDiscover(); const r=board.getBoundingClientRect(), k=.5, W=Math.max(2,Math.round(r.width*k)), H=Math.max(2,Math.round(r.height*k));
  if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; } const x=cv.getContext('2d');
  x.globalCompositeOperation='source-over'; x.fillStyle=S.ground&&S.ground.k==='color'?'#0b0d12':'#262a35'; x.fillRect(0,0,W,H);
  x.globalCompositeOperation='destination-out';
  { const all=!!(S.seen&&S.seen['*']), L=seenList(); if(all){ x.save(); x.globalAlpha=.5; x.fillRect(0,0,W,H); x.restore(); }
    if(L.length){ const m=FOG.mc||(FOG.mc=document.createElement('canvas')); if(m.width!==W||m.height!==H){ m.width=W; m.height=H; } const mx=m.getContext('2d'); mx.clearRect(0,0,W,H); mx.fillStyle='#000';
      const c=FOG_C*V.z*k, rr=c*.82; mx.beginPath(); L.forEach(([a,b])=>{ const cx=(V.x+(a+.5)*FOG_C*V.z)*k, cy=(V.y+(b+.5)*FOG_C*V.z)*k; if(cx-rr>W||cy-rr>H||cx+rr<0||cy+rr<0) return; mx.moveTo(cx+rr,cy); mx.arc(cx,cy,rr,0,Math.PI*2); }); mx.fill();
      x.save(); try{ x.filter=`blur(${Math.max(2,c*.55).toFixed(1)}px)`; }catch(e){}
      if(all){ x.globalCompositeOperation='source-over'; x.globalAlpha=1; x.fillStyle=S.ground&&S.ground.k==='color'?'#0b0d12':'#262a35'; const m2=FOG.mc2||(FOG.mc2=document.createElement('canvas')); if(m2.width!==W||m2.height!==H){ m2.width=W; m2.height=H; } const m2x=m2.getContext('2d'); m2x.clearRect(0,0,W,H); m2x.drawImage(m,0,0); m2x.globalCompositeOperation='source-in'; m2x.fillStyle=x.fillStyle; m2x.fillRect(0,0,W,H); m2x.globalCompositeOperation='source-over'; x.drawImage(m2,0,0); x.globalCompositeOperation='destination-out'; }
      else { x.globalAlpha=.5; x.drawImage(m,0,0); }
      x.restore(); } }
  let beams=false;
  S.tokens.forEach(t=>{ const L=lightOf(t); if(!L||L.fx!=='beam'||(isPlayer&&t.hidden)) return; beams=true; const z=V.z*k, R=lightR(t)*z, cx=(V.x+t.x*V.z)*k, cy=(V.y+t.y*V.z)*k;
    const rot=(performance.now()%BEAM_MS)/BEAM_MS*Math.PI*2, w=12*Math.PI/180;
    [0,Math.PI].forEach(o=>{ const a=-Math.PI/2+w-rot+o, g=x.createRadialGradient(cx,cy,0,cx,cy,R); g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(.55,'rgba(0,0,0,.8)'); g.addColorStop(1,'rgba(0,0,0,0)');
      x.fillStyle=g; x.beginPath(); x.moveTo(cx,cy); x.arc(cx,cy,R,a-w,a+w); x.closePath(); x.fill(); });
    const g2=x.createRadialGradient(cx,cy,0,cx,cy,50*z); g2.addColorStop(0,'rgba(0,0,0,.9)'); g2.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g2; x.beginPath(); x.arc(cx,cy,50*z,0,Math.PI*2); x.fill(); });
  if(beams&&!fowBeam){ fowBeam=setInterval(()=>{ if(S.light||!S.tokens.some(t=>{ const L=lightOf(t); return L&&L.fx==='beam'; })){ clearInterval(fowBeam); fowBeam=0; return; } renderFoW(); },66); }
  S.tokens.forEach(t=>{ let R=0, r0=0; if(t.type==='player'){ R=t.r??250; r0=40; } else if(t.type==='light'){ R=t.r||150; r0=20; } else if(lightOf(t)&&lightOf(t).fx!=='beam'){ R=lightR(t); r0=20; } else return;
    if(isPlayer&&t.hidden||!R) return; const z=V.z*k;
    const cx=(V.x+t.x*V.z)*k, cy=(V.y+t.y*V.z)*k, g=x.createRadialGradient(cx,cy,Math.min(r0,R*.9)*z,cx,cy,R*z);
    g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(.3,'rgba(0,0,0,.85)'); g.addColorStop(1,'rgba(0,0,0,0)');
    x.fillStyle=g; x.beginPath(); x.arc(cx,cy,R*z,0,Math.PI*2); x.fill(); });
  x.globalCompositeOperation='source-over';
}
let fowRaf=0; const fowLater=()=>{ if((S.light&&!CASTON())||fowRaf) return; fowRaf=requestAnimationFrame(()=>{ fowRaf=0; renderFoW(); renderTracker(); }); };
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
  if($('fond-body')&&$('fond-body').closest('.ldrawer.open')) renderFond();
  board.classList.toggle('dgpaint',tool==='dgn'); board.classList.toggle('fzone',tool==='fzone'); if(typeof fightBtnPaint==='function') fightBtnPaint(); if(tool!=='dgn') DG.hover=null; drawDgLater(); if($('dgdrw')&&$('dgdrw').classList.contains('open')) renderDgPanel();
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
const DG={tool:'sel',n:3,hover:null,raf:0,th:null,sky:false,iw:false,step:.5,rmode:'pente'};
const DG_TH={
  blanc:{lbl:'Blanc',sw:'#f2f2ef',rock:'#e9e9e6',floor2d:'#f4f4f1',wall2d:'#b9bcc2',seed:17},
  pierre:{lbl:'Pierre',sw:'#8d8a82',rock:'#1d1f24',floor2d:'#9b978c',wall2d:'#3b3d44',seed:1},
  crypte:{lbl:'Crypte',sw:'#7b5f4d',rock:'#1a1513',floor2d:'#8a7461',wall2d:'#3a2a22',seed:2},
  station:{lbl:'Station',sw:'#6f8796',rock:'#12161b',floor2d:'#7d8d97',wall2d:'#2a3a46',seed:3},
  hub:{lbl:'Hub',sw:'#7d7a74',rock:'#050505',floor2d:'#8a8780',wall2d:'#222',seed:5,hidden:true},
  ruelle:{lbl:'Ruelle',hidden:true,sw:'#d43ad6',rock:'#0b0710',floor2d:'#3b3550',wall2d:'#1a1426',seed:6,sky:1,wh:4},
  ruines:{lbl:'Ruines',sw:'#8b7d6b',rock:'#14120f',floor2d:'#7a7064',wall2d:'#3a342c',seed:7,sky:1,wh:2},
  desert:{lbl:'Désert',sw:'#d9a75a',rock:'#2a1d0e',floor2d:'#d8b878',wall2d:'#8a5a2a',seed:8,sky:1,wh:2.5},
  jungle:{lbl:'Jungle',sw:'#2f8a3a',rock:'#0c1a0d',floor2d:'#4d6b33',wall2d:'#163a1a',seed:9,sky:1,wh:3},
  prairie:{lbl:'Prairie',sw:'#6f9a3e',rock:'#1b2416',floor2d:'#86a95a',wall2d:'#2f4a22',seed:4},
  plage:{lbl:'Plage',sw:'#efd59b',rock:'#2a2215',floor2d:'#ecd49a',wall2d:'#8a6a3e',seed:10,sky:1,wh:2},
  rondins:{lbl:'Troncs',sw:'#7a5230',rock:'#1a120a',floor2d:'#6e5a40',wall2d:'#4a3018',seed:12},
  planches:{lbl:'Planches',sw:'#a8794a',rock:'#1a130b',floor2d:'#9c7a52',wall2d:'#5a3c20',seed:13},
  trottoir:{lbl:'Trottoir',sw:'#4d5866',rock:'#0b0710',floor2d:'#56606c',wall2d:'#1a1426',seed:14,sky:1},
  bitume:{lbl:'Route',sw:'#2c333c',rock:'#0b0710',floor2d:'#353c46',wall2d:'#1a1426',seed:15,sky:1},
  ferraille:{lbl:'Tartaros',sw:'#8a5a34',rock:'#140d08',floor2d:'#6a5040',wall2d:'#4a3020',seed:26},
  tartint:{lbl:'Tartaros intérieur',sw:'#7a6a5a',rock:'#140d08',floor2d:'#5a4a3c',wall2d:'#3a2a20',seed:27},
  naraka:{lbl:'Naraka',sw:'#3a2a4a',rock:'#08060c',floor2d:'#2a2236',wall2d:'#1a1424',seed:28},
  pise:{lbl:'Pisé',sw:'#c0703c',rock:'#1e120a',floor2d:'#c89060',wall2d:'#8a4a24',seed:24},
  solarint:{lbl:'Flamingo intérieur',sw:'#7a5a3a',rock:'#120d08',floor2d:'#6a5038',wall2d:'#3a2a1a',seed:23},
  interieur:{lbl:'Cité 17 intérieur',sw:'#3c5260',rock:'#0b0710',floor2d:'#3f5560',wall2d:'#1a2430',seed:16},
  flamingo:{lbl:'Flamingo',sw:'#d9a07a',rock:'#1a1410',floor2d:'#c9a27a',wall2d:'#7a9a6a',seed:17,sky:1,noCeil:1},
  mer:{lbl:'Mer',sw:'#2f8fc9',rock:'#06202e',floor2d:'#3a95c8',wall2d:'#1c5a80',seed:11,sky:1,wh:1,water:1},
  neige:{lbl:'Neige',sw:'#dff3fb',rock:'#1a2630',floor2d:'#e4f5fb',wall2d:'#8fb4c8',seed:25,sky:1,noCeil:1},
  herbe:{lbl:'Herbe',sw:'#3f8f2a',rock:'#0d2208',floor2d:'#4a9a32',wall2d:'#2a5a1c',seed:21,sky:1,noCeil:1},
  herbnoc:{lbl:'Herbe noctile',sw:'#7a2fc0',rock:'#14062a',floor2d:'#7d34c8',wall2d:'#3e1670',seed:22,sky:1,noCeil:1},
  mermut:{lbl:'Mer mutante',sw:'#3fae2a',rock:'#0a2206',floor2d:'#4cae36',wall2d:'#1f5a14',seed:11,sky:1,wh:1,water:1,mer:1},
  mermag:{lbl:'Mer magique',sw:'#8a3fd0',rock:'#1a0830',floor2d:'#8f4fd6',wall2d:'#45207a',seed:11,sky:1,wh:1,water:1,mer:1}};
/* style d'une case : « thème » + « |s » (ciel au lieu du plafond) + « |i » (murs invisibles) ; 1 = ancien format */
