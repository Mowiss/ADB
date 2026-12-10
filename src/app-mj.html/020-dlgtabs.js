function dlgTabs(key){ const B=document.getElementById('dlg-body')||document.querySelector('dialog[open]'); if(!B) return; const H=[...B.children].filter(e=>e.classList&&e.classList.contains('subttl')); if(H.length<2) return;
  const foot=[...B.children].filter(e=>e.classList.contains('actions')).pop(), bar=document.createElement('div'); bar.className='dtabs'; bar.setAttribute('role','tablist'); H[0].before(bar);
  const panes=H.map(h=>{ const pn=document.createElement('div'); pn.className='dpane'; pn.setAttribute('role','tabpanel'); h.before(pn); let n=h; while(n&&n!==foot&&!(n!==h&&n.classList&&n.classList.contains('subttl'))){ const nx=n.nextElementSibling; if(n!==h) pn.appendChild(n); n=nx; } return {lbl:h.textContent.trim(),pn,h}; });
  panes.forEach(x=>x.h.remove()); let cur=0; try{ cur=Math.min(panes.length-1,+localStorage.getItem('adb-dtab-'+key)||0); }catch(e){}
  const show=i=>{ cur=i; panes.forEach((x,k)=>{ x.pn.hidden=k!==i; x.b.classList.toggle('on',k===i); x.b.setAttribute('aria-selected',k===i); }); try{ localStorage.setItem('adb-dtab-'+key,i); }catch(e){} };
  panes.forEach((x,k)=>{ const b=document.createElement('button'); b.type='button'; b.setAttribute('role','tab'); b.textContent=x.lbl; b.onclick=()=>show(k); bar.appendChild(b); x.b=b; }); show(cur);
  if(!document.getElementById('dtabs-css')){ const st=document.createElement('style'); st.id='dtabs-css'; st.textContent=`.dtabs{display:flex;gap:4px;border-bottom:1px solid var(--rule,#ddd);margin:4px 0 14px;overflow-x:auto;scrollbar-width:none}.dtabs button{flex:0 0 auto;background:none;border:0;border-bottom:2px solid transparent;padding:8px 12px 7px;font:600 12px var(--f-title,inherit);letter-spacing:.16em;text-transform:uppercase;color:var(--ink-soft,#888);cursor:pointer;margin-bottom:-1px}.dtabs button.on{color:var(--ink-strong,#222);border-bottom-color:currentColor}.dpane{min-height:260px}@media (max-width:600px){.dtabs button{letter-spacing:.05em;padding:8px 8px 7px;font-size:11.5px}}`; document.head.appendChild(st); } }

/* ADB MAP : la carte d'Aldébaran (vectorielle), façon appli de cartes.
   Joueur : neige « NO SIGNAL » tant que le MJ n'a pas activé le GPS ; sinon la carte, « VOUS ÊTES ICI », 5 épingles mémoire, la règle, recentrer.
   MJ : interrupteur GPS, pion du groupe et 5 épingles à glisser depuis la barre du bas (grisés une fois posés ; un clic sur un grisé le reprend). */
const ADMAP={ SRC:'res/map/aldebaran.svg', W:7680, H:4320,
  PLACES:[['Edenia',4288,1912],['Naraka',4800,2144],['Tartaros',4872,1696],['Tenoktitlan',4112,2488],['Viridania',4732,2768],['Cryos',4792,1136],['Le Pilier',3784,1420],
    ['Kryptopia',2884,1700],['Le Levant',2416,2048],['Rimland',2724,3188],['Eastern',5956,1856],['Nebula',5680,3260]],
  LAYERS:[['Nomenclature','Noms'],['Routes','Routes'],['Ruelles_et_sentiers','Sentiers'],['Batiments','Bâtiments']],
  KM:2500/Math.hypot(4882-4181,1882-1784),   /* étalon : la ville de la côte (Edenia) → la ville du désert (Tartaros) = 2 500 km */
  PCOL:['#e8433a','#f08a24','#e6b800','#2fa84f','#8a4fd8'] };
