let SIL_BASE=null, curSil='humain';
const ZONES=Object.keys(ZONE_GEO); // Tête, Corps, Bras G, Bras D, Jambe G, Jambe D (la main fait partie du bras)
const FRACTURE_STAT={'Tête':'PER','Corps':'RES','Bras G':'DEX','Bras D':'DEX','Jambe G':'FOR','Jambe D':'FOR'};
const HANDS=['Main G','Main D'];

const ARM_Z=['Tête','Haut','Bas','Pied','Combi'];   // zones d'armure
const ARM_PARTS={'Tête':['Tête'],'Haut':['Corps','Bras G','Bras D'],'Bas':['Jambe G','Jambe D'],'Pied':['Jambe G','Jambe D'],'Combi':ZONES};
const ANKLE=852;                                     // limite Bas / Pied dans le dessin
const armZoneOf=(z,y)=>z==='Tête'?'Tête':/^Jambe/.test(z)?(y>ANKLE?'Pied':'Bas'):z?'Haut':'';
const armOf=z=>z==='Main G'?'Bras G':z==='Main D'?'Bras D':z;
const ZFIX=z=>({'Torse':'Corps','Main G':'Bras G','Main D':'Bras D','Général':''}[z]??z);

function blankCharacter(){
  return {name:'',race:'humain',stats:{FOR:0,RES:0,CHA:0,SAV:0,DEX:0,PER:0},pv:5,pt:0,pe:0,bastos:1500,
    inventory:[],cybernetics:[],spells:[],effects:[],fractures:[],notes:[],fame:[],tagPos:{},bankInventory:[],bankBastos:0,vehicle:null,photo:null,id:Date.now(),dotation:true};
}
const isWeapon=it=>it.itemType==='weapon';
const hasFx=(c,k)=>(c.effects||[]).some(e=>e.key===k);
   /* effets, encombré automatique compris */
const KIND={buff:'Bonus',malus:'Malus',etat:'État'};
function presetFx(k){ const S=STATUS[k]; return {id:Date.now()+Math.floor(Math.random()*1000),key:k,name:S.name,desc:S.desc,kind:S.kind||'etat',turns:null,stat:'',mod:0}; }
function addFx(k){ if(!hasFx(C,k)) C.effects.push(presetFx(k)); }
function delFx(k){ C.effects=C.effects.filter(e=>e.key!==k); }
const handsOf=it=>{ const z=it.zone||''; if(z==='Mains') return ['Main G','Main D']; return HANDS.includes(z)?[z]:[]; };

