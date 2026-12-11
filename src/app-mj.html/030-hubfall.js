function hubFall(el,id){ const e=el.querySelector(`.hi[data-id="${CSS.escape(id)}"]`); if(!e) return; const H=el.clientHeight;
  e.animate([{transform:`translate(-50%,-100%) translateY(${-H}px) scale(var(--sc,1)) rotate(-8deg)`,offset:0},{transform:'translate(-50%,-100%) translateY(0) scale(var(--sc,1)) rotate(3deg)',offset:.62,easing:'ease-out'},
    {transform:'translate(-50%,-100%) scaleX(1.18) scaleY(.78)',offset:.7},{transform:'translate(-50%,-100%) translateY(-14px) scale(var(--sc,1))',offset:.84},{transform:'translate(-50%,-100%) translateY(0) scale(var(--sc,1))',offset:1}],{duration:900,easing:'cubic-bezier(.55,0,1,.45)'});
  setTimeout(()=>{ const x=parseFloat(e.style.left), y=parseFloat(e.style.top), w=e.offsetWidth;
    ['.hb-tab','.hb-edge','.hb-blood:not(.fl)'].forEach(sel=>{ const t=el.querySelector(sel); if(t) t.animate([{translate:'0 0'},{translate:'0 7px'},{translate:'0 -3px'},{translate:'0 2px'},{translate:'0 0'}],{duration:420,composite:'add'}); });
    el.querySelectorAll('.hi:not(.hshop)').forEach(o=>o.animate([{translate:'0 0'},{translate:`${(Math.random()-.5)*10}px -${10+Math.random()*16}px`},{translate:'0 0'}],{duration:450,easing:'ease-out'}));
    for(let i=0;i<34;i++){ const p=document.createElement("i"); p.className="hb-dust"; const a=(i/34)*Math.PI*2+Math.random()*.3, r=w*(.8+Math.random()*1.3), s=22+Math.random()*44;
      p.style.cssText=`left:${x}px;top:${y-4}px;width:${s}px;height:${s}px`; el.appendChild(p);
      p.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:.85},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r*.45-10-Math.random()*25}px)) scale(1.6)`,opacity:0}],{duration:900+Math.random()*700,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>p.remove(); } },560); }
/* états actifs à la table : petits badges au-dessus de la pastille (et leurs effets animés dessus) */
const CFX_COL={buff:'#3f9a5c',malus:'#b4453f',etat:'#6c6a7e'}, CFX_ICO='<path d="M12 3l2.2 5.3 5.8.5-4.4 3.8 1.3 5.6L12 15.3 7.1 18.2l1.3-5.6L4 8.8l5.8-.5z"/>';
function hubStBadges(t){ const E=effSt(t), C=ALIVE(t)&&Array.isArray(t.cfx)?t.cfx:[]; if(!E.length&&!C.length) return ''; return `<span class="hst">${C.map(c=>`<i style="--sc2:${CFX_COL[c.k]||CFX_COL.etat}"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${CFX_ICO}</svg><b>${esc(c.n)}</b></i>`).join('')}${E.map(k=>{ const S=STATUS.find(x=>x[0]===k); return S?`<i style="--sc2:${S[2]}"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${S[3]}</svg><b>${esc(S[1])}</b></i>`:''; }).join('')}</span>`; }
/* saignement et maladie : des traces tombent au sol, près de la place, tant que l'état dure */
setInterval(()=>{ if(isPlayer||!hubNow()||document.hidden) return; let n=0; hubChars().forEach(t=>{ const E=effSt(t); if(!E.includes('saignement')&&!E.includes('maladie')&&!E.includes('trempe')) return; const a=hubSeatA(t.id); if(a==null) return; if(!S.dg) S.dg=hubDg(); const T=S.dg.tbb=S.dg.tbb||[], K=hubBloodKind(t);
    const drop=(k)=>{ const b=a+(Math.random()-.5)*.5, r=1.04+Math.random()*.3; T.push({k,x:Math.round(Math.cos(b)*r*100),y:Math.round(Math.sin(b)*r*100),r:2+Math.round(Math.random()*3),n:(Math.random()*1e5)|0}); n++; };
    if(E.includes('saignement')) drop(K==='rob'?'o':K==='green'?'g':'d'); if(E.includes('maladie')) drop('m'); if(E.includes('trempe')) drop('w'); });
  if(n){ const T=S.dg.tbb; if(T.length>400) T.splice(0,T.length-400); markDirty(); syncLater(); hubRender(); } },3500);
/* rang d'un MOB (étoiles de sa famille au bestiaire) : il fixe la taille de sa pastille à la table */
function mobRank(t){ if(!t||t.type==='player') return 0; if(t.rk!=null) return +t.rk; const B=(S.bestiary||[]), nm=String(t.name||'').replace(/\s+\d+$/,'').trim().toLowerCase(), m=B.find(b=>String(b.name||'').trim().toLowerCase()===nm);
  return m&&typeof CAT_STARS!=='undefined'?(CAT_STARS[m.cat]||0):0; }
const RANK_SZ=[1,1,1.12,1.26,1.42,1.62];
/* bouton du bandeau : nettoyer la table (sang, huile, traces) */
function hubWash(){ const n=((S.dg&&S.dg.tbb)||[]).length+(S.blood||[]).length; if(!n){ toast('La table est déjà propre'); return; } if(S.dg) S.dg.tbb=[]; S.blood=[]; if(typeof renderBlood==='function') renderBlood(); markDirty(); sync(); hubRender(true); if($('ltable')&&$('ltable').classList.contains('open')) renderTablePanel(); toast('Table nettoyée 🧹'); }
setTimeout(()=>{ const b=document.getElementById('b-wash'); if(b) b.onclick=hubWash; },0);
/* PV qui bougent à la table : croix vertes qui montent (soin) ; tremblement + éclaboussures (blessure) */
function hubHpFx(id,d,shakeOnly){ const hs=document.querySelector(`.hubt .hs[data-id="${CSS.escape(id)}"]`), t=tok(id); if(!hs||!t) return; const pf=hs.querySelector('.pf'), r=pf.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
  if(d>0){ const w=document.createElement('div'); w.className='healfx fix'; w.style.left=cx+'px'; w.style.top=(cy-r.height*.1)+'px'; let h='';
    for(let i=0;i<8;i++) h+=`<i style="--x:${((Math.random()-.5)*r.width*1.1).toFixed(0)}px;--d:${(Math.random()*.5).toFixed(2)}s;--h:${(r.height*.7+Math.random()*r.height*.6).toFixed(0)}px">✚</i>`;
    w.innerHTML=h; document.body.appendChild(w); setTimeout(()=>w.remove(),2400); pf.animate([{boxShadow:'0 0 0 3px #4dff7a,0 0 30px 10px rgba(77,255,122,.7)'},{boxShadow:'0 0 0 3px var(--rc,#2b6cb0),0 10px 24px rgba(0,0,0,.7)'}],{duration:1200,easing:'ease-out'}); return; }
  hs.querySelector('.pw').animate([{translate:'0 0'},{translate:'-8px 2px'},{translate:'7px -2px'},{translate:'-6px 1px'},{translate:'5px 0'},{translate:'-3px 0'},{translate:'0 0'}],{duration:420,easing:'ease-out'});
  pf.animate([{filter:'brightness(1) sepia(0)'},{filter:'brightness(1.4) sepia(1) saturate(6) hue-rotate(-35deg)'},{filter:'none'}],{duration:450});
  if(shakeOnly&&d===-1&&!(t.hp!=null&&t.hp<=0)) {}
  const col=isRobot(t)?'#2a2a2e':hubBloodKind(t)==='green'?'#3f8f1a':'#a10f12', N=Math.min(18,8+Math.round(Math.abs(d))*2);
  for(let i=0;i<N;i++){ const p=document.createElement('i'), s=4+Math.random()*7, a=Math.random()*Math.PI*2, dist=r.width*(.45+Math.random()*.6);
    p.style.cssText=`position:fixed;left:${cx}px;top:${cy}px;width:${s}px;height:${s}px;border-radius:50%;background:${col};z-index:90;pointer-events:none;box-shadow:0 0 2px rgba(0,0,0,.5)`;
    document.body.appendChild(p); p.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*dist}px),calc(-50% + ${Math.sin(a)*dist*.7+dist*.4}px)) scale(.6)`,opacity:.95,offset:.75},{transform:`translate(calc(-50% + ${Math.cos(a)*dist}px),calc(-50% + ${Math.sin(a)*dist*.7+dist*.55}px)) scale(.4)`,opacity:0}],{duration:650+Math.random()*300,easing:'cubic-bezier(.2,.8,.4,1)'}).onfinish=()=>p.remove(); } }
