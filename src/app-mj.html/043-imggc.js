async function imgGC(){ try{ const keep=new Set(), add=t=>{ if(t) for(const m of String(t).matchAll(/"idb:([a-z0-9]+)"/g)) keep.add(m[1]); }; add(ls.get(LS_TABLE)); add(await kv.get('table')); for(const b of ((await kv.get('bak-idx'))||[])) add(await kv.get(b.id)); IMG_OK.forEach(h=>keep.add(h));
    const keys=await kv.op('readonly',st=>st.getAllKeys()); for(const k of (keys||[])) if(/^img:/.test(k)&&!keep.has(k.slice(4))) await kv.op('readwrite',st=>st.delete(k)).catch(()=>{}); }catch(e){} }
let BAK_T=0;
async function bakSnap(txt,at,now){ if(isPlayer) return; const t=Date.now(); if(!now&&t-BAK_T<300000) return; BAK_T=t; try{ const idx=(await kv.get('bak-idx'))||[]; const id='bak:'+t, sc=(S.scenes[S.scene]||{}).title||'', n=S.tokens.length;
    await kv.set(id,imgPack(txt)); idx.unshift({id,at:at||new Date().toISOString(),sc,n,kb:Math.round(txt.length/1024)}); const drop=idx.splice(20); for(const d of drop) await kv.op('readwrite',st=>st.delete(d.id)).catch(()=>{}); await kv.set('bak-idx',idx); }catch(e){} }