// armures portées : bonus ou malus de dés sur une statistique
const armorMods=c=>(c.inventory||[]).filter(it=>it.itemType==='armor'&&it.zone&&it.stat&&STATS.includes(it.stat)&&+it.diceBonus).map(it=>({name:it.name||'Armure',stat:it.stat,mod:+it.diceBonus}));
function derive(c){
  const ptRed=Math.floor((c.pt||0)/10);
  const r={}; STATS.forEach(s=>r[s]=Math.max(0,(c.stats[s]||0)-ptRed));
  const halved=new Set();
  if(hasFx(c,'hypoesthesia')) halved.add('PER');
  const fn={}; (c.fractures||[]).forEach(z=>{ const k=FRACTURE_STAT[z]; if(k){ halved.add(k); fn[k]=(fn[k]||0)+1; } });
  if(hasFx(c,'hypoesthesia')) fn.PER=(fn.PER||0)+1;
  Object.entries(fn).forEach(([s,n])=>r[s]=Math.ceil(r[s]/2**n));   // fractures cumulables : deux bras = DEX ÷ 2 ÷ 2
  (c.effects||[]).forEach(e=>{ if(e.stat&&STATS.includes(e.stat)&&+e.mod) r[e.stat]=Math.max(0,r[e.stat]+(+e.mod)); });
  armorMods(c).forEach(a=>{ r[a.stat]=Math.max(0,r[a.stat]+a.mod); });
  let pcItems=0,ppItems=0;
  c.inventory.forEach(it=>{const w=+it.weight||0; if(it.itemType==='backpack') pcItems+=Math.min(w,Math.max(0,r.FOR)); else pcItems-=w; if(it.itemType==='armor') ppItems+=+it.armorPoints||0;});
  (c.cybernetics||[]).forEach(x=>{ if(x.type==='cybernetic'&&!x.bodyPart) pcItems-=+x.weight||0; });   // cybernétique non implantée : elle se porte
  const pcMax=(r.FOR+3)+(c.race==='elfe'?2:0);
  if(hasFx(c,'soaked')) r.DEX=Math.max(0,r.DEX-1);   /* trempé : DEX −1 */
  const over=Math.max(0,-(pcMax+pcItems)), overMax=Math.max(1,r.DEX), enc=(over>0&&!((+c.encOff||0)>=over))||hasFx(c,'encumbered');   /* surcharge permise : jusqu'à DEX PC au-delà de la limite (au moins 1) */
  if(enc) r.DEX=Math.max(0,r.DEX-Math.max(1,over));   /* encombré (automatique dès qu'on dépasse) : −1 DEX par PC en trop (au moins −1) */
  return {r,halved,ptRed,pc:pcMax+pcItems,pcMax,over,overMax,enc,room:pcMax+pcItems+overMax,pvMax:Math.max(1,r.RES+5-(+c.pvMaxLoss||0)),pa:Math.max(1,Math.ceil(r.DEX/3)),pp:(c.race==='droide'?1:0)+ppItems};
}

/* =========================================================
   ÉTAT, SAUVEGARDE (.adb) — l'adaptateur Store sera branché sur Firebase plus tard
   ========================================================= */
const APP_VER='49';
const LS_SHEET='aldebaran.joueur.fiche', LS_PREF='aldebaran.joueur.prefs';
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}};
let prefs={autosave:60};
try{Object.assign(prefs,JSON.parse(ls.get(LS_PREF)||'{}'))}catch(e){}
let C=blankCharacter(), fileName=null, dirty=false, lastSaved=null;

