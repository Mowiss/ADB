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
/* jauge des Paramètres : 0 = Bloodless (aucune éclaboussure), 0.1 = réglage d'origine, 1 = HÉMORRAGIQUE ; chaque écran a la sienne */
function goreLvl(){ const v=isPlayer?(typeof VEHME!=='undefined'&&VEHME&&VEHME.gore!=null?+VEHME.gore:.1):(typeof prefs!=='undefined'&&prefs.gore!=null?+prefs.gore:.1); return clamp(isNaN(v)?.1:v,0,1); }
const goreDead=t=>!!t&&ALIVE(t)&&!!t.hpMax&&(t.hp??t.hpMax)<=0;

/* forme d'une éclaboussure (impact, filaments, gouttelettes), fusionnée en une seule tache : sert de masque à un aplat translucide */
function goreShape(seed,big){ const r=rnd(seed), C=100, R=big?20+r()*8:11+r()*7, dir=r()*6.283, P=(x,y)=>`cx='${x.toFixed(1)}' cy='${y.toFixed(1)}'`; let h='';
  const ex=1+r()*.5; h+=`<ellipse ${P(C,C)} rx='${(R*ex).toFixed(1)}' ry='${(R/ex*.9).toFixed(1)}' transform='rotate(${(dir*57.3).toFixed(0)} ${C} ${C})'/>`;
  for(let i=0;i<11;i++){ const a=r()*6.283, d=R*(.5+r()*.6); h+=`<circle ${P(C+Math.cos(a)*d,C+Math.sin(a)*d)} r='${(R*(.18+r()*.32)).toFixed(1)}'/>`; }
  const ns=big?20:11; for(let i=0;i<ns;i++){ const cone=r()<.7, a=cone?dir+(r()-.5)*1.5:r()*6.283, L=Math.min(92,R*(cone?1.6+r()*2.4:1.2+r()*1.2)), n=8+(r()*8|0), w0=R*(.12+r()*.12);
    if(r()<.75) for(let j=0;j<n;j++){ const u=j/(n-1), dd=R*.7+(L-R*.7)*u, w=Math.max(1.6,w0*(1-u*.85)); h+=`<circle ${P(C+Math.cos(a)*dd,C+Math.sin(a)*dd)} r='${w.toFixed(1)}'/>`; }
    const tip=Math.min(96,L+R*(.15+r()*.5)); h+=`<circle ${P(C+Math.cos(a)*tip,C+Math.sin(a)*tip)} r='${Math.max(1.8,R*(.06+r()*.13)).toFixed(1)}'/>`; }
  for(let i=0;i<(big?30:14);i++){ const a=dir+(r()-.5)*(r()<.6?1.8:6.283), d=Math.min(97,R*(1.4+r()*3.4)); h+=`<circle ${P(C+Math.cos(a)*d,C+Math.sin(a)*d)} r='${(1.8+r()*1.6).toFixed(1)}'/>`; }
  const svg=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><filter id='g'><feGaussianBlur stdDeviation='1.5'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 24 -9'/></filter><g filter='url(%23g)' fill='%23fff'>${h}</g></svg>`;
  return `url("data:image/svg+xml;utf8,${svg.replace(/"/g,"'").replace(/</g,'%3C').replace(/>/g,'%3E')}")`; }
const goreRGBA=(hex,a)=>{ const n=parseInt(hex.slice(1),16); return `rgba(${n>>16},${n>>8&255},${n&255},${a})`; };
function goreLayers(w){ w=w||document.getElementById('tmin'); if(!w) return null;
  let g=w.querySelector('.gl-ground'); if(!g){ g=document.createElement('div'); g.className='gl-ground'; g.setAttribute('aria-hidden','true'); w.insertBefore(g,w.firstChild); }
  let s=w.querySelector('.gl-glass'); if(!s){ s=document.createElement('div'); s.className='gl-glass'; s.setAttribute('aria-hidden','true'); const sc=w.querySelector('.tm-scene'); sc?sc.after(s):w.appendChild(s); }
  return {w,g,s}; }
