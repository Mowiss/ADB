let myDrag=null;
function up(m){ try{ parent.postMessage({__adbUp:1,m},'*'); }catch(e){} }
let VEHME=null, PURSE=null;
function shopDlg(id){ const t=tok(id); if(!t||!t.shop){ const o=$('shopdlg'); if(o) o.remove(); return; } let w=$('shopdlg'); if(!w){ w=document.createElement('div'); w.id='shopdlg'; w.className='shopdlg'; document.body.appendChild(w); w.addEventListener('pointerdown',e=>{ if(e.target===w) w.remove(); }); } w.dataset.id=id;
  const L=t.shop.stock||[];
  w.innerHTML=`<div><header>${t.img?`<img class="shlogo" src="${esc(t.img)}" alt="">`:IB('shop',1.7)}<b>${esc(t.name||'Vendeur')}</b><button type="button" class="ib" id="shop-x" title="Fermer">${IB('x',2)}</button></header>
    <div class="sl">${L.length?L.map(x=>`<div class="si"><span class="f">${faceHTML(x.veh?{type:'prop',ico:'car'}:{type:'prop',ico:'o_'+(x.g||'misc'),img:x.img||null},'sm')}</span><div><b${x.rar!=null?` style="color:${rarCol(x.rar)}"`:''}>${esc(x.name)}${x.qty>1?` ×${x.qty}`:''}</b>${x.desc?`<small>${esc(x.desc)}</small>`:''}</div><div class="buy"><span class="pr">${x.price.toLocaleString('fr-FR')} ₿${x.perPC?' / PC':''}</span><button type="button" data-k="${x.k}" ${PURSE!=null&&PURSE<x.price?'disabled title="Pas assez de Bastos"':''}>Acheter</button></div></div>`).join(''):'<div class="empty">Plus rien à vendre.</div>'}</div></div>`;
  $('shop-x').onclick=()=>w.remove();
  w.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ const x=L.find(y=>y.k===b.dataset.k); if(!x) return; if(window.DGTEST){ toast(`Démo : ${x.name} — achat simulé, rien n'est débité ni ajouté au sac`); return; } b.disabled=true; up({t:'buy',sid:t.id,k:x.k,price:x.price,name:x.name,w:x.w||0,perPC:x.perPC?1:0}); setTimeout(()=>{ b.disabled=false; },1500); }); }
function vehBtnPaint(){ const b=$('vehbtn'); if(!b||!NETVIEW) return; const has=!VEH_OFF&&VEHME&&VEHME.has; b.hidden=!has; if(!has) return; if(!b.firstChild){ b.innerHTML=IB('carv',1.7); b.onclick=()=>up({t:'veh'}); }
  const on=S.tokens.some(x=>x.kind==='vehicle'&&x.owner===ME); b.classList.toggle('on',on); b.title=on?`Renvoyer ${VEHME.name}`:`Invoquer ${VEHME.name}`; }
function bindMine(){}

/* =========================================================
   OUVERTURE : logo, puis l'interface se trace et les bandes ferment
   ========================================================= */
