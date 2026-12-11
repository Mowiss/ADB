const IB=(p)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
$('b-settings').onclick=()=>{
  openDialog(`<h3>Paramètres</h3>
    <div class="subttl">Sauvegarde</div>
    <div class="savegrid">
      <button type="button" class="sv" id="b-new">${IB('<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M12 11v6M9 14h6"/>')}<span>Nouvelle fiche</span></button>
      <button type="button" class="sv" id="b-open">${IB('<path d="M3 7V5h6l2 2h8v3"/><path d="M3 7v12h15l3-9H6l-3 9"/>')}<span>Ouvrir un dossier…</span></button>
      <button type="button" class="sv" id="b-save">${IB('<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>')}<span>Enregistrer <kbd>Ctrl+S</kbd></span></button>
      <button type="button" class="sv" id="b-share">${IB(SHARE_I)}<span>Partager / Enregistrer dans Fichiers</span></button>
      <button type="button" class="sv" id="b-saveas">${IB('<path d="M13 21H5V3h11l3 3v5"/><path d="M8 3v5h7V3"/><path d="M15 20l5-5 2 2-5 5h-2z"/>')}<span>Enregistrer dans un dossier…</span></button>
    </div>
    <div class="mstate" id="savestate"><i></i><span></span></div><div class="mstate sub" id="dirstate"></div><div class="mstate sub" id="autostate"></div>
    <div class="kv">
    <label for="p-auto">Sauvegarde automatique</label><select class="line-in" id="p-auto">${[[0,'Désactivée'],[30,'Toutes les 30 s'],[60,'Toutes les minutes'],[120,'Toutes les 2 min'],[300,'Toutes les 5 min']].map(([v,l])=>`<option value="${v}" ${+prefs.autosave===v?'selected':''}>${l}</option>`).join('')}</select>
    </div><p class="meta" style="text-align:left">La sauvegarde automatique garde la fiche dans ce navigateur, et réécrit aussi la fiche et le catalogue dans le dossier choisi quand le navigateur le permet.</p>
    ${(C.fame||[]).length?`<div class="inst"><div><b>Succès</b><span>${C.fame.length} tableau${C.fame.length>1?'x':''} au mur Fame. Les points gagnés restent acquis.</span></div><button class="btn ghost" type="button" id="p-fameclr">Purger les succès</button></div>`:''}
    <div class="subttl">Table</div>
    <label class="switch"><input type="checkbox" id="p-pwake"${typeof pwOn==='function'&&pwOn()?' checked':''}${'wakeLock' in navigator?'':' disabled'}>Empêcher la mise en veille de l'écran pendant une partie</label>
    ${A11Y.html()}
    <div class="subttl">Avatar</div>
    <div class="inst avinst"><span class="avprev">${C.avatarImg&&C.avatarImg.f?`<img src="${C.avatarImg.f}" alt="">`:IB('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>')}</span><div>${AV_MODE==='scan'?'<b>Scan 3D</b><span>Tournez lentement la tête devant la caméra : votre visage devient un avatar 3D pixelisé, vu sous le bon angle depuis chaque place de la table. De dos, silhouette noire.</span>':'<b>Cabine photo</b><span>Votre portrait de face, détouré et pixelisé. De dos, on voit votre silhouette noire.</span>'}</div><button class="btn" type="button" id="p-avatar">${IB('<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.2"/>')}${AV_MODE==='scan'?'Lancer le scan':'Ouvrir la cabine'}</button></div>
    <div class="inst avinst camcard"><span class="avprev camprev">${IB('<path d="M3 7h12v10H3z"/><path d="M15 10.5l6-3.5v10l-6-3.5"/>')}</span><div><b>Webcam à la table</b><span>On vous voit en direct, fond détouré automatiquement. L'image est détourée sur cet appareil et envoyée en petites images au maître du destin, qui la renvoie aux joueurs.</span></div>
      <label class="switch"><input type="checkbox" id="p-cam"${CAMP.pref()?' checked':''}${navigator.mediaDevices?'':' disabled'}>Activer la webcam</label></div>
    <div class="subttl">Fiche</div>
    <div class="inst"><div><b>Mode triche</b><span>${atTable()?'À une table, c\'est le maître du destin qui vous redonne (ou non) le bouton + pour ajouter des objets.':'Une fois la dotation de départ terminée, le bouton + disparaît : les objets viennent du maître du destin. Le mode triche le réactive (catalogue et création d\'objets).'}</span></div><label class="switch"><input type="checkbox" id="p-cat"${(atTable()?CATOK:catPref())?' checked':''}${atTable()?' disabled':''}>Activé</label></div>
    <div class="inst"><div><b>Fiche imprimable</b><span>Une page A4 avec le personnage, la silhouette, l'inventaire et les améliorations. Choisissez « Enregistrer au format PDF » dans la fenêtre d'impression.</span></div><button class="btn" type="button" id="p-print">${IB('<path d="M7 8V3h10v5M7 17H4v-7h16v7h-3"/><path d="M7 14h10v7H7z"/>')}Imprimer / PDF</button></div>
    <div class="inst"><div><b>Application</b><span id="inst-msg">${installMsg()}</span></div><button class="btn" type="button" id="p-install" ${isStandalone()?'disabled':''}>${isStandalone()?'Installée':'Installer'}</button></div>
    <div class="actions" style="justify-content:space-between;align-items:center"><span class="meta" style="margin:0">Version ${APP_VER}</span><span style="display:flex;gap:8px"><button class="btn ghost" type="button" id="p-home" title="Revenir au choix Aventurier / Maître du destin">${IB('<path d="M3 11l9-7 9 7"/><path d="M5.5 9.5V20h13V9.5M10 20v-5.5h4V20"/>')}Accueil</button><button class="btn ghost" type="button" id="p-guide">${IB('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.8-2.5 2-2.5 4M12 17h.01"/>')}Guide</button><button class="btn ghost" type="button" data-close>Fermer</button></span></div>`);
  $('p-install').onclick=doInstall; $('p-avatar').onclick=()=>{ dlg.close(); avatarOpen(); }; if($('p-cam')) $('p-cam').onchange=e=>{ CAMP.setPref(e.target.checked); e.target.checked?camStart():camStop(); }; A11Y.wire(); dlgTabs('ply');
  if($('p-pwake')) $('p-pwake').onchange=e=>{ ls.set('aldebaran.joueur.veille',e.target.checked?'1':'0'); if(typeof pwApply==='function') pwApply(); try{ localStorage.setItem('aldebaran.veille','0'); if(typeof wakeApply==='function') wakeApply(); }catch(er){} };   /* l'ancienne option « veille » (onglet Sauvegarde) est fondue ici */
  if($('p-fameclr')) $('p-fameclr').onclick=famePurgeDlg;
  if($('p-cat')) $('p-cat').onchange=e=>{ try{ localStorage.setItem('aldebaran.joueur.cat',e.target.checked?'1':'0'); }catch(er){} toast(e.target.checked?'Mode triche : le bouton + est de retour':'Mode triche désactivé'); addBtnSync(); };
  $('b-new').onclick=newDialog; $('b-open').onclick=()=>{ dlg.close(); openFile(); }; $('b-save').onclick=()=>{ dlg.close(); save(); }; $('b-saveas').onclick=()=>{ dlg.close(); saveAs(); };
  $('b-share').onclick=()=>{ dlg.close(); shareSave(serialize(),fileBase()+'.adb',()=>{ Store.saveLocal(); dirty=false; lastSaved=new Date(); updateSaveState(); }); };
  $('p-guide').onclick=showGuide; wakeBind(); $('p-home').onclick=()=>{ Store.saveLocal(); location.href=location.pathname; }; $('p-print').onclick=()=>{ dlg.close(); setTimeout(printSheet,150); }; updateSaveState();
  $('p-auto').onchange=e=>{ prefs.autosave=+e.target.value; ls.set(LS_PREF,JSON.stringify(prefs)); setupAutosave(); updateSaveState(); };
};

