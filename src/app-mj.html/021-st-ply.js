const ST_PLY={brulure:'burn',saignement:'bleed',etourdi:'stun',hypostasie:'hypoesthesia',pastop:'pasTop',entrave:'snare',maladie:'sick',frenesie:'frenzy',pompette:'pompette1',pinte:'pompette2',eclate:'pompette3',crado:'crado',terrifie:'terrified',piteux:'piteux',encombre:'encumbered',trempe:'soaked',fracture:'fracture'};
function toggleSt(t,k){ if(t.type==='player'&&t.owner&&ST_PLY[k]&&typeof netTo==='function'&&PL.get(t.owner)&&PL.get(t.owner).online){ const on=!effSt(t).includes(k); netTo(t.owner,{t:'fx',key:ST_PLY[k],on}); toast(on?'État envoyé sur sa fiche':'État retiré de sa fiche');
    { const A=new Set(t.ast||[]); if(on){ if(ST_DRUNK.includes(k)) ST_DRUNK.forEach(d=>A.delete(d)); A.add(k); } else A.delete(k); t.ast=[...A]; tokenEl(t); renderCard(); if(typeof hubRender==='function') hubRender(true); if(typeof tminRefresh==='function') tminRefresh(); sync(); }   /* affiché tout de suite, sans attendre le retour de la fiche */ return; }
  const L=new Set(t.st||[]); if(L.has(k)) L.delete(k); else { if(ST_DRUNK.includes(k)) ST_DRUNK.forEach(d=>L.delete(d)); L.add(k); }
  t.st=[...L]; if(!t.st.length) delete t.st; tokenEl(t); renderCard(); markDirty(); sync(); }
/* frénésie : un 💨 toutes les 2 secondes, dans une direction au hasard */
setInterval(()=>{ document.querySelectorAll('.tk.st-frenesie .puff').forEach(el=>{ el.style.setProperty('--a',(Math.random()*360|0)+'deg'); el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); }); },2000);
/* ===== Sang : gerbe à la mort, traces du saignement ===== */
const HPPREV=new Map(), BLEED=new Map();

function addBlood(b){ (S.blood=S.blood||[]).push(b); if(S.blood.length>1500) S.blood.splice(0,S.blood.length-1500); renderBlood(); markDirty(); syncLater(); }
/* machines : droïdes et MOBs robotiques (huile et boulons au lieu du sang, épave à la mort) */
function isRobot(t){ return !!t&&(t.robot||t.race==='droide'||/dro[iï]d|robot|\bbot\b|bots?$|^[a-zé]*bot|m[ée]ca|automate|cyborg|androïde|android|t[ée]l[ée]bot/i.test(t.name||'')); }
/* PV qui changent : croix vertes qui montent (soin) ; tremblement + éclaboussures (blessure) */
function hpFx(t,d){ if(!d) return; if(d<0&&!isPlayer&&t.hp>0) hubBleed(t,-d); if(d<0&&typeof goreHit==='function') goreHit(t,-d,false); setTimeout(()=>hubHpFx(t.id,d),80); }   /* table : soin / blessure sur la pastille */
function splat(t){ if(typeof goreHit==='function') setTimeout(()=>goreHit(t,8,true),60); if(!isPlayer) hubBleed(t,6,true); hubHit(t); }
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

/* ===== Lucioles : une nuée de points lumineux ===== */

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

/* PV qui changent : effets à la table (soin, blessure, mort) */
function tokenEl(t){ if(!ALIVE(t)) return; const was=HPPREV.get(t.id); HPPREV.set(t.id,t.hp); if(was!==undefined&&was>0&&t.hp<=0) splat(t); else if(was!==undefined&&t.hp!=null&&was!==t.hp&&(was>0||t.hp>0)) hpFx(t,t.hp-was); }
function renderTokens(){
  S.tokens.forEach(tokenEl); markTurn(); if(isPlayer){ vehBtnPaint(); const w=$('shopdlg'); if(w&&w.dataset.id) shopDlg(w.dataset.id); }
}
function moveTokenEl(t){ bleedTrail(t); if(t.kind==='vehicle') S.tokens.forEach(p=>{ if(p.inveh===t.id){ p.x=t.x; p.y=t.y; } }); }
function renderBoard(){ renderWeather(); }

function inLight(t){ if(S.light) return true; return S.tokens.some(l=>((l.type==='player'||l.type==='light')&&!(isPlayer&&l.hidden)&&Math.hypot(l.x-t.x,l.y-t.y)<=(l.r||(l.type==='player'?250:150)))||(lightOf(l)&&lightOf(l).fx!=='beam'&&!(isPlayer&&l.hidden)&&Math.hypot(l.x-t.x,l.y-t.y)<=lightR(l))); }

/* Initiative */
const fightOut=id=>!!(S.fight&&((S.fight.ids&&!S.fight.ids.includes(id))||(S.fight.out||[]).includes(id)));
const orderToks=()=>S.order.map(tok).filter(t=>ALIVE(t)&&!(isPlayer&&t.hidden)&&!fightOut(t.id)&&!(t.type==='player'&&!window.DGTEST&&typeof hubAway==='function'&&hubAway(t)));   /* un joueur déconnecté sort du tour de jeu */   /* en combat : seuls les combattants jouent */
function renderTracker(){ jetRefresh(); 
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
  
  tool=(tool===t)?null:t; closePop(); 
  document.querySelectorAll('.rb[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===tool?'true':'false'));
  board.classList.toggle('fzone',tool==='fzone'); 

}

const VEH_OFF=true;   // véhicules désactivés : reviendront avec le module course-poursuite