function normalize(ch){
  const c=Object.assign(blankCharacter(),ch||{}); c.dotation=!!(ch&&ch.dotation===true);   /* la dotation de départ ne vaut que pour une fiche neuve */
  if(Array.isArray(c.inventory)&&c.inventory.some(it=>it&&it.cat==='book')){ c.notes=Array.isArray(c.notes)?c.notes:[]; c.inventory=c.inventory.filter(it=>{ if(it&&it.cat==='book'){ c.notes.unshift({id:Date.now()+Math.floor(Math.random()*1e5),title:it.name||'Livre',content:'',book:it}); return false; } return true; }); }   /* les livres vont dans les notes (sans poids) */
  if(Array.isArray(c.notes)){ const seen=new Set(); c.notes=c.notes.filter(n=>{ if(!n||!n.book) return true; const k=String(n.book.name||n.title||'').trim().toLowerCase(); if(k&&seen.has(k)) return false; seen.add(k); return true; }); }   /* pas de doublon de livre */
  c.stats=Object.assign({FOR:0,RES:0,CHA:0,SAV:0,DEX:0,PER:0},c.stats||{});
  if(typeof c.notes==='string') c.notes=c.notes.trim()?[{id:Date.now(),title:'Notes générales',content:c.notes}]:[];
  if(!Array.isArray(c.fractures)) c.fractures=[];
  if(!Array.isArray(c.effects)) c.effects=[];
  if(c.activeStatus==='fracture'){ if(c.fractureLocation){ const m={'Bras G':'Bras G','Bras D':'Bras D','Jambe G':'Jambe G','Jambe D':'Jambe D','Torse':'Corps','Tête':'Tête'}[c.fractureLocation]; if(m&&!c.fractures.includes(m)) c.fractures.push(m);} c.activeStatus='ok'; }
  delete c.fractureLocation;
  c.fractures=[...new Set(c.fractures.map(ZFIX))].filter(z=>FRACTURE_STAT[z]);
  if(c.activeStatus&&STATUS[c.activeStatus]&&!hasFx(c,c.activeStatus)) c.effects.push(presetFx(c.activeStatus));
  delete c.activeStatus;
  if(Array.isArray(c.particularities)&&c.particularities.length&&typeof c.particularities[0]==='string'){
    c.particularities.forEach((p,i)=>c.cybernetics.push({id:Date.now()+i,name:'Particularité '+(i+1),bodyPart:'',type:'particularity',ability:p,stat:'',diceBonus:0,successThreshold:8}));
    c.particularities=[];
  }
  /* armes de tir (feu, énergie) : PER ; seules les armes de jet restent en DEX */
  if(!c.perFix){ [c.inventory||[],c.equipped||[],c.hold||[]].forEach(L=>Array.isArray(L)&&L.forEach(it=>{ if(it&&isWeapon(it)&&['fire','energy'].includes(it.cat)&&it.stat==='DEX') it.stat='PER'; })); c.perFix=1; }
  // mains : les anciennes armes « équipées » prennent une main
  const used=new Set();
  if(!Array.isArray(c.bankVehicles)) c.bankVehicles=[];
  if(Array.isArray(c.vehicles)){ if(!c.vehicle&&c.vehicles[0]) c.vehicle=c.vehicles[0]; c.vehicles.slice(1).forEach(v=>c.bankVehicles.push(v)); delete c.vehicles; }
  if(!c.vehicle) c.vehicle=null; [c.vehicle,...c.bankVehicles].forEach(v=>{ if(v) vehFix(v); if(v) v.hold=(v.hold||[]).map(h=>h.pc!==undefined&&h.weight===undefined?{id:h.id,name:h.name,itemType:'misc',weight:+h.pc||0,specialAbility:h.note||'',zone:'',stat:'',diceBonus:0,successThreshold:8,armorPoints:0,bastosCost:'-'}:h); });
  if(!Array.isArray(c.bankInventory)) c.bankInventory=[]; c.bankBastos=+c.bankBastos||0;
  c.inventory.forEach(it=>{ if(!it.itemType) it.itemType='misc'; if(it.zone===undefined) it.zone='';
    if(isWeapon(it)&&it.equipped&&!it.zone){ if((it.hands||1)===2&&!used.size){ it.zone='Mains'; used.add('Main G');used.add('Main D'); } else { const h=HANDS.find(x=>!used.has(x)); if(h){ it.zone=h; used.add(h);} } }
    it.equipped=handsOf(it).length>0; });
  c.cybernetics.forEach(x=>{ x.bodyPart=ZFIX(x.bodyPart||''); });
  c.inventory.forEach(it=>{ if(!isWeapon(it)&&it.zone!=='Combi') it.zone=ZFIX(it.zone||''); if(it.itemType==='armor'&&it.zone&&!ARM_Z.includes(it.zone)) it.zone=armZoneOf(armOf(it.zone)); if(!isWeapon(it)&&it.itemType!=='armor'&&it.zone) it.zone=it.itemType==='backpack'?'':'Équip'; });
  return c;
}
/* Partager la sauvegarde : menu de partage du téléphone (« Enregistrer dans Fichiers », Drive, mail…), sinon téléchargement */
async function shareSave(txt,name,done){
  /* Chrome Android refuse de partager les extensions inconnues (.adb) : on y partage « nom.adb.txt » (texte), que l'appli rouvre normalement */
  const andro=/Android/i.test(navigator.userAgent), f=andro?new File([txt],name+'.txt',{type:'text/plain'}):new File([txt],name,{type:'application/json'});
  if(navigator.share&&navigator.canShare&&navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f],title:name}); done&&done(); return; }catch(e){ if(e.name==='AbortError') return; } }
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'})); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); done&&done(); }
const SHARE_I='<path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v8h14v-8"/>';
function serialize(){ return JSON.stringify({format:'aldebaran-adb',kind:'joueur',version:2,savedAt:new Date().toISOString(),character:C},null,2); }
function fileBase(){ return (C.name||'personnage').trim().replace(/[^\p{L}\p{N}_-]+/gu,'_')||'personnage'; }
const Store={ // point d'entrée unique : Firebase prendra le relais ici
  last:'', /* fiche : localStorage + copie IndexedDB (photos, pièces jointes) ; au démarrage la plus récente gagne */
  saveLocal(force){ const body=JSON.stringify(C); if(!force&&body===this.last) return true; this.last=body; const txt=serialize();
    if(!ls.set(LS_SHEET,txt)){ try{ localStorage.removeItem(LS_SHEET); }catch(e){} } if(typeof idb!=='undefined') idb.set('sheet',txt); return true; },
  loadLocal(){ try{const d=JSON.parse(ls.get(LS_SHEET)||'null'); return d?normalize(d.character||d):null;}catch(e){return null;} },
  saveCat(){ return ls.set(LS_CAT,catSerialize()); },
  loadCat(){ try{ const d=JSON.parse(ls.get(LS_CAT)||'null'); return d&&Array.isArray(d.items)?d.items:[]; }catch(e){ return []; } }
};
if(window.__ADB_SHEET_VIEW){ document.documentElement.classList.add('sheetview'); ['keydown','beforeinput','paste','drop','dragstart','contextmenu'].forEach(t=>document.addEventListener(t,e=>{ if(t==='keydown'&&e.key==='Escape') return; if(e.target&&e.target.closest&&e.target.closest('#dlg')) return; e.preventDefault(); e.stopPropagation(); },true)); document.addEventListener('focusin',e=>{ if(e.target.matches&&e.target.matches('input,textarea,select')&&!e.target.closest('#dlg')) e.target.blur(); },true); Store.saveLocal=()=>true; Store.saveCat=()=>true; Store.loadLocal=()=>{ try{ return window.__ADB_SHEET_DATA&&window.__ADB_SHEET_DATA.stats?normalize(JSON.parse(JSON.stringify(window.__ADB_SHEET_DATA))):null; }catch(e){ return null; } };
  window.addEventListener('message',e=>{ if(e.source!==parent||!e.data||!e.data.__adbSheet) return; try{ const d=e.data.__adbSheet; if(d&&d.stats){ C=normalize(JSON.parse(JSON.stringify(d))); renderAll(); } }catch(err){} }); }