let ADM_TXT=null;
const admLoad=()=>ADM_TXT||(ADM_TXT=fetch(ADMAP.SRC).then(r=>{ if(!r.ok) throw new Error(r.status); return r.text(); }).catch(e=>{ ADM_TXT=null; throw e; }));
const ADM_PIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-7.2 7-12.5A7 7 0 0 0 5 9.5C5 14.8 12 22 12 22z" fill="currentColor"/><circle cx="12" cy="9.5" r="2.8" fill="#fff"/></svg>';
const ADM_I={ q:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>', ly:'<path d="M12 3 2.5 8 12 13l9.5-5z"/><path d="m2.5 12.5 9.5 5 9.5-5"/><path d="m2.5 16.8 9.5 5 9.5-5"/>', plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>',
  me:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/><circle cx="12" cy="12" r="7"/>', ru:'<path d="M3 16.5 16.5 3 21 7.5 7.5 21z"/><path d="M7 13l1.8 1.8M9.8 10.2l1.8 1.8M12.6 7.4l1.8 1.8"/>', grp:'<circle cx="9" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M3.5 19c0-3 2.5-5.3 5.5-5.3s5.5 2.3 5.5 5.3M14.5 14.2c3 0 6 1.8 6 4.8"/>' };
const admIco=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ADM_I[k]}</svg>`;
/* o : { mj, gps:()=>({on,pos,label}), onSetPos:(x,y)=>{}, panel:html (MJ) } */
function admMount(host,o){ o=o||{}; if(host._adm){ host._adm.refresh(); return host._adm; }
  host.innerHTML=`<div class="adm"><div class="adm-v"></div><div class="adm-pins"></div><canvas class="adm-snow" hidden></canvas><div class="adm-ns" hidden><b>NO SIGNAL</b><span>C.A.R.T.E recherche votre position<i>.</i><i>.</i><i>.</i></span></div><div class="adm-crt" hidden></div><div class="adm-tv" hidden><i class="adm-gb"></i></div>
    <svg class="adm-ms"></svg><div class="adm-dock"><div class="adm-dg">${o.mj?`<button type="button" class="adm-dk grp" data-k="grp" aria-label="Pion du groupe">${admIco('grp')}</button>`:''}${ADMAP.PCOL.map((c,i)=>`<button type="button" class="adm-dk" data-k="${i}" style="color:${c}" aria-label="Épingle ${i+1}">${ADM_PIN}</button>`).join('')}</div><div class="adm-dg adm-tools"><button type="button" class="adm-b" data-a="me" aria-label="Recentrer sur le groupe">${admIco('me')}</button><button type="button" class="adm-b" data-a="ru" aria-label="Mesurer une distance" aria-pressed="false">${admIco('ru')}</button><button type="button" class="adm-b" data-a="out" aria-label="Dézoomer">${admIco('minus')}</button><button type="button" class="adm-b" data-a="in" aria-label="Zoomer">${admIco('plus')}</button></div>${o.dock?`<div class="adm-dg">${o.dock}</div>`:''}</div></div>`;   /* une seule barre en bas, pleine largeur, avec toutes les options */
  const R=host.querySelector('.adm'), Vw=R.querySelector('.adm-v'), PN=R.querySelector('.adm-pins'), SN=R.querySelector('.adm-snow'), NS=R.querySelector('.adm-ns');
  let svg=null, V={x:ADMAP.W*.58,y:ADMAP.H*.5,z:.2}, V0=null, cT=0, W=0, H=0, raf=0, place=null, snowOn=false, meas=null, drag=null; const MS=R.querySelector('.adm-ms'), DK=R.querySelector('.adm-dock');
  const pinsOf=()=>(o.getPins&&o.getPins())||{grp:null,p:[]};
  const zMin=()=>Math.max(W/ADMAP.W,H/ADMAP.H), zMax=()=>3.2;
  const clampV=()=>{ V.z=Math.max(zMin(),Math.min(zMax(),V.z)); const hw=W/2/V.z, hh=H/2/V.z; V.x=Math.max(hw,Math.min(ADMAP.W-hw,V.x)); V.y=Math.max(hh,Math.min(ADMAP.H-hh,V.y)); };   /* bloqué aux bords de la carte : jamais de vide autour */
  /* rendu : la carte est dessinée avec une marge (×2) ; pendant un geste on ne fait que la déplacer, on la redessine net quand le doigt s'arrête */
  const commit=()=>{ cT=0; if(!svg) return; V0={...V}; const w=W*2/V.z, h=H*2/V.z; svg.setAttribute('viewBox',`${(V.x-w/2).toFixed(1)} ${(V.y-h/2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`); svg.style.transform=''; };
  const apply=()=>{ raf=0; if(svg&&V0){ const s=V.z/V0.z, tx=(V0.x-V.x)*V.z+W*(1-s)/2*2-W*(1-s)/2, ty=(V0.y-V.y)*V.z+H*(1-s)/2*2-H*(1-s)/2; svg.style.transform=`translate(${((V0.x-V.x)*V.z+W*(1-s)).toFixed(1)}px,${((V0.y-V.y)*V.z+H*(1-s)).toFixed(1)}px) scale(${s.toFixed(4)})`; }
    pins(); clearTimeout(cT); cT=setTimeout(commit,140); };
  const draw=()=>{ clampV(); if(!raf) raf=requestAnimationFrame(apply); };
  const toScr=(x,y)=>[(x-V.x)*V.z+W/2,(y-V.y)*V.z+H/2], toMap=(sx,sy)=>[(sx-W/2)/V.z+V.x,(sy-H/2)/V.z+V.y];
  function pins(){ const S0=pinsOf(), L=[]; if(S0.grp) L.push({x:S0.grp.x,y:S0.grp.y,cls:'me',k:o.mj?'grp':'',t:o.mj?'Groupe':'VOUS ÊTES ICI'}); (S0.p||[]).forEach((q,i)=>{ if(q) L.push({x:q.x,y:q.y,cls:'mm',k:String(i),c:ADMAP.PCOL[i],n:i+1}); }); if(place) L.push({x:place[1],y:place[2],cls:'pl',t:place[0]});
    if(drag&&drag.on&&drag.mx!=null) L.forEach(p=>{ if(p.k===drag.k){ p.x=drag.mx; p.y=drag.my; } });
    PN.innerHTML=L.map(p=>{ const [sx,sy]=toScr(p.x,p.y); return `<div class="adm-pin ${p.cls}"${p.k!==undefined&&p.k!==''?` data-k="${p.k}"`:''} style="left:${sx.toFixed(1)}px;top:${sy.toFixed(1)}px${p.c?';color:'+p.c:''}">${p.cls==='me'?'<i></i>':ADM_PIN}${p.t?`<span>${p.t}</span>`:''}</div>`; }).join('');
    DK.querySelectorAll('.adm-dk').forEach(b=>{ const k=b.dataset.k, on=k==='grp'?!!S0.grp:!!(S0.p||[])[+k]; b.classList.toggle('used',on); b.setAttribute('aria-pressed',on?'true':'false'); });
    if(meas&&meas.length){ const P2=meas.map(m=>toScr(m.x,m.y)); let h=''; if(P2.length>1){ const km=Math.hypot(meas[1].x-meas[0].x,meas[1].y-meas[0].y)*ADMAP.KM, mx=(P2[0][0]+P2[1][0])/2, my=(P2[0][1]+P2[1][1])/2; h=`<line x1="${P2[0][0]}" y1="${P2[0][1]}" x2="${P2[1][0]}" y2="${P2[1][1]}"/><g transform="translate(${mx},${my})"><rect x="-58" y="-14" width="116" height="28" rx="14"/><text text-anchor="middle" dy="5">${km<10?km.toFixed(1):Math.round(km).toLocaleString('fr-FR')} km</text></g>`; } MS.innerHTML=h+P2.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6"/>`).join(''); } else MS.innerHTML=''; }
  function size(){ const r=R.getBoundingClientRect(); W=r.width; H=r.height; if(svg){ svg.style.left=(-W/2)+'px'; svg.style.top=(-H/2)+'px'; svg.setAttribute('width',W*2); svg.setAttribute('height',H*2); } SN.width=Math.max(1,W/3|0); SN.height=Math.max(1,H/3|0); clampV(); commit(); pins(); }
  function fly(x,y,z){ const a={...V}, b={x,y,z:z||Math.max(V.z,.45)}, t0=performance.now(); const st=now=>{ const k=Math.min(1,(now-t0)/650), e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2; V.x=a.x+(b.x-a.x)*e; V.y=a.y+(b.y-a.y)*e; V.z=a.z*Math.pow(b.z/a.z,e); clampV(); apply(); if(k<1) requestAnimationFrame(st); }; requestAnimationFrame(st); }
  /* neige NO SIGNAL */
  function snow(){ if(!snowOn||!R.isConnected) return; const x=SN.getContext('2d'), d=x.createImageData(SN.width,SN.height), a=d.data; for(let i=0;i<a.length;i+=4){ const v=Math.random()*255|0; a[i]=a[i+1]=a[i+2]=v; a[i+3]=255; } x.putImageData(d,0,0); setTimeout(()=>requestAnimationFrame(snow),60); }
  let wasOff=null;
  function refresh(){ const off=!o.mj&&!(o.gpsOn&&o.gpsOn()); NS.hidden=!off; SN.hidden=!off; R.querySelector('.adm-crt').hidden=!off; R.querySelector('.adm-tv').hidden=off||!!o.mj; if(!off&&!o.mj) tvGlitch(); R.classList.toggle('off',off); if(off&&!snowOn){ snowOn=true; snow(); } if(!off) snowOn=false;
    if(wasOff===true&&!off) intro(); wasOff=off; pins(); }
  /* ouverture du GPS (joueur) : le logo C.A.R.T.E — le cercle, le satellite qui arrive comme l'astéroïde de l'ouverture — puis les bandes de couleur ferment l'écran et s'ouvrent sur la carte */
  let tvT=0; function tvGlitch(){ if(tvT||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const go=()=>{ tvT=0; if(!R.isConnected) return; const tv=R.querySelector('.adm-tv'); if(tv.hidden) return;
      if(!document.hidden&&R.offsetParent){ const gb=tv.firstElementChild, big=Math.random()<.3;
        gb.style.top=(Math.random()*85)+'%'; gb.style.height=(2+Math.random()*(big?18:6))+'%'; R.classList.remove('gl','gl2'); void R.offsetWidth; R.classList.add(big?'gl2':'gl');
        setTimeout(()=>R.classList.remove('gl','gl2'),big?380:200); }
      tvT=setTimeout(go,3500+Math.random()*9000); };
    tvT=setTimeout(go,2500+Math.random()*4000); }
  function intro(){ if(o.mj||R.querySelector('.adm-in')) return; const I=document.createElement('div'); I.className='adm-in';
    I.innerHTML=`<div class="ai-l"><img class="ai-rf" src="res/gps/ringfull.png?v=657" alt=""><img class="ai-r" src="res/gps/ring.png?v=657" alt=""><img class="ai-s" src="res/gps/sat.png?v=657" alt=""></div><div class="ai-t">${'C.A.R.T.E'.split('').map((c,i)=>`<span style="--d:${(1.45+i*.07).toFixed(2)}s">${c}</span>`).join('')}</div><div class="ai-st">Calculateur Automatique de Repérage Terrestre et Extraterrestre</div><div class="ai-b">${['--c-for,#c79600','--c-res,#2b79bd','--c-cha,#33964d','--c-sav,#d24c4c','--c-dex,#d2569a','--c-per,#7a5cc9'].map((c,i)=>`<i style="--bc:var(${c});--k:${i}"></i>`).join('')}</div>`;
    R.appendChild(I); const done=()=>{ if(!I.isConnected) return; I.classList.add('out'); setTimeout(()=>I.remove(),900); };
    const reduce=document.documentElement.classList.contains('rm'); const T=setTimeout(()=>I.classList.add('close'),reduce?300:2900), T2=setTimeout(done,reduce?700:3550);
    I.addEventListener('pointerdown',e=>{ e.stopPropagation(); clearTimeout(T); clearTimeout(T2); I.classList.add('close'); setTimeout(done,500); }); }
  /* gestes : glisser, pincer, molette */
  const P=new Map(); let g0=null;
  /* épingles : depuis la barre (glisser) ou déjà posées (déplacer) ; un clic sur un pion grisé le reprend */
  const pinDown=(e,k,fromDock)=>{ e.preventDefault(); e.stopPropagation(); drag={k,fromDock,sx:e.clientX,sy:e.clientY,on:false,id:e.pointerId}; try{ R.setPointerCapture(e.pointerId); }catch(er){} };
  DK.addEventListener('pointerdown',e=>{ const b=e.target.closest('.adm-dk'); if(!b) return; pinDown(e,b.dataset.k,true); });
  PN.addEventListener('pointerdown',e=>{ const p=e.target.closest('.adm-pin[data-k]'); if(!p) return; pinDown(e,p.dataset.k,false); });
  R.addEventListener('pointermove',e=>{ if(!drag||e.pointerId!==drag.id) return; if(!drag.on&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<6) return; drag.on=true; const r=R.getBoundingClientRect(); [drag.mx,drag.my]=toMap(e.clientX-r.left,e.clientY-r.top);
    let gh=R.querySelector('.adm-gh'); if(drag.fromDock){ if(!gh){ gh=document.createElement('div'); gh.className='adm-gh'; const b=DK.querySelector(`[data-k="${drag.k}"]`); gh.innerHTML=b?b.innerHTML:''; gh.style.color=b?b.style.color:''; R.appendChild(gh); } gh.style.left=(e.clientX-r.left)+'px'; gh.style.top=(e.clientY-r.top)+'px'; } else pins(); },true);
  const pinUp=e=>{ if(!drag||e.pointerId!==drag.id) return false; const d=drag; drag=null; const gh=R.querySelector('.adm-gh'); if(gh) gh.remove(); const r=R.getBoundingClientRect(), inMap=e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom&&!document.elementFromPoint(e.clientX,e.clientY)?.closest('.adm-dock,.adm-top,.adm-side');
    const S0=pinsOf(), placed=d.k==='grp'?!!S0.grp:!!(S0.p||[])[+d.k];
    if(!d.on){ if(d.fromDock&&placed) o.setPin&&o.setPin(d.k,null); pins(); return true; }   /* clic sur un pion grisé : on le reprend */
    if(e.type==='pointerup'&&inMap){ const [x,y]=toMap(e.clientX-r.left,e.clientY-r.top); o.setPin&&o.setPin(d.k,{x:Math.round(x),y:Math.round(y)}); } pins(); return true; };
  R.addEventListener('pointerup',e=>{ if(pinUp(e)) e.stopImmediatePropagation(); },true); R.addEventListener('pointercancel',e=>{ if(pinUp(e)) e.stopImmediatePropagation(); },true);
  Vw.parentNode.addEventListener('pointerdown',e=>{ if(drag||e.target.closest('.adm-top,.adm-side,.adm-gps,.adm-pin,.adm-dock')) return; P.set(e.pointerId,{x:e.clientX,y:e.clientY}); try{ R.setPointerCapture(e.pointerId); }catch(er){} g0={V:{...V},P:new Map([...P].map(([k,v])=>[k,{...v}])),t:performance.now(),moved:false}; });
  R.addEventListener('pointermove',e=>{ if(drag||!P.has(e.pointerId)||!g0) return; P.set(e.pointerId,{x:e.clientX,y:e.clientY}); const A=[...P.values()], B=[...g0.P.values()]; if(A.length!==B.length){ g0={V:{...V},P:new Map([...P].map(([k,v])=>[k,{...v}])),t:g0.t,moved:g0.moved}; return; }
    const c=p=>[p.reduce((s,q)=>s+q.x,0)/p.length,p.reduce((s,q)=>s+q.y,0)/p.length], [ax,ay]=c(A), [bx,by]=c(B); let z=g0.V.z;
    if(A.length>1){ const d=(p)=>Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y); z=g0.V.z*d(A)/Math.max(20,d(B)); }
    if(Math.hypot(ax-bx,ay-by)>4) g0.moved=true; const r=R.getBoundingClientRect(), [mx,my]=[(bx-r.left-W/2)/g0.V.z+g0.V.x,(by-r.top-H/2)/g0.V.z+g0.V.y];
    V.z=z; V.x=mx-(ax-r.left-W/2)/z; V.y=my-(ay-r.top-H/2)/z; draw(); });
  const up=e=>{ if(!P.has(e.pointerId)) return; P.delete(e.pointerId); if(!P.size&&g0){ const tap=!g0.moved&&performance.now()-g0.t<500; g0=null; if(tap&&meas){ const r=R.getBoundingClientRect(), [x,y]=toMap(e.clientX-r.left,e.clientY-r.top); if(meas.length>=2) meas=[]; meas.push({x,y}); pins(); } }   /* règle : deux touches = une distance */ else if(g0) g0={V:{...V},P:new Map([...P].map(([k,v])=>[k,{...v}])),t:g0.t,moved:true}; };
  R.addEventListener('pointerup',up); R.addEventListener('pointercancel',up);
  R.addEventListener('wheel',e=>{ if(e.target.closest('.adm-res,.adm-ly,.adm-gps,.adm-dock')) return; e.preventDefault(); const r=R.getBoundingClientRect(), sx=e.clientX-r.left, sy=e.clientY-r.top, [mx,my]=toMap(sx,sy); V.z*=Math.pow(1.0015,-e.deltaY); clampV(); V.x=mx-(sx-W/2)/V.z; V.y=my-(sy-H/2)/V.z; draw(); },{passive:false});
  /* boutons, calques, recherche */
  DK.addEventListener('click',e=>{ const b=e.target.closest('[data-a]'); if(!b) return; const a=b.dataset.a;
    if(a==='in'){ fly(V.x,V.y,V.z*1.6); } else if(a==='out'){ fly(V.x,V.y,V.z/1.6); } else if(a==='ly'){ const l=R.querySelector('.adm-ly'); l.hidden=!l.hidden; }
    else if(a==='me'){ const g=pinsOf().grp; if(g) fly(g.x,g.y,Math.max(V.z,.6)); }
    else if(a==='ru'){ meas=meas?null:[]; b.classList.toggle('on',!!meas); b.setAttribute('aria-pressed',meas?'true':'false'); R.classList.toggle('meas',!!meas); pins(); } });
  R.querySelector('.adm-ly')&&R.querySelector('.adm-ly').addEventListener('change',e=>{ const k=e.target.dataset.ly; if(!svg||!k) return; const gg=svg.querySelector('#'+CSS.escape(k)); if(gg) gg.style.display=e.target.checked?'':'none'; });
  /* (recherche de lieux retirée pour l'instant) */
  admLoad().then(t=>{ Vw.innerHTML=t.replace(/<title>[\s\S]*?<\/title>/,''); svg=Vw.querySelector('svg'); svg.removeAttribute('width'); svg.removeAttribute('height'); svg.setAttribute('preserveAspectRatio','xMidYMid meet'); svg.style.position='absolute'; svg.style.transformOrigin='0 0'; { const g=pinsOf().grp; if(g){ V.x=g.x; V.y=g.y; V.z=.4; } } size(); V0={...V}; refresh(); })   /* à l'ouverture : centré sur le groupe */
    .catch(()=>{ Vw.innerHTML='<p class="adm-err">Carte introuvable.</p>'; });
  const ro=new ResizeObserver(()=>size()); ro.observe(R);
  ['pointerdown','wheel'].forEach(ev=>DK.addEventListener(ev,e=>{ if(ev==='wheel') e.stopPropagation(); },{passive:true}));
  host._adm={ refresh, fly, R, pins, intro }; requestAnimationFrame(()=>{ size(); refresh(); }); return host._adm; }
