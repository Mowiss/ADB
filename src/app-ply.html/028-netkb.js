function netKb(){ if(netKb.on) return; netKb.on=1; let last=0, foc=0, raf=0;   /* sans mesure fiable, le champ reste en haut de l'écran (CSS) */
  const VK=navigator.virtualKeyboard; if(VK){ try{ VK.overlaysContent=true; }catch(e){} }
  const vv=window.visualViewport;
  /* hauteur du clavier : API clavier ou fenêtre visible ; sans mesure, le champ se met en haut */
  const meas=()=>{ const f=NETP&&NETP.frame; if(!f) return 0; const r=f.getBoundingClientRect(); let kb=0;
    if(VK&&VK.boundingRect&&VK.boundingRect.height>0) kb=Math.max(kb,r.bottom-(innerHeight-VK.boundingRect.height));
    if(vv) kb=Math.max(kb,r.bottom-(vv.offsetTop+vv.height));
    return kb; };
  const set=kb=>{ const f=NETP&&NETP.frame; if(!f||!f.contentDocument) return; kb=Math.max(0,Math.round(kb)); if(Math.abs(kb-last)<2) return; const de=f.contentDocument.documentElement; de.style.setProperty('--kb',kb+'px'); de.classList.toggle('kbon',kb>40); if(last>40&&kb<20&&!foc&&f.contentWindow&&f.contentWindow.chatKbClosed) f.contentWindow.chatKbClosed(); last=kb; };
  const up=()=>set(meas());
  const watch=ms=>{ cancelAnimationFrame(raf); const t0=performance.now(); const loop=()=>{ up(); if(performance.now()-t0<ms) raf=requestAnimationFrame(loop); }; loop(); };
  if(VK) VK.addEventListener('geometrychange',()=>{ up(); });
  if(vv){ vv.addEventListener('resize',up); vv.addEventListener('scroll',up); }
  addEventListener('resize',up);
  /* le champ de discussion (dans le cadre de la table) prend ou perd le focus */
  const hook=()=>{ const f=NETP&&NETP.frame; let d; try{ d=f&&f.contentDocument; }catch(e){} if(!d||d.__kbh) return; d.__kbh=1;
    d.addEventListener('focusin',e=>{ if(!e.target.matches||!e.target.matches('input,textarea')) return; foc=1;
      watch(1200); });
    d.addEventListener('focusout',()=>{ foc=0; watch(700); setTimeout(()=>{ if(!foc) set(0); },450); }); };
  const t=setInterval(()=>{ if(!netKb.on) return clearInterval(t); hook(); },500); hook(); }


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

if(window.__adbLaunch){ const L=window.__adbLaunch; window.__adbLaunch=null; setTimeout(()=>loadText(L.text,L.name),300); }
runOpening();
