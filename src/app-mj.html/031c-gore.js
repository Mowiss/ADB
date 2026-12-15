/* ===== Gore (vue minimale) : dépouilles, sang sur le terrain et sur l'écran (pare-brise), essuie-glace =====
   Tout est local à chaque écran : chacun nettoie le sien. Les dépouilles suivent l'état (PV à 0). */
const GORE_IMG={red:'res/gore/rouge.webp',vio:'res/gore/violet.webp',met:'res/gore/metal.webp'};
/* couleurs prises sur la flaque de chaque tas : sombre, corps, reflet */
const GORE_PAL={red:['#1f0203','#5c0709','#a3201a'],vio:['#18020f','#4a0b3a','#86306f'],met:['#060504','#1d1813','#55493c']};
const GORE={items:[],busy:false};
/* rouge : Humanoïdes, Thaumaturges, Mollusques, Théropodes, Mammifères, Reptiles, Poissons, Chatrocités
   violet : Végétaux, Arthropodes, Peaux-vertes, Morts-vivants, Xénoïdes — métal : Augmentés, Automates */
function goreKind(t){ if(!t) return 'red';
  if(t.type==='npc'&&!t.race&&typeof NPC_BASE!=='undefined'&&typeof npcRace==='function'){ const nm=String(t.name||'').replace(/\s+\d+$/,'').trim(), b=NPC_BASE.flatMap(g=>g[1]).find(x=>x.name===nm); if(b) t.race=npcRace(b)||undefined; }   /* PNJ : sa race, comme un aventurier */
  if(t.type==='player'||(t.type==='npc'&&t.race)){ const r=normTxt(t.race||''); if(r.startsWith('droide')||(typeof isRobot==='function'&&isRobot(t))) return 'met'; if(/^(trifide|troll)/.test(r)) return 'vio'; return 'red'; }
  const nm=String(t.name||'').replace(/\s+\d+$/,'').trim(), lo=nm.toLowerCase();
  let I=typeof MOB_INFO!=='undefined'?MOB_INFO[nm]:null; if(!I&&typeof MOB_INFO!=='undefined'){ const k=Object.keys(MOB_INFO).find(k=>k.toLowerCase()===lo); if(k) I=MOB_INFO[k]; }
  const x=normTxt(I&&I.x||'');
  if(/augment|automate/.test(x)) return 'met'; if(/vegetal|arthropod|peau|mort|xeno/.test(x)) return 'vio'; if(x) return 'red';
  if(typeof isRobot==='function'&&isRobot(t)) return 'met'; if(typeof hubBloodKind==='function'&&hubBloodKind(t)==='green') return 'vio'; return 'red'; }
const goreDead=t=>!!t&&ALIVE(t)&&!!t.hpMax&&(t.hp??t.hpMax)<=0;

/* filtres SVG : les gouttes fusionnent (goo) ; bord fin et translucide, cœur épais et sombre, reflets nets (lumière fixe en haut à gauche) */
function goreDefs(){ if(document.getElementById('gl-defs')) return; const d=document.createElementNS('http://www.w3.org/2000/svg','svg'); d.id='gl-defs'; d.setAttribute('width','0'); d.setAttribute('height','0'); d.setAttribute('aria-hidden','true'); d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML='<defs>'+Object.entries(GORE_PAL).map(([k,[dk,bs,lt]])=>`<filter id="gl-f-${k}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="b"/>
    <feColorMatrix in="b" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 24 -9" result="goo"/>
    <feFlood flood-color="${lt}" flood-opacity=".85"/><feComposite in2="goo" operator="in" result="rim"/>
    <feMorphology in="goo" operator="erode" radius="1.2" result="e1"/><feGaussianBlur in="e1" stdDeviation="1.8" result="e1b"/>
    <feFlood flood-color="${bs}"/><feComposite in2="e1b" operator="in" result="mid"/>
    <feMorphology in="goo" operator="erode" radius="3" result="e2"/><feGaussianBlur in="e2" stdDeviation="3" result="e2b"/>
    <feFlood flood-color="${dk}"/><feComposite in2="e2b" operator="in" result="core"/>
    <feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="${k.length*7}" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.4 .9" result="nm"/>
    <feComposite in="core" in2="nm" operator="in" result="core2"/>
    <feMerge result="body"><feMergeNode in="rim"/><feMergeNode in="mid"/><feMergeNode in="core"/><feMergeNode in="core2"/></feMerge>
    <feComposite in="body" in2="goo" operator="in" result="body2"/>
    <feGaussianBlur in="goo" stdDeviation="1.7" result="hb"/>
    <feSpecularLighting in="hb" surfaceScale="3.2" specularConstant="1.15" specularExponent="64" lighting-color="#fff" result="sp"><feDistantLight azimuth="225" elevation="42"/></feSpecularLighting>
    <feComposite in="sp" in2="goo" operator="in" result="spi"/>
    <feGaussianBlur in="goo" stdDeviation="5" result="hb2"/>
    <feSpecularLighting in="hb2" surfaceScale="9" specularConstant=".55" specularExponent="18" lighting-color="${lt}" result="sp2"><feDistantLight azimuth="225" elevation="50"/></feSpecularLighting>
    <feComposite in="sp2" in2="goo" operator="in" result="sp2i"/>
    <feComposite in="body2" in2="sp2i" operator="arithmetic" k1="0" k2="1" k3=".45" k4="0" result="lit"/>
    <feComposite in="lit" in2="spi" operator="arithmetic" k1="0" k2="1" k3="1" k4="0"/>
  </filter>`).join('')+'</defs>';
  document.body.appendChild(d); }