let lsaveT=null; function markDirty(){ dirty=true; syncCat(); updateSaveState(); clearTimeout(lsaveT); lsaveT=setTimeout(()=>Store.saveLocal(),1500); }
function updateSaveState(){
  $('sdot').classList.toggle('dirty',dirty); $('sdot').title=dirty?'Modifications non enregistrées':'À jour';
  const el=$('savestate'); if(!el) return; el.classList.toggle('dirty',dirty);
  $('sdot').title=dirty?'Modifications non enregistrées':'À jour';
  if($('autostate')) $('autostate').textContent=prefs.autosave>0?`Sauvegarde auto : ${prefs.autosave==60?'chaque minute':prefs.autosave<60?'toutes les '+prefs.autosave+' s':'toutes les '+prefs.autosave/60+' min'}`:'Sauvegarde auto désactivée';
  const t=lastSaved?lastSaved.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):null;
  el.querySelector('span').textContent= dirty?'Modifié':(t?`Enregistré à ${t}`:'Pas encore enregistré');
  $('dirstate').textContent=dirHandle?`Dossier : ${dirHandle.name}${fileName?' / '+fileName:''}`:(canDir()?'Aucun dossier choisi':'');
  if(dirHandle) dirOK(false).then(ok=>{ const d=$('dirstate'); if(d&&!ok&&!/reconfirmer/.test(d.textContent)) d.textContent+=' — accès à reconfirmer : touchez Enregistrer'; });
}
/* ---------- Dossier de sauvegarde : un fichier .adb par fiche + un catalogue commun ---------- */
const CAT_FILE='catalogue.adbc', LS_CAT='aldebaran.catalogue', LS_FILE='aldebaran.joueur.fichier';
let dirHandle=null;
const idb={ op(mode,fn){ return new Promise((res,rej)=>{ let r; try{ r=indexedDB.open('aldebaran',1); }catch(e){ rej(e); return; }
    r.onupgradeneeded=()=>r.result.createObjectStore('kv');
    r.onsuccess=()=>{ try{ const tx=r.result.transaction('kv',mode), q=fn(tx.objectStore('kv')); tx.oncomplete=()=>res(q&&q.result); tx.onerror=()=>rej(tx.error); }catch(e){ rej(e); } };
    r.onerror=()=>rej(r.error); }); },
  get(k){ return this.op('readonly',st=>st.get(k)).catch(()=>null); },
  set(k,v){ return this.op('readwrite',st=>st.put(v,k)).catch(()=>null); } };