/* décalage du terrain quand on fait glisser le décor (même calcul que le fond en « cover ») */
function goreGX(w){ const ar=(S.dg&&S.dg.tbl&&S.dg.tbl.ar)||2, W=w.clientWidth, H=w.clientHeight, ov=Math.max(0,H*ar-W); return -(TMIN.pan??.5)*ov; }
function gorePan(){ const w=document.getElementById('tmin'), g=w&&w.querySelector('.gl-ground'); if(g) g.style.transform=`translateX(${goreGX(w).toFixed(1)}px)`; }
function goreAdd(L,cls,x,y,size,k,big,drip){ const e=document.createElement('div'), c=GORE_PAL[k][1], m=goreShape((Math.random()*1e9)|0,big);
  e.className='gl-sp '+cls; e.style.cssText=`left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${size.toFixed(0)}px;height:${size.toFixed(0)}px;--rot:${(Math.random()*360|0)}deg;--c:${goreRGBA(c,cls==='gl-s'?(k==='met'?.74:.6):.82)};-webkit-mask-image:${m};mask-image:${m}`;
  L.appendChild(e);
  if(drip){ const n=big?1+(Math.random()*2|0):1; for(let i=0;i<n;i++){ const d=document.createElement('i'), dw=Math.max(3,size*(.02+Math.random()*.016)), len=30+Math.random()*Math.min(240,size*1.5);
      d.className='gl-dr'; d.style.cssText=`left:${(x+(Math.random()-.5)*size*.18).toFixed(0)}px;top:${(y+size*(.02+Math.random()*.05)).toFixed(0)}px;--w:${dw.toFixed(1)}px;--L:${len.toFixed(0)}px;--t:${(4+Math.random()*9).toFixed(1)}s;--dl:${(.15+Math.random()*1.2).toFixed(2)}s;--c:${goreRGBA(c,.58)}`;
      L.insertBefore(d,e); GORE.items.push({el:d,glass:true}); } }
  GORE.items.push({el:e,glass:cls==='gl-s'});
  const cap=(gl,m)=>{ const A=GORE.items.filter(o=>o.glass===gl); if(A.length>m) A.slice(0,A.length-m).forEach(o=>{ o.el.remove(); GORE.items.splice(GORE.items.indexOf(o),1); }); };
  const cm=Math.max(1,Math.pow(goreLvl()/.1,.75)); cap(true,Math.round(45*cm)); cap(false,Math.round(60*cm)); goreBtn(); }
/* un coup porté (n = dégâts) ou une mort : des gouttes jaillissent de la cible et viennent s'écraser sur l'écran, là où elles le touchent ;
   d'autres tombent sur le terrain à son pied */