async function bakList(){ const idx=(await kv.get('bak-idx'))||[], box=$('bak-list'); if(!box) return; const fm=a=>new Date(a).toLocaleString('fr-FR',{weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  box.innerHTML=idx.length?idx.map(b=>`<div class="bakr"><span><b>${fm(b.at)}</b><small>${b.sc?esc(b.sc)+' · ':''}${b.n} éléments · ${b.kb} Ko</small></span><button class="mini" type="button" data-bak="${b.id}">Restaurer</button></div>`).join(''):'<p class="meta">Aucune copie pour l\'instant : la première sera faite dans quelques minutes.</p>';
  box.querySelectorAll('[data-bak]').forEach(btn=>btn.onclick=async()=>{ const b=idx.find(x=>x.id===btn.dataset.bak); if(!b) return;
    openDialog(`<h3>Restaurer cette sauvegarde ?</h3><p>La table reviendra à son état du <b>${fm(b.at)}</b>. Une copie de l'état actuel est faite avant, pour pouvoir revenir en arrière.</p><div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn danger" type="button" id="bak-ok">Restaurer</button></div>`);
    $('bak-ok').onclick=async()=>{ const txt=(await imgUnpack(await kv.get(b.id))).txt; if(!txt){ toast('Copie introuvable',true); return; } dlg.close(); saveLocal(true,true); await bakSnap(serialize(),null,true); loadText(txt,null,null); toast('Sauvegarde restaurée'); }; }); }
const kv={ op(mode,fn){ return new Promise((res,rej)=>{ let r; try{ r=indexedDB.open('aldebaran',1); }catch(e){ rej(e); return; }
    r.onupgradeneeded=()=>r.result.createObjectStore('kv');
    r.onsuccess=()=>{ try{ const tx=r.result.transaction('kv',mode), q=fn(tx.objectStore('kv')); tx.oncomplete=()=>res(q&&q.result); tx.onerror=()=>rej(tx.error); }catch(e){ rej(e); } };
    r.onerror=()=>rej(r.error); }); },
  get(k){ return this.op('readonly',st=>st.get(k)).catch(()=>null); },
  set(k,v){ return this.op('readwrite',st=>st.put(v,k)).catch(()=>null); } };
let dirHandle=null;
const canDir=()=>!!window.showDirectoryPicker;
async function dirOK(ask){ if(!dirHandle) return false; try{ const o={mode:'readwrite'}; if(await dirHandle.queryPermission(o)==='granted') return true; return ask?(await dirHandle.requestPermission(o))==='granted':false; }catch(e){ return false; } }
async function writeDir(name){ const h=await dirHandle.getFileHandle(name,{create:true}), w=await h.createWritable(); await w.write(serialize()); await w.close(); }
async function pickDir(){ try{ const h=await showDirectoryPicker({id:'aldebaran',mode:'readwrite'}); dirHandle=h; await kv.set('dir',h); updateSaveState(); return true; }catch(e){ if(e.name!=='AbortError') toast('Dossier inaccessible',true); return false; } }
const setFile=n=>{ fileName=n; ls.set(LS_FILE,n||''); };
async function save(){
  if(!canDir()) return download();
  if(!dirHandle) dirHandle=await kv.get('dir');
  if(!dirHandle||!await dirOK(true)){ if(!await pickDir()) return; }
  try{ setFile(fileName||CAMP); await writeDir(fileName); afterSave(); }catch(e){ toast('Impossible d\'écrire dans le dossier',true); }
}
async function saveAs(){
  if(!canDir()) return download(); if(!await pickDir()) return;
  openDialog(`<h3>Enregistrer la campagne</h3><p class="meta" style="text-align:left">Dossier : <b>${esc(dirHandle.name)}</b> — celui des fiches des aventuriers.</p>
    <div class="field"><label class="cap" for="sv-name">Nom du fichier</label><input class="line-in" id="sv-name" style="font-weight:700;font-size:15px" value="${esc((fileName||CAMP).replace(/\.adb$/i,''))}"></div>
    <div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn" type="button" id="sv-ok">${IB('save')}Enregistrer</button></div>`);
  const go=async()=>{ const n=($('sv-name').value.trim()||'campagne').replace(/[\\/:*?"<>|]+/g,'_')+'.adb'; dlg.close(); try{ setFile(n); await writeDir(n); afterSave(); }catch(e){ toast('Impossible d\'écrire dans le dossier',true); } };
  $('sv-ok').onclick=go; $('sv-name').onkeydown=e=>{ if(e.key==='Enter') go(); };
}
function download(){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([serialize()],{type:'application/json'})); a.download=fileName||CAMP; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); afterSave(); }
function afterSave(){ saveLocal(true); dirty=false; lastSaved=new Date(); updateSaveState(); toast(`Campagne enregistrée${dirHandle?` dans « ${dirHandle.name} »`:''}`); }
/* Ouvrir : les campagnes du dossier commun (ou un fichier ailleurs) */
async function openFile(){
  if(canDir()){ if(!dirHandle) dirHandle=await kv.get('dir'); if(dirHandle&&await dirOK(true)) return campDialog(); }
  return openPicker();
}
async function campDialog(){
  const L=[]; try{ for await (const [n,h] of dirHandle.entries()){ if(h.kind!=='file'||!/\.adb(\.txt)?$/i.test(n)) continue;
    try{ const d=JSON.parse(await (await h.getFile()).text()); if(d&&d.kind==='mj'&&d.table) L.push({n,h,at:d.savedAt,sc:(d.table.scenes||[]).length}); }catch(e){} } }catch(e){}
  L.sort((a,b)=>(b.at||'').localeCompare(a.at||''));
  openDialog(`<h3>Ouvrir une campagne</h3><p class="meta" style="text-align:left">Dossier : <b>${esc(dirHandle.name)}</b></p>
    <div class="dscroll" style="max-height:44vh;gap:6px">${L.length?L.map((x,i)=>`<button type="button" class="sv" data-i="${i}">${IB('scroll')}<span style="flex:1;display:flex;flex-direction:column;gap:1px"><b>${esc(x.n.replace(/\.adb$/i,''))}</b><small style="color:var(--ink-soft);font-weight:600">${x.sc} scène${x.sc>1?'s':''}${x.at?' · '+new Date(x.at).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'}):''}</small></span></button>`).join(''):'<div class="empty">Aucune campagne dans ce dossier.</div>'}</div>
    <div class="actions"><button class="btn ghost" type="button" id="cp-dir" style="margin-right:auto">${IB('open')}Autre dossier…</button><button class="btn ghost" type="button" id="cp-file">Un fichier…</button><button class="btn" type="button" data-close>Fermer</button></div>`);
  document.querySelectorAll('#dlg-body [data-i]').forEach(b=>b.onclick=async()=>{ const x=L[+b.dataset.i]; dlg.close(); loadText(await (await x.h.getFile()).text(),null,x.n); });
  $('cp-dir').onclick=async()=>{ dlg.close(); if(await pickDir()) campDialog(); };
  $('cp-file').onclick=()=>{ dlg.close(); openPicker(); };
}
async function openPicker(){
  if(window.showOpenFilePicker){ try{ const [h]=await showOpenFilePicker({types:[{description:'Aldebaran',accept:{'application/json':['.adb','.json'],'text/plain':['.txt']}}]}); const f=await h.getFile(); loadText(await f.text(),null,h.name); }catch(e){ if(e.name!=='AbortError') toast('Ouverture impossible',true); } return; }
  $('file-open').click();
}
$('file-open').onchange=async e=>{ const f=e.target.files[0]; e.target.value=''; if(f) loadText(await f.text(),null,f.name); };
/* scénario seul (.adb) : enregistré depuis le volet Scénario, rechargé en glissant le fichier dans la fenêtre */
function saveScenario(){ if(!S.scenes.length){ toast('Aucune scène à enregistrer'); return; } snapshot();
  const t=(S.scenes[0].title||'scenario').trim(), name='scenario-'+t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase().slice(0,40)+'.adb';
  const data=JSON.stringify({app:'aldebaran',kind:'scenario',v:1,saved:new Date().toISOString(),title:t,scenes:S.scenes});
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([data],{type:'application/json'})); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  toast(`Scénario enregistré : ${name}`); }
function importScenario(o){ const L=(o.scenes||[]).filter(x=>x&&typeof x==='object'); if(!L.length){ toast('Ce scénario ne contient aucune scène',true); return; }
  const n=L.length, done=rep=>{ snapshot(); const fresh=clone(L); fresh.forEach(sc=>{ sc.locked=false; });
    if(rep){ S.tokens=S.tokens.filter(t=>!t.scene); S.order=S.order.filter(id=>tok(id)); S.scenes=fresh; S.scene=-1; loadScene(0); }
    else { const at=S.scenes.length; S.scenes.push(...fresh); loadScene(at); }
    renderScenes(); markDirty(); toast(`${n} scène${n>1?'s':''} chargée${n>1?'s':''}`); };
  if(!S.scenes.length){ done(true); return; }
  openDialog(`<h3>Charger un scénario</h3><p>« ${esc(o.title||'Scénario')} » contient ${n} scène${n>1?'s':''}.</p><div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn ghost" type="button" id="sci-add">Ajouter à la suite</button><button class="btn" type="button" id="sci-rep">Remplacer les scènes</button></div>`);
  $('sci-add').onclick=()=>{ dlg.close(); done(false); }; $('sci-rep').onclick=()=>{ dlg.close(); done(true); }; }
function deDupDecos(){ const strip=dg=>{ const t=dg&&dg.tbl; if(t&&t.k&&/^p_/.test(t.k)&&t.deco){ const id=t.k.slice(2); S.decos=S.decos||[]; if(!S.decos.some(x=>x.id===id)) S.decos.push({id,lbl:'Fond',deco:t.deco,ar:t.ar||2}); delete t.deco; } }; strip(S.dg); (S.scenes||[]).forEach(sc=>strip(sc.dg)); }
function loadText(txt,handle,name){
  let o; try{ o=JSON.parse(txt); }catch(e){ toast('Fichier illisible',true); return; }
  if(o&&o.kind==='scenario'){ importScenario(o); return; }
  if(o&&o.kind==='joueur'&&o.character){ playerFromAdb(o); return; }
  if(!o||o.kind!=='mj'||!o.table){ toast('Ce fichier n\'est pas une table MJ Aldebaran',true); return; }
  S=Object.assign(blankTable(),o.table); setFile(name||null); deDupDecos(); setTimeout(histInit,0);
  dirty=false; lastSaved=new Date(); closeCard(); renderAll(); if(S.view){ V={...S.view}; applyView(); } else fitBoard(); saveLocal(true); updateSaveState(); sync(); toast('Table chargée');
}
function newTable(){ confirmDialog('Effacer la campagne','Êtes-vous sûr ? Toute la table est remise à zéro : scènes, fonds de carte, tracés, jetons, initiative et notes. Le fichier déjà enregistré dans le dossier n\'est pas touché ; le bestiaire et le code de la table en ligne sont conservés.','Oui, effacer',()=>setTimeout(()=>confirmDialog('Effacer la campagne','Êtes-vous vraiment sûr ? Il n\'y aura pas de retour en arrière.','Effacer définitivement',()=>{
    const best=S.bestiary, inv=S.items, code=S.netCode, open=S.netOpen; S=blankTable(); S.bestiary=best; S.items=inv||[]; S.netCode=code; S.netOpen=open;
    setFile(null); dirty=false; lastSaved=null; closeCard(); if(typeof sheetPid!=='undefined'&&sheetPid) closeSheet(); timers=[]; renderTimers();
    renderAll(); fitBoard(); saveLocal(true); updateSaveState(); sync(); if(typeof renderPtabs==='function') renderPtabs(); toast('Campagne effacée : la table repart de zéro'); }),60)); }
/* nettoyer la table : la scène est vidée, le fond et les joueurs restent */
function cleanTable(){ confirmDialog('Nettoyer la table','Les tracés, pictos, MOBs, PNJ, objets, taches de sang et zones découvertes de la scène sont retirés. Le fond de carte et les joueurs restent.','Nettoyer',()=>{
  closeCard(); S.drawings=[]; S.blood=[]; S.seen={}; FOG.ver++; FOG.sig=''; S.tokens=S.tokens.filter(t=>t.type==='player'); S.order=S.order.filter(id=>tok(id)); S.turn=-1;
  if(typeof mapVer!=='undefined'){ mapVer++; } renderAllBoard(); markDirty(); sync(); toast('Table nettoyée'); }); }
let autoTimer=null;
function setupAutosave(){ clearInterval(autoTimer); if(isPlayer||!+prefs.autosave) return;
  autoTimer=setInterval(async()=>{ if(!dirty) return; if(!saveLocal(true)) return; if(fileName&&dirHandle&&await dirOK(false)){ try{ await writeDir(fileName); }catch(e){} } dirty=false; lastSaved=new Date(); updateSaveState(); },prefs.autosave*1000); }
function updateSaveState(){ const d=$('sdot'); if(d) d.classList.toggle('dirty',dirty);
  const s=$('savestate'); if(s){ s.classList.toggle('dirty',dirty); s.querySelector('span').textContent=dirty?'Modifications non enregistrées':lastSaved?`Enregistré à ${lastSaved.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}`:'Rien à enregistrer'; }
  const f=$('filestate'); if(f&&dirHandle) dirOK(false).then(ok=>{ if(!ok&&!/reconfirmer/.test(f.textContent)) f.textContent+=' — accès à reconfirmer : touchez Enregistrer'; });
  if(f) f.textContent=(dirHandle?`Dossier « ${dirHandle.name} »`:canDir()?'Pas encore de dossier':'Téléchargement (ce navigateur ne gère pas les dossiers)')+(fileName?` · ${fileName}`:''); }
window.addEventListener('beforeunload',()=>{ if(!isPlayer) saveLocal(true); });

/* Paramètres, guide, installation */
function settings(){
  openDialog(`<h3>Paramètres</h3>
    <div class="subttl">Sauvegarde</div>
    <div class="savegrid">
      <button type="button" class="sv" id="p-open">${IB('open')}<span>Ouvrir une campagne…</span></button>
      <button type="button" class="sv" id="p-save">${IB('save')}<span>Enregistrer <kbd>Ctrl+S</kbd></span></button>
      <button type="button" class="sv" id="p-share">${IB('share')}<span>Partager / Enregistrer dans Fichiers</span></button>
      <button type="button" class="sv" id="p-saveas">${IB('saveas')}<span>Enregistrer dans un dossier… <kbd>Ctrl+Maj+S</kbd></span></button>
    </div>
    <div class="mstate" id="savestate"><i></i><span></span></div><div class="mstate" id="filestate" style="padding-left:14px"></div>
    <div class="kv"><label for="p-auto">Sauvegarde automatique</label><select class="line-in" id="p-auto">${[[0,'Désactivée'],[30,'Toutes les 30 s'],[60,'Toutes les minutes'],[120,'Toutes les 2 min'],[300,'Toutes les 5 min']].map(([v,l])=>`<option value="${v}" ${+prefs.autosave===v?'selected':''}>${l}</option>`).join('')}</select></div>
    <p class="meta" style="text-align:left">La campagne s'enregistre dans le même dossier que les fiches des aventuriers, sous le nom <b>campagne.adb</b> (modifiable). La sauvegarde automatique la garde dans ce navigateur et la réécrit dans le dossier.</p>
    <details class="bakd"><summary>Historique des sauvegardes</summary><div id="bak-list"><p class="meta">Chargement…</p></div></details>
    ${A11Y.html()}
    <div class="subttl">Table et appareil</div>
    <div class="kv"><label for="p-tview">Vue de la table</label><select class="line-in" id="p-tview">${[['3d','3D rotative'],['ortho','Vue de dessus'],['min','Minimale (volets)']].map(([v,l])=>`<option value="${v}"${(prefs.tview||'3d')===v?' selected':''}>${l}</option>`).join('')}</select></div>
    ${goreGaugeHTML('p-gore',prefs.gore)}
    <label class="switch"><input type="checkbox" id="p-ess" ${prefs.ess?'checked':''}>Mode essentiel : cacher les outils avancés</label>
    <p class="meta" style="text-align:left;margin-top:-4px">Garde la table, les MOBs, les PNJ, les items, les notes, le jet libre et les règles. Cache le butin, le tarot, la fame, le narakéen, le GPS, le second écran et le ciel. Rien n'est supprimé : on les retrouve en décochant.</p>
    <label class="switch"><input type="checkbox" id="p-wake">Empêcher la mise en veille de l'écran</label>
    <div class="inst"><div><b>Partie locale</b><span id="loc-msg">${LOC_TXT}</span></div><button class="btn" type="button" id="p-srv" title="PC du MJ uniquement — Windows. Les joueurs n'installent rien." ${isWinPC()?'':'disabled'}>${IB('server')}Télécharger le serveur</button></div>
    <div class="inst"><div><b>Application</b><span id="inst-msg">${installMsg()}</span></div><button class="btn" type="button" id="p-install" ${isStandalone()?'disabled':''}>${isStandalone()?'Installée':'Installer'}</button></div>
    <div class="actions" style="justify-content:space-between"><span class="meta">Aldebaran MJ · version ${APP_VER}</span><span style="display:flex;gap:8px">${window.__ADB?`<button class="btn ghost" type="button" id="p-home" title="Revenir au choix Aventurier / Maître du destin">${IB('home')}Accueil</button>`:''}<button class="btn ghost" type="button" id="p-guide">${IB('help')}Guide</button><button class="btn ghost" type="button" data-close>Fermer</button></span></div>`);
  $('p-open').onclick=()=>{ dlg.close(); openFile(); }; $('p-save').onclick=()=>{ dlg.close(); save(); }; $('p-saveas').onclick=()=>{ dlg.close(); saveAs(); };
  $('p-share').onclick=()=>{ dlg.close(); shareSave(serialize(),fileName||CAMP,()=>{ saveLocal(true); dirty=false; lastSaved=new Date(); updateSaveState(); }); };
  $('p-auto').onchange=e=>{ prefs.autosave=+e.target.value; savePrefs(); setupAutosave(); }; wakeBind();
  $('p-tview').onchange=e=>{ prefs.tview=e.target.value; savePrefs(); tminSet(prefs.tview); };
  $('p-gore').oninput=e=>{ prefs.gore=+e.target.value/100; e.target.setAttribute('aria-valuetext',e.target.value+' %'); savePrefs(); };
  $('p-ess').onchange=e=>{ prefs.ess=e.target.checked; savePrefs(); essApply(); toast(prefs.ess?'Mode essentiel : outils avancés cachés':'Tous les outils sont de retour'); };
  $('p-srv').onclick=srvDownload; locMsg(); A11Y.wire(); dlgTabs('mj'); { const d=document.querySelector('.bakd'); if(d) d.ontoggle=()=>{ if(d.open) bakList(); }; } $('p-install').onclick=doInstall; $('p-guide').onclick=showGuide; if($('p-home')) $('p-home').onclick=()=>{ saveLocal(true); location.href=location.pathname; }; updateSaveState();
}
function showGuide(){ /* guide local, ouvert dans l'appli (pas de lien internet) */
  let ov=document.getElementById('guideov'); if(ov){ ov.remove(); }
  ov=document.createElement('div'); ov.id='guideov'; ov.innerHTML='<iframe src="guide.html#mj" title="Guide"></iframe><button type="button" class="gclose" aria-label="Fermer le guide"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
  document.body.appendChild(ov); ov.querySelector('.gclose').onclick=()=>ov.remove(); try{ typeof dlg!=='undefined'&&dlg.open&&dlg.close(); }catch(e){} }

let installEvt=window.__adbInstall||null;
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); installEvt=window.__adbInstall=e; const m=$('inst-msg'); if(m) m.textContent=installMsg(); });
window.addEventListener('appinstalled',()=>{ installEvt=null; toast('Aldebaran MJ est installée'); });
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent);
function installMsg(){ if(isStandalone()) return 'Vous utilisez déjà l\'application installée.'; if(installEvt) return 'Ajoute Aldebaran MJ à vos applications, avec son icône.';
  if(isIOS()) return 'Sur iPad : bouton Partager, puis « Sur l\'écran d\'accueil ».'; return 'Si rien ne se passe, utilisez « Installer » dans le menu du navigateur (Chrome, Edge).'; }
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
(function manifest(){ if(!location.protocol.startsWith('http')||isPlayer) return;
  /* dans l'appli complète (accueil), même manifeste que la fiche : la page reste installable */
  if(window.__ADB){ let l=document.querySelector('link[rel="manifest"]'); if(!l){ l=document.createElement('link'); l.rel='manifest'; document.head.appendChild(l); } l.href='manifest-mj.webmanifest';
    /* le navigateur garde l'icône de l'accueil : on remplace les liens pour forcer le logo MJ (blanc sur noir) */
    document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]').forEach(o=>{ const n=document.createElement('link'); n.rel=o.rel; if(o.sizes&&o.sizes.value) n.sizes=o.sizes.value; n.href=o.rel==='apple-touch-icon'?'icon-mj-192.png?v=2':'favicon-mj.png?v=2'; o.remove(); document.head.appendChild(n); });
    try{ const u=new URL(location.href); if(u.searchParams.get('mode')!=='mj'&&!u.searchParams.get('table')){ u.searchParams.set('mode','mj'); history.replaceState(history.state,'',u); } }catch(e){}
    return; } const icon=document.querySelector('link[rel="apple-touch-icon"]');
  const m={name:'Aldebaran MJ',short_name:'Aldebaran MJ',start_url:location.href.split('?')[0],display:'standalone',background_color:'#000000',theme_color:'#ffffff',icons:icon?[{src:icon.href,sizes:'180x180',type:'image/png'}]:[]};
  const l=document.createElement('link'); l.rel='manifest'; l.href='data:application/manifest+json,'+encodeURIComponent(JSON.stringify(m)); document.head.appendChild(l);
  if('serviceWorker' in navigator) fetch('sw.js',{method:'HEAD'}).then(r=>{ if(r.ok) navigator.serviceWorker.register('sw.js').catch(()=>{}); }).catch(()=>{}); })();