/* mort d'un aventurier : les autres consultent ses affaires en cliquant sur son corps */
function deadLoot(t){ const P=t.owner&&typeof PL!=='undefined'&&PL.get(t.owner), f=P&&P.sheet&&P.sheet.full; if(!f) return []; return [...(f.inventory||[]),...(f.cybernetics||[])].map(i=>String(i.name||'').trim()).filter(Boolean).slice(0,80); }
function hubLootPop(id){ const el=board.querySelector('.hubt'), t=tok(id), hs=el&&el.querySelector(`.hs[data-id="${CSS.escape(id)}"]`); if(!el||!t||!hs) return; const old=el.querySelector('.hb-pop'); if(old) old.remove();
  const L=t.dl||[], pop=document.createElement('div'); pop.className='hb-pop loot'; pop.dataset.id=id; pop.style.left=hs.style.left; pop.style.top=(parseFloat(hs.style.top)-hs.offsetHeight-6)+'px';
  pop.innerHTML=`<b>Affaires de ${esc(t.name||'l\'aventurier')}</b>${L.length?`<ul>${L.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:'<small>Rien sur lui.</small>'}`; el.appendChild(pop); }
/* ---------- Boutiques de marque : le commerçant tient une enseigne, son stock vient du catalogue de sa famille ---------- */
const BRANDS=[
  {k:'mamy',name:'Mamitraillette',g:'fire',lbl:'Armes à feu',logo:'res/marques/mamy-traillette.png'},
  {k:'blast',name:'Blast Corp',g:'explo',lbl:'Explosifs',logo:'res/marques/blast-corp.png'},
  {k:'geron',name:'Le Fort Geron',g:'melee',lbl:'Armes de corps à corps',logo:'res/marques/fort-geron.png'},
  {k:'laser',name:'Laser Lab',g:'energy',lbl:'Armes à énergie',logo:'res/marques/laser-lab.png'},
  {k:'victim',name:'Vic&Tim',g:'armor',lbl:'Habits & armures',logo:'res/marques/vic-tim.png'},
  {k:'prospector',name:'Le Prospector',g:'misc',lbl:'Objets divers',logo:'res/marques/prospector.png'},
  {k:'pharma',name:'Pharma Fun',g:'care',lbl:'Soins & drogues',logo:'res/marques/pharma-fun.png'},
  {k:'cirius',name:'Cybernétique de Cirius',g:'cyb',lbl:'Cyberware',logo:'res/marques/cirius.png'},
  {k:'ourse',name:'Éditions de la Petite Ourse',g:'book',lbl:'Livres',logo:'res/marques/petite-ourse.png'},
  {k:'tasty',name:'Tasty Fuel',g:'food',lbl:'Fruits, légumes & boissons',logo:'res/marques/tasty-fuel.png'}];
const isExplo=x=>/grenad|explos|mine|dynamit|c4|bombe|roquet|missile|lance-?roquette|détonat|molotov|charge/i.test(String((x.data&&x.data.name)||x.name||''));
const isExploI=x=>(x.data&&x.data.cat==='explo')||(!(x.data&&x.data.cat==='food')&&x.g!=='food'&&isExplo(x));   /* « Overcharge » est une boisson, pas une charge explosive */
/* explosif à usage unique : boum au centre de la table, chez tout le monde */
function hubBoom(){ const el=board.querySelector('.hubt'); if(!el||!HB.geo) return; const G=HB.geo, cx=G.cx, cy=G.cy, b=document.createElement('div'); b.className='hboom'; b.style.cssText=`left:${cx}px;top:${cy}px;--R:${Math.round(G.TR*.75)}px`;
  b.innerHTML='<i class="fl"></i><i class="sw"></i><i class="fb"></i>'+Array.from({length:16},(_,k)=>{ const a=Math.random()*Math.PI*2, d=.5+Math.random()*.9; return `<b style="--x:${(Math.cos(a)*d).toFixed(2)};--y:${(Math.sin(a)*d*.6-.35).toFixed(2)};--s:${(.6+Math.random()).toFixed(2)};animation-delay:${(Math.random()*.08).toFixed(2)}s"></b>`; }).join('')+Array.from({length:6},(_,k)=>`<u style="--x:${(Math.random()*1.2-.6).toFixed(2)};animation-delay:${(.15+k*.06).toFixed(2)}s"></u>`).join('');
  el.appendChild(b); el.animate([{transform:'translate(0,0)'},{transform:'translate(-9px,6px)'},{transform:'translate(8px,-7px)'},{transform:'translate(-6px,-4px)'},{transform:'translate(4px,5px)'},{transform:'translate(0,0)'}],{duration:520,easing:'ease-out'});
  setTimeout(()=>b.remove(),2600); if(!isPlayer&&typeof send==='function') send({t:'boom'}); }
/* articles propres à une marque (hors catalogue) : le sac à dos du Prospector se paie au PC */
function brandExtra(B){ return B&&B.k==='prospector'?[{k:nid(),data:{name:'Sac à dos',itemType:'backpack',hands:null,stat:'',diceBonus:0,successThreshold:8,weight:1,armorPoints:0,specialAbility:'+1 📦 par PC acheté, jamais plus que la FOR du porteur ; figé une fois acheté'},g:'misc',veh:null,bp:100,qty:3,perPC:1}]:[]; }
function brandStock(B){ const L=invAll().filter(x=>x.src==='book'||x.src==='mj'); return B.g==='explo'?L.filter(isExploI):L.filter(x=>x.g===B.g&&!isExploI(x)); }
function shopDialog(){ openDialog(`<h3>Ouvrir une boutique</h3><div class="brgrid">${BRANDS.map(B=>`<button type="button" class="brl" data-br="${B.k}" aria-label="${esc(B.name)}"><img src="${B.logo.replace('res/marques/','res/marques/brut/').replace(/\.png$/,'.webp')}" alt="" draggable="false"><small>${esc(B.lbl)}</small></button>`).join('')}
    <button type="button" data-br=""><span class="brx">${IB('shop',1.6)}</span><b>Commerçant libre</b><small>Stock vide, à garnir dans Items</small></button></div><div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button></div>`);
  document.querySelectorAll('#dlg-body [data-br]').forEach(b=>b.onclick=()=>{ dlg.close(); const B=BRANDS.find(x=>x.k===b.dataset.br), t=shopToken(); t.x=2.5*CELL; t.y=2.5*CELL; const ns=S.tokens.filter(hubIsShop).length, a=-Math.PI/2+ns*2.4, rr=ns?.5:0; t.hx=+(Math.cos(a)*rr).toFixed(3); t.hy=+(Math.sin(a)*rr).toFixed(3);   /* les boutiques se répartissent sur la table */
    if(B){ t.name=B.name; t.brand=B.k; t.img=B.logo; brandStock(B).forEach(x=>{ const d=objClean(itemData(x)); t.shop.stock.push({k:nid(),data:d,g:x.g,veh:null,bp:priceOf(d,d.name),qty:3,on:false});   /* caché aux joueurs tant que le MJ ne coche pas */ }); brandExtra(B).forEach(x=>t.shop.stock.push(Object.assign(x,{on:false}))); }
    addToken(t); markDirty(); sync(); toast(B?`${B.name} ouvre boutique : ${t.shop.stock.length} articles`:'Un commerçant s\'installe : garnissez son stock dans Items › Commerce'); if($('ltable')&&$('ltable').classList.contains('open')) renderTablePanel(); }); }
/* COMBAT : deux bandeaux se percutent au centre, FIGHT ! */
function hubFightFx(){ const o=document.createElement('div'); o.className='hfight'; o.innerHTML='<i class="l"></i><i class="r"></i><div class="fl"></div><b>FIGHT !</b>'; document.body.appendChild(o);
  setTimeout(()=>{ const t=board.querySelector('.hubt'); if(t) t.animate([{translate:'0 0'},{translate:'-14px 8px'},{translate:'12px -10px'},{translate:'-8px 6px'},{translate:'5px -3px'},{translate:'0 0'}],{duration:420}); try{ navigator.vibrate&&navigator.vibrate([80,40,160]); }catch(e){} },400);
  setTimeout(()=>o.remove(),2000); }
function hubFightToggle(){ if(S.fight){ fightToggle(); hubRender(true); return; } fightEnd('hub'); hubRender(true); }
setTimeout(()=>{ const b=document.getElementById('b-fightx'); if(b) b.onclick=hubFightToggle; const o=document.getElementById('b-ortho'); if(o){ o.innerHTML=ORTHO_ICO; o.classList.toggle('on',!!HB.ortho); o.setAttribute('aria-pressed',HB.ortho?'true':'false'); o.onclick=()=>hubOrtho(!HB.ortho); } },0);
/* la fiche d'un joueur (côté MJ) s'arrête au-dessus des bandeaux du bas */
function spBottom(){ if(isPlayer) return; let top=innerHeight; ['msgbar','timbar'].forEach(id=>{ const e=document.getElementById(id); if(e&&e.getClientRects().length&&getComputedStyle(e).display!=='none') top=Math.min(top,e.getBoundingClientRect().top); }); const bt=document.querySelector('.bottom'); if(bt&&bt.getClientRects().length) top=Math.min(top,bt.getBoundingClientRect().top); document.documentElement.style.setProperty('--spb',Math.max(0,innerHeight-top)+'px'); }
addEventListener('resize',spBottom); setInterval(spBottom,1000); setTimeout(spBottom,500);
{ const _st=typeof sceneTitle==='function'?sceneTitle:null; if(_st&&isPlayer){ sceneTitle=function(){ HB.scN=(HB.scN||0)+1; return _st.apply(this,arguments); }; } }
/* tirs à l'arme à feu : des douilles tombent autour de la place du tireur (sur la table et au sol) */
/* douilles : elles sautent de l'arme en cloche, tournoient et rebondissent avant de se poser */
function hubShellJump(el){ const G=[...el.querySelectorAll('.hb-blood g[data-sh]')]; HB.shFly=HB.shFly||new Set();
  if(!HB.shSeen){ HB.shSeen=new Set(G.map(g=>g.dataset.sh)); return; }
  const R=el.getBoundingClientRect(), seats=[...el.querySelectorAll('.hs:not(.dead) .pf')].map(p=>{ const r=p.getBoundingClientRect(), hs=p.closest('.hs'); return [r.left+r.width/2-R.left,r.top+r.height*.3-R.top,+getComputedStyle(hs).zIndex||0]; }); let k=0;
  G.forEach(g=>{ const id=g.dataset.sh; if(HB.shFly.has(id)){ g.style.opacity=0; return; } if(HB.shSeen.has(id)) return; HB.shSeen.add(id); const r=g.getBoundingClientRect(); if(!r.width) return;
    const ex=r.left+r.width/2-R.left, ey=r.top+r.height/2-R.top, s=seats.reduce((b,p)=>!b||Math.hypot(p[0]-ex,p[1]-ey)<Math.hypot(b[0]-ex,b[1]-ey)?p:b,null)||[ex,ey-60,0];
    const rc=g.querySelector('rect'), sv=g.ownerSVGElement, M=sv&&sv.getScreenCTM(), sc=M?Math.hypot(M.a,M.b):1, L=rc?+rc.getAttribute('width')*sc*.8:8, Wd=rc?+rc.getAttribute('height')*sc*.8:3;   /* vraie taille de la douille, pas sa boîte englobante */
    const a0=+((g.getAttribute('transform')||'').match(/rotate\((-?[\d.]+)/)||[0,0])[1], dir=Math.random()<.5?-1:1, end=a0+dir*360*(2+Math.floor(Math.random()*2));   /* finit pile dans l'angle de la douille posée */
    const w=Math.max(5,L), h=Math.max(2,Wd), dx=ex-s[0], dy=ey-s[1], H=Math.max(110,Math.abs(dy)+60)+Math.random()*60, d=document.createElement('i');
    d.className='hshell'; d.style.cssText=`left:${s[0].toFixed(1)}px;top:${s[1].toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;z-index:${Math.max(1,s[2]-1)}`; el.appendChild(d); g.style.opacity=0; HB.shFly.add(id);   /* part de derrière la pastille */
    const dl=k++*110; setTimeout(()=>{ d.style.zIndex=940; },dl+300);
    const T=(x,y,a,f)=>`translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${a.toFixed(0)}deg) scaleY(${f})`;   /* scaleY : la douille tourne aussi sur elle-même */
    const E=a0+(end-a0);   /* gerbe en palmier : jaillit droit vers le haut, s'ouvre au sommet, retombe en arc */
    d.animate([{transform:T(0,0,a0,1),easing:'cubic-bezier(.15,.75,.35,1)'},{transform:T(dx*.06,-H*.75,a0+(end-a0)*.2,-.6),offset:.2,easing:'linear'},{transform:T(dx*.2,-H,a0+(end-a0)*.38,.3),offset:.36,easing:'cubic-bezier(.4,0,.8,.5)'},{transform:T(dx*.55,-H*.75+dy*.25,a0+(end-a0)*.58,-.8),offset:.52,easing:'cubic-bezier(.5,0,.9,.7)'},{transform:T(dx,dy,a0+(end-a0)*.9,1),offset:.76,easing:'cubic-bezier(.2,.7,.4,1)'},{transform:T(dx,dy-14,a0+(end-a0)*.97,.5),offset:.86,easing:'cubic-bezier(.6,0,.9,.6)'},{transform:T(dx,dy,E,1),offset:.95},{transform:T(dx,dy,E,1)}],{duration:1100,delay:dl,fill:'backwards'}).onfinish=()=>{ d.remove(); HB.shFly.delete(id); const q=el.querySelector(`.hb-blood g[data-sh="${id}"]`); if(q) q.style.opacity=''; }; }); }
function hubShells(t,n){ if(!hubNow()) return; if(!S.dg) S.dg=hubDg(); const a=hubSeatA(t.id); if(a==null) return; const T=S.dg.tbb=S.dg.tbb||[];
  for(let i=0;i<Math.min(12,n);i++){ const b=a+(Math.random()<.5?-1:1)*(.18+Math.random()*.4), r=(Math.random()<.5?.74+Math.random()*.2:1.05+Math.random()*.3); T.push({k:'c',x:Math.round(Math.cos(b)*r*100),y:Math.round(Math.sin(b)*r*100),r:3.2+Math.random()*.8,n:(Math.random()*1e5)|0}); }
  if(T.length>400) T.splice(0,T.length-400); markDirty(); syncLater(); hubRender(); }
/* 🔷 démo (joueur seul, sans MJ) : une table garnie pour essayer l'appli */
function hubDemo(){ window.DGTEST=true; if(!ME) ME='test'; const race=(typeof VEHME!=='undefined'&&VEHME&&VEHME.race)||'humain', AV=(typeof VEHME!=='undefined'&&VEHME&&VEHME.av)||{}, K=Object.keys(TB_DECOR).filter(k=>TB_DECOR[k].deco);
  S.dg=hubDg(); const k=K[Math.random()*K.length|0]; S.dg.tbl={k}; S.dg.sl={v:1,s:[{c:0,w:7,p:[180,220,420,220,420,520,180,520,180,220]},{c:0,w:7,p:[420,370,620,370,620,640,780,640]},{c:0,w:7,p:[780,560,900,560,900,760,700,760,700,560,780,560]},{c:0,w:7,p:[770,610,840,700]},{c:0,w:7,p:[840,610,770,700]},{c:0,w:7,p:[250,320,300,300,350,330,320,400,260,420,250,320]},{c:0,w:7,p:[200,700,260,650,330,720,400,660]}]};   /* démo : l'ardoise est sur la table, avec un plan griffonné */ S.weather=''; S.fight=null; S.combat=null; S.order=[]; S.turn=-1; S.blood=[];
  const B=BRANDS[Math.random()*BRANDS.length|0], sh=shopToken(); sh.id='shop'; sh.name=B.name; sh.img=B.logo; sh.brand=B.k; sh.hx=-.3; sh.hy=-.35;
  brandStock(B).slice(0,12).forEach(x=>{ const d=objClean(itemData(x)); sh.shop.stock.push({k:nid(),data:d,g:x.g,veh:null,bp:priceOf(d,d.name),qty:2}); }); brandExtra(B).forEach(x=>sh.shop.stock.unshift(x));
  if(isPlayer) sh.shop.stock=sh.shop.stock.map(x=>({k:x.k,name:x.data.name,g:x.g,veh:false,qty:x.qty,price:shopPrice(sh,x),perPC:x.perPC?1:undefined,rar:rarOf(x.data,x.g),img:objImg(x.data.name)||undefined,w:0,desc:objNote(x.data)}));   /* démo : la boutique telle qu'un joueur la reçoit du MJ */
  const OB=OBJ_BOOK.slice().sort(()=>Math.random()-.5), P4=[[.35,.1],[.1,.4],[-.42,.18],[.48,-.18]];   /* démo : de vrais objets du catalogue posés sur la table */
  const it=(x,i)=>({id:'i'+(i+1),type:'prop',kind:'item',name:x.data.name,g:x.g,ico:'o_'+x.g,s:1,hx:P4[i][0],hy:P4[i][1],data:objClean(Object.assign({},x.data))});
  const OBJ=[...['melee','fire','energy','weapon'].map(g=>OB.find(x=>x.g===g)).filter(Boolean).slice(0,1),...['care','drug','armor','misc'].map(g=>OB.find(x=>x.g===g)).filter(Boolean).sort(()=>Math.random()-.5).slice(0,2),OB.find(x=>x.g==='book')].filter(Boolean).map(it);
  const DOC={id:'i9',type:'prop',kind:'item',name:'Note froissée',g:'doc',ico:'scroll',img:null,s:1,hx:-.12,hy:.5,doc:{id:1,title:'Note froissée',content:''}};
  const pick=(L,n)=>L.slice().sort(()=>Math.random()-.5).slice(0,n), NP=pick(typeof NPC_BASE!=='undefined'?NPC_BASE.flatMap(g=>g[1]).filter(p=>p.img):[],2), ST=[['saignement'],['pinte'],[]];   /* démo : de vrais PNJ et un vrai MOB de l'appli */
  const npc=(p,i)=>Object.assign(npcTok(p),{id:'d'+(i+1),x:0,y:0,hp:Math.max(1,p.hp-(i?0:2)),st:ST[i]}), MB=pick((typeof BOOK_BEST!=='undefined'?BOOK_BEST:[]).filter(m=>m.img&&+m.hpMax>=4&&+m.hpMax<=20),1)[0];
  const mob=MB?{id:'d3',type:'mob',name:MB.name,img:MB.img,ico:MB.ico||'skull',emo:MB.emo,hpMax:+MB.hpMax,hp:Math.max(1,Math.ceil(+MB.hpMax*.6)),pp:MB.pp||0,stats:Object.assign({},MB.stats),attacks:JSON.parse(JSON.stringify(MB.attacks||[])),note:MB.note||'',x:0,y:0,st:['terrifie']}:{id:'d3',type:'mob',name:'Gobelin',hp:4,hpMax:6,x:0,y:0,ico:'skull',st:['terrifie']};
  S.tokens=[{id:'me',type:'player',name:'Vous',owner:ME,race,sexe:'h',hp:10,hpMax:10,x:0,y:0,s:1,avf:avOk(AV.f)?AV.f:undefined,avd:undefined,av3:(AV3_ON&&VEHME&&Array.isArray(VEHME.av3&&VEHME.av3.v)&&VEHME.av3.v.length===8)?VEHME.av3.v.slice():undefined},
    ...pick([['Lena',1],['Morgane',2],['Tom',3],['Jay',4]],2).map(([n,i],j)=>({id:'dp'+i,type:'player',name:n,owner:'demo'+i,race:'humain',sexe:i<3?'f':'h',hp:j?10:7,hpMax:10,x:0,y:0,s:1,avf:'res/hub/demo-av/p'+i+'.png',st:j?[]:['pinte']})),   /* démo : deux autres joueurs, avec leur avatar de cabine photo */
    ...NP.map(npc), mob,
    sh,...OBJ,DOC];
  S.dg.tbb=[{k:'d',x:-20,y:95,r:4,n:12},{k:'s',x:70,y:-60,r:10,n:7},{k:'c',x:30,y:80,r:3.4,n:3},{k:'c',x:36,y:84,r:3.4,n:9}];
  HB.yaw=null; HB.meId=null; HB.sig=''; renderAllBoard(); followMe(); hubRender(true); toast(`🔷 Démo : table ${TB_DECOR[k].lbl} — tournez autour, touchez la boutique, les objets, et les joueurs pour tester les effets`); }
/* démo : volet des effets d'une place (on les essaie sans MJ) */
function demoFx(id){ const t=tok(id); if(!t) return; let w=document.getElementById('dfxv'); const box=document.querySelector('.hubt')||document.body;
  if(!w){ w=document.createElement('div'); w.id='dfxv'; w.className='dfxv'; box.appendChild(w); w.addEventListener('pointerdown',e=>e.stopPropagation());
    w.addEventListener('click',e=>{ const x=e.target.closest('[data-x]'); if(x){ w.remove(); return; } const b=e.target.closest('[data-st]'); if(!b) return; const T=tok(w.dataset.id); if(!T) return; const L=new Set(T.st||[]); L.has(b.dataset.st)?L.delete(b.dataset.st):L.add(b.dataset.st); T.st=[...L]; HB.sig=''; hubRender(true); demoFx(T.id); }); }
  w.dataset.id=id; const on=new Set(t.st||[]);
  w.innerHTML=`<header><b>Effets · ${esc(t.name||'')}</b><button type="button" data-x aria-label="Fermer">${IB('x')}</button></header><div class="dfxl">${STATUS.filter((x,i,a)=>a.findIndex(y=>y[0]===x[0])===i).map(([k,n,c,ic])=>`<button type="button" data-st="${k}" class="${on.has(k)?'on':''}" style="--sc2:${c}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ic}</svg>${esc(n)}</button>`).join('')}</div>`; }
/* note d'un MOB : en lecture seule, entière ; MOB du bestiaire = sa description du livre ; Léviathan = attaque tirée au D10 */
function mobNoteHTML(t){ const base=String(t.name||'').replace(/\s+\d+$/,'').trim(), D=typeof MOB_DESC!=='undefined'?MOB_DESC[base]:null, lev=mobRank(t)>=5, txt=D||String(t.note||'').replace(/Puissance\s*\S+\s*/,'').trim(); if(!txt) return '';
  const L=String(txt).split('↳').map(x=>x.trim()).filter(Boolean), n=L.length, roll=lev?(t.lv||0):0;
  const rows=L.map((x,i)=>{ const m=x.match(/^([^:]{2,48}?)\s*:\s*([\s\S]*)$/), a=Math.floor(i*10/n)+1, b=Math.floor((i+1)*10/n), hit=lev&&roll>=a&&roll<=b;
    return `<div class="mnr${hit?' hit':''}">${lev?`<span class="d10">${a===b?a:a+'–'+b}</span>`:''}<div>${m?`<b>${esc(m[1])}</b> ${esc(m[2])}`:esc(x)}</div></div>`; }).join('');
  return `<span class="cap">${lev?'Attaques — 1 D10 par tour':'Notes & capacités'}</span>${lev?`<div class="lvroll"><span class="lvd">${roll?roll:'–'}</span><button class="btn" type="button" data-lvr>${roll?'Rejouer':'Lancer le D10'}</button></div>`:''}<div class="mnote">${rows}</div>`; }
/* corbeille de la table (MJ) : glisser un MOB, un objet ou un cadavre dedans le fait disparaître */
function hubTrash(on,over){ const el=board.querySelector('.hubt'); if(!el) return; let z=el.querySelector('.hbtrash'); if(!z){ z=document.createElement('div'); z.className='hbtrash'; z.innerHTML=`<svg viewBox="0 0 200 200" aria-hidden="true"><path class="tzf" d="M28 200A172 172 0 0 1 200 28V200Z"/><path class="tzl" d="M28 200A172 172 0 0 1 200 28"/><path id="tzp" fill="none" d="M52 200A148 148 0 0 1 200 52"/><text class="tzt"><textPath href="#tzp" startOffset="50%" text-anchor="middle">TRASH ZONE</textPath></text><g class="tzb" transform="translate(150 150) scale(1.5)"><path d="M-8-6h16M-5-6v-2.5h10V-6M-6.5-6l1 13h11l1-13M-2-3v7M2-3v7" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;   /* quart de cercle en pointillé, le texte suit la courbe */ el.appendChild(z); } z.classList.toggle('on',!!on); z.classList.toggle('over',!!over); }
function hubOverTrash(x,y){ const z=board.querySelector('.hubt .hbtrash.on'); if(!z) return false; const r=z.getBoundingClientRect(); return Math.hypot(r.right-x,r.bottom-y)<=r.width*.9; }/* ARDOISE : le MJ la fait tomber sur la table ; tout le monde peut la prendre (elle se redresse et vient au premier plan) pour y dessiner à la craie et la regarder */
const SL_ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="4" width="21" height="15" rx="1.6" fill="#a8743f" stroke="#4a2e14" stroke-width="1.2"/><path d="M2.6 5.2h18.8" stroke="#d29a5e" stroke-width="1"/><rect x="4" y="6.4" width="16" height="10.2" rx=".6" fill="#2b2d2f"/><path d="M6.2 13.6c1.6-3.2 3-3.4 4.1-1.2s2.6 1.6 3.4-.9 2.3-2.8 4.1-.6" fill="none" stroke="#f1ede4" stroke-width="1.15" stroke-linecap="round"/><rect x="13.6" y="19.3" width="4.6" height="1.5" rx=".6" fill="#f1ede4" stroke="#8a857c" stroke-width=".5"/></svg>';
const SL_COL=['#f4f1ea','#f6dd6a','#f5a3c3','#8fd2f6'], SL_NM=['Craie blanche','Craie jaune','Craie rose','Craie bleue'], SL_AR=871/581;
const slOf=()=>(S.dg&&S.dg.sl)||null;
let SLN=null, SLD=null;
function slNoise(){ if(SLN) return SLN; const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'), d=g.createImageData(128,128); for(let i=0;i<d.data.length;i+=4) d.data[i+3]=Math.random()<.22?Math.round(70+Math.random()*150):0; g.putImageData(d,0,0); return SLN=c; }
function slSeg(g,s,W,H,from,mono){ const p=s.p; if(!p||p.length<2) return; g.globalCompositeOperation=s.e?'destination-out':'source-over'; g.strokeStyle=s.e||mono?'#000':(SL_COL[s.c|0]||SL_COL[0]); g.globalAlpha=s.e?1:.93; g.lineWidth=Math.max(1,(s.w||6)/1000*W); g.lineCap='round'; g.lineJoin='round';
  const i0=Math.max(0,(from||0)-2); g.beginPath(); g.moveTo(p[i0]/1000*W,p[i0+1]/1000*H); if(p.length-i0<=2) g.lineTo(p[i0]/1000*W+.01,p[i0+1]/1000*H); for(let i=i0+2;i<p.length;i+=2) g.lineTo(p[i]/1000*W,p[i+1]/1000*H); g.stroke(); g.globalAlpha=1; g.globalCompositeOperation='source-over'; }
function slPaint(cv,sl,mono){ const g=cv.getContext('2d'), W=cv.width, H=cv.height; g.clearRect(0,0,W,H); if(!sl) return; (sl.s||[]).forEach(s=>slSeg(g,s,W,H,0,mono));
  g.globalCompositeOperation='destination-out'; g.fillStyle=g.createPattern(slNoise(),'repeat'); g.fillRect(0,0,W,H); g.globalCompositeOperation='source-over'; }   /* le grain de la craie */
/* pour l'impression de la chronologie : le dessin de l'ardoise, en noir sur blanc */
function slPrint(){ const sl=slOf()||(S.slKeep&&S.slKeep.length?{s:S.slKeep}:null); if(!sl||!sl.s.length) return ''; const c=document.createElement('canvas'); c.width=1400; c.height=Math.round(1400/((871*.896)/(581*.8365))); slPaint(c,sl,1);
  const o=document.createElement('canvas'); o.width=c.width; o.height=c.height; const g=o.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,o.width,o.height); g.drawImage(c,0,0); return o.toDataURL('image/png'); }