function goreHit(t,n,dead){ if(!TMIN.on||!t) return; const L=goreLvl(); if(L<=0) return; const Ls=goreLayers(); if(!Ls||Ls.w.hidden) return; const {w,g,s}=Ls, k=goreKind(t), W=w.clientWidth, H=w.clientHeight, u=Math.min(W,H)/800;
  const m=Math.pow(L/.1,.75), grow=1+Math.max(0,L-.1)*.5, R=x=>{ const f=Math.floor(x); return f+(Math.random()<x-f?1:0); };   /* 10 % = 1×, 100 % ≈ 5,6× plus de sang */
  const el=w.querySelector(`.tm-scene [data-pt="${CSS.escape(t.id)}"]`), wr=w.getBoundingClientRect(); let tx=W/2, ty=H*.55;
  if(el){ const r=(el.querySelector('.tp-fa,.tp-gore,img')||el).getBoundingClientRect(); tx=r.left-wr.left+r.width/2; ty=r.top-wr.top+r.height/2; }
  const pl=t.type==='player', nS=Math.min(30,R((dead?(pl?5:3):Math.min(3,1+Math.floor(n/3)))*m)), gx=goreGX(w), col=GORE_PAL[k][1], pDrip=Math.min(.9,.25*m);
  for(let i=0;i<nS;i++){ const big=dead?i<(pl?3:1)*Math.max(1,Math.round(m/2)):(i===0&&n>=4)||(Math.random()<(m-1)*.06), sz=(big?150+Math.random()*110:45+Math.random()*60)*Math.max(.55,u)*(pl?1.15:1)*grow;
    const a=Math.random()*6.283, reach=(.12+Math.random()*.42)*Math.max(W,H), x=clamp(tx+Math.cos(a)*reach,sz*.15,W-sz*.15), y=clamp(ty+Math.sin(a)*reach*.75-(pl?H*.15:0)+H*.06,sz*.15,H*.92);
    /* trajectoire balistique : la goutte monte en cloche, retombe et grossit en venant vers nous jusqu'à s'écraser sur l'écran */
    const p=document.createElement('i'), ps=6+Math.random()*6, dl=Math.random()*120, du=380+Math.random()*320, apex=(.08+Math.random()*.26)*H, s1=sz/ps/5, K=[];
    for(let q=0;q<=14;q++){ const f=q/14, px=(x-tx)*f, py=(y-ty)*f-apex*4*f*(1-f), sc=.45*Math.pow(s1/.45,f*f); K.push({transform:`translate(calc(-50% + ${px.toFixed(1)}px),calc(-50% + ${py.toFixed(1)}px)) scale(${sc.toFixed(3)})`}); }
    p.className='gl-pt'; p.style.cssText=`left:${tx}px;top:${ty}px;width:${ps}px;height:${ps}px;background:${col}`; s.appendChild(p);
    p.animate(K,{duration:du,delay:dl,easing:'linear',fill:'forwards'}).onfinish=()=>{ p.remove(); goreAdd(s,'gl-s',x,y,sz,k,big,big||Math.random()<pDrip); }; }
  if(!pl&&el){ const nT=Math.min(24,R((dead?4:Math.min(3,1+Math.round(n/3)))*m)); for(let i=0;i<nT;i++){ const sz=(dead&&i<2?150:50+Math.random()*80)*Math.max(.6,u)*grow, x=tx-gx+(Math.random()-.5)*Math.max(120,sz*1.6)*Math.min(3,m), y=clamp(ty+H*.08+Math.random()*H*.1,H*.35,H*.78);
      goreAdd(g,'gl-t',x,y,sz,k,dead&&i<2,false); } } }
/* soin / blessure dans la vue minimale : sur la pastille (ou la silhouette) de la scène, pas sur l'ancienne table cachée */
function tmHpFx(id,d){ const w=document.getElementById('tmin'); if(!TMIN.on||!w||w.hidden) return false; const host=w.querySelector(`.tm-scene [data-pt="${CSS.escape(id)}"]`); if(!host) return true;
  const tg=host.querySelector('.tp-fa')||host.querySelector('img:not(.tp-gore)')||host, r=tg.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
  if(d>0){ const f=document.createElement('div'); f.className='healfx fix'; f.style.left=cx+'px'; f.style.top=(cy-r.height*.1)+'px'; let h='';
    for(let i=0;i<8;i++) h+=`<i style="--x:${((Math.random()-.5)*r.width*1.1).toFixed(0)}px;--d:${(Math.random()*.5).toFixed(2)}s;--h:${(r.height*.7+Math.random()*r.height*.6).toFixed(0)}px">✚</i>`;
    f.innerHTML=h; document.body.appendChild(f); setTimeout(()=>f.remove(),2400);
    { const b0=getComputedStyle(tg).filter, b=b0&&b0!=='none'?b0+' ':'';   /* le flou de la silhouette reste ; la lueur monte et redescend en fondu */
      tg.animate([{filter:b+'drop-shadow(0 0 0 rgba(77,255,122,0)) brightness(1)'},{filter:b+'drop-shadow(0 0 16px rgba(77,255,122,.9)) brightness(1.22)',offset:.45},{filter:b+'drop-shadow(0 0 0 rgba(77,255,122,0)) brightness(1)'}],{duration:2000,easing:'ease-in-out'}); } return true; }
  tg.animate([{translate:'0 0'},{translate:'-7px 2px'},{translate:'6px -2px'},{translate:'-5px 1px'},{translate:'4px 0'},{translate:'0 0'}],{duration:420,easing:'ease-out'});
  tg.animate([{filter:'none'},{filter:'brightness(1.4) sepia(1) saturate(6) hue-rotate(-35deg)'},{filter:'none'}],{duration:450}); return true; }