(()=>{ const st=document.createElement('style'); st.textContent=`
.adm{position:relative;width:100%;height:100%;min-height:320px;overflow:hidden;background:#163356;touch-action:none;user-select:none;-webkit-user-select:none;font-family:Bastos,Quicksand,sans-serif}
.adm-v{position:absolute;inset:0}.adm-v svg{will-change:transform}.adm-err{color:#fff;padding:20px}
.adm-pins{position:absolute;inset:0;pointer-events:none}
.adm-pin{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;color:#e8433a;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))}.adm-pin svg{width:34px;height:34px}
.adm-pin span{order:-1;background:#fff;color:#1d1b22;font:700 12px Bastos,Quicksand,sans-serif;border-radius:10px;padding:3px 9px;margin-bottom:3px;white-space:nowrap}
.adm-pin.me{transform:translate(-50%,-50%)}.adm-pin.me i{width:18px;height:18px;border-radius:50%;background:#2f7cf6;border:3px solid #fff;box-shadow:0 0 0 0 rgba(47,124,246,.55);animation:admPulse 1.8s infinite}.adm-pin.me span{margin-bottom:6px}
@keyframes admPulse{0%{box-shadow:0 0 0 0 rgba(47,124,246,.55)}100%{box-shadow:0 0 0 22px rgba(47,124,246,0)}}
.adm-top{position:absolute;left:12px;right:64px;top:12px;z-index:3;max-width:460px}
.adm-bar{display:flex;align-items:center;gap:10px;background:#fff;border-radius:999px;padding:7px 14px;box-shadow:0 3px 12px rgba(0,0,0,.35)}
.adm-logo{display:flex;align-items:center;gap:3px;font:300 13px Bastos,'Josefin Sans',sans-serif;letter-spacing:.18em;color:#2f3340;white-space:nowrap}.adm-logo b{font-weight:600;letter-spacing:.18em}.adm-logo svg{width:20px;height:20px;color:#e8433a;margin-right:2px}
.adm-q{flex:1;min-width:0;border:0;outline:0;font:600 14px Bastos,Quicksand,sans-serif;color:#1d1b22;background:none}.adm-qi svg{width:19px;height:19px;color:#6b6f7d;display:block}
.adm-res{margin-top:6px;background:#fff;border-radius:14px;box-shadow:0 6px 18px rgba(0,0,0,.35);padding:4px;max-height:240px;overflow:auto}.adm-res button{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;padding:9px 10px;border-radius:10px;font:600 14px Bastos,Quicksand,sans-serif;color:#1d1b22;cursor:pointer;text-align:left}.adm-res button:hover{background:#f1eee8}.adm-res svg{width:18px;height:18px;color:#e8433a}
.adm-side{position:absolute;right:12px;top:12px;z-index:3;display:flex;flex-direction:column;gap:8px;align-items:flex-end}
.adm-b{width:44px;height:44px;border-radius:50%;border:0;background:#fff;color:#2f3340;display:grid;place-items:center;box-shadow:0 3px 10px rgba(0,0,0,.35);cursor:pointer;padding:0}.adm-b svg{width:22px;height:22px}
.adm-ly{background:#fff;border-radius:12px;padding:8px 12px;box-shadow:0 6px 18px rgba(0,0,0,.35);display:flex;flex-direction:column;gap:6px;font:600 13px Bastos,Quicksand,sans-serif;color:#1d1b22}.adm-ly label{display:flex;gap:8px;align-items:center;white-space:nowrap}
.adm-snow{position:absolute;inset:0;width:100%;height:100%;z-index:5;image-rendering:pixelated}
.adm-tv{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden;background:repeating-linear-gradient(0deg,rgba(0,0,0,.12) 0 1px,transparent 1px 3px),radial-gradient(ellipse 80% 75% at 50% 50%,transparent 48%,rgba(0,0,0,.35) 78%,rgba(0,0,0,.85) 100%);animation:admTvF 5.3s steps(1) infinite}
.adm-tv::after{content:'';position:absolute;left:0;right:0;height:22%;top:-25%;background:linear-gradient(180deg,transparent,rgba(255,255,255,.10) 45%,rgba(0,0,0,.07) 60%,transparent);animation:admRoll 6.5s linear infinite}
@keyframes admRoll{to{top:105%}}@keyframes admTvF{0%{opacity:1}31%{opacity:.82}32%{opacity:1}77%{opacity:.9}78%{opacity:1}}
.adm-gb{position:absolute;left:0;right:0;opacity:0;background:repeating-linear-gradient(90deg,rgba(255,0,70,.32) 0 3px,rgba(0,210,255,.32) 3px 6px,transparent 6px 11px);backdrop-filter:hue-rotate(120deg) saturate(2.5) brightness(1.25)}
.adm.gl .adm-gb,.adm.gl2 .adm-gb{animation:admGb .2s steps(3) 1}
@keyframes admGb{0%{opacity:1;transform:translateX(-8px)}50%{opacity:.7;transform:translateX(12px)}100%{opacity:0;transform:none}}
.adm.gl2 .adm-v,.adm.gl2 .adm-pins{animation:admJit .38s steps(4) 1}
@keyframes admJit{0%{translate:0 0;filter:none}25%{translate:-5px 2px;filter:drop-shadow(3px 0 rgba(255,0,60,.55)) drop-shadow(-3px 0 rgba(0,200,255,.55))}50%{translate:6px -3px;filter:brightness(1.35) contrast(1.2)}75%{translate:-2px 0;filter:drop-shadow(-2px 0 rgba(255,0,60,.5))}100%{translate:0 0;filter:none}}
@media (prefers-reduced-motion:reduce){.adm-tv,.adm-tv::after{animation:none}.adm-tv::after{display:none}}
.adm-crt{position:absolute;inset:0;z-index:7;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 1px,transparent 1px 3px),radial-gradient(ellipse 75% 70% at 50% 50%,rgba(0,0,0,0) 45%,rgba(0,0,0,.55) 78%,#000 100%);animation:admFlk 3.2s steps(1) infinite}
@keyframes admFlk{0%,100%{opacity:1}47%{opacity:.86}49%{opacity:1}73%{opacity:.92}}
.adm-ns span i{font-style:normal;animation:admDot 1.4s infinite}.adm-ns span i:nth-child(2){animation-delay:.2s}.adm-ns span i:nth-child(3){animation-delay:.4s}@keyframes admDot{0%,60%,100%{opacity:.15}30%{opacity:1}}
.adm-in{position:absolute;inset:0;z-index:20;background:#fbfaf7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;overflow:hidden;cursor:pointer}
.adm-in .ai-l{position:relative;width:min(46vmin,260px);aspect-ratio:1}.adm-in .ai-l img{position:absolute;inset:0;width:100%;height:100%}
.adm-in .ai-rf{animation:aiRing .7s cubic-bezier(.2,.8,.3,1) .1s both,aiOff .08s linear 1.42s forwards}.adm-in .ai-r{opacity:0;animation:aiOn .08s linear 1.42s forwards}@keyframes aiOff{to{opacity:0}}@keyframes aiOn{to{opacity:1}}   /* le cercle reste entier jusqu'à l'arrivée du satellite, puis se découpe */@keyframes aiRing{from{opacity:0;transform:scale(.6) rotate(-90deg)}to{opacity:1;transform:none}}
.adm-in .ai-s{animation:aiSat .85s cubic-bezier(.35,.9,.45,1) .6s both,aiHit .3s 1.45s}@keyframes aiSat{from{transform:translate(120%,-120%);opacity:0}15%{opacity:1}to{transform:none;opacity:1}}@keyframes aiHit{0%,100%{translate:0 0}25%{translate:-5px 5px}55%{translate:3px -3px}80%{translate:-1px 1px}}
.adm-in .ai-w{position:absolute;left:46%;top:54%;width:20%;aspect-ratio:1;border-radius:50%;border:3px solid rgba(20,22,29,.5);transform:translate(-50%,-50%) scale(.3);opacity:0;animation:aiWave .45s ease-out 1.45s}@keyframes aiWave{0%{opacity:1;transform:translate(-50%,-50%) scale(.4)}100%{opacity:0;transform:translate(-50%,-50%) scale(3.2)}}
.adm-in .ai-t{display:flex;font:300 clamp(28px,7vmin,46px) Bastos,'Josefin Sans',sans-serif;letter-spacing:.32em;color:#2f3340;margin-top:10px;padding-left:.32em}.adm-in .ai-t span{opacity:0;animation:aiLet .35s ease-out var(--d) both}@keyframes aiLet{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.adm-in .ai-st{font:600 clamp(10px,2.4vmin,13px) Bastos,Quicksand,sans-serif;color:#6b6f7d;letter-spacing:.06em;text-align:center;padding:0 16px;opacity:0;animation:aiLet .5s ease-out 2.05s both}
.adm-in .ai-b{position:absolute;inset:-30%;display:flex;transform:rotate(-24deg);pointer-events:none}.adm-in .ai-b i{flex:1;background:color-mix(in srgb,var(--bc) 42%,#fff);transform:translateY(-110%);transition:transform .5s cubic-bezier(.6,0,.3,1) calc(var(--k)*.05s)}
.adm-in.close .ai-b i{transform:none}.adm-in.out{background:transparent}.adm-in.out>:not(.ai-b){display:none}.adm-in.out .ai-b i{transform:translateY(110%);transition-delay:calc((5 - var(--k))*.05s)}
.adm-ns{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;pointer-events:none}.adm-ns b{font:700 30px Bastos,'Josefin Sans',sans-serif;letter-spacing:.35em;color:#fff;background:rgba(0,0,0,.65);padding:8px 18px}.adm-ns span{font:600 13px Bastos,Quicksand,sans-serif;color:#fff;background:rgba(0,0,0,.6);padding:4px 10px;letter-spacing:.04em}
.adm.off .adm-top,.adm.off .adm-side{display:none}
.adm.meas{cursor:crosshair}.adm-b.on{background:#2f7cf6;color:#fff}
.adm-ms{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}.adm-ms line{stroke:#fff;stroke-width:3;stroke-dasharray:8 6;filter:drop-shadow(0 1px 2px rgba(0,0,0,.7))}.adm-ms circle{fill:#2f7cf6;stroke:#fff;stroke-width:3}.adm-ms rect{fill:#fff;filter:drop-shadow(0 2px 4px rgba(0,0,0,.5))}.adm-ms text{font:700 13px Bastos,Quicksand,sans-serif;fill:#1d1b22}
.adm-pins .adm-pin[data-k]{pointer-events:auto;cursor:grab;touch-action:none}.adm-pin.mm b{position:absolute;top:6px;left:50%;transform:translateX(-50%);font:800 11px Bastos,Quicksand,sans-serif;color:#1d1b22}
.adm-dock{position:absolute;left:0;right:0;bottom:0;z-index:3;display:flex;align-items:stretch;flex-wrap:nowrap;background:rgba(255,255,255,.97);padding:4px 4px calc(4px + env(safe-area-inset-bottom,0px));box-shadow:0 -4px 14px rgba(0,0,0,.3)}.adm-dg{display:flex;align-items:center;justify-content:space-evenly;flex:1 1 auto;min-width:0;position:relative}.adm-dg+.adm-dg{border-left:1px solid #e2ddd3}   /* une seule rangée : épingles | outils | GPS, réparties sur toute la largeur */.adm-tools .adm-b{width:36px;height:42px;flex:0 1 auto;border-radius:10px;box-shadow:none;background:none}.adm-tools .adm-b svg{width:21px;height:21px}.adm-tools .adm-b:hover{background:#f1eee8}.adm-tools .adm-b.on{background:#2f7cf6;color:#fff}.adm-tools .adm-ly{position:absolute;bottom:52px;left:50%;transform:translateX(-50%)}
.adm-dk{position:relative;width:36px;height:42px;flex:0 1 auto;border:0;background:none;border-radius:50%;display:grid;place-items:center;cursor:grab;touch-action:none;padding:0}.adm-dk svg{width:28px;height:28px}.adm-dk.grp{color:#2f7cf6}.adm-dk.grp svg{width:26px;height:26px}.adm-dk b{position:absolute;top:12px;line-height:1;left:50%;transform:translateX(-50%);font:800 11px Bastos,Quicksand,sans-serif;color:#1d1b22}
.adm-dk.used{filter:grayscale(1);opacity:.35;cursor:pointer}
.adm-gh{position:absolute;z-index:9;transform:translate(-50%,-100%);pointer-events:none;width:40px;height:40px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5))}.adm-gh svg{width:40px;height:40px}.adm-gh b{position:absolute;top:8px;left:50%;transform:translateX(-50%);font:800 12px Bastos,Quicksand,sans-serif;color:#1d1b22}
.adm-sw{display:flex;align-items:center;gap:8px;padding:0 8px;font:700 12.5px Bastos,Quicksand,sans-serif;color:#1d1b22;white-space:nowrap;cursor:pointer;border-top:0;border-right:0;border-bottom:0;background:none}.adm-sw i{width:38px;height:22px;border-radius:11px;background:#c9c4ba;position:relative;transition:background .2s}.adm-sw i::after{content:"";position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .2s}.adm-sw.on i{background:#2fa84f}.adm-sw.on i::after{left:19px}
.adm.off .adm-dock{display:none}
.adm-gps{position:absolute;left:12px;bottom:12px;z-index:3;background:rgba(255,255,255,.96);border-radius:14px;padding:10px 12px;box-shadow:0 6px 18px rgba(0,0,0,.35);font:600 13px Bastos,Quicksand,sans-serif;color:#1d1b22;max-width:calc(100% - 24px)}
.adm-gps h4{margin:0 0 8px;font:700 11px Bastos,'Josefin Sans',sans-serif;letter-spacing:.2em;color:#6b6f7d}.adm-gps .gl{display:flex;flex-wrap:wrap;gap:6px}.adm-gps .gl button{border:1.5px solid #c9c4ba;background:#fff;border-radius:999px;padding:5px 11px;font:700 12.5px Bastos,Quicksand,sans-serif;cursor:pointer;color:#6b6f7d}.adm-gps .gl button.on{border-color:#2f7cf6;background:#2f7cf6;color:#fff}
.adm-gps .ga{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.adm-gps .ga button{border:0;background:#2f3340;color:#fff;border-radius:999px;padding:6px 12px;font:700 12.5px Bastos,Quicksand,sans-serif;cursor:pointer}.adm-gps .ga button.arm{background:#e8433a}
.adm-gps small{display:block;color:#6b6f7d;font-weight:500;margin-top:6px}`; document.head.appendChild(st); })();
(()=>{ const st=document.createElement('style'); st.textContent='@media (max-width:560px){.adm-sw span{display:none}.adm-dk{width:30px}.adm-tools .adm-b{width:32px}}'; document.head.appendChild(st); })();