function slHTML(){ return slOf()?'<div class="hslate" aria-label="Ardoise">'+[4,3,2,1].map(i=>`<img class="th" style="--i:${i}" src="res/hub/ardoise.webp" alt="" draggable="false">`).join('')+'<img class="tp" src="res/hub/ardoise.webp" alt="" draggable="false"><canvas class="slc" width="480" height="307"></canvas></div>':''; }
function slMini(el){ const c=el&&el.querySelector('.hslate canvas'), sl=slOf(); if(!c) return; const v=String(sl?sl.v||0:0); if(c.dataset.v===v) return; c.dataset.v=v; slPaint(c,sl); }
function slDust(el,x,y,w){ for(let i=0;i<26;i++){ const p=document.createElement('i'); p.className='hb-dust'; const a=(i/26)*Math.PI*2+Math.random()*.3, r=w*(.5+Math.random()*.9), s=18+Math.random()*36;
  p.style.cssText=`left:${x}px;top:${y}px;width:${s}px;height:${s}px`; el.appendChild(p); p.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:.85},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r*.45-8-Math.random()*20}px)) scale(1.6)`,opacity:0}],{duration:800+Math.random()*600,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>p.remove(); } }
function slFall(el){ const e=el.querySelector('.hslate'); if(!e) return; const H=el.clientHeight;
  e.animate([{translate:`0 ${-H}px`,scale:'1.25'},{translate:'0 0',scale:'1',offset:.62,easing:'ease-out'},{translate:'0 0',scale:'1.1 .86',offset:.72},{translate:'0 -10px',scale:'1',offset:.86},{translate:'0 0',scale:'1'}],{duration:850,easing:'cubic-bezier(.55,0,1,.45)'});
  setTimeout(()=>{ if(!e.isConnected) return; slDust(el,parseFloat(e.style.left),parseFloat(e.style.top),e.offsetWidth*.6); ['.hb-tab','.hb-edge'].forEach(sel=>{ const t=el.querySelector(sel); if(t) t.animate([{translate:'0 0'},{translate:'0 5px'},{translate:'0 -2px'},{translate:'0 0'}],{duration:380,composite:'add'}); }); },530); }
function slGone(el,old){ if(!old) return; el.appendChild(old); old.animate([{translate:'0 0',scale:'1'},{translate:'0 8px',scale:'1.12 .84',offset:.18},{translate:'0 -30px',scale:'.94 1.1',offset:.4},{translate:'0 -120vh',scale:'.9 1.15'}],{duration:1000,easing:'cubic-bezier(.5,0,.6,1)',fill:'forwards'}).onfinish=()=>old.remove(); }
/* le MJ pose / reprend l'ardoise (bouton du bandeau, entre Combat et Nettoyer) */
function slToggle(){ if(isPlayer) return; if(typeof hubNow==='function'&&!hubNow()){ toast('L\'ardoise se pose sur la table du hub'); return; } if(!S.dg) S.dg=hubDg();
  if(S.dg.sl){ S.slKeep=S.dg.sl.s||[]; delete S.dg.sl; chronoAdd('MJ','','🖼️ ardoise rangée'); } else { S.dg.sl={s:(S.slKeep||[]).slice(),v:Date.now()%1e6}; chronoAdd('MJ','','🖼️ ardoise posée sur la table'); }   /* rangée, elle garde ses gribouillis */
  markDirty(); sync(); hubRender(true); slBtn(); }
const slMe=()=>isPlayer?String(ME||''):'MJ', slBy=()=>{ const sl=slOf(); return sl&&sl.by&&sl.by.pid!==slMe()?sl.by:null; };   /* qui a l'ardoise en main (un seul à la fois) */
function slBtn(){ const b=document.getElementById('b-slate'); if(b) b.setAttribute('aria-pressed',slOf()?'true':'false');
  document.querySelectorAll('.hubt .hslb').forEach(x=>{ const on=!!slOf(), o=slBy(); x.hidden=!on; x.disabled=!!o; const l=o?`Ardoise : ${o.n||'quelqu\'un'} l'a en main`:'Prendre l\'ardoise'; if(x.title!==l){ x.title=l; x.setAttribute('aria-label',l); } }); }