let traceAnims=[];
function playTrace(){
  document.documentElement.classList.remove('booting');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
  const catcher=document.createElement('div'); catcher.id='tracecatch'; document.body.appendChild(catcher);
  const A=(el,kf,opt)=>{ const a=el.animate(kf,Object.assign({fill:'backwards',easing:'ease-in-out'},opt)); traceAnims.push(a); return a; };
  const vis=el=>el.getClientRects().length>0, qa=s=>[...document.querySelectorAll(s)].filter(vis);
  const fade=(el,t,d=380)=>A(el,[{opacity:0},{opacity:1}],{delay:t*1000,duration:d,easing:'ease-out'});
  const wipe=(el,t,d)=>A(el,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{delay:t*1000,duration:d*1000});
  A(document.querySelector('.appbar'),[{borderBottomColor:'transparent'},{borderBottomColor:'var(--rule)'}],{duration:600});
  qa('.brand, .scenenav, .tools').forEach((el,i)=>fade(el,.05+i*.12));
  qa('.rail > *').forEach((el,i)=>fade(el,.3+i*.05));
  qa('.vtab').forEach((el,i)=>fade(el,.5+i*.08));
  fade($('grid'),.6,900);
  qa('.ttl').forEach(svg=>[...svg.querySelectorAll('tspan')].forEach((sp,i)=>A(sp,[{strokeOpacity:1,strokeDasharray:'240 240',strokeDashoffset:240,fillOpacity:0},{strokeOpacity:1,strokeDasharray:'240 240',strokeDashoffset:0,fillOpacity:0,offset:.72},{strokeOpacity:0,strokeDasharray:'240 240',strokeDashoffset:0,fillOpacity:1}],{delay:(.7+i*.065)*1000,duration:480,easing:'ease-out'})));
  qa('.bottom .mini').forEach((el,i)=>fade(el,1.2+i*.1));
  qa('.band').forEach((b,i)=>wipe(b,1.3+i*.07,.7));
  qa('.tk').forEach((el,i)=>A(el,[{opacity:0,scale:.4},{opacity:1,scale:1}],{delay:(2.0+Math.min(i,24)*.06)*1000,duration:420,easing:'cubic-bezier(.3,1.5,.5,1)'}));
  qa('.tr').forEach((el,i)=>A(el,[{opacity:0,scale:.4},{opacity:1,scale:1}],{delay:(2.2+i*.06)*1000,duration:380,easing:'cubic-bezier(.3,1.5,.5,1)'}));
  qa('#draw path').forEach(p=>{ let L=200; try{ L=Math.ceil(p.getTotalLength())+2; }catch(e){} A(p,[{strokeDasharray:`${L} ${L}`,strokeDashoffset:L},{strokeDasharray:`${L} ${L}`,strokeDashoffset:0}],{delay:2000,duration:900}); });
  const end=Math.max(0,...traceAnims.map(a=>{ const t=a.effect.getTiming(); return t.delay+t.duration; }));
  return new Promise(res=>{ const fin=()=>{ traceAnims.forEach(a=>a.finish()); catcher.remove(); res(); }; catcher.onclick=fin; setTimeout(()=>{ catcher.remove(); res(); },end+50); });
}

const Logo={play:()=>Promise.resolve()}; /* logo joué par l'accueil */

async function runOpening(){
  const sp=$('splash');
  if(true||isPlayer||matchMedia('(prefers-reduced-motion: reduce)').matches){ sp.hidden=true;   /* l'ancien écran d'accueil animé n'est plus joué : le logo de la table le remplace */ document.documentElement.classList.remove('booting'); return; }
  await Logo.play(); sp.classList.add('out'); setTimeout(()=>{ sp.hidden=true; },650);
  await playTrace();
}

/* Écran toujours allumé (Wake Lock) : réglage commun Aventurier / Maître du destin */
const WAKE={lock:null};
const wakeOn=()=>{ try{ return localStorage.getItem('aldebaran.veille')==='1'; }catch(e){ return false; } };
const wakeOk=()=>'wakeLock' in navigator&&!window.__ADB_SHEET_VIEW&&!window.__ADB_NET_VIEW;
async function wakeApply(){ if(!wakeOk()) return; try{
  if(wakeOn()&&document.visibilityState==='visible'){ if(!WAKE.lock){ WAKE.lock=await navigator.wakeLock.request('screen'); WAKE.lock.addEventListener('release',()=>{ WAKE.lock=null; }); } }
  else if(WAKE.lock){ await WAKE.lock.release(); WAKE.lock=null; } }catch(e){ WAKE.lock=null; } }
document.addEventListener('visibilitychange',wakeApply); wakeApply();
function wakeBind(){ const i=document.getElementById('p-wake'); if(!i) return; i.checked=wakeOn(); i.disabled=!('wakeLock' in navigator);
  i.onchange=()=>{ try{ localStorage.setItem('aldebaran.veille',i.checked?'1':'0'); }catch(e){} wakeApply(); }; }