const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const clone=o=>JSON.parse(JSON.stringify(o));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const tok=id=>S.tokens.find(t=>t.id===id);
let dirty=false, lastSaved=null, fileName=null;
let V={x:0,y:0,z:1};          // vue : écran = monde*z + (x,y)

function markDirty(){ dirty=true; updateSaveState(); histLater(); if(typeof FPS!=='undefined'&&FPS.el&&typeof fpsLater==='function') fpsLater(); }
/* annuler / rétablir : instantanés du plateau (jetons, dessins, fond, ordre) */
const HIST={u:[],r:[],cur:null,busy:false,t:0};
const histSnap=()=>JSON.stringify({seen:S.seen,blood:S.blood,tokens:S.tokens,drawings:S.drawings,ground:S.ground,bg:S.bg,bgScale:S.bgScale,geo:S.geo,weather:S.weather,light:S.light,order:S.order,turn:S.turn,grid:S.grid,dg:S.dg||null,hour:S.hour});
function histInit(){ HIST.u=[]; HIST.r=[]; HIST.cur=histSnap(); histBtns(); }
function histLater(){ if(isPlayer||HIST.busy) return; clearTimeout(HIST.t); HIST.t=setTimeout(histPush,350); }
function histPush(){ if(HIST.busy) return; const s=histSnap(); if(HIST.cur===null){ HIST.cur=s; return; } if(s===HIST.cur) return;
  HIST.u.push(HIST.cur); if(HIST.u.length>50) HIST.u.shift(); HIST.cur=s; HIST.r=[]; histBtns(); }