/* hémorragie d'un aventurier : de temps en temps, du sang se pose sur l'écran, au droit de sa silhouette */
setInterval(()=>{ if(typeof TMIN==='undefined'||!TMIN.on||document.hidden) return; const L=goreLvl(); if(L<=0) return; const Ls=goreLayers(); if(!Ls||Ls.w.hidden) return; const {w,s}=Ls, wr=w.getBoundingClientRect(), u=Math.min(w.clientWidth,w.clientHeight)/800, m=Math.pow(L/.1,.6);
  S.tokens.filter(t=>t.type==='player'&&(t.hp??1)>0&&effSt(t).includes('saignement')).forEach(t=>{ if(Math.random()>.55*Math.min(1.8,m)) return; const el=w.querySelector(`.tp-p[data-pt="${CSS.escape(t.id)}"]`); if(!el) return; const r=el.getBoundingClientRect();
    const x=r.left-wr.left+r.width*(.2+Math.random()*.6), y=r.top-wr.top+r.height*(.15+Math.random()*.6); goreAdd(s,'gl-s',x,y,(40+Math.random()*55)*Math.max(.55,u),goreKind(t),false,Math.random()<.6); }); },3200);
/* bouton essuie-glace : discret quand l'écran est propre */
function goreBtn(){ const b=document.querySelector('#tmin .tm-wipe'); if(b) b.classList.toggle('dirty',GORE.items.length>0); }
function goreWipe(){ const w=document.getElementById('tmin'); if(!w||GORE.busy) return; if(!GORE.items.length){ toast('L\'écran est propre'); return; } GORE.busy=true;
  const W=w.clientWidth, H=w.clientHeight, wr=w.getBoundingClientRect(), px=W/2, py=H+24, L=Math.hypot(W/2,H+24)*1.04;
  const arm=document.createElement('div'); arm.className='gl-wiper'; arm.style.cssText=`left:${px}px;top:${py}px;height:${L.toFixed(0)}px`;
  arm.innerHTML=`<svg viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true"><rect x="16" y="60" width="8" height="940" rx="4" fill="#000"/><rect x="5" y="0" width="16" height="820" rx="5" fill="#000"/></svg><i class="gl-hub"></i>`;   /* aplat noir */
  w.appendChild(arm);
  const its=GORE.items.map(o=>{ const r=o.el.getBoundingClientRect(), cx=r.left-wr.left+r.width/2, cy=r.top-wr.top+r.height/2; return {o,a:Math.atan2(cx-px,py-cy)*180/Math.PI,hit:0}; });
  const A0=-96, A1=96, T=720, ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2, t0=performance.now();
  const step=now=>{ const e=now-t0, pass=Math.floor(e/T), f=ease(Math.min(1,(e%T)/T)), dir=pass%2?-1:1, a=pass>=2?A0:dir>0?A0+(A1-A0)*f:A1-(A1-A0)*f;
    arm.style.transform=`translateX(-50%) rotate(${a.toFixed(2)}deg)`;
    its.forEach(it=>{ const crossed=dir>0?a>=it.a:a<=it.a; if(pass===0&&!it.hit&&crossed){ it.hit=1; const el=it.o.el; el.classList.add('wiped'); el.style.setProperty('--sx',(dir*(30+Math.random()*30)).toFixed(0)+'px'); }
      if(pass===1&&it.hit===1&&crossed){ it.hit=2; it.o.el.classList.add('gone'); } });
    if(pass<2) requestAnimationFrame(step); else { arm.remove(); its.forEach(it=>it.o.el.remove()); GORE.items=[]; GORE.busy=false; goreBtn(); } };
  requestAnimationFrame(step); }