function slHold(on){ const sl=slOf(); if(!sl) return; if(isPlayer){ if(!window.DGTEST) up({t:'slatehold',on:on?1:0}); sl.by=on?{pid:slMe(),n:'Vous'}:null; return; }
  slHoldSet('MJ','MJ',on); }
function slHoldSet(pid,n,on){ const sl=slOf(); if(!sl) return; if(on){ if(sl.by&&sl.by.pid!==pid) return; sl.by={pid,n}; } else if(sl.by&&sl.by.pid===pid) sl.by=null; else return; markDirty(); sync(); }
setInterval(()=>{ if(isPlayer) return; const sl=slOf(); if(sl&&sl.by&&sl.by.pid!=='MJ'&&typeof PL!=='undefined'){ const P=PL.get(sl.by.pid); if(!P||!P.online){ sl.by=null; sync(); } } },2000);   /* joueur parti : l'ardoise se libère */
setTimeout(()=>{ const b=document.getElementById('b-slate'); if(b) b.onclick=slToggle; },0);
const SL_CH=new Map();
function slOk(s){ if(!s||!Array.isArray(s.p)||s.p.length<2||s.p.length>4000) return null; const p=s.p.slice(0,s.p.length&~1).map(v=>Math.max(0,Math.min(1000,Math.round(+v||0)))); return {c:Math.max(0,Math.min(3,s.c|0)),w:Math.max(2,Math.min(90,+s.w||6)),e:s.e?1:undefined,p}; }
/* un trait reçu (MJ : d'un joueur ou de lui-même) */
function slAdd(s,who,pid){ const sl=slOf(), o=slOk(s); if(!sl||!o) return; sl.s.push(o); let n=sl.s.reduce((a,x)=>a+x.p.length,0); while(n>40000&&sl.s.length>1) n-=sl.s.shift().p.length; sl.v=(sl.v||0)+1;
  const k=pid||'MJ', now=Date.now(); if(!SL_CH.has(k)||now-SL_CH.get(k)>120000){ SL_CH.set(k,now); chronoAdd(who||'MJ',pid||'','✏️ dessine sur l\'ardoise'); }
  markDirty(); syncLater(); hubRender(); }