function histApply(js){ HIST.busy=true; Object.assign(S,JSON.parse(js)); HIST.cur=js; if(typeof mapVer!=='undefined') mapVer++; closeCard&&closeCard(); renderAll(); if(typeof drawDgLater==='function'){ drawDgLater(); if(typeof FPS!=='undefined'&&FPS.sprites) FPS.sprites.clear(); fpsLater(); } sync(); dirty=true; updateSaveState(); setTimeout(()=>{ HIST.busy=false; },0); histBtns(); }
function undo(){ clearTimeout(HIST.t); histPush(); if(!HIST.u.length) return; HIST.r.push(HIST.cur); histApply(HIST.u.pop()); }
function redo(){ clearTimeout(HIST.t); if(!HIST.r.length) return; HIST.u.push(HIST.cur); histApply(HIST.r.pop()); }
function histBtns(){ const u=$('b-undo'), r=$('b-redo'); if(u) u.disabled=!HIST.u.length&&!(HIST.cur&&HIST.cur!==histSnap()); if(r) r.disabled=!HIST.r.length; }
let toastT=null;
function toast(msg,err){ const t=$('toast'); t.textContent=msg; t.classList.toggle('err',!!err); t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),2600); }
const dlg=$('dlg');
function openDialog(html,col){ const b=$('dlg-body'); b.innerHTML=html; b.style.setProperty('--c',col||'var(--ink-strong)'); if(!dlg.open) dlg.showModal(); dlg.querySelectorAll('[data-close]').forEach(x=>x.onclick=()=>dlg.close()); }
function confirmDialog(title,text,okLbl,fn){ openDialog(`<h3>${title}</h3><p>${text}</p><div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn danger" type="button" id="cf-ok">${okLbl}</button></div>`); $('cf-ok').onclick=()=>{ dlg.close(); fn(); }; }