/* la jauge des Paramètres (MJ et aventurier) */
function goreGaugeHTML(id,v){ v=v==null?.1:v; return `<div class="gl-gauge"><label for="${id}">Sang à l'écran</label><input type="range" id="${id}" min="0" max="100" step="1" value="${Math.round(v*100)}" aria-valuetext="${Math.round(v*100)} %"><div class="gl-gl"><span>Bloodless</span><b>HÉMORRAGIQUE</b></div></div>`; }
/* branchement sur la vue minimale : bouton dans la barre, calques, panorama */
{ const _b=tminBuild; tminBuild=function(){ const had=document.getElementById('tmin'), w=_b(); if(!had&&w){ goreLayers(w); const bar=w.querySelector('.tm-bar'); if(bar&&!bar.querySelector('.tm-wipe')){ const b=document.createElement('button'); b.type='button'; b.className='tm-bb tm-wipe'; b.setAttribute('aria-label','Nettoyer l\'écran');
        b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs><mask id="tmw-m" maskUnits="userSpaceOnUse"><rect width="24" height="24" fill="#fff"/><g transform="translate(13.4 14.8) rotate(-28) scale(.8) translate(-9.5 -11)"><path d="M7.6 19.4 6.8 15.6 4.1 12.4a1 1 0 0 1 1.5-1.3L7.6 13V5.4a1 1 0 0 1 2 0V4.2a1 1 0 0 1 2 0V5a1 1 0 0 1 2 0V7a1 1 0 0 1 2 0V13.8c0 2.4-.7 4-1.5 5.6z" fill="#000" stroke="#000" stroke-width="2.6"/></g></mask></defs><path d="M2.2 10.8 15 4.4 21.6 16.2 8.8 22.6z" mask="url(#tmw-m)"/><g transform="translate(13.4 14.8) rotate(-28) scale(.8) translate(-9.5 -11)"><path d="M7.6 19.4 6.8 15.6 4.1 12.4a1 1 0 0 1 1.5-1.3L7.6 13V5.4a1 1 0 0 1 2 0V11V4.2a1 1 0 0 1 2 0V11V5a1 1 0 0 1 2 0V11.4V7a1 1 0 0 1 2 0V13.8c0 2.4-.7 4-1.5 5.6"/></g><path d="M5.4 2.4Q5.4 5.2 8.2 5.2Q5.4 5.2 5.4 8Q5.4 5.2 2.6 5.2Q5.4 5.2 5.4 2.4z"/><path d="M10.4 1.4Q10.4 3.2 12.2 3.2Q10.4 3.2 10.4 5Q10.4 3.2 8.6 3.2Q10.4 3.2 10.4 1.4z"/></svg>';   /* chiffon, main, étincelles */
        b.onclick=e=>{ e.stopPropagation(); goreWipe(); }; { const sp=document.createElement('i'); sp.className='tm-sep'; sp.setAttribute('aria-hidden','true'); bar.appendChild(sp); } bar.appendChild(b);
        if(!isPlayer){ const c=document.createElement('button'); c.type='button'; c.className='tm-bb tm-clrt'; c.dataset.clear='1'; c.disabled=true; c.setAttribute('aria-label','Vider la table'); c.innerHTML=IB('bin',1.6); bar.appendChild(c); } } } return w; }; }   /* vider la table : à côté du chiffon, actif dès qu'un objet est posé */
{ const _p=tmPanApply; tmPanApply=function(){ _p(); gorePan(); }; }

