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


const Logo={play:()=>Promise.resolve()}; /* logo joué par l'accueil */

async function runOpening(){
  const sp=$('splash');
  { sp.hidden=true;   /* l'ancien écran d'accueil animé n'est plus joué : le logo de la table le remplace */ document.documentElement.classList.remove('booting'); return; }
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
  if(NETVIEW){ $('pwait').classList.add('gone'); V.z=.32;  window.addEventListener('message',e=>{ if(e.data&&e.data.__adb) receive(e.data.m); }); up({t:'ready'});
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
    new MutationObserver(()=>document.documentElement.classList.toggle('chatopen',!cp.hidden)).observe(cp,{attributes:true,attributeFilter:['hidden']});
    window.chatKbClosed=()=>{ if(!cp.hidden){ cp.hidden=true; acHide(); ci.blur(); } };   /* appelé par la fiche quand le clavier se referme */
    $('chat-go').onclick=say; ci.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); say(); } else if(e.key==='Escape') cp.hidden=true; });
  }
  else { try{ const m=JSON.parse(ls.get(LS_SYNC)||'null'); if(m&&m.t==='state') receive(m); }catch(e){}
    const hello={t:'hello',from:'player'}; if(bc) bc.postMessage(hello); try{ localStorage.setItem(LS_SYNC+'.hello',Date.now()+''); }catch(e){} }
} else {
  let lsAt='', lsTxt=ls.get(LS_TABLE)||'', lsRef=lsTxt.indexOf('"idb:')>=0; IMG_BOOT=lsRef; document.documentElement.classList.add('hbwait'); let bootN=lsRef?2:1; const bootDone=()=>{ if(--bootN<=0) setTimeout(()=>document.documentElement.classList.remove('hbwait'),120); }; setTimeout(()=>document.documentElement.classList.remove('hbwait'),5000);   /* au démarrage, la table reste cachée tant que la partie enregistrée (navigateur + base d'images) n'est pas relue : un seul décor, jamais de passage de l'un à l'autre */   /* la partie se recharge : on attend le bon décor avant de l'afficher */ try{ const o=JSON.parse(lsRef?'null':(lsTxt||'null')); if(o&&o.table){ S=Object.assign(blankTable(),o.table); lsAt=o.savedAt||''; deDupDecos(); } }catch(e){}
  if(lsRef) imgUnpack(lsTxt).then(({txt,miss})=>{ IMG_BOOT=false; try{ const o=JSON.parse(txt); if(o&&o.table&&(o.savedAt||'')>=lsAt){ S=Object.assign(blankTable(),o.table); lsAt=o.savedAt||''; deDupDecos(); lastBody=JSON.stringify(S); renderAll(); if(S.view){ V={...S.view}; applyView(); } setTimeout(histInit,0); sync(); if(miss) toast(`${miss} image${miss>1?'s':''} introuvable${miss>1?'s':''} dans la base du navigateur`,true); } }catch(e){} }).finally(bootDone);
  setTimeout(imgGC,20000);
  renderAll(); if(S.view){ V={...S.view}; applyView(); } else fitBoard(); setTimeout(histInit,0); lastBody=JSON.stringify(S);
  kv.get('table').then(t=>imgUnpack(t)).then(r=>{ const t=r&&r.txt; if(!t) return; try{ const o=JSON.parse(t); if(o&&o.table&&(o.savedAt||'')>lsAt){ S=Object.assign(blankTable(),o.table); deDupDecos(); lastBody=JSON.stringify(S); renderAll(); if(S.view){ V={...S.view}; applyView(); } setTimeout(histInit,0); sync(); } }catch(e){} }).catch(()=>{}).finally(bootDone);
  setupAutosave(); updateSaveState(); fileName=ls.get(LS_FILE)||null;
  kv.get('dir').then(h=>{ if(h&&h.kind==='directory'){ dirHandle=h; updateSaveState(); } });
  if(S.netOpen){ S.netOpen=false; setTimeout(openTable,1200); }   // la table se rouvre avec le même code
  if(window.__adbLaunch){ const L=window.__adbLaunch; window.__adbLaunch=null; setTimeout(()=>loadText(L.text,null,L.name),300); }
  if(window.__adbRegles){ window.__adbRegles=0; rgOnly(); }   /* livre de règles demandé depuis l'accueil : liseuse seule, sans l'interface MJ */
  window.addEventListener('storage',e=>{ if(e.key===LS_SYNC+'.hello') sync(); });
  window.addEventListener('resize',()=>{ placeCard(); sendView(); });
}
/* liseuse du livre de règles (ouverte depuis l'accueil) : seul le volet Règles est montré, plein écran, avec un retour à l'accueil */
function rgOnly(){ const H=document.documentElement, R=$('regles'); if(!R) return; H.classList.add('rgonly'); document.body.appendChild(R); R.classList.add('open');
  const hd=R.querySelector('header'); if(hd&&!$('rg-home')){ hd.insertAdjacentHTML('afterbegin','<button class="ib" type="button" id="rg-home" aria-label="Retour à l\'accueil"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>');
    $('rg-home').onclick=()=>{ try{ sessionStorage.setItem('aldebaran.maj','1'); }catch(e){} location.href=location.pathname.replace(/[^/]*$/,'')+'index.html'; }; }
  const st=document.createElement('style'); st.textContent=`html.rgonly body>*:not(#regles):not(script):not(style):not(svg){display:none!important}
html.rgonly #regles{position:fixed!important;inset:0!important;left:0!important;top:0!important;width:auto!important;max-width:none!important;height:auto!important;transform:none!important;z-index:50;border:0!important;border-radius:0!important;box-shadow:none!important;display:flex!important;flex-direction:column;padding-top:env(safe-area-inset-top,0px)}
html.rgonly #regles>header{max-width:920px;width:100%;margin:0 auto;box-sizing:border-box;padding:14px 18px 6px;gap:8px}
html.rgonly #rg-body{flex:1;overflow:auto;max-width:920px;width:100%;margin:0 auto;box-sizing:border-box;padding:0 18px 40px}
html.rgonly #rg-imp,html.rgonly #rg-print,html.rgonly #regles .rg-tr{display:none!important}html.rgonly #rg-home{margin-left:-6px}`; document.head.appendChild(st);
  try{ rgRender(); }catch(e){} }
runOpening();