/* =========================================================
   Vue : déplacement et zoom
   ========================================================= */
const board=$('board'), world=$('world');
function applyView(){ if(NETVIEW&&document.documentElement.classList.contains('fps2d')&&typeof FPS!=='undefined'&&FPS.cam){ const r=board.getBoundingClientRect(); V.x=r.width/2-FPS.cam.x*CELL*V.z; V.y=r.height/2-FPS.cam.y*CELL*V.z; }   /* vue 2D du joueur : toujours centrée sur lui (zoom possible, pas de déplacement) */
  world.style.transform=`translate(${V.x}px,${V.y}px) scale(${V.z})`; world.style.setProperty('--iz',(1/V.z).toFixed(4)); mapViewT=performance.now(); drawMapLater(); world.style.setProperty('--gl',Math.max(1,1/V.z).toFixed(2)+'px'); geoLater();
  board.style.backgroundSize=`${CELL*V.z}px ${CELL*V.z}px`; board.style.backgroundPosition=`${V.x}px ${V.y}px`; groundView();
  placeCard(); placeMeasureLabel(); placePtrs(); if(!S.light||CASTON()) fowLater(); if(!isPlayer){ S.view={...V}; sendView(); } }
function toWorld(cx,cy){ const r=board.getBoundingClientRect(); return [(cx-r.left-V.x)/V.z,(cy-r.top-V.y)/V.z]; }
function toScreen(wx,wy){ const r=board.getBoundingClientRect(); return [r.left+V.x+wx*V.z, r.top+V.y+wy*V.z]; }
function centerOn(wx,wy,z){ const r=board.getBoundingClientRect(); if(z) V.z=z; V.x=r.width/2-wx*V.z; V.y=r.height/2-wy*V.z; applyView(); }
function zoomAt(cx,cy,f){ const r=board.getBoundingClientRect(), z=clamp(V.z*f,S.geo?1e-6:.15,S.geo?8:3.5), k=z/V.z; V.x=cx-r.left-(cx-r.left-V.x)*k; V.y=cy-r.top-(cy-r.top-V.y)*k; V.z=z; applyView(); }

/* =========================================================
   Rendu
   ========================================================= */