const canDir=()=>!!window.showDirectoryPicker;
async function dirOK(ask){ if(!dirHandle) return false; try{ const o={mode:'readwrite'};
  if(await dirHandle.queryPermission(o)==='granted') return true; return ask?(await dirHandle.requestPermission(o))==='granted':false; }catch(e){ return false; } }
async function readJSON(dir,name){ try{ const f=await (await dir.getFileHandle(name)).getFile(); return JSON.parse(await f.text()); }catch(e){ return null; } }
async function writeText(dir,name,txt){ const h=await dir.getFileHandle(name,{create:true}), w=await h.createWritable(); await w.write(txt); await w.close(); }
async function exists(dir,name){ try{ await dir.getFileHandle(name); return true; }catch(e){ return false; } }
async function freeName(dir){ const b=fileBase(); let n=b+'.adb', i=2; while(await exists(dir,n)) n=`${b}_${i++}.adb`; return n; }
async function writeFolder(){
  if(!fileName||!fileName.endsWith('.adb')) fileName=await freeName(dirHandle);
  await writeText(dirHandle,fileName,serialize());
  await syncCatFolder();
  ls.set(LS_FILE,fileName);
}
async function syncCatFolder(){ const d=await readJSON(dirHandle,CAT_FILE); if(d&&Array.isArray(d.items)) mergeCat(d.items); await writeText(dirHandle,CAT_FILE,catSerialize()); }
async function useDir(h){ dirHandle=h; await idb.set('dir',h); updateSaveState(); }
async function save(){
  if(dirHandle&&await dirOK(true)){ try{ await writeFolder(); afterSave(); return; }catch(e){ toast("Impossible d'écrire dans le dossier."); return; } }
  return saveAs();
}
async function saveAs(){
  if(canDir()){
    try{ const h=await showDirectoryPicker({id:'aldebaran',mode:'readwrite'}); await useDir(h); fileName=null; await writeFolder(); afterSave(); toast(`Fiche enregistrée dans « ${h.name} »`); return; }
    catch(e){ if(e&&e.name==='AbortError') return; }
  }
  // navigateur sans accès aux dossiers : on télécharge la fiche, le catalogue reste dans le navigateur
  const name=fileBase()+'.adb';
  try{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([serialize()],{type:'application/json'})); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),2000); fileName=name; afterSave(); }
  catch(e){ toast("Le téléchargement est bloqué ici. La fiche reste sauvegardée dans ce navigateur."); }
}
function afterSave(){ Store.saveLocal(); Store.saveCat(); dirty=false; lastSaved=new Date(); updateSaveState(); toast('Fiche enregistrée'); }
async function openFile(){
  if(canDir()){
    try{ const h=await showDirectoryPicker({id:'aldebaran',mode:'readwrite'}); await useDir(h);
      const d=await readJSON(h,CAT_FILE); if(d&&Array.isArray(d.items)){ mergeCat(d.items); Store.saveCat(); }
      return folderDialog(); }
    catch(e){ if(e&&e.name==='AbortError') return; }
  }
  $('file-open').click();
}
/* ouvrir une fiche (.adb, ou .adb.txt quand le téléphone ajoute .txt en la rangeant dans Fichiers) */
document.getElementById('file-open').onchange=async e=>{ const F=[...(e.target.files||[])]; e.target.value=''; for(const f of F){ const txt=await f.text(); let d=null; try{ d=JSON.parse(txt); }catch(er){}
    if(d&&d.kind==='mj'){ toast(`« ${f.name} » est une campagne du maître du destin`,true); continue; } loadText(txt,f.name.replace(/\.txt$/i,'')); } };