/* ================= webcam à la table : détourage sur l'appareil (MediaPipe, hébergé dans res/lib/selfie), ~5 images/s envoyées au MJ ================= */
const CAMP={on:false,stream:null,video:null,seg:null,busy:false,tm:0,last:'',
  pref(){ try{ return localStorage.getItem('aldebaran.cam')==='1'; }catch(e){ return false; } },
  setPref(v){ try{ localStorage.setItem('aldebaran.cam',v?'1':'0'); }catch(e){} }};
function camLib(){ if(window.SelfieSegmentation) return Promise.resolve(); return new Promise((ok,ko)=>{ const s=document.createElement('script'); s.src='res/lib/selfie/selfie_segmentation.js'; s.onload=ok; s.onerror=ko; document.head.appendChild(s); }); }
async function camStart(){ if(CAMP.on) return; CAMP.on=true;
  try{ CAMP.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:480},height:{ideal:480},frameRate:{ideal:15}},audio:false}); }
  catch(e){ CAMP.on=false; CAMP.setPref(false); if($('p-cam')) $('p-cam').checked=false; toast('Webcam indisponible ou refusée',true); return; }
  const v=CAMP.video=document.createElement('video'); v.muted=true; v.playsInline=true; v.setAttribute('playsinline',''); v.style.cssText='position:fixed;width:2px;height:2px;opacity:0;pointer-events:none;left:0;top:0'; document.body.appendChild(v); v.srcObject=CAMP.stream; try{ await v.play(); }catch(e){}
  try{ await camLib(); }catch(e){ toast('Détourage indisponible (fichiers manquants)',true); camStop(); return; }
  if(!CAMP.seg){ CAMP.seg=new SelfieSegmentation({locateFile:f=>'res/lib/selfie/'+f}); CAMP.seg.setOptions({modelSelection:0,selfieMode:true}); CAMP.seg.onResults(camFrame); }
  toast('Webcam à la table : activée');
  const tick=async()=>{ if(!CAMP.on) return; CAMP.tm=setTimeout(tick,190); if(CAMP.busy||!CAMP.video||CAMP.video.readyState<2) return; CAMP.busy=true; try{ await CAMP.seg.send({image:CAMP.video}); }catch(e){} CAMP.busy=false; };
  tick(); }