/* ===== États des jetons ===== */
const STATUS=[
  ['brulure','Brûlure','#e8641c','<path d="M12 3c3 4 6 6.5 6 10.5A6 6 0 0 1 6 13.5c0-2.5 1.5-4 3-5.5.5 2 1.5 3 3 3-1-3 0-5.5 0-8z"/>'],
  ['saignement','Saignement','#b0141a','<path d="M12 3.5c3 4 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2.5-6 5.5-10z"/>'],
  ['etourdi','Étourdissement','#c9a227','<path d="M12.00 12.60L11.92 12.66L11.83 12.71L11.72 12.74L11.61 12.76L11.48 12.76L11.35 12.74L11.22 12.70L11.09 12.63L10.97 12.55L10.85 12.45L10.75 12.32L10.65 12.18L10.58 12.02L10.52 11.84L10.49 11.65L10.49 11.45L10.51 11.24L10.56 11.03L10.63 10.83L10.74 10.63L10.88 10.43L11.04 10.26L11.24 10.09L11.45 9.96L11.69 9.84L11.95 9.76L12.23 9.71L12.51 9.69L12.81 9.71L13.10 9.76L13.40 9.86L13.69 9.99L13.96 10.17L14.22 10.38L14.45 10.62L14.66 10.90L14.83 11.21L14.97 11.54L15.06 11.90L15.11 12.27L15.12 12.66L15.08 13.05L14.99 13.44L14.85 13.82L14.66 14.19L14.42 14.53L14.14 14.86L13.81 15.15L13.45 15.40L13.05 15.61L12.62 15.77L12.17 15.88L11.70 15.94L11.22 15.93L10.73 15.87L10.25 15.75L9.78 15.57L9.33 15.32L8.91 15.02L8.52 14.67L8.17 14.27L7.86 13.82L7.62 13.33L7.43 12.80L7.30 12.25L7.24 11.69L7.25 11.11L7.33 10.53L7.48 9.95L7.71 9.39L8.00 8.86L8.36 8.36L8.79 7.90L9.27 7.49L9.80 7.14L10.38 6.85L11.00 6.63L11.64 6.48L12.31 6.42L12.99 6.43L13.66 6.53L14.33 6.71L14.98 6.97L15.60 7.32L16.18 7.74L16.71 8.23L17.18 8.78L17.58 9.40L17.92 10.07L18.17 10.78L18.33 11.52L18.41 12.28L18.39 13.06L18.28 13.83L18.07 14.60L17.77 15.34L17.38 16.04L16.90 16.70L16.34 17.30L15.71 17.84L15.01 18.30L14.26 18.67L13.46 18.96L12.62 19.14L11.76 19.23L10.88 19.21L10.01 19.09L9.15 18.85L8.32 18.52L7.53 18.08L6.79 17.55L6.12 16.93L5.52 16.22L5.00 15.44L4.58 14.60L4.26 13.71L4.05 12.78L3.95 11.82L3.97 10.84L4.10 9.87L4.35 8.92L4.72 8.00L5.20 7.12L5.79 6.30L6.47 5.55L7.25 4.88L8.11 4.30L9.04 3.83L10.02 3.48L11.05 3.24L12.11 3.13L13.18 3.14L14.24 3.28L15.30 3.56L16.31 3.95L17.28 4.48"/>'],
  ['hypostasie','Hypoesthésie','#3a3d46','<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><path d="M12 9.5a2.5 2.5 0 1 0 2.5 2.5M4 20L20 4"/>'],
  ['pastop','Pas top top','#3d8fd0','<path d="M8 4c1.6 2.2 2.6 3.6 2.6 5a2.6 2.6 0 0 1-5.2 0c0-1.4 1-2.8 2.6-5zM16 10c1.6 2.2 2.6 3.6 2.6 5a2.6 2.6 0 0 1-5.2 0c0-1.4 1-2.8 2.6-5z"/>'],
  ['entrave','Entravé','#7a8090','<path d="M9.5 14.5l5-5M7.5 11.5l-2 2a3.5 3.5 0 0 0 5 5l2-2M16.5 12.5l2-2a3.5 3.5 0 0 0-5-5l-2 2"/>'],
  ['maladie','Maladie','#5e9c2a','<path d="M6.5 17a3 3 0 0 1 .6-5.9A4.5 4.5 0 0 1 15.6 9a3.4 3.4 0 0 1 2.6 6.4A2.6 2.6 0 0 1 16 17z"/><circle cx="18.5" cy="5" r=".9" fill="currentColor"/><circle cx="21" cy="8" r=".7" fill="currentColor"/>'],
  ['frenesie','Frénésie','#c0392b','<path d="M9 3.5v3a2.5 2.5 0 0 1-2.5 2.5h-3M15 3.5v3a2.5 2.5 0 0 0 2.5 2.5h3M9 20.5v-3A2.5 2.5 0 0 0 6.5 15h-3M15 20.5v-3a2.5 2.5 0 0 1 2.5-2.5h3"/>'],
  ['pompette','Pompette','#c2307e','<path d="M7 3h10l-1.6 7a3.4 3.4 0 0 1-6.8 0zM12 13.4V20M8.5 20h7M7.6 6.5h8.8"/>'],
  ['pinte','Pinté','#a0268f','<path d="M5.5 6h9.5v13.5H5.5zM15 9h2.4a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H15M5.5 9.5H15M8.5 6V4.5M12 6V4"/>'],
  ['eclate','Éclaté','#6d1f7a','<path d="M10 3h4v4l2 3v10.5H8V10l2-3zM8 14h8"/><path d="M4 6l2 1M3.5 10.5l2-.2M20 6l-2 1M20.5 10.5l-2-.2"/>'],
  ['crado','Crado','#6b5a2a','<path d="M5 7h14M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 10.5v6.5M14 10.5v6.5"/>'],
  ['terrifie','Terrifié','#d08a1c','<path d="M6.5 12.5c0 3.5 2.5 6 5.5 6s6-2.4 6-5.6c0-1.6-.8-2.7-2-3.2"/><path d="M6.5 12.5c0-2 .7-3.4 1.5-4.3a2.4 2.4 0 1 1 4.2-2.1"/><path d="M8.4 4.6l.7-1.4.8 1.2.8-1.2.7 1.4"/><path d="M12.2 6l2.1.8-2.1.7"/><circle cx="10" cy="6.5" r=".6" fill="currentColor"/><path d="M9.5 12.8c1.6 1.7 4.2 1.7 5.6 0M10 18.5v2.6M14 18.5v2.6M9 21.1h2M13 21.1h2"/>'],
  ['piteux','Piteux','#7a3fa8','<path d="M4 8.5l5-1.3M20 8.5l-5-1.3"/><ellipse cx="8" cy="12.5" rx="2.6" ry="2.2"/><ellipse cx="16" cy="12.5" rx="2.6" ry="2.2"/><circle cx="8" cy="13.8" r="1" fill="currentColor"/><circle cx="16" cy="13.8" r="1" fill="currentColor"/><path d="M9 19.5c1.8-1 4.2-1 6 0"/>'],
  ['encombre','Encombré','#8a6a3a','<path d="M4 7.5l8-4 8 4v9l-8 4-8-4z"/><path d="M4 7.5l8 4 8-4M12 11.5v9M8 5.5l8 4"/>'],
  ['trempe','Trempé','#2f7fc4','<path d="M7 14a3.5 3.5 0 0 1-.4-7A5 5 0 0 1 16 5.7a3.6 3.6 0 0 1 1 7.1z"/><path d="M8.5 17l-1 2.6M12.5 17l-1 2.6M16.5 17l-1 2.6"/>'],
  ['fracture','Fracture','#5a4636','<path d="M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5z"/>']
];
const ST_DRUNK=['pompette','pinte','eclate'];
/* états effectifs : ceux posés par le MJ + ceux qui découlent de la fiche du joueur */
function effSt(t){ if(!ALIVE(t)) return []; const a=new Set(t.st||[]); (t.ast||[]).forEach(k=>a.add(k)); return [...a]; }
function stClasses(t){ return effSt(t).map(k=>' st-'+k).join(''); }
const rnd=seed=>{ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let x=Math.imul(a^a>>>15,1|a); x^=x+Math.imul(x^x>>>7,61|x); return ((x^x>>>14)>>>0)/4294967296; }; };
function stHTML(t){ const L=effSt(t); if(!L.length) return ''; const r=rnd(hashStr(t.id)); let h='';
  const on=k=>L.includes(k);
  if(on('brulure')){ h+='<div class="fx fx-feu">'; [[6,58,30,0],[60,54,40,.25],[66,22,22,.5],[16,30,18,.7]].forEach(([x,y,z,t])=>{ h+=`<i class="big" style="left:${x}px;top:${y}px;font-size:${z}px;--t:-${t}s">🔥</i>`; });
    for(let i=0;i<8;i++){ const x=8+r()*56, y=20+r()*44; h+=`<i class="sm" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--x:${(-10+r()*20).toFixed(0)}px;--d:${(1.1+r()*1).toFixed(2)}s;--t:-${(r()*2).toFixed(2)}s;font-size:${(10+r()*8).toFixed(0)}px">🔥</i>`; } h+='</div>'; }
  if(on('saignement')){ h+='<div class="fx fx-sang">'; for(let i=0;i<4;i++){ const x=14+r()*44, y=6+r()*22; h+=`<i style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--y:${(52-y+r()*8).toFixed(0)}px;--d:${(2.4+r()*1.4).toFixed(2)}s;--t:-${(i*.8+r()*.4).toFixed(2)}s;font-size:${(14+r()*8).toFixed(0)}px">🩸</i>`; } h+='</div>'; }
  if(on('etourdi')){ h+='<div class="fx fx-bougies">'; for(let i=0;i<6;i++) h+=`<i class="${i%2?'star':''}" style="--t:-${(i*3/6).toFixed(2)}s">${i%2?'⭐':'🕯️'}</i>`; h+='</div>'; }
  if(on('hypostasie')){ h+='<div class="fx fx-brume">'; [[-2,40,30,1.5,0],[74,50,30,2.5,0],[30,72,34,3.5,0],[14,46,50,0,1],[40,48,56,1,1],[26,62,60,2,1],[58,38,44,3,1],[36,32,40,.5,1],[56,64,46,1.7,1]].forEach(([x,y,z,t,d])=>{ h+=`<i class="${d?'d':'g'}" style="left:${x}px;top:${y}px;width:${z}px;height:${z*.8}px;--t:-${t}s"></i>`; }); h+='</div>'; }
  if(on('pastop')){ h+='<div class="fx fx-sang fx-eau">'; for(let i=0;i<4;i++){ const x=14+r()*44, y=6+r()*22; h+=`<i style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--y:${(52-y+r()*8).toFixed(0)}px;--d:${(2.4+r()*1.4).toFixed(2)}s;--t:-${(i*.8+r()*.4).toFixed(2)}s;font-size:${(13+r()*7).toFixed(0)}px">💧</i>`; }
    h+='</div>'; }
  if(on('entrave')){ const chain=(x1,y1,x2,y2)=>{ const n=9, dx=(x2-x1)/n, dy=(y2-y1)/n, ang=Math.atan2(dy,dx)*180/Math.PI; let g='';
      for(let i=0;i<=n;i++){ const cx=x1+dx*i, cy=y1+dy*i; g+=i%2?`<rect x="${(cx-5.5).toFixed(1)}" y="${(cy-1.6).toFixed(1)}" width="11" height="3.2" rx="1.6" transform="rotate(${ang.toFixed(0)} ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="#8b919e" stroke="#2e3138" stroke-width="1"/>`
        :`<rect x="${(cx-6).toFixed(1)}" y="${(cy-3.8).toFixed(1)}" width="12" height="7.6" rx="3.8" transform="rotate(${ang.toFixed(0)} ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="none" stroke="#2e3138" stroke-width="3.4"/><rect x="${(cx-6).toFixed(1)}" y="${(cy-3.8).toFixed(1)}" width="12" height="7.6" rx="3.8" transform="rotate(${ang.toFixed(0)} ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="none" stroke="#b9bec9" stroke-width="1.6"/>`; } return g; };
    h+=`<div class="fx fx-chaine"><svg viewBox="0 0 100 100"><g>${chain(2,30,98,64)}</g><g>${chain(4,70,96,24)}</g></svg></div>`; }
  if(on('maladie')){ h+='<div class="fx fx-malad">'; for(let i=0;i<6;i++){ const side=i%2?1:-1, x=36+side*(14+r()*14), y=56+r()*12; h+=`<i class="p" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--x:${(side*(34+r()*30)).toFixed(0)}px;--y:${(-6+r()*24).toFixed(0)}px;--d:${(1.8+r()*1.4).toFixed(2)}s;--t:-${(r()*2.5).toFixed(2)}s"></i>`; }
    h+='</div>'; }   /* malade : pas de mouches (elles sont pour « crado ») */
  if(on('frenesie')){ h+='<div class="fx fx-colere">'; [[18,16,22,0],[56,32,26,.3],[50,60,20,.55],[14,52,14,.15]].forEach(([x,y,z,t])=>{ h+=`<i style="left:${x}px;top:${y}px;font-size:${z}px;--t:-${t}s">💢</i>`; });
    h+=`<i class="out puff" style="--a:${(r()*360).toFixed(0)}deg;--o:0deg;--dist:64px;font-size:21px">💨</i>`; h+='</div>'; }
  if(on('crado')){ h+='<div class="fx fx-malad fx-crado"><i class="tach"></i>'; const F=()=>((r()<.5?-1:1)*(30+r()*20)).toFixed(0)+'px'; h+='<span class="flies">'; for(let i=0;i<5;i++) h+=`<b style="--x1:${F()};--y1:${F()};--x2:${F()};--y2:${F()};--x3:${F()};--y3:${F()};--x4:${F()};--y4:${F()};--d:${(.9+r()*1.2).toFixed(2)}s;--t:-${(r()*2).toFixed(2)}s"></b>`; h+='</span></div>'; }
  if(on('piteux')) h+='<div class="fx fx-piteux"></div>';
  if(on('fracture')) h+='<div class="fx fx-fract"><svg viewBox="0 0 72 72"><path d="M34 -2L36 14 30 24 40 36 34 48 40 60 36 74" stroke="#14151a" stroke-width="2.6"/><path d="M35 -2L37 14 31 24 41 36 35 48 41 60 37 74" stroke="rgba(255,255,255,.8)" stroke-width=".9"/><path d="M40 36l14-6 8 3M34 48l-14 6-7-2M30 24l-12-4" stroke="#14151a" stroke-width="1.5"/></svg></div>';
  return h; }