/* une éclaboussure projetée : impact central irrégulier, filaments effilés dans le sens du jet, gouttelettes et fine bruine.
   La rotation se fait dans le dessin, sous le filtre : la lumière reste au même endroit pour toutes les taches. */
function goreSplat(k,seed,big){ const r=rnd(seed), C=100, R=big?20+r()*8:11+r()*7, dir=r()*6.283, P=(x,y)=>`cx="${x.toFixed(1)}" cy="${y.toFixed(1)}"`; let h='';
  const ex=1+r()*.5; h+=`<ellipse ${P(C,C)} rx="${(R*ex).toFixed(1)}" ry="${(R/ex*.9).toFixed(1)}" transform="rotate(${(dir*57.3).toFixed(0)} ${C} ${C})"/>`;
  for(let i=0;i<11;i++){ const a=r()*6.283, d=R*(.5+r()*.6); h+=`<circle ${P(C+Math.cos(a)*d,C+Math.sin(a)*d)} r="${(R*(.18+r()*.32)).toFixed(1)}"/>`; }
  const ns=big?22:12; for(let i=0;i<ns;i++){ const cone=r()<.7, a=cone?dir+(r()-.5)*1.5:r()*6.283, L=Math.min(92,R*(cone?1.6+r()*2.4:1.2+r()*1.2)), n=8+(r()*8|0), w0=R*(.12+r()*.12);
    if(r()<.75) for(let j=0;j<n;j++){ const u=j/(n-1), dd=R*.7+(L-R*.7)*u, w=Math.max(1.6,w0*(1-u*.85)); h+=`<circle ${P(C+Math.cos(a)*dd,C+Math.sin(a)*dd)} r="${w.toFixed(1)}"/>`; }
    const tip=Math.min(96,L+R*(.15+r()*.5)); h+=`<circle ${P(C+Math.cos(a)*tip,C+Math.sin(a)*tip)} r="${Math.max(1.8,R*(.06+r()*.13)).toFixed(1)}"/>`; }
  for(let i=0;i<(big?40:18);i++){ const a=dir+(r()-.5)*(r()<.6?1.8:6.283), d=Math.min(97,R*(1.4+r()*3.4)); h+=`<circle ${P(C+Math.cos(a)*d,C+Math.sin(a)*d)} r="${(1.7+r()*1.6).toFixed(1)}"/>`; }
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><g filter="url(#gl-f-${k})" fill="#000">${h}</g></svg>`; }
function goreLayers(w){ w=w||document.getElementById('tmin'); if(!w) return null; goreDefs();
  let g=w.querySelector('.gl-ground'); if(!g){ g=document.createElement('div'); g.className='gl-ground'; g.setAttribute('aria-hidden','true'); w.insertBefore(g,w.firstChild); }
  let s=w.querySelector('.gl-glass'); if(!s){ s=document.createElement('div'); s.className='gl-glass'; s.setAttribute('aria-hidden','true'); const sc=w.querySelector('.tm-scene'); sc?sc.after(s):w.appendChild(s); }
  return {w,g,s}; }
/* décalage du terrain quand on fait glisser le décor (même calcul que le fond en « cover ») */
function goreGX(w){ const ar=(S.dg&&S.dg.tbl&&S.dg.tbl.ar)||2, W=w.clientWidth, H=w.clientHeight, ov=Math.max(0,H*ar-W); return -(TMIN.pan??.5)*ov; }
function gorePan(){ const w=document.getElementById('tmin'), g=w&&w.querySelector('.gl-ground'); if(g) g.style.transform=`translateX(${goreGX(w).toFixed(1)}px)`; }
function goreAdd(L,cls,x,y,size,k,big,drip){ const e=document.createElement('div'); e.className='gl-sp '+cls; e.style.cssText=`left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${size.toFixed(0)}px;height:${size.toFixed(0)}px;--rot:${cls==='gl-s'?0:(Math.random()*360|0)}deg`;
  e.innerHTML=goreSplat(k,(Math.random()*1e9)|0,big); L.appendChild(e);
  if(drip){ const [dk,bs,lt]=GORE_PAL[k], n=big?1+(Math.random()*2|0):1; for(let i=0;i<n;i++){ const d=document.createElement('i'), dw=Math.max(2.5,size*(.016+Math.random()*.016)), len=30+Math.random()*Math.min(240,size*1.5);
      d.className='gl-dr'; d.style.cssText=`left:${(x+(Math.random()-.5)*size*.18).toFixed(0)}px;top:${(y+size*(.04+Math.random()*.06)).toFixed(0)}px;--w:${dw.toFixed(1)}px;--L:${len.toFixed(0)}px;--t:${(4+Math.random()*9).toFixed(1)}s;--dl:${(.15+Math.random()*1.2).toFixed(2)}s;--dk:${dk};--bs:${bs};--lt:${lt}`;
      d.innerHTML='<b></b>'; L.insertBefore(d,e); GORE.items.push({el:d,glass:true}); } }
  GORE.items.push({el:e,glass:cls==='gl-s'});
  const cap=(gl,m)=>{ const A=GORE.items.filter(o=>o.glass===gl); if(A.length>m) A.slice(0,A.length-m).forEach(o=>{ o.el.remove(); GORE.items.splice(GORE.items.indexOf(o),1); }); };
  cap(true,70); cap(false,60); goreBtn(); }
/* un coup porté (n = dégâts) ou une mort : sang sur l'écran, et sur le terrain au pied de la cible */
function goreHit(t,n,dead){ if(!TMIN.on||!t) return; const Ls=goreLayers(); if(!Ls||Ls.w.hidden) return; const {w,g,s}=Ls, k=goreKind(t), W=w.clientWidth, H=w.clientHeight, u=Math.min(W,H)/800;
  const el=w.querySelector(`.tm-scene [data-pt="${CSS.escape(t.id)}"]`), wr=w.getBoundingClientRect(); let tx=W/2, ty=H*.55;
  if(el){ const r=(el.querySelector('.tp-fa,.tp-gore,img')||el).getBoundingClientRect(); tx=r.left-wr.left+r.width/2; ty=r.top-wr.top+r.height/2; }
  const pl=t.type==='player', nS=dead?(pl?5:3):Math.min(3,1+Math.floor(n/3)), gx=goreGX(w);
  for(let i=0;i<nS;i++){ const big=dead?i<(pl?3:1):(i===0&&n>=4), sz=(big?150+Math.random()*110:45+Math.random()*60)*Math.max(.55,u)*(pl?1.15:1),
      near=Math.random()<.55, x=near?clamp(tx+(Math.random()-.5)*W*.45,0,W):Math.random()*W, y=near&&!pl?clamp(ty+(Math.random()-.5)*H*.4,0,H*.9):Math.random()*H*.85;
    goreAdd(s,'gl-s',x,y,sz,k,big,big||Math.random()<.25); }
  if(!pl&&el){ const nT=dead?4:Math.min(3,1+Math.round(n/3)); for(let i=0;i<nT;i++){ const sz=(dead&&i<2?150:50+Math.random()*80)*Math.max(.6,u), x=tx-gx+(Math.random()-.5)*Math.max(120,sz*1.6), y=clamp(ty+H*.08+Math.random()*H*.1,H*.35,H*.75);
      goreAdd(g,'gl-t',x,y,sz,k,dead&&i<2,false); } } }
/* bouton essuie-glace : discret quand l'écran est propre */
function goreBtn(){ const b=document.querySelector('#tmin .tm-wipe'); if(b) b.classList.toggle('dirty',GORE.items.length>0); }
function goreWipe(){ const w=document.getElementById('tmin'); if(!w||GORE.busy) return; if(!GORE.items.length){ toast('L\'écran est propre'); return; } GORE.busy=true;
  const W=w.clientWidth, H=w.clientHeight, wr=w.getBoundingClientRect(), px=W/2, py=H+24, L=Math.hypot(W/2,H+24)*1.04;
  const arm=document.createElement('div'); arm.className='gl-wiper'; arm.style.cssText=`left:${px}px;top:${py}px;height:${L.toFixed(0)}px`;
  arm.innerHTML=`<svg viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="gl-wm" x1="0" x2="1"><stop offset="0" stop-color="#1a1a1d"/><stop offset=".45" stop-color="#6b6e75"/><stop offset=".6" stop-color="#2b2c30"/><stop offset="1" stop-color="#0d0d0f"/></linearGradient></defs>
    <rect x="15" y="80" width="10" height="920" rx="5" fill="url(#gl-wm)"/><rect x="6" y="0" width="12" height="820" rx="3" fill="#0c0c0e"/><rect x="9" y="0" width="5" height="820" fill="#2c2d31"/><rect x="17" y="0" width="5" height="820" fill="url(#gl-wm)"/></svg><i class="gl-hub"></i>`;
  w.appendChild(arm);
  const its=GORE.items.map(o=>{ const r=o.el.getBoundingClientRect(), cx=r.left-wr.left+r.width/2, cy=r.top-wr.top+r.height/2; return {o,a:Math.atan2(cx-px,py-cy)*180/Math.PI,hit:0}; });
  const A0=-96, A1=96, T=720, ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2, t0=performance.now();
  const step=now=>{ const e=now-t0, pass=Math.floor(e/T), f=ease(Math.min(1,(e%T)/T)), dir=pass%2?-1:1, a=pass>=2?A0:dir>0?A0+(A1-A0)*f:A1-(A1-A0)*f;
    arm.style.transform=`translateX(-50%) rotate(${a.toFixed(2)}deg)`;
    its.forEach(it=>{ const crossed=dir>0?a>=it.a:a<=it.a; if(pass===0&&!it.hit&&crossed){ it.hit=1; const el=it.o.el; el.classList.add('wiped'); el.style.setProperty('--sx',(dir*(30+Math.random()*30)).toFixed(0)+'px'); }
      if(pass===1&&it.hit===1&&crossed){ it.hit=2; it.o.el.classList.add('gone'); } });
    if(pass<2) requestAnimationFrame(step); else { arm.remove(); its.forEach(it=>it.o.el.remove()); GORE.items=[]; GORE.busy=false; goreBtn(); } };
  requestAnimationFrame(step); }

/* branchement sur la vue minimale : bouton dans la barre, calques, panorama */
{ const _b=tminBuild; tminBuild=function(){ const had=document.getElementById('tmin'), w=_b(); if(!had&&w){ goreLayers(w); const bar=w.querySelector('.tm-bar'); if(bar&&!bar.querySelector('.tm-wipe')){ const b=document.createElement('button'); b.type='button'; b.className='tm-bb tm-wipe'; b.setAttribute('aria-label','Nettoyer l\'écran');
        b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18a9 9 0 0 1 18 0"/><path d="M12 19.5 6.8 9.6"/><path d="M8.2 12.3 6 13.4"/><circle cx="12" cy="19.5" r="1"/><path d="M16.8 8.4c.9 1.2 1.4 2 1.4 2.7a1.4 1.4 0 0 1-2.8 0c0-.7.5-1.5 1.4-2.7z"/></svg>';
        b.onclick=e=>{ e.stopPropagation(); goreWipe(); }; bar.appendChild(b); } } return w; }; }
{ const _p=tmPanApply; tmPanApply=function(){ _p(); gorePan(); }; }

(()=>{ const st=document.createElement('style'); st.textContent=`
#tmin .tm-col{z-index:2}
#tmin .gl-ground{position:absolute;left:0;top:0;bottom:0;width:100%;pointer-events:none;overflow:visible}
#tmin .gl-glass{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}
#tmin .gl-sp{position:absolute;transform:translate(-50%,-50%) rotate(var(--rot));pointer-events:none;transition:opacity .35s ease,transform .45s ease}
#tmin .gl-sp svg{width:100%;height:100%;display:block;overflow:visible}
#tmin .gl-s{opacity:.97;animation:glIn .16s ease-out}

#tmin .gl-t{transform:translate(-50%,-50%) scaleY(.36) rotate(var(--rot));opacity:.85;filter:brightness(.75) saturate(.9);animation:glInT .3s ease-out both}
@keyframes glIn{from{opacity:0;clip-path:circle(8% at 50% 50%)}to{clip-path:circle(75% at 50% 50%)}}
@keyframes glInT{from{transform:translate(-50%,-50%) scaleY(.36) rotate(var(--rot)) scale(.3);opacity:0}}
#tmin .gl-dr{position:absolute;width:var(--w);height:0;margin-left:calc(var(--w) / -2);border-radius:0 0 999px 999px;pointer-events:none;
  background:linear-gradient(90deg,transparent 26%,rgba(255,255,255,.45) 33%,transparent 42%),linear-gradient(90deg,var(--lt) 0,var(--bs) 22%,var(--dk) 55%,var(--bs) 85%,var(--lt) 100%);opacity:.95;
  box-shadow:0 1px 1.5px rgba(0,0,0,.35);animation:glDrip var(--t) cubic-bezier(.25,.6,.35,1) var(--dl) forwards;transition:opacity .35s ease,transform .45s ease}