/* =========================================================
   Branchements
   ========================================================= */
function renderAllBoard(){ sceneMode(); if(typeof thRender==='function') thRender(true); drawDg(); if(FPS.el&&FPS.mode==='prev') fpsLater(); renderBoard(); renderDrawings(); renderBlood(); renderTokens(); renderTracker(); renderFoW(); if(cardId) renderCard(); }
/* bandes pastel : peintes dans le fond des cadres (en-tête, barre d'outils, bandeaux du bas), sous leurs éléments, jamais sur la zone de travail */
let bandsKey='';
function edgeBands(){ if(isPlayer) return; const W=innerWidth, H=innerHeight, key=W+'x'+H; if(key===bandsKey) return; bandsKey=key;
  const cs=getComputedStyle(document.documentElement), cols=['--b-yel','--b-blu','--b-gre','--b-red','--b-pin','--b-vio'].map(v=>cs.getPropertyValue(v).trim()||'#ccc');
  const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'), BH=60, G=12, h=cols.length*BH+(cols.length-1)*G;
  x.translate(W/2,H*.58); x.rotate(-14*Math.PI/180); x.globalAlpha=.26;
  cols.forEach((col,i)=>{ x.fillStyle=col; x.fillRect(-W*.75,-h/2+i*(BH+G),W*1.5,BH); });
  document.documentElement.style.setProperty('--bandsimg',`url(${c.toDataURL('image/png')})`);
  if(!edgeBands.on){ edgeBands.on=1; let t=0; window.addEventListener('resize',()=>{ clearTimeout(t); t=setTimeout(edgeBands,150); }); } }