async function folderDialog(){
  const L=[]; try{ for await (const [n,h] of dirHandle.entries()){ if(h.kind==='file'&&/\.adb(\.txt)?$/i.test(n)){ try{ const d=JSON.parse(await (await h.getFile()).text()); if(d&&d.kind==='mj') continue; const c=d.character||d; L.push({n,name:c.name||n,race:RACE_LABEL[c.race]||'',lvl:c.level}); }catch(e){} } } }catch(e){}
  L.sort((a,b)=>a.name.localeCompare(b.name,'fr'));
  const nCat=CAT.filter(x=>!x.del).length;
  openDialog(`<h3>${esc(dirHandle.name)}</h3><p class="meta" style="text-align:left;margin:0">${L.length} fiche${L.length>1?'s':''} · catalogue de ${nCat} objet${nCat>1?'s':''}</p>
    <div class="fold">${L.map(f=>`<button type="button" data-fiche="${esc(f.n)}"><b>${esc(f.name)}</b><span>${esc(f.race)}${f.n!==f.name+'.adb'?` · ${esc(f.n)}`:''}</span></button>`).join('')||'<p class="meta">Aucune fiche dans ce dossier pour l\'instant.</p>'}</div>
    <div class="actions"><button class="btn ghost" type="button" data-close>Fermer</button><button class="btn ghost" type="button" id="fold-cur">Y enregistrer la fiche actuelle</button><button class="btn" type="button" id="fold-new">Nouvelle fiche ici</button></div>`);
  $('dlg-body').querySelectorAll('[data-fiche]').forEach(b=>b.onclick=async()=>{ const n=b.dataset.fiche;
    try{ const f=await (await dirHandle.getFileHandle(n)).getFile(); loadText(await f.text(),n,true); dlg.close(); }catch(e){ toast('Lecture impossible.'); } });
  $('fold-new').onclick=()=>{ dlg.close(); newSheet(); };
  $('fold-cur').onclick=async()=>{ fileName=null; try{ await writeFolder(); afterSave(); dlg.close(); }catch(e){ toast("Impossible d'écrire dans le dossier."); } };
}
function loadText(txt,name,inFolder){
  try{ const d=JSON.parse(txt);
    if(d.format==='aldebaran-catalogue'){ mergeCat(d.items||[]); Store.saveCat(); toast('Catalogue importé'); return; }
    C=normalize(d.character||d); fileName=name; if(!inFolder){ dirHandle=null; idb.set('dir',null); }
    dirty=false; lastSaved=new Date(); ls.set(LS_FILE,name); syncCat();
    Store.saveLocal(); renderAll(); updateSaveState(); toast(`« ${C.name||name} » ouvert`); }
  catch(e){ toast("Ce fichier n'est pas une fiche Aldebaran lisible."); }
}
function newSheet(){ C=blankCharacter(); fileName=null; lastSaved=null; dirty=false; ls.set(LS_FILE,''); Store.saveLocal(); renderAll(); updateSaveState(); playTrace(); }

/* ---------- Catalogue : chaque objet créé y est enregistré ---------- */
let CAT=[];