function slClear(who,pid){ const sl=slOf(); if(!sl||!sl.s.length) return; sl.s=[]; S.slKeep=[]; sl.v=(sl.v||0)+1; chronoAdd(who||'MJ',pid||'','🧽 efface l\'ardoise'); markDirty(); sync(); hubRender(); }
/* icônes dessinées : bâton de craie, brosse à tableau, brosse qui balaie, reposer */
const SLB='<rect x="3" y="6.5" width="18" height="7" rx="2" fill="#a8743f" stroke="#5a3a1c" stroke-width="1.2"/><path d="M5 9h14" stroke="#c9945c" stroke-width="1"/><rect x="3.6" y="13.5" width="16.8" height="4.2" rx="1" fill="#8d939c" stroke="#4d525a" stroke-width="1.1"/><path d="M6 15.6h12" stroke="#b5bac2" stroke-width="1" stroke-dasharray="1.5 1.5"/>';
const SLI={c:'<g transform="rotate(-38 12 12)"><rect x="3.5" y="8.6" width="17" height="6.8" rx="1.6" fill="currentColor" stroke="rgba(0,0,0,.45)" stroke-width="1"/><path d="M5.5 10.4h11" stroke="rgba(255,255,255,.55)" stroke-width="1.1" stroke-linecap="round"/><path d="M16.5 8.8v6.4" stroke="rgba(0,0,0,.18)" stroke-width="1"/><ellipse cx="20.3" cy="12" rx="1" ry="3.2" fill="rgba(0,0,0,.18)"/></g>',
  e:'<g transform="rotate(-12 12 12)">'+SLB+'</g>',
  x:'<g transform="translate(2.5 -1.5) scale(.8) rotate(-12 12 12)">'+SLB+'</g><path d="M2 15.5q3 1 4.5 4M3.5 12.5q2.5.5 4 2.5M1.5 19.5q2 .3 3 2" fill="none" stroke="#e8e2d6" stroke-width="1.4" stroke-linecap="round"/><path d="M19 17.5l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z" fill="#f6dd6a"/>',
  q:'<path d="M12 3.5v10m-4-4 4 4 4-4" fill="none" stroke="#e8e2d6" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><rect x="3.5" y="16.5" width="17" height="4" rx="1" fill="#a8743f" stroke="#5a3a1c" stroke-width="1.1"/><rect x="5.5" y="17.6" width="13" height="1.8" rx=".5" fill="#2c2e30"/>'};