/* ===== garde-fous d'interface (toutes vues) =====
   pas d'infobulles : le texte d'aide devient le nom lu par les lecteurs d'écran, sans bulle au survol */
(()=>{ const fix=()=>document.querySelectorAll('[title]').forEach(e=>{ if(e instanceof SVGElement&&e.tagName.toLowerCase()!=='svg') return; const t=e.getAttribute('title'); if(t&&!e.hasAttribute('aria-label')&&!e.textContent.trim()) e.setAttribute('aria-label',t); e.removeAttribute('title'); });
  let q=0; const go=()=>{ if(q) return; q=requestAnimationFrame(()=>{ q=0; fix(); }); };
  new MutationObserver(go).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['title']}); fix(); })();
/* messages : pas d'emoji décoratif en tête ou en fin de toast */
const uiDeEmo=s=>typeof s==='string'?s.replace(/^\s*(?:\p{Extended_Pictographic}\uFE0F?\s*)+|(?:\s*\p{Extended_Pictographic}\uFE0F?)+\s*$/gu,'').trim()||s:s;
{ const _t=toast; toast=function(m,...a){ return _t(uiDeEmo(m),...a); }; }
(()=>{ const st=document.createElement('style'); st.textContent=`
#tmin .tm-col{z-index:2}
.gl-gauge{margin:10px 0 12px}.gl-gauge label{display:block;font:600 13px Quicksand,sans-serif;margin-bottom:6px}.gl-gauge input{width:100%;accent-color:#8a0f12}.gl-gl{display:flex;justify-content:space-between;font:600 10.5px Quicksand,sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.75}.gl-gl b{color:#a3201a;letter-spacing:.16em}
#tmin .gl-ground{position:absolute;left:0;top:0;bottom:0;width:100%;pointer-events:none;overflow:visible}
#tmin .gl-glass{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}
#tmin .gl-sp{position:absolute;transform:translate(-50%,-50%) rotate(var(--rot));pointer-events:none;transition:opacity .35s ease,transform .45s ease;background:var(--c);-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}
#tmin .gl-s{-webkit-backdrop-filter:blur(5px) saturate(1.15);backdrop-filter:blur(5px) saturate(1.15);animation:glIn .14s ease-out}   /* aplat translucide : derrière, tout est flou */
#tmin .gl-t{transform:translate(-50%,-50%) scaleY(.36) rotate(var(--rot));animation:glInT .3s ease-out both}
@keyframes glIn{from{transform:translate(-50%,-50%) rotate(var(--rot)) scale(.55);opacity:.4}}
@keyframes glInT{from{transform:translate(-50%,-50%) scaleY(.36) rotate(var(--rot)) scale(.3);opacity:0}}
#tmin .gl-pt{position:absolute;border-radius:50%;pointer-events:none;z-index:2}
#tmin .gl-dr{position:absolute;width:var(--w);height:0;margin-left:calc(var(--w) / -2);border-radius:0 0 999px 999px;pointer-events:none;background:var(--c);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);
  animation:glDrip var(--t) cubic-bezier(.25,.6,.35,1) var(--dl) forwards;transition:opacity .35s ease,transform .45s ease}
@keyframes glDrip{to{height:var(--L)}}
#tmin .gl-sp.wiped,#tmin .gl-dr.wiped{opacity:.2;transform:translate(calc(-50% + var(--sx,0px)),-50%) rotate(var(--rot)) scale(1.25,.55)}
#tmin .gl-dr.wiped{transform:translateX(var(--sx,0px)) scaleY(.4);animation-play-state:paused}
#tmin .gl-t.wiped{transform:translate(calc(-50% + var(--sx,0px)),-50%) scaleY(.3) rotate(var(--rot)) scale(1.2,.6)}
#tmin .gl-sp.gone,#tmin .gl-dr.gone{opacity:0!important}
#tmin .gl-wiper{position:absolute;width:clamp(26px,2.6vw,40px);transform-origin:50% 100%;translate:0 -100%;z-index:4;pointer-events:none;filter:blur(2.5px)}   /* tout près de l'œil : hors mise au point */
#tmin .gl-wiper svg{width:100%;height:100%;display:block}
#tmin .gl-wiper .gl-hub{position:absolute;left:50%;bottom:-14px;width:44px;height:44px;margin-left:-22px;border-radius:50%;background:#000}
#tmin .tm-wipe{opacity:.55}
#tmin .tm-clrt:disabled{opacity:.35;cursor:default;pointer-events:none}#tmin .tm-clrt svg,#tmin .tm-clrt .i{width:20px;height:20px}
#tmin .tm-wipe.dirty{opacity:1;border-color:rgba(255,120,110,.7)}
/* dépouilles */
#tmin .tp-f{width:max(110px,calc(clamp(46px,5vw,68px) * var(--s,1)));max-width:none!important;flex:none;gap:0!important;padding-bottom:50px;pointer-events:none!important}   /* emprise fixe : ni une mort ni un effet ne déplacent personne */
#tmin .tp-f .tp-fa,#tmin .tp-f .tp-lb,#tmin .tp-f .tp-hit{pointer-events:auto}   /* seule la pastille (et son nom) répond au doigt */
#tmin .tp-top{position:absolute;left:0;right:0;bottom:calc(100% + 2px);display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none}
#tmin .tp-top .tp-arr{margin-bottom:0}
#tmin .tp-lb{position:absolute;left:-10px;right:-10px;top:calc(clamp(46px,5vw,68px) * var(--s,1) + 5px);display:flex;flex-direction:column;align-items:center;gap:5px}
#tmin .tp-lb b{font:600 11px/1.15 Quicksand,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-shadow:0 1px 4px #000;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tmin .tp-fx{--s:1}   /* l'échelle vient de --fk (taille réelle de la pastille), pas du rang en double */
#tmin.empty .tm-scene{display:none}
html.tmin .hubt.intro>.hb-deco:not(.blur):not(.hb-nuit){opacity:1!important;filter:brightness(.28) saturate(.7)!important;transition:filter 1.2s ease}
html.tmin .hubt.intro>.hb-deco.hb-nuit{filter:brightness(.28) saturate(.7)!important}
html.tmin .hubt.intro>.hb-deco.hb-nuit{opacity:var(--nuit,0)!important}
#tmin .tm-bar,#tmin .tm-col,#tmin .tm-hr{transition:opacity .8s ease}#tmin.empty .tm-bar,#tmin.empty .tm-col,#tmin.empty .tm-hr{opacity:0!important;pointer-events:none!important;visibility:hidden;transition:opacity .8s ease,visibility 0s .8s}   /* écran d'intro (logo) : ni outils ni heure */
#tmin.empty{border:0!important;padding:0!important;border-radius:0!important;text-align:start;color:inherit;font-size:inherit;line-height:normal}   /* la classe générique .empty dessinait un cadre en tirets */
html.tmin .hubt .hb-logo,html.tmin .hubt .hb-lshd{display:none!important}
#tmin .tm-logo{position:absolute;left:50%;top:50%;width:min(56vw,460px);z-index:1;pointer-events:none;transform:translate(-50%,-50%);animation:tmLogoFade 1.6s ease both,tmLogoFloat 6s ease-in-out infinite}
#tmin .tm-logo.out img{animation:tmLogoFade 1.2s ease reverse both}
@keyframes tmLogoFade{0%{opacity:0;filter:blur(6px)}100%{opacity:1;filter:none}}
#tmin .tm-logo img{display:block;width:100%;height:auto;filter:drop-shadow(0 0 18px rgba(255,255,255,.3)) drop-shadow(0 0 4px rgba(255,255,255,.45))}
@keyframes tmLogoIn{0%{transform:translate(-50%,calc(-50% - 70vh)) rotate(-4deg);opacity:0}25%{opacity:1}70%{transform:translate(-50%,calc(-50% + 14px)) rotate(1.5deg)}100%{transform:translate(-50%,-50%) rotate(0)}}
@keyframes tmLogoFloat{0%,100%{transform:translate(-50%,-50%) rotate(0)}25%{transform:translate(calc(-50% + 4px),calc(-50% - 12px)) rotate(.8deg)}50%{transform:translate(-50%,calc(-50% - 18px)) rotate(0)}75%{transform:translate(calc(-50% - 4px),calc(-50% - 8px)) rotate(-.8deg)}}
#tmin .tp-f.dead{height:calc(clamp(46px,5vw,68px) * var(--s,1));overflow:visible}
#tmin .tp-gw{position:absolute;left:50%;bottom:-8%;transform:translateX(-50%);width:230%;pointer-events:none}
#tmin .tp-hit{position:absolute;left:12%;right:12%;top:22%;bottom:8%;border-radius:50%;cursor:pointer}   /* le doigt attrape le tas, pas le rectangle de l'image */   /* même emprise que la pastille : les voisins ne bougent pas */
#tmin .tp-f.dead .tp-gore{position:relative;width:100%;max-width:none;height:auto;display:block;filter:drop-shadow(0 8px 10px rgba(0,0,0,.6));-webkit-user-drag:none;pointer-events:none}
#tmin .tp-p.ko{overflow:visible}
#tmin .tp-p.ko>img:not(.tp-gore){display:none}
#tmin .tp-p .tp-gore{position:absolute;left:-2%;width:104%;max-width:none;bottom:-16%;height:auto;filter:blur(3.2px) brightness(.42) saturate(.9)!important;opacity:1!important;-webkit-user-drag:none;pointer-events:none}   /* au premier plan : hors de la mise au point */
#tmin .tp-p.ko .tp-lab{z-index:2}
`; document.head.appendChild(st); })();