#tmin .gl-dr b{position:absolute;left:50%;bottom:calc(var(--w) * -.9);width:calc(var(--w) * 1.6);height:calc(var(--w) * 1.9);transform:translateX(-50%);border-radius:50% 50% 50% 50% / 42% 42% 58% 58%;
  background:radial-gradient(circle at 33% 28%,rgba(255,255,255,.95) 0 9%,transparent 17%),radial-gradient(circle at 60% 70%,var(--lt) 0,transparent 30%),radial-gradient(circle at 45% 40%,var(--dk) 0,var(--bs) 60%,var(--lt) 100%);box-shadow:0 1px 2px rgba(0,0,0,.45)}
@keyframes glDrip{to{height:var(--L)}}
#tmin .gl-sp.wiped,#tmin .gl-dr.wiped{opacity:.2;transform:translate(calc(-50% + var(--sx,0px)),-50%) rotate(var(--rot)) scale(1.25,.55)}
#tmin .gl-dr.wiped{transform:translateX(var(--sx,0px)) scaleY(.4);animation-play-state:paused}
#tmin .gl-t.wiped{transform:translate(calc(-50% + var(--sx,0px)),-50%) scaleY(.3) rotate(var(--rot)) scale(1.2,.6)}
#tmin .gl-sp.gone,#tmin .gl-dr.gone{opacity:0!important}
#tmin .gl-wiper{position:absolute;width:clamp(26px,2.6vw,40px);transform-origin:50% 100%;translate:0 -100%;z-index:4;pointer-events:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,.55))}
#tmin .gl-wiper svg{width:100%;height:100%;display:block}
#tmin .gl-wiper .gl-hub{position:absolute;left:50%;bottom:-14px;width:44px;height:44px;margin-left:-22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#8a8d94,#202125 60%,#0b0b0d)}
#tmin .tm-wipe{margin-left:10px;opacity:.55}
#tmin .tm-wipe.dirty{opacity:1;border-color:rgba(255,120,110,.7)}
/* dépouilles */
#tmin .tp-f.dead{gap:0}
#tmin .tp-f.dead .tp-gore{width:calc(clamp(46px,5vw,68px) * var(--s,1) * 2.3);max-width:none;height:auto;display:block;filter:drop-shadow(0 8px 10px rgba(0,0,0,.6));-webkit-user-drag:none;pointer-events:none;margin-bottom:-6%}
#tmin .tp-f.dead{max-width:none}
#tmin .tp-p.ko{overflow:visible}
#tmin .tp-p.ko>img:not(.tp-gore){display:none}
#tmin .tp-p .tp-gore{position:absolute;left:-32%;width:164%;max-width:none;bottom:-30%;height:auto;filter:blur(3.2px) brightness(.9) saturate(1.1)!important;opacity:1!important;-webkit-user-drag:none;pointer-events:none}   /* au premier plan : hors de la mise au point */
#tmin .tp-p.ko .tp-lab{z-index:2}
`; document.head.appendChild(st); })();