const slIco=k=>`<svg viewBox="0 0 24 24">${SLI[k]}</svg>`;
/* prendre l'ardoise : elle se redresse depuis la table et grossit jusqu'au premier plan */
function slOpen(){ if(!slOf()||document.getElementById('slov')) return; const ro=slBy(), src=document.querySelector('.hubt .hslate'), ov=document.createElement('div'); ov.id='slov'; if(ro) ov.classList.add('ro'); else slHold(true);
  ov.innerHTML=`<div class="slbg"></div><div class="slbd"><img src="res/hub/ardoise.webp" alt="" draggable="false"><canvas class="slc"></canvas></div><div class="sltl" role="toolbar" aria-label="Ardoise"><button type="button" class="slb on" data-c="0" aria-label="Craie" style="color:${SL_COL[0]}">${slIco('c')}</button><button type="button" class="slb" data-e="1" aria-label="Brosse (effacer)">${slIco('e')}</button>${ro?`<span class="slwho">${esc(ro.n||'Quelqu\'un')} a l'ardoise en main</span>`:''}<i class="slsep"></i><button type="button" class="slb" data-q="1" aria-label="Reposer l'ardoise sur la table">${slIco('q')}</button></div>`;
  document.body.appendChild(ov); const bd=ov.querySelector('.slbd'), cv=ov.querySelector('canvas'), bar=ov.querySelector('.sltl');
  const fit=()=>{ const W=Math.min(innerWidth*.95,(innerHeight-100)*SL_AR,1500), H=W/SL_AR; Object.assign(bd.style,{width:W+'px',height:H+'px',left:((innerWidth-W)/2)+'px',top:Math.max(8,(innerHeight-82-H)/2)+'px'}); const r=Math.min(2,devicePixelRatio||1); cv.width=Math.round(W*.896*r); cv.height=Math.round(H*.8365*r); slPaint(cv,slOf()); ov.dataset.v=String((slOf()||{}).v||0); };
  fit(); let tool={c:0,e:0}, cur=null, armX=0;
  /* l'animation : du plateau (couchée, tournée, petite) au premier plan */
  const flip=back=>{ const s=src&&src.isConnected?src:document.querySelector('.hubt .hslate'), bg=ov.querySelector('.slbg'); if(!s){ return back?ov.remove():null; }
    const r=s.getBoundingClientRect(), br=bd.getBoundingClientRect(), w0=parseFloat(s.style.width)||r.width, m=/scaleY\(([\d.]+)\)\s*rotate\((-?[\d.]+)deg\)/.exec(s.style.transform||'')||[0,1,0];
    let rot=(+m[2])%360; if(rot>180) rot-=360; if(rot<-180) rot+=360; const dx=r.left+r.width/2-(br.left+br.width/2), dy=r.top+r.height/2-(br.top+br.height/2), sc=w0/br.width, k=+m[1]||1;
    const A=`translate(${dx}px,${dy}px) scale(${sc}) scaleY(${k}) rotate(${rot}deg)`, M=`translate(${dx*.55}px,${dy*.55-40}px) scale(${sc+(1-sc)*.35}) scaleY(${(k+1)/2}) rotate(${rot*.3}deg)`, Z='translate(0px,0px) scale(1) scaleY(1) rotate(0deg)';
    s.style.visibility='hidden'; const kf=[{transform:A},{transform:M,offset:.42},{transform:Z}];
    const an=bd.animate(back?kf.reverse():kf,{duration:back?520:700,easing:back?'cubic-bezier(.5,0,.75,0)':'cubic-bezier(.2,.75,.25,1)',fill:'both'}); bg.animate(back?[{opacity:1},{opacity:0}]:[{opacity:0},{opacity:1}],{duration:back?480:600,fill:'both'}); bar.animate(back?[{opacity:1},{opacity:0}]:[{opacity:0,translate:'0 30px'},{opacity:1,translate:'0 0'}],{duration:back?250:500,delay:back?0:300,fill:'both'});
    if(back) an.onfinish=()=>{ s.style.visibility=''; ov.remove(); }; };
  const close=()=>{ if(ov.dataset.closing) return; ov.dataset.closing=1; if(!ro) slHold(false); removeEventListener('resize',fit); removeEventListener('keydown',esc); flip(true); };
  const esc=e=>{ if(e.key==='Escape'){ e.stopPropagation(); close(); } }; addEventListener('resize',fit); addEventListener('keydown',esc); ov.querySelector('.slbg').onclick=close; flip(false);
  bar.onclick=e=>{ const b=e.target.closest('.slb'); if(!b) return; if(b.dataset.q){ close(); return; }
    if(b.dataset.x){ if(!armX){ armX=1; b.classList.add('arm'); b.setAttribute('aria-label','Toucher encore pour tout effacer'); setTimeout(()=>{ armX=0; b.classList.remove('arm'); b.setAttribute('aria-label','Tout effacer'); },2500); return; } armX=0; b.classList.remove('arm');
      if(isPlayer){ up({t:'slateclr'}); const sl=slOf(); if(sl){ sl.s=[]; sl.v=(sl.v||0)+1; } slPaint(cv,slOf()); } else slClear('MJ',''); return; }
    bar.querySelectorAll('.slb').forEach(x=>x.classList.toggle('on',x===b)); tool=b.dataset.e?{c:0,e:1}:{c:+b.dataset.c,e:0}; cv.style.cursor=tool.e?'cell':'crosshair'; };
  const pt=e=>{ const r=cv.getBoundingClientRect(); return [Math.round((e.clientX-r.left)/r.width*1000),Math.round((e.clientY-r.top)/r.height*1000)]; };
  cv.addEventListener('pointerdown',e=>{ if(ro||e.button>0||cur) return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(er){} SLD=cur={c:tool.c,w:tool.e?(e.pointerType==='touch'?70:55):(e.pointerType==='touch'?9:7),e:tool.e?1:undefined,p:pt(e),pid:e.pointerId}; slSeg(cv.getContext('2d'),cur,cv.width,cv.height); });
  cv.addEventListener('pointermove',e=>{ if(!cur||e.pointerId!==cur.pid) return; const [x,y]=pt(e), p=cur.p; if(Math.hypot(x-p[p.length-2],y-p[p.length-1])<3) return; p.push(x,y); slSeg(cv.getContext('2d'),cur,cv.width,cv.height,p.length-2); });
  const end=e=>{ if(!cur||e.pointerId!==cur.pid) return; const s={c:cur.c,w:cur.w,e:cur.e,p:cur.p}; cur=SLD=null;
    if(isPlayer){ up({t:'slate',s}); const sl=slOf(); if(sl){ sl.s.push(s); sl.v=(sl.v||0)+1; } } else slAdd(s,'MJ',''); slPaint(cv,slOf()); };
  cv.addEventListener('pointerup',end); cv.addEventListener('pointercancel',end);
  ov.slFit=fit; ov.slCv=cv; }