/* fractures par zone (cumulables : deux bras = DEX ÷ 2 ÷ 2) */
const FRAC_STAT={'Tête':'PER','Bras G':'DEX','Bras D':'DEX','Corps':'RES','Jambe G':'FOR','Jambe D':'FOR'}, FRAC_Z=['Tête','Bras G','Corps','Bras D','Jambe G','Jambe D'];
let FRACFLY=null;
function fracPos(){ const f=document.querySelector('#card .fracfly'); if(!f) return; const r=$('card').getBoundingClientRect(); f.classList.toggle('lft',r.right+200>innerWidth); }
const fracOf=t=>t.type==='player'?((t.frac)||[]):(t.frac||[]);
function effStat(t,s){ const b=(t.stats&&t.stats[s])||0; if(t.type==='player') return b; const n=(t.frac||[]).filter(z=>FRAC_STAT[z]===s).length; let v=n?Math.ceil(b/2**n):b; if(s==='DEX'){ const E=t.st||[]; if(E.includes('trempe')) v--; if(E.includes('encombre')) v--; } return Math.max(0,v); }   /* trempé : DEX −1 ; encombré : DEX −1 (le MJ ajuste) */
function fracHTML(t){ const F=fracOf(t); return `<div class="fracfly"><span class="cap">Fractures</span><div class="fz">${FRAC_Z.map(z=>`<button type="button" data-frac="${z}" class="${F.includes(z)?'on':''}" title="${z} : ${FRAC_STAT[z]} ÷ 2">${z.replace(' ','<br>')}</button>`).join('')}</div></div>`; }
function toggleFrac(t,z){ const on=!fracOf(t).includes(z);
  if(t.type==='player'&&t.owner){ if(PL.get(t.owner)&&PL.get(t.owner).online){ netTo(t.owner,{t:'frac',zone:z,on}); t.frac=on?[...fracOf(t),z]:fracOf(t).filter(x=>x!==z); renderCard(); toast(on?`Fracture ${z} envoyée sur sa fiche`:`Fracture ${z} soignée sur sa fiche`); } else toast('Joueur hors ligne : la fiche ne peut pas être modifiée',true); return; }
  t.frac=on?[...(t.frac||[]),z]:(t.frac||[]).filter(x=>x!==z); t.st=(t.st||[]).filter(k=>k!=='fracture'); if(t.frac.length) t.st.push('fracture');
  tokenEl(t); renderCard(); markDirty(); sync(); }