function camStop(){ const was=CAMP.on; CAMP.on=false; clearTimeout(CAMP.tm); if(CAMP.stream) CAMP.stream.getTracks().forEach(k=>k.stop()); CAMP.stream=null; if(CAMP.video){ CAMP.video.remove(); CAMP.video=null; }
  if(was){ if((NETP.conn&&NETP.conn.open)) try{ NETP.conn.send({t:'cam',off:1}); }catch(e){} if(typeof tbToFrame==='function') tbToFrame({t:'cam',own:1,off:1}); } }
/* image détourée 96 px (cadrage buste) + corps prolongé en noir, comme les portraits */
function camFrame(r){ if(!CAMP.on) return; const im=r.image, mk=r.segmentationMask, w=im.width||im.videoWidth, h=im.height||im.videoHeight; if(!w||!h) return;
  const N=96, s=Math.min(w,h)*.92, sx=(w-s)/2, sy=Math.max(0,(h-s)*.35);
  const c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d'); g.imageSmoothingQuality='high';
  g.drawImage(mk,sx,sy,s,s,0,0,N,N); const D=g.getImageData(0,0,N,N), d=D.data; for(let i=0;i<d.length;i+=4){ const a=Math.max(d[i],d[i+3]===255?d[i]:d[i+3]); d[i+3]=a>110?255:0; } g.putImageData(D,0,0);   /* masque net : pixel art */
  g.globalCompositeOperation='source-in'; g.drawImage(im,sx,sy,s,s,0,0,N,N); g.globalCompositeOperation='source-over';
  const X=Math.round(N*.55), o=document.createElement('canvas'); o.width=N; o.height=N+X; const q=o.getContext('2d'); q.imageSmoothingEnabled=false;
  const sil=document.createElement('canvas'); sil.width=sil.height=N; const sg=sil.getContext('2d'); sg.drawImage(c,0,0); sg.globalCompositeOperation='source-in'; sg.fillStyle='#0d0d10'; sg.fillRect(0,0,N,N);
  [[1,0],[-1,0],[0,1],[0,-1]].forEach(([x,y])=>q.drawImage(sil,x,y)); q.drawImage(c,0,0);
  q.globalCompositeOperation='source-atop'; const dk=q.createLinearGradient(0,N*.5,0,N*.92); dk.addColorStop(0,'rgba(13,13,16,0)'); dk.addColorStop(1,'rgba(13,13,16,1)'); q.fillStyle=dk; q.fillRect(0,0,N,N);
  q.globalCompositeOperation='source-over'; q.drawImage(o,0,N-1,N,1,0,N,N,X); const fa=q.createLinearGradient(0,N+X*.2,0,N+X); fa.addColorStop(0,'rgba(0,0,0,1)'); fa.addColorStop(1,'rgba(0,0,0,0)'); q.globalCompositeOperation='destination-in'; q.fillStyle=fa; q.fillRect(0,0,N,N+X);
  let f=o.toDataURL('image/webp',.72); if(!/^data:image\/webp/.test(f)) f=o.toDataURL('image/png');
  if(typeof tbToFrame==='function') tbToFrame({t:'cam',own:1,f});
  if((NETP.conn&&NETP.conn.open)){ const dc=NETP.conn.dataChannel; if(!dc||dc.bufferedAmount<120000) try{ NETP.conn.send({t:'cam',f}); }catch(e){} }
  const pv=document.querySelector('.camprev'); if(pv){ let li=pv.querySelector('img.live'); if(!li){ pv.innerHTML='<img class="live" alt="">'; li=pv.querySelector('img.live'); } li.src=f; } }