/* Démarrage */
try{ const p=JSON.parse(ls.get(LS_PREF)||'null'); if(p) prefs=Object.assign(prefs,p); }catch(e){}
essApply();
wire();
if(isPlayer){
  document.title='Aldebaran — Vue joueur';
  renderAllBoard(); fitBoard();
  window.addEventListener('resize',()=>{ if(NETVIEW) followMe(); else if(lastView) setPlayerView(lastView); });
  if(NETVIEW){ $('pwait').classList.add('gone'); V.z=.32; followMe(); window.addEventListener('message',e=>{ if(e.data&&e.data.__adb) receive(e.data.m); }); up({t:'ready'});
    /* petit message : bouton rond en bas à droite */
    const cb=$('chatbtn'), cp=$('chatpop'), ci=$('chat-in'); cb.hidden=false; cb.innerHTML=IB('chat',1.7); $('chat-go').innerHTML=IB('send',1.9);
    const say=()=>{ const t=ci.value.trim(); if(!t) return; up({t:'say',text:t}); ci.value=''; cp.hidden=true; ac.hidden=true; ci.blur(); };
    const ac=document.createElement('div'); ac.className='chatac'; ac.hidden=true; document.body.appendChild(ac); let acL=[], acI=0;
    const acHide=()=>{ ac.hidden=true; acL=[]; };
    const acPick=n=>{ ci.value='@'+n.replace(/\s+/g,'_')+' '+ci.value.replace(/^@\S*\s?/,''); acHide(); ci.focus(); };
    const acShow=()=>{ const m=ci.value.match(/^@(\S*)$/); if(!m||cp.hidden){ acHide(); return; } const k=normTxt(m[1].replace(/_/g,' '));
      const names=['MJ',...new Set(S.tokens.filter(t=>t.type==='player'&&t.owner&&t.owner!==ME&&t.name).map(t=>t.name))];
      acL=names.filter(n=>!k||normTxt(n).startsWith(k)||normTxt(n).split(/\s+/).some(w=>w.startsWith(k))); acI=Math.min(acI,Math.max(0,acL.length-1));
      if(!acL.length){ acHide(); return; } ac.innerHTML=acL.map((n,j)=>`<button type="button" data-j="${j}" class="${j===acI?'on':''}${n==='MJ'?' mj':''}">${n==='MJ'?'Maître du destin (MJ)':esc(n)}</button>`).join(''); ac.hidden=false;
        { const r=cp.getBoundingClientRect(), h=ac.offsetHeight, below=r.bottom+6+h<=innerHeight-8; Object.assign(ac.style,{left:r.left+'px',right:'auto',width:r.width+'px',top:(below?r.bottom+6:Math.max(8,r.top-6-h))+'px',bottom:'auto'}); } };   /* juste sous le champ (au-dessus s'il n'y a pas la place) */
    ac.addEventListener('pointerdown',e=>{ const b=e.target.closest('[data-j]'); if(!b) return; e.preventDefault(); acPick(acL[+b.dataset.j]); });
    ci.addEventListener('input',()=>{ acI=0; acShow(); });
    ci.addEventListener('keydown',e=>{ if(ac.hidden||!acL.length) return;
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); e.stopImmediatePropagation(); acI=(acI+(e.key==='ArrowDown'?1:-1)+acL.length)%acL.length; acShow(); }
      else if(e.key==='Enter'||e.key==='Tab'){ e.preventDefault(); e.stopImmediatePropagation(); acPick(acL[acI]); }
      else if(e.key==='Escape'){ e.stopImmediatePropagation(); acHide(); } },true);
    cb.onclick=()=>{ cp.hidden=!cp.hidden; if(cp.hidden){ acHide(); ci.blur(); } else setTimeout(()=>ci.focus(),30); };
    ci.addEventListener('blur',()=>setTimeout(()=>{ if(document.activeElement!==ci&&!cp.contains(document.activeElement)){ cp.hidden=true; acHide(); } },180));   /* clavier refermé : le champ disparaît */
    $('chat-go').addEventListener('pointerdown',e=>e.preventDefault());
    if(NETVIEW){ const PT=new Map(); let d0=0, z0=1; const is2d=()=>document.documentElement.classList.contains('fps2d');   /* joueur en 2D : pincer ou molette pour zoomer, toujours autour de lui */
    document.addEventListener('touchstart',e=>{ if(!is2d()) return; for(const t of e.changedTouches) PT.set(t.identifier,t); if(PT.size===2){ const [a,b]=[...PT.values()]; d0=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY); z0=V.z; } },{passive:true,capture:true});
    document.addEventListener('touchmove',e=>{ if(!is2d()) return; for(const t of e.changedTouches) if(PT.has(t.identifier)) PT.set(t.identifier,t); if(PT.size===2&&d0){ e.preventDefault(); const [a,b]=[...PT.values()], d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY); V.z=clamp(z0*d/d0,.25,3); applyView(); drawDgLater(); } },{passive:false,capture:true});
    const tend=e=>{ for(const t of e.changedTouches) PT.delete(t.identifier); if(PT.size<2) d0=0; }; document.addEventListener('touchend',tend,true); document.addEventListener('touchcancel',tend,true);
    board.addEventListener('wheel',e=>{ if(!is2d()) return; e.preventDefault(); V.z=clamp(V.z*Math.exp(-e.deltaY*.0015),.25,3); applyView(); drawDgLater(); },{passive:false}); }
    new MutationObserver(()=>document.documentElement.classList.toggle('chatopen',!cp.hidden)).observe(cp,{attributes:true,attributeFilter:['hidden']});
    window.chatKbClosed=()=>{ if(!cp.hidden){ cp.hidden=true; acHide(); ci.blur(); } };   /* appelé par la fiche quand le clavier se referme */
    { const vb=$('viewbtn'); const paint=()=>{ const d2=typeof fpsV2d==='function'&&fpsV2d(); vb.textContent=d2?'3D':'2D'; vb.title=d2?'Passer en vue 3D':'Passer en vue 2D (plan)'; }; vb.hidden=false; paint();
      vb.onclick=()=>{ const d2=!fpsV2d(); try{ localStorage.setItem('adb-v2d',d2?'1':'0'); }catch(e){} paint(); if(typeof fpsSync==='function') fpsSync(); if(!d2&&typeof fpsLater==='function') fpsLater(); }; }
    $('chat-go').onclick=say; ci.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); say(); } else if(e.key==='Escape') cp.hidden=true; });
    /* le joueur ne déplace pas son jeton : il montre avec son pointeur */
    let pd=false, raf=0, last=null, pdAt=null;
    const ptr=(e,end)=>{ let w; if(document.documentElement.classList.contains('fpsmode')){ w=fpsWorldAt(e.clientX,e.clientY); if(!w){ if(end&&last) up({t:'ptr',x:last.x,y:last.y,end:1}); return; } } else w=toWorld(e.clientX,e.clientY); const [x,y]=w; last={x:Math.round(x),y:Math.round(y)};
      showPtr({pid:ME||'moi',name:'Vous',color:pcol(ME||'moi'),x:last.x,y:last.y,end});
      if(end){ up({t:'ptr',x:last.x,y:last.y,end:1}); return; } if(!raf) raf=requestAnimationFrame(()=>{ raf=0; up({t:'ptr',x:last.x,y:last.y}); }); };
    /* zoom : molette, ou pincer à deux doigts — la vue reste centrée sur son jeton */
    const PZ=[.06,2.5], touches=new Map(); let pinch=null;
    const pdist=()=>{ const a=[...touches.values()]; return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1; };
    board.addEventListener('pointerdown',e=>{ const fm=document.documentElement.classList.contains('fpsmode'); if(fm&&(e.target.closest('.fps-joy')||(pd&&FPS.dragPid!=null&&e.pointerId!==FPS.dragPid))) return;   /* vue 3D : un doigt tourne, l'autre est sur le joystick */
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(touches.size===2&&!fm){ if(pd){ pd=false; ptr(e,true); } pinch={d:pdist(),z:V.z}; return; }
      const oa=$('openask'); if(oa&&!oa.hidden&&!e.target.closest('#openask')) oa.hidden=true;
      if(e.target.closest('#openask')) return;
      /* un appui sur un bouton (croix de déplacement, véhicule, parler…) n'est jamais un pointage */
      if(e.target.closest('button,input,textarea,select,.fps-pad,.fps-joy,.fps-x,.chatpop')) return;
      pd=true; pdAt={x:e.clientX,y:e.clientY}; try{ board.setPointerCapture(e.pointerId); }catch(err){} if(document.documentElement.classList.contains('fpsmode')){ FPS.dragX=e.clientX; FPS.dragPid=e.pointerId; return; } ptr(e); });
    board.addEventListener('pointermove',e=>{ if(touches.has(e.pointerId)) touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pinch&&touches.size>=2){ V.z=clamp(pinch.z*pdist()/pinch.d,PZ[0],PZ[1]); followMe(); return; } if(pd){ if(document.documentElement.classList.contains('fpsmode')){ if(e.pointerId===FPS.dragPid) fpsDragTurn(e.clientX); return; } ptr(e); } });
    const endp=e=>{ touches.delete(e.pointerId); if(touches.size<2) pinch=null; if(!pd) return; if(document.documentElement.classList.contains('fpsmode')&&FPS.dragPid!=null&&e.pointerId!==FPS.dragPid) return; pd=false; FPS.dragPid=null;
      if(document.documentElement.classList.contains('fpsmode')){ FPS.dragX=null; if(e.type==='pointerup'&&pdAt){ if(Math.hypot(e.clientX-pdAt.x,e.clientY-pdAt.y)<8){ ptr(e); ptr(e,true); } fpsRelease(e,pdAt); } pdAt=null; return; }
      ptr(e,true);
      if(e.type==='pointerup'&&pdAt&&Math.hypot(e.clientX-pdAt.x,e.clientY-pdAt.y)<8){ const [wx,wy]=toWorld(e.clientX,e.clientY), h=S.tokens.filter(t=>(t.box||t.item||t.shop)&&Math.hypot(t.x-wx,t.y-wy)<36*(t.s||1)+6).sort((a,b)=>Math.hypot(a.x-wx,a.y-wy)-Math.hypot(b.x-wx,b.y-wy))[0]; if(!atkTapWorld(wx,wy)&&h) openAsk(h.id); } pdAt=null; }; board.addEventListener('pointerup',endp); board.addEventListener('pointercancel',endp);
    board.addEventListener('wheel',e=>{ e.preventDefault(); V.z=clamp(V.z*(e.deltaY>0?1/1.12:1.12),PZ[0],PZ[1]); followMe(); },{passive:false}); }
  else { try{ const m=JSON.parse(ls.get(LS_SYNC)||'null'); if(m&&m.t==='state') receive(m); }catch(e){}
    const hello={t:'hello',from:'player'}; if(bc) bc.postMessage(hello); try{ localStorage.setItem(LS_SYNC+'.hello',Date.now()+''); }catch(e){} }
} else {
  let lsAt='', lsTxt=ls.get(LS_TABLE)||'', lsRef=lsTxt.indexOf('"idb:')>=0; IMG_BOOT=lsRef; if(lsRef){ document.documentElement.classList.add('hbwait'); setTimeout(()=>document.documentElement.classList.remove('hbwait'),5000); }   /* la partie se recharge : on attend le bon décor avant de l'afficher */ try{ const o=JSON.parse(lsRef?'null':(lsTxt||'null')); if(o&&o.table){ S=Object.assign(blankTable(),o.table); lsAt=o.savedAt||''; deDupDecos(); } }catch(e){}
  if(lsRef) imgUnpack(lsTxt).then(({txt,miss})=>{ IMG_BOOT=false; setTimeout(()=>document.documentElement.classList.remove('hbwait'),400); try{ const o=JSON.parse(txt); if(o&&o.table&&(o.savedAt||'')>=lsAt){ S=Object.assign(blankTable(),o.table); lsAt=o.savedAt||''; deDupDecos(); lastBody=JSON.stringify(S); renderAll(); setTimeout(()=>document.documentElement.classList.remove('hbwait'),60); if(S.view){ V={...S.view}; applyView(); } setTimeout(histInit,0); sync(); if(miss) toast(`${miss} image${miss>1?'s':''} introuvable${miss>1?'s':''} dans la base du navigateur`,true); } }catch(e){} });
  setTimeout(imgGC,20000);
  renderAll(); if(S.view){ V={...S.view}; applyView(); } else fitBoard(); setTimeout(histInit,0); lastBody=JSON.stringify(S);
  kv.get('table').then(t=>imgUnpack(t)).then(r=>{ const t=r&&r.txt; if(!t) return; try{ const o=JSON.parse(t); if(o&&o.table&&(o.savedAt||'')>lsAt){ S=Object.assign(blankTable(),o.table); deDupDecos(); lastBody=JSON.stringify(S); renderAll(); if(S.view){ V={...S.view}; applyView(); } setTimeout(histInit,0); sync(); } }catch(e){} });
  setupAutosave(); updateSaveState(); fileName=ls.get(LS_FILE)||null;
  kv.get('dir').then(h=>{ if(h&&h.kind==='directory'){ dirHandle=h; updateSaveState(); } });
  if(S.netOpen){ S.netOpen=false; setTimeout(openTable,1200); }   // la table se rouvre avec le même code
  if(window.__adbLaunch){ const L=window.__adbLaunch; window.__adbLaunch=null; setTimeout(()=>loadText(L.text,null,L.name),300); }
  window.addEventListener('storage',e=>{ if(e.key===LS_SYNC+'.hello') sync(); });
  window.addEventListener('resize',()=>{ placeCard(); sendView(); });
}
runOpening();