/* morphing pastille -> tas de viande : la pastille s'affaisse, se brouille et coule ; la dépouille monte en s'étalant, avec un petit rebond */
(function(){ const st=document.createElement('style'); st.textContent=`
#tmin .tp-f.morph .tp-mo{position:absolute;z-index:2;pointer-events:none;animation:tpMoF 1.1s cubic-bezier(.5,0,.75,.2) var(--md,0ms) both}
#tmin .tp-f.morph .tp-gw{animation:tpMoG 1.3s cubic-bezier(.2,.8,.3,1.15) var(--md,0ms) both;transform-origin:50% 100%}
@keyframes tpMoF{0%{transform:none;filter:none;opacity:1;border-radius:50%}30%{transform:scale(1.06,.94);filter:brightness(.8) saturate(1.4)}65%{transform:translateY(22%) scale(1.25,.5);filter:blur(3px) brightness(.45) saturate(2.2);opacity:.85;border-radius:50% 50% 45% 45%/70% 70% 30% 30%}100%{transform:translateY(40%) scale(1.5,.15);filter:blur(7px) brightness(.3);opacity:0}}
@keyframes tpMoG{0%{transform:translateX(-50%) scale(.35,.05);filter:blur(8px);opacity:0}35%{transform:translateX(-50%) scale(.6,.25);filter:blur(5px);opacity:.6}75%{transform:translateX(-50%) scale(1.04,1.08);filter:blur(0);opacity:1}100%{transform:translateX(-50%) scale(1);filter:none;opacity:1}}
@media (prefers-reduced-motion: reduce){#tmin .tp-f.morph .tp-mo{display:none}#tmin .tp-f.morph .tp-gw{animation:none}}`; document.head.appendChild(st); })();