/* avatar : 'scan' = scan 3D (res/scan/scan3d.html, 8 vues), 'photo' = cabine photo. Test : remettre 'photo' pour revenir en arrière. */
const AV_MODE='photo';   /* retour à la cabine photo (le scan 3D reste dans res/scan, désactivé) */
/* cabine photo (res/photo/cabine.html) : plein écran ; face et dos détourés, pixelisés, gardés dans la fiche */
function avatarOpen(){ if(document.getElementById('avov')) return; const ov=document.createElement('div'); ov.id='avov';
  ov.innerHTML=`<iframe src="${AV_MODE==='scan'?'res/scan/scan3d.html':'res/photo/cabine.html'}" title="${AV_MODE==='scan'?'Scan 3D':'Cabine photo'}" allow="camera"></iframe><button type="button" class="avx" aria-label="Fermer la cabine">${IB('<path d="M6 6l12 12M18 6L6 18"/>')}</button>`;
  document.body.appendChild(ov); const fr=ov.querySelector('iframe');
  const close=()=>{ removeEventListener('message',onMsg); removeEventListener('keydown',esc); ov.classList.add('out'); setTimeout(()=>ov.remove(),220); };
  const onMsg=e=>{ if(e.source!==fr.contentWindow) return; const ok=u=>/^data:image\/png;base64,/.test(u||'')&&u.length<120000;
    const s=(e.data||{}).__adbScan; if(s){ const v=Array.isArray(s.v)?s.v:[]; if(v.length!==8||!v.every(ok)) return toast('Scan incomplet',true); C.avatar3d={v}; C.avatarImg={f:v[0]}; delete C.avatar; markDirty(); toast('Avatar 3D enregistré dans la fiche'); close(); return; }
    const d=(e.data||{}).__adbPhoto; if(!d) return;
    if(!ok(d.f)) return; C.avatarImg={f:d.f}; delete C.avatar; delete C.avatar3d; markDirty(); toast('Portrait enregistré dans la fiche'); close(); };
  const esc=e=>{ if(e.key==='Escape') close(); }; addEventListener('message',onMsg); addEventListener('keydown',esc); ov.querySelector('.avx').onclick=close; }
/* purger des succès : choix des tableaux, puis trois confirmations. Les PE gagnés restent ; un succès purgé ne revient pas au renvoi du MJ */
function famePurgeDlg(){ const L=(C.fame||[]).slice().sort((a,b)=>b.at-a.at); if(!L.length) return; const SEL=new Set();
  const pick=()=>{ openDialog(`<h3>Purger les succès</h3><p class="meta" style="text-align:left;margin:0 0 8px">Choisissez les tableaux à retirer du mur.</p>
    <div class="fp-list">${L.map(f=>`<label class="fp-it"><input type="checkbox" data-fpi="${f.id}"${SEL.has(f.id)?' checked':''}><span><b>${esc(f.title)}</b><small>${new Date(f.at).toLocaleDateString('fr-FR')}${f.pe?` · PE🧠 ${f.pe}`:''}</small></span></label>`).join('')}</div>
    <div class="actions"><button class="btn ghost" type="button" id="fp-all">Tout cocher</button><span style="flex:1"></span><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn" type="button" id="fp-go" disabled>Purger</button></div>`);
    const upd=()=>{ $('fp-go').disabled=!SEL.size; $('fp-go').textContent=SEL.size?`Purger (${SEL.size})`:'Purger'; };
    $('dlg-body').querySelectorAll('[data-fpi]').forEach(c=>c.onchange=()=>{ const id=+c.dataset.fpi; c.checked?SEL.add(id):SEL.delete(id); upd(); });
    $('fp-all').onclick=()=>{ const all=SEL.size<L.length; L.forEach(f=>all?SEL.add(f.id):SEL.delete(f.id)); $('dlg-body').querySelectorAll('[data-fpi]').forEach(c=>c.checked=all); upd(); }; upd();
    $('fp-go').onclick=()=>step1(); };
  const n=()=>`${SEL.size} succès`;
  const step1=()=>{ openDialog(`<h3>Purger les succès</h3><p>Êtes-vous sûr ? ${n()} ser${SEL.size>1?'ont':'a'} retiré${SEL.size>1?'s':''} du mur.</p><div class="actions"><button class="btn ghost" type="button" id="fp-back">Annuler</button><button class="btn" type="button" id="fp-1">Oui</button></div>`); $('fp-back').onclick=pick; $('fp-1').onclick=step2; };
  const step2=()=>{ openDialog(`<h3>Purger les succès</h3><p>Êtes-vous vraiment sûr ? Il n'y aura pas de retour en arrière.</p><div class="actions"><button class="btn ghost" type="button" id="fp-back">Annuler</button><button class="btn" type="button" id="fp-2">Oui, vraiment</button></div>`); $('fp-back').onclick=pick; $('fp-2').onclick=step3; };
  const step3=()=>{ openDialog(`<h3>Purger les succès</h3><p>Tapez <b>JE SUIS SUR !</b> pour confirmer.</p><input class="line-in" id="fp-in" autocomplete="off" style="width:100%;font-weight:700;font-size:16px"><div class="actions"><button class="btn ghost" type="button" id="fp-back">Annuler</button><button class="btn" type="button" id="fp-3" disabled>Purger ${n()}</button></div>`);
    const ok=v=>v.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim().toUpperCase()==='JE SUIS SUR !';
    $('fp-in').oninput=e=>{ $('fp-3').disabled=!ok(e.target.value); }; $('fp-in').focus(); $('fp-back').onclick=pick;
    $('fp-3').onclick=()=>{ if(!ok($('fp-in').value)) return; C.fameGone=[...new Set([...(C.fameGone||[]),...SEL])].slice(-500); C.fame=(C.fame||[]).filter(f=>!SEL.has(f.id)); dlg.close(); renderAll(); markDirty(); toast(`${SEL.size} succès purgé${SEL.size>1?'s':''}`); }; };
  pick(); }