/* notes du MJ : comme le journal des joueurs, chaque entrée peut être partagée (enveloppe) avec certains ou tous les joueurs */
const mjNotes=()=>{ if(!Array.isArray(S.mjnotes)){ S.mjnotes=[]; if(typeof S.notes==='string'&&S.notes.trim()) S.mjnotes.push({id:Date.now(),title:'Notes générales',content:S.notes,to:[]}); } return S.mjnotes; };
const mnPlayers=()=>{ const m=new Map(); (typeof PL!=='undefined'?[...PL.values()]:[]).forEach(P=>m.set(P.pid,P)); S.tokens.filter(t=>t.type==='player'&&t.owner&&t.kind!=='vehicle').forEach(t=>{ if(!m.has(t.owner)) m.set(t.owner,{pid:t.owner,name:t.name,online:false}); }); return [...m.values()]; };
const MN_CLIP='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5l-7.8 7.8a5 5 0 0 1-7.1-7.1l8.3-8.3a3.3 3.3 0 0 1 4.7 4.7l-8.3 8.3a1.7 1.7 0 0 1-2.4-2.4l7.6-7.6"/></svg>';
/* pièce jointe : image réduite (1600 px max) ou fichier jusqu'à 3 Mo, gardée dans la note */
function attRead(f){ return new Promise((ok,ko)=>{ if(!f) return ko(); const rd=new FileReader(); rd.onerror=ko;
  if(/^image\//.test(f.type)&&!/svg|gif/.test(f.type)){ rd.onload=()=>{ const im=new Image(); im.onload=()=>{ const k=Math.min(1,1600/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k); c.getContext('2d').drawImage(im,0,0,c.width,c.height); ok({name:f.name,type:'image/webp',data:c.toDataURL('image/webp',.85)}); }; im.onerror=ko; im.src=rd.result; }; rd.readAsDataURL(f); return; }
  if(f.size>3e6){ toast('Pièce jointe trop lourde (3 Mo max)',true); return ko(); } rd.onload=()=>ok({name:f.name,type:f.type||'application/octet-stream',data:rd.result}); rd.readAsDataURL(f); }); }
const attHTML=a=>!a?'':`<div class="att">${/^image\//.test(a.type)?`<a href="${a.data}" target="_blank" class="att-img" data-a="attview"><img src="${a.data}" alt=""></a>`:''}<a class="att-f" href="${a.data}" download="${esc(a.name||'piece-jointe')}">${MN_CLIP}<span>${esc(a.name||'Pièce jointe')}</span></a><button class="ib" type="button" data-a="attdel" title="Retirer la pièce jointe">${IB('x')}</button></div>`;
const MN_ENV='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6.2L20.5 7"/></svg>';
function attView(a){ if(!a) return; openDialog(`<h3>${esc(a.name||'Pièce jointe')}</h3><img src="${a.data}" alt="" style="display:block;max-width:100%;max-height:70vh;margin:0 auto;border-radius:8px"><div class="actions"><a class="btn ghost" href="${a.data}" download="${esc(a.name||'image')}">Télécharger</a><span style="flex:1"></span><button class="btn" type="button" data-close>OK</button></div>`); }
function renderMjNotes(){ const L=$('mn-list'); if(!L) return; const N=mjNotes();
  L.innerHTML=N.length?N.map(n=>`<div class="mnote" data-id="${n.id}"><div class="top"><input class="line-in" data-mf="title" value="${esc(n.title||'')}" aria-label="Titre"><button class="ib" type="button" data-a="mndel" title="Supprimer l'entrée">${IB('x')}</button><div class="mn-bub" hidden></div></div><textarea data-mf="content" aria-label="Contenu">${esc(n.content||'')}</textarea>${attHTML(n.att)}</div>`).join('')
    :`<p class="mn-empty">Aucune note. Ajoutez une entrée pour noter un secret, un nom ou un indice. Pour donner un écrit aux joueurs : Items › Document.</p>`; mnWireDocs(); }
/* une note est soit partagée (enveloppe), soit un document à ramasser — pas les deux */
const mnIsDoc=n=>S.tokens.some(t=>t.noteId===n.id)||(!!n.doc&&(n.to||[]).length>0);
function mnDocTok(n){ return {type:'prop',kind:'item',name:n.title||'Document',g:'misc',ico:'scroll',img:null,s:1,note:'Document : le joueur qui le prend reçoit la note « '+(n.title||'')+' ».',noteId:n.id,data:{name:n.title||'Document'}}; }
function mnWireDocs(){ $('mn-list').querySelectorAll('[data-a="mndoc"]').forEach(b=>{ const n=mjNotes().find(x=>x.id===+b.closest('.mnote').dataset.id); if(!n) return;
  dragOut(b,()=>faceHTML({type:'prop',ico:'scroll'}),(px,py)=>{ const t=mnDocTok(n); t.x=Math.round(px); t.y=Math.round(py); n.doc=1; addToken(t); renderMjNotes(); markDirty(); toast('Document posé : le joueur qui le prend recevra la note'); },()=>{ n.doc=1; addToken(mnDocTok(n)); renderMjNotes(); markDirty(); toast('Document posé au centre du plateau'); }); }); }
function mnBubble(n,b){ const ps=mnPlayers(), to=n.to||[];
  b.innerHTML=ps.length?`<div class="mn-ps">${ps.map(P=>{ const t=S.tokens.find(x=>x.owner===P.pid&&x.kind!=='vehicle'); return `<button type="button" class="mn-p${to.includes(P.pid)?' on':''}${P.online?'':' off'}" data-mp="${esc(P.pid)}" title="${esc(P.name||'Aventurier')}${P.online?'':' (hors ligne)'}" style="--pc:${pcol(P.pid)}"><span class="bface">${t?faceHTML(t,'sm'):esc((P.name||'?')[0])}</span><i>✓</i></button>`; }).join('')}</div><button type="button" class="mn-all" data-a="mnall">${ps.every(P=>to.includes(P.pid))?'Ne plus partager':'Tous les joueurs'}</button>`:'<span class="mn-none">Aucun joueur à la table</span>'; }
const MNT={}; function mnShareLater(n){ clearTimeout(MNT[n.id]); MNT[n.id]=setTimeout(()=>(n.to||[]).forEach(pid=>netTo(pid,{t:'note',id:n.id,title:n.title,content:n.content,att:n.att||null})),600); }
document.addEventListener('pointerdown',e=>{ if(!e.target.closest('.mn-bub,[data-a="mnshare"]')) document.querySelectorAll('.mn-bub').forEach(b=>b.hidden=true); });
function mnResend(pid){ mjNotes().forEach(n=>{ if((n.to||[]).includes(pid)) netTo(pid,{t:'note',id:n.id,title:n.title,content:n.content,att:n.att||null}); }); }
function renderAll(){ edgeBands(); if(!S.ground) S.ground=GROUND0(); decoMigrate(); renderAllBoard(); renderScenes(); renderProf(); renderMjNotes(); }
function fitBoard(){ const r=board.getBoundingClientRect();
  if(bounded()){ centerOn(S.bgW/2,S.bgH/2,clamp(Math.min((r.width-40)/S.bgW,(r.height-40)/S.bgH),.15,1.5)); return; }
  const L=S.tokens; if(L.length){ const cx=L.reduce((a,t)=>a+t.x,0)/L.length, cy=L.reduce((a,t)=>a+t.y,0)/L.length; centerOn(cx,cy,1); } else centerOn(0,0,1); }
/* Règles d'Aldebaran : chapitres importés (un fichier par chapitre), gardés dans le navigateur */