/* mise à jour en direct : un autre dessine, ou le MJ retire l'ardoise */
function slSyncOv(){ const ov=document.getElementById('slov'); if(!ov||ov.dataset.closing) return; const sl=slOf(); if(!sl){ ov.remove(); return; } if(SLD) return; const v=String(sl.v||0); if(ov.dataset.v!==v){ ov.dataset.v=v; slPaint(ov.slCv,sl); } }
setInterval(()=>{ slSyncOv(); slBtn(); },300);
(()=>{ const st=document.createElement('style'); st.textContent=`
.hubt .hslate{position:absolute;aspect-ratio:${871/581};cursor:pointer;filter:drop-shadow(0 5px 4px rgba(0,0,0,.65));transform-origin:50% 50%}
.hubt .hslate img{display:block;width:100%;height:100%;pointer-events:none;position:absolute;left:0;top:0}.hubt .hslate img.th{transform:translate(calc(var(--tx,0px)*var(--i)),calc(var(--ty,0px)*var(--i)));filter:brightness(.42) sepia(.4)}.hubt .hslate canvas,#slov .slbd canvas{position:absolute;left:5.2%;top:8.35%;width:89.6%;height:83.65%}.hubt .hslate canvas{pointer-events:none}
#slov{position:fixed;inset:0;z-index:2147483000}#slov .slbg{position:absolute;inset:0;background:rgba(8,6,12,.72);backdrop-filter:blur(3px)}
#slov .slbd{position:absolute;transform-origin:50% 50%;filter:drop-shadow(0 24px 30px rgba(0,0,0,.7))}#slov .slbd img{display:block;width:100%;height:100%;pointer-events:none;user-select:none}#slov .slbd canvas{cursor:crosshair;touch-action:none}
#slov .sltl{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);display:flex;align-items:center;gap:6px;padding:7px 10px;border-radius:999px;background:rgba(20,17,24,.9);box-shadow:0 8px 24px rgba(0,0,0,.5)}
#slov .slb{width:42px;height:42px;border-radius:50%;border:2px solid transparent;background:none;color:#e8e2d6;display:grid;place-items:center;cursor:pointer;padding:0}#slov .slb svg{width:26px;height:26px}#slov .slb.on{border-color:#e8e2d6;background:rgba(255,255,255,.08)}
#slov.ro .slb[data-c],#slov.ro .slb[data-e],#slov.ro .slsep{display:none}#slov.ro canvas{cursor:default!important}#slov .slwho{font:700 13px Bastos,Quicksand,sans-serif;color:#e8e2d6;padding:0 8px;white-space:nowrap}
.hubt .hslb{position:absolute;left:12px;bottom:12px;z-index:1600;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(14,12,18,.78);display:grid;place-items:center;cursor:pointer;padding:0}.hubt .hslb[hidden]{display:none}.hubt .hslb svg{width:26px;height:26px}.hubt .hslb:disabled{cursor:not-allowed;opacity:.45;filter:grayscale(1)}#slov .slsep{width:1px;height:26px;background:rgba(255,255,255,.2);margin:0 4px}`; document.head.appendChild(st); })();