function showGuide(){ /* guide local, ouvert dans l'appli (pas de lien internet) */
  let ov=document.getElementById('guideov'); if(ov){ ov.remove(); }
  ov=document.createElement('div'); ov.id='guideov'; ov.innerHTML='<iframe src="guide.html#aventurier" title="Guide"></iframe><button type="button" class="gclose" aria-label="Fermer le guide"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
  document.body.appendChild(ov); ov.querySelector('.gclose').onclick=()=>ov.remove(); try{ typeof dlg!=='undefined'&&dlg.open&&dlg.close(); }catch(e){} }

/* Installation (PWA) : manifeste + service worker livrés à côté de la page */
let installEvt=window.__adbInstall||null;
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); installEvt=window.__adbInstall=e; const m=$('inst-msg'); if(m) m.textContent=installMsg(); });
window.addEventListener('appinstalled',()=>{ installEvt=null; toast('Aldebaran est installée'); });
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent);
function installMsg(){
  if(isStandalone()) return 'Vous utilisez déjà l\'application installée.';
  if(installEvt) return 'Ajoute Aldebaran à vos applications, avec son icône.';
  if(isIOS()) return 'Sur iPhone / iPad : bouton Partager, puis « Sur l\'écran d\'accueil ».';
  return 'Si rien ne se passe, utilisez « Installer » dans le menu du navigateur (Chrome, Edge).';
}
function installHelp(){ const ua=navigator.userAgent, m=$('inst-msg');
  const t=isStandalone()?'Vous utilisez déjà l\'application installée.'
   :isIOS()?'Sur iPhone / iPad (Safari) : bouton Partager, puis « Sur l\'écran d\'accueil ».'
   :/android/i.test(ua)?'Le navigateur ne propose pas l\'installation directe : menu ⋮ du navigateur, puis « Installer l\'application » ou « Ajouter à l\'écran d\'accueil ».'
   :/firefox/i.test(ua)?'Firefox n\'installe pas les applis web : ouvrez Aldebaran dans Chrome ou Edge pour l\'installer.'
   :'Le navigateur ne propose pas l\'installation directe : cliquez l\'icône d\'installation à droite de la barre d\'adresse, ou menu ⋮ › « Caster, enregistrer et partager » › « Installer la page en tant qu\'appli ». Si Aldebaran est déjà installée, ouvrez-la depuis vos applications.';
  if(m) m.textContent=t; else toast(t); }
async function doInstall(){ const ev=installEvt||window.__adbInstall;
  if(ev){ try{ await ev.prompt(); const r=await ev.userChoice; installEvt=window.__adbInstall=null; if(r&&r.outcome==='accepted'){ toast('Installation en cours…'); try{ dlg.close(); }catch(e){} } else installHelp(); return; }catch(e){ installEvt=window.__adbInstall=null; } }
  installHelp(); }
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){ navigator.serviceWorker.register('sw.js').catch(()=>{}); }

/* =========================================================
   OUVERTURE : logo, puis l'interface se trace, le dessin apparaît à l'encre, les bandes ferment
   ========================================================= */