/* DOCUMENT posé sur la table (note du MJ) : tout le monde peut le prendre en main pour le lire ; « Garder » le range dans les NOTES de l'aventurier */
function docOpen(id){ const t=tok(id); if(!t||document.getElementById('dcov')) return; const src=document.querySelector(`.hubt .hi.hdoc[data-id="${CSS.escape(id)}"] .dcw`), ov=document.createElement('div'); ov.id='dcov'; ov.dataset.id=id;
  ov.innerHTML=`<div class="dcbg"></div><div class="dcpp" role="dialog" aria-label="${esc(t.name||'Document')}"><h3></h3><div class="dcbody"><p class="dcwait">…</p></div></div><div class="dctl">${isPlayer?`<button type="button" class="dcb keep">${IB('scroll',1.8)}Garder dans mes notes</button>`:''}<button type="button" class="dcb x" aria-label="Reposer le document">${IB('x',2)}</button></div>`;
  document.body.appendChild(ov); const pp=ov.querySelector('.dcpp'); pp.querySelector('h3').textContent=t.name||'Document';
  if(isPlayer){ if(!window.DGTEST) up({t:'docget',id}); else docFill({id,title:t.name,content:'Rendez-vous à la nuit tombée, derrière le comptoir. Venez seul. Et pas un mot au patron.\n\n(Document de démonstration : « Garder dans mes notes » ne l\'ajoute pas pour de vrai.)'}); } else { if(t.doc&&typeof t.doc==='object'){ docFill({id,title:t.doc.title||t.name,content:t.doc.content||'',att:t.doc.att||null}); } else { const n=typeof mjNotes==='function'&&mjNotes().find(x=>x.id===t.noteId); docFill({id,title:n?n.title:t.name,content:n?n.content:'',att:n&&n.att}); } }
  const fly=back=>{ const s=src&&src.isConnected?src:null, bg=ov.querySelector('.dcbg'); bg.animate(back?[{opacity:1},{opacity:0}]:[{opacity:0},{opacity:1}],{duration:back?420:520,fill:'both'});
    if(!s){ if(back) setTimeout(()=>ov.remove(),400); return; } const r=s.getBoundingClientRect(), b=pp.getBoundingClientRect(), dx=r.left+r.width/2-(b.left+b.width/2), dy=r.top+r.height/2-(b.top+b.height/2), sc=Math.max(.05,r.width/b.width);
    const A=`translate(${dx}px,${dy}px) scale(${sc}) rotateX(62deg)`, M=`translate(${dx*.5}px,${dy*.5-40}px) scale(${sc+(1-sc)*.35}) rotateX(30deg)`, Z='translate(0px,0px) scale(1) rotateX(0deg)'; const kf=[{transform:A},{transform:M,offset:.42},{transform:Z}];
    s.style.visibility='hidden'; const an=pp.animate(back?kf.reverse():kf,{duration:back?480:650,easing:back?'cubic-bezier(.5,0,.75,0)':'cubic-bezier(.2,.75,.25,1)',fill:'both'}); if(back) an.onfinish=()=>{ s.style.visibility=''; ov.remove(); }; };
  const close=()=>{ if(ov.dataset.closing) return; ov.dataset.closing=1; removeEventListener('keydown',esc0); fly(true); }, esc0=e=>{ if(e.key==='Escape') close(); };
  addEventListener('keydown',esc0); ov.querySelector('.dcbg').onclick=close; ov.querySelector('.dcb.x').onclick=close;
  const k=ov.querySelector('.dcb.keep'); if(k) k.onclick=()=>{ const me=hubMe(); if(me) hubGiveReq(id,me.id); ov.dataset.closing=1; ov.querySelector('.dcbg').animate([{opacity:1},{opacity:0}],{duration:350,fill:'both'}); pp.animate([{transform:'none',opacity:1},{transform:'translateY(40vh) scale(.3)',opacity:0}],{duration:420,easing:'ease-in',fill:'both'}).onfinish=()=>ov.remove(); };
  fly(false); }
function docFill(m){ const ov=document.getElementById('dcov'); if(!ov||ov.dataset.id!==String(m.id)) return; const b=ov.querySelector('.dcbody'); if(m.title) ov.querySelector('h3').textContent=m.title; const a=m.att;
  b.innerHTML=(m.content?`<p>${esc(m.content).replace(/\n/g,'<br>')}</p>`:'')+(a&&/^data:image\//.test(a.data||'')?`<img src="${a.data}" alt="">`:a&&/^data:application\/pdf/.test(a.data||'')?`<div class="dcpdf"></div><a class="dcf" href="${a.data}" download="${esc(a.name||'document.pdf')}">${IB('box',1.8)}Télécharger ${esc(a.name||'le PDF')}</a>`:a&&a.data?`<a class="dcf" href="${a.data}" download="${esc(a.name||'document')}">${IB('box',1.8)}${esc(a.name||'Pièce jointe')}</a>`:'')||'<p class="dcwait">(document vide)</p>';
  const pv=b.querySelector('.dcpdf'); if(pv) pdfInto(pv,a.data); }
/* PDF lu dans l'appli (pdf.js hébergé dans res/lib/pdfjs), page par page, au lieu d'être téléchargé */
function pdfLib(){ if(window.pdfjsLib) return Promise.resolve(window.pdfjsLib); return new Promise((ok,ko)=>{ const s=document.createElement('script'); s.src='res/lib/pdfjs/pdf.min.js'; s.onload=()=>{ try{ pdfjsLib.GlobalWorkerOptions.workerSrc='res/lib/pdfjs/pdf.worker.min.js'; }catch(e){} ok(window.pdfjsLib); }; s.onerror=ko; document.head.appendChild(s); }); }
async function pdfInto(box,dataUrl){ box.innerHTML='<p class="pdfw" style="opacity:.6;text-align:center;margin:18px 0">Ouverture du PDF…</p>';
  try{ const L=await pdfLib(), b64=String(dataUrl).split(',')[1]||'', bin=atob(b64), u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i);
    const doc=await L.getDocument({data:u8}).promise; box.innerHTML=''; const W=Math.max(240,box.clientWidth||560), dpr=Math.min(2,window.devicePixelRatio||1);
    for(let i=1;i<=Math.min(doc.numPages,40);i++){ const pg=await doc.getPage(i), v0=pg.getViewport({scale:1}), sc=W/v0.width, v=pg.getViewport({scale:sc*dpr}), c=document.createElement('canvas'); c.width=v.width; c.height=v.height; c.style.cssText='display:block;width:100%;height:auto;margin:0 0 10px;box-shadow:0 2px 8px rgba(0,0,0,.25);background:#fff';
      box.appendChild(c); await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise; if(!box.isConnected) return; }
    if(doc.numPages>40) box.insertAdjacentHTML('beforeend',`<p style="opacity:.6;text-align:center">… ${doc.numPages-40} page(s) de plus : téléchargez le fichier.</p>`); }
  catch(e){ box.innerHTML='<p style="opacity:.7;text-align:center">Impossible d\'afficher ce PDF ici : téléchargez-le.</p>'; } }

(()=>{ const st=document.createElement('style'); st.textContent=`
.hubt .hi.hdoc{--dw:calc(var(--is)*1.05)}.hubt .hi.hdoc .dcw{position:relative;width:var(--dw);height:calc(var(--dw)*.62);perspective:none}
.hubt .hi.hdoc .dcw img{position:absolute;left:0;bottom:0;width:100%;transform-origin:50% 100%;transform:rotateX(62deg) rotateZ(var(--rz,0deg));filter:drop-shadow(0 3px 2px rgba(0,0,0,.6));pointer-events:auto}
#dcov{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;perspective:1400px}#dcov .dcbg{position:absolute;inset:0;background:rgba(8,6,12,.72);backdrop-filter:blur(3px)}
#dcov .dcpp{position:relative;width:min(620px,calc(100vw - 32px));max-height:calc(100dvh - 120px);overflow:auto;background:#fbf7ee;color:#2a2630;border-radius:4px;padding:28px 30px;box-shadow:0 24px 60px rgba(0,0,0,.6);transform-origin:50% 50%;scrollbar-width:none}
#dcov .dcpp h3{margin:0 0 14px;font:300 22px Bastos,'Josefin Sans',sans-serif;letter-spacing:.2em;text-transform:uppercase}#dcov .dcbody p{font:500 15px/1.6 Bastos,Quicksand,sans-serif;margin:0 0 12px}#dcov .dcbody img{display:block;max-width:100%;margin:6px auto 0;border-radius:3px}
#dcov .dcwait{color:#8a8590}#dcov .dcf{display:inline-flex;align-items:center;gap:8px;font:700 14px Bastos,Quicksand,sans-serif;color:#2a2630}#dcov .dcf svg{width:18px;height:18px}
#dcov .dctl{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);display:flex;gap:8px;align-items:center}#dcov .dcb{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:999px;background:rgba(20,17,24,.92);color:#f1ede4;font:700 14px Bastos,Quicksand,sans-serif;padding:10px 16px;cursor:pointer}#dcov .dcb svg{width:18px;height:18px}#dcov .dcb.x{padding:10px}`; document.head.appendChild(st); })();
/* CATALOGUE DE PNJ (volet CRÉA) : des PNJ de base, codés en dur, + ceux que le MJ garde (S.npcs) */