let traceAnims=[];
function playTrace(){
  document.documentElement.classList.remove('booting');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
  traceAnims.forEach(a=>a.cancel()); traceAnims=[];
  const catcher=document.createElement('div'); catcher.id='tracecatch'; catcher.title='Cliquer pour passer'; document.body.appendChild(catcher);
  const A=(el,kf,opt)=>{ const a=el.animate(kf,Object.assign({fill:'backwards',easing:'ease-in-out'},opt)); traceAnims.push(a); return a; };
  const vis=el=>el.getClientRects().length>0;
  const len=el=>{ let L=60; try{L=el.getTotalLength()||60}catch(e){} return Math.ceil(L)+2; };
  const dash=(el,t,dur)=>{ const L=len(el); A(el,[{strokeDasharray:`${L} ${L}`,strokeDashoffset:L},{strokeDasharray:`${L} ${L}`,strokeDashoffset:0}],{delay:t*1000,duration:dur*1000}); };
  const write=(sp,t)=>A(sp,[{strokeOpacity:1,strokeDasharray:'240 240',strokeDashoffset:240,fillOpacity:0},{strokeOpacity:1,strokeDasharray:'240 240',strokeDashoffset:0,fillOpacity:0,offset:.72},{strokeOpacity:0,strokeDasharray:'240 240',strokeDashoffset:0,fillOpacity:1}],{delay:t*1000,duration:480,easing:'ease-out'});
  const wipe=(el,t,dur)=>A(el,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{delay:t*1000,duration:dur*1000});
  const fade=(el,t)=>A(el,[{opacity:0},{opacity:1}],{delay:t*1000,duration:380,easing:'ease-out'});
  const qa=s=>[...document.querySelectorAll(s)].filter(vis);

  qa('.ttl').forEach((svg,k)=>[...svg.querySelectorAll('tspan')].forEach((sp,i)=>write(sp,.05+Math.min(k,3)*.3+(k>=3?1.4:0)+i*.065)));
  qa('.panel .hr').forEach((h,i)=>wipe(h,.35+i*.3,.5));
  qa('#stats .dial').forEach((d,i)=>{ d.querySelectorAll('.ring').forEach(r=>dash(r,.55+i*.1,.55)); d.querySelectorAll('.ico .tr').forEach(p=>dash(p,.8+i*.1,.4)); });
  qa('#counters .dial').forEach((d,i)=>{ d.querySelectorAll('.ring').forEach(r=>dash(r,.85+i*.1,.55)); d.querySelectorAll('.ico .tr').forEach(p=>dash(p,1.1+i*.1,.4)); });
  // Vitruve : les lignes de construction d'abord, puis le corps trait par trait, de haut en bas
  const vp=qa('.vit > *'), nv=vp.length;
  vp.forEach((p,i)=>{ if(i<2) dash(p,.4+i*.3,1.0); else if(i===2) dash(p,1.0,2.0);
    else { const L=len(p), t=2.2+(i-3)/Math.max(1,nv-3)*1.1;
      A(p,[{strokeDasharray:`${L} ${L}`,strokeDashoffset:L,fillOpacity:0},{strokeDasharray:`${L} ${L}`,strokeDashoffset:0,fillOpacity:0,offset:.65},{strokeDasharray:`${L} ${L}`,strokeDashoffset:0,fillOpacity:1}],{delay:t*1000,duration:420}); } });
  qa('.frame-head').forEach((h,i)=>A(h,[{borderBottomColor:'transparent'},{borderBottomColor:'transparent'}],{delay:0,duration:(1.9+i*.2)*1000}));
  qa('.fade').forEach((el,i)=>fade(el,2.1+Math.min(i,50)*.014));
  qa('.empty-frame').forEach((el,i)=>fade(el,2.7+i*.06));
  qa('.band').forEach((b,i)=>wipe(b,3.0+i*.07,.7));
  // le contenu arrive une fois la page dessinée : lignes d'inventaire, poings, armures, étiquettes, bulles
  const T=4.0;
  ['G','D'].forEach(k=>{ const mk=$('mk-'+k), fist=$('fist-'+k); if(mk.getAttribute('visibility')!=='visible') return;
    A(mk,[{visibility:'hidden'},{visibility:'hidden'}],{duration:T*1000+250,fill:'none'});       // main ouverte dessinée pendant le tracé
    fist.querySelectorAll('path').forEach(p=>{ const L=len(p); A(p,[{strokeDasharray:`${L} ${L}`,strokeDashoffset:L,fillOpacity:0},{strokeDasharray:`${L} ${L}`,strokeDashoffset:0,fillOpacity:1}],{delay:T*1000,duration:450}); });
    A(fist,[{opacity:0},{opacity:1}],{delay:T*1000,duration:200}); });
  [...document.querySelectorAll('#armor .armor-line')].forEach(p=>dash(p,T+.1,.8));
  qa('.row').forEach((el,i)=>fade(el,T+Math.min(i,20)*.04));
  qa('#leads').forEach(el=>fade(el,T+.35));
  qa('.tagp').forEach((el,i)=>A(el,[{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],{delay:(T+.4+i*.08)*1000,duration:380,easing:'ease-out'}));
  qa('.iring').forEach(p=>dash(p,2.0,1.0)); qa('.iring-t').forEach(p=>A(p,[{opacity:0},{opacity:1}],{delay:2600,duration:700}));
  qa('.iic').forEach((el,i)=>A(el,[{opacity:0,scale:.4},{opacity:1,scale:1}],{delay:(T+.4+i*.08)*1000,duration:420,easing:'cubic-bezier(.3,1.5,.5,1)'}));
  qa('.bub').forEach((el,i)=>A(el,[{opacity:0,scale:.4},{opacity:1,scale:1}],{delay:(T+.5+i*.08)*1000,duration:420,easing:'cubic-bezier(.3,1.5,.5,1)'}));
  const end=Math.max(...traceAnims.map(a=>{const t=a.effect.getTiming(); return t.delay+t.duration;}));
  return new Promise(res=>{
    const finish=()=>{ traceAnims.forEach(a=>a.finish()); catcher.remove(); res(); };
    catcher.onclick=finish;
    setTimeout(()=>{ catcher.remove(); res(); },end+50);
  });
}

/* Logo d'ouverture (animation validée, logo intact) */
const Logo={play:()=>Promise.resolve()}; /* logo joué par l'accueil */

async function runOpening(){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches, sp=$('splash');
  if(reduce){ sp.hidden=true; document.documentElement.classList.remove('booting'); return; }
  {
    sp.hidden=false; sp.classList.remove('out'); document.documentElement.classList.add('booting');
    await Logo.play();
    sp.classList.add('out'); setTimeout(()=>{ sp.hidden=true; },650);
  }
  await playTrace();
}

function placeRibbon(){ const f=$('figure'), l=$('layout'); if(!f||!l) return; const fr=f.getBoundingClientRect(), lr=l.getBoundingClientRect();
  l.style.setProperty('--ry',(fr.top-lr.top+fr.height*.55)+'px'); }
window.addEventListener('resize',placeRibbon); if(window.ResizeObserver) new ResizeObserver(placeRibbon).observe($('layout'));
/* Démarrage : on arrive directement sur la fiche */
buildStatic();
let lsAt=''; try{ lsAt=(JSON.parse(ls.get(LS_SHEET)||'null')||{}).savedAt||''; }catch(e){}
const restored=Store.loadLocal(); if(restored) C=restored; Store.last=JSON.stringify(C);
idb.get('sheet').then(t=>{ if(!t) return; try{ const d=JSON.parse(t); if(d&&(d.savedAt||'')>lsAt&&d.character){ C=normalize(d.character); Store.last=JSON.stringify(C); renderAll(); updateSaveState(); } }catch(e){} });
CAT=Store.loadCat(); fileName=ls.get(LS_FILE)||null; syncCat();
if(!window.__ADB_SHEET_VIEW) idb.get('dir').then(h=>{ if(h&&h.kind==='directory'){ dirHandle=h; updateSaveState(); } });
renderAll(); updateSaveState(); if(!window.__ADB_SHEET_VIEW) setupAutosave(); placeRibbon();
/* =========================================================
   TABLE EN LIGNE — côté Aventurier
   Le joueur saisit le code donné par le maître du destin : sa fiche
   est partagée avec le MJ (qui pose son jeton et consulte sa fiche),
   il voit le plateau centré sur son jeton, montre avec son pointeur,
   et ses jets de dés sont partagés.
   ========================================================= */
if(!window.__ADB_SHEET_VIEW){
/* =========================================================
   PARTIE LOCALE — même interface que PeerJS, mais par le serveur local
   (Aldebaran-Serveur.exe sur le PC du MJ) : un simple relais WebSocket,
   sans Internet. Le reste de l'appli ne voit aucune différence.
   ========================================================= */
const ADB_LOCAL_PORT=4777;
const adbLocalPage=()=>location.protocol==='http:'&&+location.port===ADB_LOCAL_PORT;
class LPEmit{ constructor(){ this._h={}; } on(e,f){ (this._h[e]=this._h[e]||[]).push(f); return this; }
  off(e,f){ const L=this._h[e]; if(L) this._h[e]=f?L.filter(x=>x!==f):[]; return this; }
  emit(e,...a){ (this._h[e]||[]).slice().forEach(f=>{ try{ f(...a); }catch(x){ console.error(x); } }); } }
class LocalConn extends LPEmit{
  constructor(peer,cid,remote,meta){ super(); this.provider=peer; this.cid=cid; this.peer=remote; this.metadata=meta||null; this.open=false; this.peerConnection=null; this.local=true; this._done=false; }
  send(d){ if(!this.open) return; this.provider._tx({type:'data',cid:this.cid,to:this.peer,d}); }
  close(){ if(this._done) return; this.provider._tx({type:'close',cid:this.cid,to:this.peer}); this._end(); }
  _end(){ if(this._done) return; this._done=true; this.open=false; this.provider.conns.delete(this.cid); this.emit('close'); } }
class LocalPeer extends LPEmit{
  constructor(id,opts){ super(); if(id&&typeof id==='object'){ opts=id; id=null; }
    this.id=id||('p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)); this.url=(opts&&opts.url)||LocalPeer.url();
    this.conns=new Map(); this.open=false; this.destroyed=false; this.disconnected=false; this.ws=null; this._q=[]; this._n=0; this._fails=0; this._go(); }
  static url(){ return adbLocalPage()?`ws://${location.host}/ws`:`ws://127.0.0.1:${ADB_LOCAL_PORT}/ws`; }
  _go(){ let ws; try{ ws=new WebSocket(this.url+'?id='+encodeURIComponent(this.id)+(adbLocalPage()?'':'&app='+encodeURIComponent(location.origin+location.pathname))); }catch(e){ this.disconnected=true; setTimeout(()=>this.emit('error',{type:'network'})); return; }
    this.ws=ws; let ok=false;
    ws.onmessage=e=>{ let m; try{ m=JSON.parse(e.data); }catch(x){ return; } if(m.type==='open') ok=true; this._rx(m); };
    ws.onclose=()=>{ if(this.ws!==ws) return; this.ws=null; const was=this.open; this.open=false;
      [...this.conns.values()].forEach(c=>c._end()); this.conns.clear(); this._q=[]; if(this.destroyed) return; this.disconnected=true;
      clearTimeout(this._rt); this._rt=setTimeout(()=>this.reconnect(),Math.min(5000,700*(++this._fails)));   /* le serveur revient : on se reconnecte seul */
      if(was||ok) this.emit('disconnected',this.id); else this.emit('error',{type:'network'}); }; }
  reconnect(){ clearTimeout(this._rt); if(this.destroyed||this.ws) return; this.disconnected=false; this._go(); }
  disconnect(){ const ws=this.ws; this.ws=null; this.open=false; this.disconnected=true; try{ ws&&ws.close(); }catch(e){} }
  _tx(m){ const s=JSON.stringify(m); if(this.ws&&this.ws.readyState===1) this.ws.send(s); else this._q.push(s); }
  _rx(m){ const c=m.cid!=null?this.conns.get(m.cid):null;
    switch(m.type){
      case 'open': this.open=true; this.disconnected=false; this._fails=0; { const q=this._q; this._q=[]; q.forEach(s=>{ try{ this.ws.send(s); }catch(e){} }); } this.emit('open',this.id); break;
      case 'taken': this.destroyed=true; this.emit('error',{type:'unavailable-id'}); this.destroy(true); break;
      case 'connect': { const k=new LocalConn(this,m.cid,m.from,m.meta); this.conns.set(m.cid,k); this.emit('connection',k);
        k.open=true; this._tx({type:'accept',cid:m.cid,to:m.from}); setTimeout(()=>{ if(!k._done) k.emit('open'); }); break; }
      case 'accept': if(c&&!c.open){ c.open=true; c.emit('open'); } break;
      case 'nopeer': if(c) c._end(); this.emit('error',{type:'peer-unavailable'}); break;
      case 'data': if(c&&c.open) c.emit('data',m.d); break;
      case 'close': if(c) c._end(); break;
      case 'gone': [...this.conns.values()].forEach(k=>{ if(k.peer===m.id) k._end(); }); break; } }
  connect(to,o){ const cid=this.id+'.'+(++this._n); const k=new LocalConn(this,cid,to,o&&o.metadata); this.conns.set(cid,k); this._tx({type:'connect',cid,to,meta:k.metadata}); return k; }
  destroy(){ if(this._dead) return; this._dead=true; this.destroyed=true; clearTimeout(this._rt); [...this.conns.values()].forEach(c=>{ try{ c.close(); }catch(e){} }); this.conns.clear();
    const ws=this.ws; this.ws=null; this.open=false; setTimeout(()=>{ try{ ws&&ws.close(); }catch(e){} },50); this.emit('close'); } }
/* le serveur local tourne-t-il sur ce PC ? (renvoie ses infos : adresses, joueurs) */
