async function localProbe(){ try{ const ctl=new AbortController(), t=setTimeout(()=>ctl.abort(),1800);
    const base=adbLocalPage()?location.origin:`http://127.0.0.1:${ADB_LOCAL_PORT}`;
    const r=await fetch(base+'/info',{cache:'no-store',signal:ctl.signal,targetAddressSpace:adbLocalPage()?undefined:'loopback'}); clearTimeout(t); const j=await r.json(); return j&&j.app==='aldebaran-local'?j:null; }catch(e){ return null; } }

const NET_PEERJS=['res/lib/peerjs.min.js','https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js','https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js','https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'];
function netLoad(urls){ return new Promise((res,rej)=>{ const go=i=>{ if(i>=urls.length){ rej(new Error('script')); return; } const s=document.createElement('script'); s.src=urls[i]; s.onload=res; s.onerror=()=>{ s.remove(); go(i+1); }; document.head.appendChild(s); }; go(0); }); }
const netPeerOpts=()=>{ let o={debug:0}; try{ const x=JSON.parse(localStorage.getItem('aldebaran.peer')||'null'); if(x) o=Object.assign(o,x); }catch(e){} return o; };
const ICE_BASE=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}];
/* relais TURN intégré (Open Relay, identifiants temporaires signés : aucun compte nécessaire) */
async function openRelayIce(){ try{ const user=(Math.floor(Date.now()/1000)+12*3600)+':aldebaran', te=new TextEncoder();
  const k=await crypto.subtle.importKey('raw',te.encode('openrelayprojectsecret'),{name:'HMAC',hash:'SHA-1'},false,['sign']);
  const sig=new Uint8Array(await crypto.subtle.sign('HMAC',k,te.encode(user))), cred=btoa(String.fromCharCode(...sig)), h='staticauth.openrelay.metered.ca';
  return [{urls:[`turn:${h}:80`,`turn:${h}:80?transport=tcp`,`turn:${h}:443`,`turns:${h}:443?transport=tcp`],username:user,credential:cred}]; }catch(e){ return []; } }
async function netIce(){ const o=netPeerOpts(); if(o.config) return o; let ice=ICE_BASE.concat(await openRelayIce()); const u=(localStorage.getItem('aldebaran.turn')||'').trim();
  if(/^https:\/\//.test(u)){ try{ const r=await fetch(u,{cache:'no-store'}); const j=await r.json(); if(Array.isArray(j)&&j.length) ice=ice.concat(j); }catch(e){} }
  o.config={iceServers:ice}; return o; }
var NETP=window.NETP={peer:null,conn:null,code:null,frame:null,ready:false,want:false,last:{state:null,bg:null},pid:null,retry:0};
NETP.pid=ls.get('aldebaran.joueur.netid')||('p'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)); ls.set('aldebaran.joueur.netid',NETP.pid);

function tbStatus(st,txt){ const e=$('tb-st'); e.className='tb-st '+st; e.title=txt||''; e.innerHTML=`<i></i><span>${esc(txt||'')}</span>`;
  const v=document.querySelector('.vtab[data-drawer="tabledrw"]'); if(v) v.classList.toggle('net-on',st==='on'); }
function tbMsg(t){ $('tb-msg').textContent=t||''; }
function tbShowJoin(){ $('tb-join').hidden=false; $('tb-live').hidden=true; $('tb-leave').hidden=true; if($('tb-door')) $('tb-door').hidden=true; }

/* portrait recadré, comme sur la fiche */
let netImgKey=null, netImg=null;
function sheetImg(){ const key=(C.photo||'').length+'|'+(C.photo||'').slice(-64)+JSON.stringify(C.photoCrop||null);
  if(!C.photo) return Promise.resolve(null); if(key===netImgKey) return Promise.resolve(netImg);
  return new Promise(res=>{ const im=new Image(); im.onload=()=>{ const cv=document.createElement('canvas'); cv.width=cv.height=128; const x=cv.getContext('2d'), pc=C.photoCrop;
      if(pc&&pc.w) x.drawImage(im,-pc.l*128,-pc.t*128,pc.w*128,pc.h*128); else { const s=Math.min(im.width,im.height); x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,128,128); }
      netImgKey=key; netImg=cv.toDataURL('image/webp',.82); res(netImg); };
    im.onerror=()=>res(null); im.src=C.photo; }); }
async function sheetData(){ const D=derive(C), full=JSON.parse(JSON.stringify(C)); delete full.photo; return {name:(C.name||'').trim()||'Aventurier',stats:D.r,pvMax:D.pvMax,pv:C.pv,img:await sheetImg(),full}; }
/* gros messages découpés (WebRTC perd ou refuse les paquets trop gros) */
let ckSeq=0;
function csend(c,o){ const j=JSON.stringify(o); if(j.length<14000){ c.send(o); return; } const id='p'+(++ckSeq).toString(36)+Date.now().toString(36), N=12000, n=Math.ceil(j.length/N); for(let i=0;i<n;i++) c.send({t:'ck',id,i,n,s:j.slice(i*N,(i+1)*N)}); }
const netOpen=()=>NETP.conn&&NETP.conn.open;

async function tbJoin(code){
  code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,''); $('tb-code').value=code;
  if(code.length<4){ tbMsg('Saisissez le code donné par le maître du destin.'); $('tb-code').focus(); return; }
  NETP.code=code; NETP.want=true; ls.set('aldebaran.joueur.table',code); tbMsg(''); tbStatus('wait','Connexion…');
  tbStatus('wait','1/3 · Chargement…'); const LOC=adbLocalPage();
  if(!LOC) try{ if(!window.Peer) await netLoad(NET_PEERJS); }catch(e){ tbStatus('off','Hors ligne'); tbMsg('Module réseau introuvable : vérifiez la connexion internet.'); return; }
  if(!NETP.peer||NETP.peer.destroyed){
    tbStatus('wait',LOC?'2/3 · Serveur local…':'2/3 · Serveur de rendez-vous…');
    const p=LOC?new LocalPeer():new Peer(await netIce()); NETP.peer=p;
    p.on('error',e=>{ if(NETP.peer!==p) return;
      if(e.type==='peer-unavailable'&&LOC){ tbStatus('wait','En attente de la table du maître du destin…'); }
      else if(e.type==='peer-unavailable'){ tbStatus('off','Hors ligne'); tbMsg(`Aucune table ouverte sous le code ${NETP.code}. Vérifiez le code, ou demandez au maître du destin d'ouvrir sa table.`); NETP.want=false; tbShowJoin(); }
      else if(['network','server-error','socket-error','socket-closed'].includes(e.type)){ tbStatus('wait','Réseau indisponible, nouvel essai…'); }
      else if(e.type==='browser-incompatible'){ tbStatus('off','Hors ligne'); tbMsg('Ce navigateur ne gère pas la connexion directe (WebRTC).'); }
      else tbMsg('Réseau : '+e.type); });
    p.on('disconnected',()=>{ if(NETP.peer===p&&!p.destroyed) setTimeout(()=>{ try{ p.reconnect(); }catch(e){} },1500); });
    const ok=await new Promise(res=>{ if(p.open) return res(true); p.on('open',()=>res(true)); setTimeout(()=>res(p.open),15000); });
    if(!ok){ if(NETP.peer===p){ try{ p.destroy(); }catch(e){} NETP.peer=null; NETP.want=false; tbStatus('off','Hors ligne'); tbShowJoin();
      tbMsg(LOC?'Le serveur local du maître du destin ne répond pas. Vérifiez que vous êtes sur le même wifi que lui, puis réessayez.':'Le serveur de rendez-vous ne répond pas (étape 2/3). Vérifiez la connexion internet puis réessayez dans un instant.'); } return; }
  }
  tbConnect();
}
function tbConnect(){
  if(!NETP.peer||!NETP.want) return;
  const c=NETP.peer.connect('aldebaran-'+NETP.code.toLowerCase(),{reliable:true}); NETP.conn=c;
  tbStatus('wait','3/3 · Connexion à la table…');
  const watch=()=>{ const pc=c.peerConnection; if(!pc){ if(NETP.conn===c&&!c.open) setTimeout(watch,300); return; }
    const LBL={new:'préparation',checking:'négociation réseau',connected:'connecté',completed:'connecté',disconnected:'coupure',failed:'échec réseau',closed:'fermé'};
    pc.addEventListener('iceconnectionstatechange',()=>{ if(NETP.conn!==c||c.open) return; const st=pc.iceConnectionState; tbStatus('wait','3/3 · '+(LBL[st]||st)+'…');
      if(st==='failed'&&NETP.retry>0){ clearTimeout(late); NETP.conn=null; try{ c.close(); }catch(e){} tbRetry(); return; }
      if(st==='failed'){ clearTimeout(late); NETP.want=false; NETP.conn=null; try{ c.close(); }catch(e){} tbStatus('off','Hors ligne'); tbShowJoin();
        tbMsg('La table est trouvée mais le réseau bloque la connexion, même par le relais (étape 3/3). Essayez un autre réseau (Wi-Fi ↔ 4G/5G), ou demandez au maître du destin d\'activer son propre serveur relais et de vous envoyer le lien.'); } }); };
  watch();
  const late=setTimeout(()=>{ if(NETP.conn!==c||c.open) return; if(NETP.retry>0){ NETP.conn=null; try{ c.close(); }catch(e){} tbRetry(); return; } NETP.want=false; NETP.conn=null; try{ c.close(); }catch(e){}
    tbStatus('off','Hors ligne'); tbShowJoin();
    tbMsg('La table est trouvée, mais la connexion n\'aboutit pas (étape 3/3) : votre réseau la bloque (fréquent en 4G/5G). Rechargez l\'appli et réessayez ; sinon, demandez au maître du destin d\'activer son serveur relais puis de vous renvoyer le lien ou le QR code.'); },adbLocalPage()?8000:35000);
  c.on('open',async()=>{ clearTimeout(late); NETP.retry=0; NETP.seen=Date.now(); csend(c,{t:'join',pid:NETP.pid,sheet:await sheetData()}); tbStatus('on',NETP.code); tbLive();
    setTimeout(()=>{ if(NETP.conn!==c||!c.open) return; const st=NETP.last.state; try{ c.send({t:'diag',st:st?1:0,me:st&&(st.tokens||[]).some(t=>t.owner===NETP.pid)?1:0}); }catch(e){} },9000); });
  c.on('data',d=>{ NETP.seen=Date.now(); if(d&&d.t==='hb'){ try{ c.send({t:'hb'}); }catch(e){} return; } tbIn(d); });
  c.on('close',()=>{ if(NETP.conn!==c) return; NETP.conn=null;
    if(NETP.want) tbRetry(); });
}
/* reconnexion automatique, sans limite tant que le joueur veut jouer (la partie n'est jamais perdue : le MJ renvoie tout l'état) */
function tbRetry(){ if(!NETP.want) return; NETP.retry++; const wait=Math.min(10000,1500*NETP.retry); tbStatus('wait',`Reconnexion… (${NETP.retry})`);
  clearTimeout(NETP.rt); NETP.rt=setTimeout(()=>{ if(!NETP.want||netOpen()) return; const p=NETP.peer;
    if(!p||p.destroyed){ NETP.peer=null; tbJoin(NETP.code); return; }
    if(p.disconnected){ try{ p.reconnect(); }catch(e){} setTimeout(()=>{ if(NETP.want&&!netOpen()){ NETP.conn=null; tbConnect(); } },2500); return; }
    NETP.conn=null; tbConnect(); },wait); }
setInterval(()=>{ if(NETP.want&&netOpen()&&Date.now()-(NETP.seen||Date.now())>15000){ const c=NETP.conn; NETP.conn=null; try{ c.close(); }catch(e){} tbRetry(); } },3000);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&NETP.want&&!netOpen()){ NETP.retry=0; tbRetry(); } });
const CK=new Map();
function tbIn(d){ if(!d||typeof d!=='object') return;
  if(d.t==='ck'){ let e=CK.get(d.id); if(!e){ e={n:d.n,p:[],got:0,at:Date.now()}; CK.set(d.id,e); } if(e.p[d.i]==null){ e.p[d.i]=d.s; e.got++; }
    if(e.got>=e.n){ CK.delete(d.id); let o=null; try{ o=JSON.parse(e.p.join('')); }catch(x){} if(o) tbIn(o); }
    CK.forEach((v,k)=>{ if(Date.now()-v.at>60000) CK.delete(k); }); return; }
  if(d.t==='catok'){ const was=CATOK; CATOK=!!d.on; if(was!==CATOK) toast(CATOK?'Le maître du destin vous ouvre le catalogue d\'objets':'Le maître du destin ferme le catalogue d\'objets'); addBtnSync(); return; }
  if(d.t==='sys'&&d.vib){ try{ navigator.vibrate&&navigator.vibrate([300,120,300,120,500]); }catch(e){} }
  if(d.t==='vinteg'){ const v=Math.round(+d.v); if(C.vehicle&&Number.isFinite(v)&&v!==C.vehicle.integ){ C.vehicle.integ=Math.max(0,Math.min(C.vehicle.integMax,v)); if($('engin').classList.contains('open')) renderEngin(); markDirty(); toast(`Intégrité du véhicule : ${C.vehicle.integ}`); } return; }
  if(d.t==='frac'&&FRACTURE_STAT[d.zone]){ const has=C.fractures.includes(d.zone); if(d.on&&!has) C.fractures.push(d.zone); if(!d.on&&has) C.fractures.splice(C.fractures.indexOf(d.zone),1); clampPv(); renderAll(); markDirty(); toast(`Fracture ${d.zone} : ${d.on?'infligée':'soignée'} par le maître du destin`); return; }
  if(d.t==='bought'&&d.item&&(d.item.cat==='book'||d.g==='book')&&bookHas(d.item)){ toast(`${d.item.name||'Ce livre'} est déjà dans votre bibliothèque : achat annulé`); return; }
  if(d.t==='bought'){ const p=+d.price||0; C.bastos=Math.max(0,(+C.bastos||0)-p); if(typeof shellBurst==='function') shellBurst(Math.min(8,Math.ceil(p/100)));
    if(d.veh){ const v=vehFrom(d.veh); if(!Array.isArray(C.bankVehicles)) C.bankVehicles=[]; if(!C.vehicle){ C.vehicle=v; toast(`${v.name} acheté : il est dans Engin`); } else { C.bankVehicles.unshift(v); toast(`${v.name} acheté : il attend au garage (Bank)`); } if($('engin').classList.contains('open')) renderEngin(); }
    else if(d.item){ const it=Object.assign(JSON.parse(JSON.stringify(d.item)),{id:Date.now()}); if(it.cat==='book'||d.g==='book'){ bookNote(it); toast(`${it.name||'Livre'} acheté : il est dans vos notes`); } else if(d.g==='cyb'){ it.bodyPart=''; C.cybernetics.unshift(it); } else { it.zone=''; it.equipped=false; C.inventory.unshift(it); } toast(`${it.name||'Objet'} acheté : ${p.toLocaleString('fr-FR')} ₿`); }
    renderAll(); markDirty(); return; }
  if(d.t==='vboom'){ if(C.vehicle&&(!d.vid||C.vehicle.id===d.vid)){ const n=C.vehicle.name||'Votre véhicule'; C.lastBoom=C.vehicle.id; C.vehicle=null; if($('engin').classList.contains('open')) renderEngin(); markDirty(); toast(`💥 ${n} a explosé : la soute est perdue`); } return; }
  if(d.t==='fame'&&d.id){ C.fame=C.fame||[]; if((C.fameGone||[]).includes(d.id)) return;   /* succès effacé par le joueur : on ne le reprend pas */ const old=C.fame.find(f=>f.id===d.id);
    if(old){ let ch=false; if(typeof d.img==='string'&&/^data:image\//.test(d.img)&&old.img!==d.img){ old.img=d.img; ch=true; } if(/^[crth]$/.test(d.fr)&&old.fr!==d.fr){ old.fr=d.fr; ch=true; } if(d.rot!=null&&isFinite(+d.rot)&&old.rot!==+d.rot){ old.rot=Math.max(-6,Math.min(6,+d.rot)); ch=true; }
      if(d.title&&old.title!==String(d.title)){ old.title=String(d.title); ch=true; } if(ch){ renderAll(); markDirty(); } return; }   /* renvoi : on complète (photo, cadre), sans recompter les PE */ const pe=Math.max(0,Math.min(99,Math.round(+d.pe||0)));   /* succès attribué par le MJ (les PE ne comptent qu'une fois) */
    C.fame.push(Object.assign({id:d.id,title:String(d.title||''),desc:String(d.desc||''),pe,at:+d.at||Date.now()},/^[crth]$/.test(d.fr)?{fr:d.fr}:{},isFinite(+d.rot)&&d.rot!==undefined?{rot:Math.max(-6,Math.min(6,+d.rot))}:{},typeof d.img==='string'&&/^data:image\//.test(d.img)?{img:d.img}:{})); if(pe) C.pe=(+C.pe||0)+pe; toast(`🏆 Succès : ${d.title}${pe?` · +${pe} PE`:''}`); renderAll(); markDirty(); return; }
  if(d.t==='note'&&d.id){ const n=(C.notes||[]).find(x=>x.mjId===d.id); const att=d.att&&typeof d.att.data==='string'&&/^data:/.test(d.att.data)?{name:String(d.att.name||''),type:String(d.att.type||''),data:d.att.data}:null;
    if(n){ n.title=String(d.title||''); n.content=String(d.content||''); if(att) n.att=att; else delete n.att; } else { C.notes.unshift(Object.assign({id:Date.now(),mjId:d.id,title:String(d.title||''),content:String(d.content||'')},att?{att}:{})); toast('Note reçue du maître du destin'); }
    renderNotes(); markDirty(); return; }
  if(d.t==='unnote'&&d.id){ const k=(C.notes||[]).length; C.notes=(C.notes||[]).filter(x=>x.mjId!==d.id); if(C.notes.length!==k){ renderNotes(); markDirty(); } return; }
  if(d.t==='pvmax'){ const n=Math.round(+d.d)||0; if(n){ C.pvMaxLoss=Math.max(0,(+C.pvMaxLoss||0)+n); clampPv(); renderAll(); markDirty(); toast(`PV max ${n>0?'−':'+'}${Math.abs(n)} (météo)`); } return; }
  if(d.t==='pm'&&(d.k==='pt'||d.k==='pe')&&Number.isFinite(+d.d)){ const s=Math.sign(+d.d); C[d.k]=Math.max(0,(+C[d.k]||0)+s); if(d.k==='pt') clampPv(); renderAll(); markDirty(); toast(`${d.k==='pt'?'Point de Tourment':'Point d\'Éveil'} ${s>0?'+1':'−1'} (maître du destin)`); return; }
  if(d.t==='pv'&&d.v==null&&Number.isFinite(+d.d)){ changePv(+d.d); renderAll(); markDirty(); return; }
  if(d.t==='pv'){ const v=Math.round(+d.v); if(Number.isFinite(v)&&v!==C.pv){ C.pv=v; renderAll(); markDirty(); toast(`PV : ${v} (maître du destin)`); } return; }
  if(d.t==='given'&&d.item&&+d.item.bastos>0){ const v=Math.round(+d.item.bastos); C.bastos=(+C.bastos||0)+v; renderDerived(); markDirty(); toast(`+${v.toLocaleString('fr-FR')} ₿`); return; }
  if(d.t==='given'&&d.item){ const it=Object.assign(JSON.parse(JSON.stringify(d.item)),{id:Date.now()});
    if(it.cat==='book'||d.g==='book'){ if(bookNote(it)){ markDirty(); toast(`${it.name||'Livre'} rangé dans vos notes`); } return; }
    if(d.g==='cyb'){ it.bodyPart=''; C.cybernetics.unshift(it); } else { it.zone=''; it.equipped=false; C.inventory.unshift(it); }
    renderCards(); renderDerived(); markDirty(); toast(`${it.name||'Objet'} ajouté à l'inventaire`); return; }
  if(d.t==='fx'&&(d.add||d.edit||d.del!=null)){ const ok=o=>o&&typeof o==='object', K=['name','kind','turns','stat','mod','desc'], pick=o=>{ const r={}; K.forEach(k=>{ if(o[k]!==undefined) r[k]=o[k]; }); r.name=String(r.name||'Effet').slice(0,60); r.desc=String(r.desc||'').slice(0,400); r.mod=+r.mod||0; return r; };
    if(ok(d.add)){ C.effects.push(Object.assign({id:Date.now()+Math.floor(Math.random()*1000),key:'custom'},pick(d.add))); toast(`${String(d.add.name||'Effet')} : ajouté par le maître du destin`); }
    else if(ok(d.edit)){ const e=C.effects.find(x=>x.id===+d.edit.id); if(e) Object.assign(e,pick(d.edit)); }
    else { const e=C.effects.find(x=>x.id===+d.del); C.effects=C.effects.filter(x=>x.id!==+d.del); if(e) toast(`${e.name} : retiré par le maître du destin`); }
    clampPv(); renderAll(); markDirty(); return; }
  if(d.t==='fx'&&typeof STATUS==='object'&&STATUS[d.key]){ if(d.on){ if(/^pompette/.test(d.key)) ['pompette1','pompette2','pompette3'].forEach(delFx); addFx(d.key); } else delFx(d.key);
    renderAll(); markDirty(); clearTimeout(netSheetT); (async()=>{ if(netOpen()) csend(NETP.conn,{t:'sheet',sheet:await sheetData()}); })(); toast(`${STATUS[d.key].name} : ${d.on?'ajouté':'retiré'} par le maître du destin`); return; }
  if(d.t==='gps'){ NETP.gps={on:!!d.on,pos:d.pos&&isFinite(d.pos.x)?{x:+d.pos.x,y:+d.pos.y}:null}; const w=$('mapwrap'); if(w&&w._adm) w._adm.refresh(); if(d.on&&d.ping) toast('📡 GPS activé : ADB MAP est disponible'); return; }
  if(d.t==='closed'){ NETP.want=false; tbToFrame(d); setTimeout(()=>{ tbLeave(); tbStatus('off','Table fermée'); tbMsg('Le maître du destin a fermé la table.'); },1200); return; }   /* plus de plateau figé : on revient à l'écran du code */
  if(d.t==='state') NETP.last.state=d; if(d.t==='bg') NETP.last.bg=d;
  tbToFrame(d);
}
function tbToFrame(m){ if(NETP.ready&&NETP.frame&&NETP.frame.contentWindow) NETP.frame.contentWindow.postMessage({__adb:1,m},'*'); }
/* le plateau : la vue joueur du VTT, dans un cadre */
function tbLive(){ if(!NETP.test) NETP.test=false; $('tb-join').hidden=true; $('tb-live').hidden=false; $('tb-leave').hidden=false; if($('tb-door')) $('tb-door').hidden=false;
  if(NETP.frame) return; const html=window.__ADB_APPS&&window.__ADB_APPS.mj;
  if(!html&&window.adbApp){ if(tbLive.ld) return; tbLive.ld=1; $('tb-live').insertAdjacentHTML('beforeend','<p class="meta" id="tb-ld" style="padding:20px">Chargement du plateau…</p>'); const rm=()=>{ tbLive.ld=0; const x=$('tb-ld'); if(x) x.remove(); };
    window.adbApp('mj').then(()=>{ rm(); tbLive(); }).catch(()=>{ rm(); $('tb-live').insertAdjacentHTML('beforeend','<p class="meta" id="tb-ld" style="padding:20px">Impossible de charger le plateau : vérifiez la connexion.</p>'); }); return; }
  if(!html){ $('tb-live').innerHTML='<p class="meta" style="padding:20px">Le plateau n\'est pas disponible dans cette version de l\'appli.</p>'; return; }
  const f=document.createElement('iframe'); f.className='tb-frame'; f.title='Plateau de la table'; f.setAttribute('allow','fullscreen');
  f.srcdoc=html.replace('<head>','<head><script>window.__ADB_NET_VIEW=1<'+'/script><style>html #tmin .tm-hr{right:68px!important}@media (max-width:640px){html #tmin .tm-hr{right:58px!important}html #tmin .tm-bar{right:162px!important}}</style>'); NETP.frame=f; netKb(); NETP.ready=false; $('tb-live').appendChild(f);
  /* filet : si le plateau ne répond pas (chargement raté), on le recharge tout seul */
  clearTimeout(NETP.rdT); NETP.rdT=setTimeout(()=>{ if(NETP.frame===f&&!NETP.ready&&!$('tb-live').hidden){ f.remove(); NETP.frame=null; tbLive(); } },9000); }
window.addEventListener('message',e=>{ if(!NETP.frame||e.source!==NETP.frame.contentWindow) return; const d=e.data; if(!d||!d.__adbUp||!d.m) return; const m=d.m;
  if(m.t==='ready'){ NETP.ready=true; if(CAMP.pref()&&!CAMP.on) camStart(); if(NETP.test){ vehToFrame(); tbToFrame({t:'test'}); return; } tbToFrame({t:'me',id:NETP.pid}); vehToFrame(); if(NETP.last.bg) tbToFrame(NETP.last.bg); if(NETP.last.state) tbToFrame(NETP.last.state); else if(netOpen()) NETP.conn.send({t:'resync'});   /* l'état n'est pas encore là : on le redemande */ if(NETP.cast) tbToFrame({t:'cast',on:true}); }
  else if(m.t==='open'&&netOpen()) NETP.conn.send({t:'open',id:String(m.id)});
  else if(m.t==='buy'&&netOpen()&&m.perPC){ bpAsk(+m.price||0,n=>{ if(!netOpen()) return; NETP.conn.send({t:'buy',sid:m.sid,k:m.k,price:m.price,n}); }); }
  else if(m.t==='buy'&&netOpen()){ if((+C.bastos||0)<(+m.price||0)){ toast('Pas assez de Bastos.'); vehToFrame(); return; } if(+m.w>0&&derive(C).room<+m.w){ toast(`Trop lourd : même en vous surchargeant, il faudrait ${m.w} PC.`); vehToFrame(); return; } NETP.conn.send({t:'buy',sid:m.sid,k:m.k,price:m.price}); }
  else if(m.t==='endturn'&&netOpen()) NETP.conn.send({t:'endturn'});
  else if(m.t==='docget'&&netOpen()) NETP.conn.send({t:'docget',id:String(m.id)});
  else if(m.t==='tburn'&&netOpen()) NETP.conn.send({t:'tburn',id:String(m.id)});
  else if(m.t==='tgive'&&netOpen()) NETP.conn.send({t:'tgive',id:String(m.id),to:String(m.to)});
  else if(m.t==='tmove'&&netOpen()) NETP.conn.send({t:'tmove',id:String(m.id),hx:+m.hx||0,hy:+m.hy||0});
  else if(m.t==='mysheet'){ if(typeof H!=='undefined'){} const sg=$('tbseg'); if(document.documentElement.classList.contains('pl-land')||document.documentElement.classList.contains('tbcenter')){ const b=document.querySelector('#tbseg [data-v="body"]'); if(b) b.click(); else openDrawer(null); } else openDrawer(null); }
  else if(m.t==='hub'){ NETP.hub=!!m.on; window.__adbHub=NETP.hub; const f=$('inv-floordrop'); if(f){ f.title=NETP.hub?'Lâcher ici pour poser sur la table':'Lâcher ici pour poser au sol'; } }
  else if(m.t==='veh'&&netOpen()){ if(C.vehicle) NETP.conn.send({t:'veh'}); }
  else if(m.t==='say'&&netOpen()) NETP.conn.send({t:'say',text:String(m.text||'').slice(0,1000)});
  else if(m.t==='take'&&netOpen()){ const st=NETP.last.state, t=st&&(st.tokens||[]).find(x=>x.id===m.id); if(!t||!t.item) return; const d=t.data||{}, w=+d.weight||0;
    const fits=d.itemType==='backpack'||(t.g==='cyb'&&d.type!=='cybernetic')||derive(C).room-w>=0;
    if(!fits){ tbToFrame({t:'full',id:t.id}); toast('Plus de place dans l\'inventaire'); return; }
    NETP.conn.send({t:'take',id:String(t.id)}); } });
function vehToFrame(){ const v=C.vehicle; let per=null; try{ per=derive(C).r.PER; }catch(e){} tbToFrame({t:'veh',pname:(C.name||'').trim(),sexe:C.sexe||'',has:!!v,name:v?(v.name||'Véhicule'):'',purse:+C.bastos||0,per,race:C.race||'humain',av3:C.avatar3d||null,av:C.avatarImg||null,ph:netImg||null,tv:(typeof A11Y!=='undefined'&&A11Y.P.tv)||'min',gore:typeof A11Y!=='undefined'&&A11Y.P.gore!=null?A11Y.P.gore:.1}); const sent=netImg||null; if(C.photo) sheetImg().then(ph=>{ if(ph&&ph!==sent) vehToFrame(); }); }
function netBoom(){ if(netOpen()) NETP.conn.send({t:'boom'}); }
function netUse(name,eff){ if(netOpen()) NETP.conn.send({t:'use',name:String(name).slice(0,60),eff:String(eff||'').slice(0,160)}); }
function netShot(n){ if(netOpen()) NETP.conn.send({t:'shot',n:Math.max(1,Math.min(12,Math.round(+n)||1)),b:Math.max(0,Math.round(+n)||0)}); }
/* lâcher un objet au sol : il apparaît près du jeton, les autres peuvent le ramasser */
function netDropBastos(n){ n=Math.round(+n)||0; if(n<1||!netOpen()) return false; NETP.conn.send({t:'drop',bastos:n}); return true; }
function netDropItem(it){ if(!netOpen()) return false; const o=JSON.parse(JSON.stringify(it)); ['id','zone','equipped','cid'].forEach(k=>delete o[k]); NETP.conn.send({t:'drop',item:o}); return true; }
function tbLeave(){ NETP.test=false; NETP.want=false; const c=NETP.conn, p=NETP.peer; let bye=false; try{ if(c&&c.open){ c.send({t:'bye'}); bye=true; } }catch(e){} NETP.conn=null; NETP.peer=null;
  setTimeout(()=>{ try{ if(c) c.close(); }catch(e){} try{ if(p) p.destroy(); }catch(e){} },bye?400:0);   /* le « au revoir » part avant de raccrocher */
  if(NETP.frame){ NETP.frame.remove(); NETP.frame=null; } NETP.ready=false; if(typeof CAMP!=='undefined'&&CAMP.on) camStop();   /* plus de table : la caméra s'éteint (elle se rallume à la prochaine table si l'option est cochée) */
  NETP.last={state:null,bg:null};
  tbStatus('off','Hors ligne'); tbShowJoin(); }

/* la fiche suit : chaque modification part vers la table, chaque jet aussi */
let netSheetT=0;
const _netMarkDirty=markDirty;
markDirty=function(){ _netMarkDirty.apply(this,arguments); vehToFrame(); if(!netOpen()) return; clearTimeout(netSheetT);
  netSheetT=setTimeout(async()=>{ if(netOpen()) csend(NETP.conn,{t:'sheet',sheet:await sheetData()}); },700); };
const _netLogRoll=logRoll;
logRoll=function(label,rolls,th,succ){ _netLogRoll.apply(this,arguments); const R=[...(rolls||[])].map(Number), n=R.filter(r=>r>=(+th||8)).length;   /* succ peut être le résultat détaillé (objet) : on envoie le nombre de réussites */
  if(netOpen()) NETP.conn.send({t:'roll',label:String(label),rolls:R,th,succ:Number.isFinite(+succ)&&typeof succ!=='object'?+succ:n}); };

$('tb-go').onclick=()=>tbJoin($('tb-code').value);
$('tb-code').addEventListener('keydown',e=>{ if(e.key==='Enter') tbJoin($('tb-code').value); });
$('tb-code').addEventListener('input',e=>{ const v=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5); if(v!==e.target.value) e.target.value=v; });
$('tb-leave').onclick=()=>{ openDialog(`<h3>Quitter la table</h3><p class="meta" style="text-align:left;margin:0">Vous ne verrez plus le plateau. Vous pourrez revenir avec le même code.</p><div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn danger" type="button" id="tb-leave-ok">Quitter</button></div>`);
  $('tb-leave-ok').onclick=()=>{ dlg.close(); tbLeave(); }; };
(()=>{ const d=document.createElement('button'); d.type='button'; d.id='tb-door'; d.hidden=true; d.setAttribute('aria-label','Quitter la table'); d.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3H6v18h7"/><path d="M13 3l6 2v14l-6 2z"/><circle cx="15.5" cy="12" r=".9" fill="currentColor" stroke="none"/></svg>'; d.onclick=()=>$('tb-leave').onclick(); $('tabledrw').appendChild(d);
  const st=document.createElement('style'); st.textContent='#tb-door{display:none}html.tbfull #tb-door:not([hidden]){display:grid;place-items:center;position:absolute;top:10px;right:16px;z-index:6;width:42px;height:42px;padding:0;border:0;border-radius:50%;background:rgba(12,12,18,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.3);cursor:pointer}#tb-door svg{width:20px;height:20px}#tb-door:hover{background:rgba(12,12,18,.75)}@media (max-width:640px){html.tbfull #tb-door:not([hidden]){top:12px;right:8px}}'; document.head.appendChild(st); })();
/* pas de veille pendant une partie (activé par défaut) */
const PWAKE={lock:null,vid:null};
const PW_HAS=()=>'wakeLock' in navigator;
function pwVideo(on){ if(on){ if(!PWAKE.vid){ const v=document.createElement('video'); v.setAttribute('playsinline',''); v.setAttribute('muted',''); v.muted=true; v.loop=true; v.title='Aldebaran';
    v.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.02;pointer-events:none;z-index:-1';
    v.innerHTML='<source src="data:video/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQRChYECGFOAZwEAAAAAAAevEU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHYTbuMU6uEElTDZ1OsggGETbuMU6uEHFO7a1OsggeZ7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsirXsYMPQkBNgI1MYXZmNjAuMTYuMTAwV0GNTGF2ZjYwLjE2LjEwMESJiECfYAAAAAAAFlSua0CmrgEAAAAAAAA414EBc8WInIbrRFmZCtOcgQAitZyDdW5kiIEAhoVWX1ZQOIOBASPjg4QdzWUA4ImwgRC6gRCagQKuAQAAAAAAAFzXgQJzxYha2l0wLsbWTZyBACK1nIN1bmSIgQCGhkFfT1BVU1aqg2MuoFa7hATEtACDgQLhkZ+BAbWIQL9AAAAAAABiZIEQY6KTT3B1c0hlYWQBATgBQB8AAAAAABJUw2dA1nNzoGPAgGfImkWjh0VOQ09ERVJEh41MYXZmNjAuMTYuMTAwc3PWY8CLY8WInIbrRFmZCtNnyKFFo4dFTkNPREVSRIeUTGF2YzYwLjMxLjEwMiBsaWJ2cHhnyKFFo4hEVVJBVElPTkSHkzAwOjAwOjAyLjAwMDAwMDAwMABzc9djwItjxYha2l0wLsbWTWfIokWjh0VOQ09ERVJEh5VMYXZjNjAuMzEuMTAyIGxpYm9wdXNnyKFFo4hEVVJBVElPTkSHkzAwOjAwOjAyLjAwODAwMDAwMAAfQ7Z1RTPngQCji4IAAIAIC+Y7I6tgo6OBAACAEAIAnQEqEAAQAABHCIWFiIWEiAICAAwNYAD+/6tQgKOKggAVgAgIrLMOxqOKggApgAgIrLMOxqOKggA9gAgIrLMOxqOKggBRgAgIrLMOxqOKggBlgAgIrLMOxqOKggB5gAgIrLMOxqOKggCNgAgIrLMOxqOKggChgAgIrLMOxqOKggC1gAgIrLMOxqOKggDJgAgIrLMOxqOKggDdgAgIrLMOxqOKggDxgAgIrLMOxqOKggEFgAgIrLMOxqOKggEZgAgIrLMOxqOKggEtgAgIrLMOxqOKggFBgAgIrLMOxqOKggFVgAgIrLMOxqOKggFpgAgIrLMOxqOKggF9gAgIrLMOxqOKggGRgAgIrLMOxqOKggGlgAgIrLMOxqOKggG5gAgIrLMOxqOKggHNgAgIrLMOxqOKggHhgAgIrLMOxqOKggH1gAgIrLMOxqOVgQH0ALEBAAEQEAAYABhYL/QACAAAo4qCAgmACAissw7Go4qCAh2ACAissw7Go4qCAjGACAissw7Go4qCAkWACAissw7Go4qCAlmACAissw7Go4qCAm2ACAissw7Go4qCAoGACAissw7Go4qCApWACAissw7Go4qCAqmACAissw7Go4qCAr2ACAissw7Go4qCAtGACAissw7Go4qCAuWACAissw7Go4qCAvmACAissw7Go4qCAw2ACAissw7Go4qCAyGACAissw7Go4qCAzWACAissw7Go4qCA0mACAissw7Go4qCA12ACAissw7Go4qCA3GACAissw7Go4qCA4WACAissw7Go4qCA5mACAissw7Go4qCA62ACAissw7Go4qCA8GACAissw7Go4qCA9WACAissw7Go4qCA+mACAissw7Go5WBA+gAsQEAARAQABgAGFgv9AAIAACjioID/YAICKyzDsajioIEEYAICKyzDsajioIEJYAICKyzDsajioIEOYAICKyzDsajioIETYAICKyzDsajioIEYYAICKyzDsajioIEdYAICKyzDsajioIEiYAICKyzDsajioIEnYAICKyzDsajioIEsYAICKyzDsajioIExYAICKyzDsajioIE2YAICKyzDsajioIE7YAICKyzDsajioIFAYAICKyzDsajioIFFYAICKyzDsajioIFKYAICKyzDsajioIFPYAICKyzDsajioIFUYAICKyzDsajioIFZYAICKyzDsajioIFeYAICKyzDsajioIFjYAICKyzDsajioIFoYAICKyzDsajioIFtYAICKyzDsajioIFyYAICKyzDsajioIF3YAICKyzDsajlYEF3ACxAQABEBAAGAAYWC/0AAgAAKOKggXxgAgIrLMOxqOKggYFgAgIrLMOxqOKggYZgAgIrLMOxqOKggYtgAgIrLMOxqOKggZBgAgIrLMOxqOKggZVgAgIrLMOxqOKggZpgAgIrLMOxqOKggZ9gAgIrLMOxqOKggaRgAgIrLMOxqOKggalgAgIrLMOxqOKgga5gAgIrLMOxqOKggbNgAgIrLMOxqOKggbhgAgIrLMOxqOKggb1gAgIrLMOxqOKggcJgAgIrLMOxqOKggcdgAgIrLMOxqOKggcxgAgIrLMOxqOKggdFgAgIrLMOxqOKggdZgAgIrLMOxqOKggdtgAgIrLMOxqOKggeBgAgIrLMOxqOKggeVgAgIrLMOxqOKggepgAgIrLMOxqOKgge9gAgIrLMOxqCToYqCB9EACAissw7GdaKEAM3+YBxTu2uRu4+zgQC3iveBAfGCAmDwgRA=" type="video/webm"><source src="data:video/mp4;base64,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X3JlZj0wIG1lX3JhbmdlPTE2IGNocm9tYV9tZT0xIHRyZWxsaXM9MCA4eDhkY3Q9MCBjcW09MCBkZWFkem9uZT0yMSwxMSBmYXN0X3Bza2lwPTEgY2hyb21hX3FwX29mZnNldD0wIHRocmVhZHM9MSBsb29rYWhlYWRfdGhyZWFkcz0xIHNsaWNlZF90aHJlYWRzPTAgbnI9MCBkZWNpbWF0ZT0xIGludGVybGFjZWQ9MCBibHVyYXlfY29tcGF0PTAgY29uc3RyYWluZWRfaW50cmE9MCBiZnJhbWVzPTAgd2VpZ2h0cD0wIGtleWludD0yNTAga2V5aW50X21pbj0yIHNjZW5lY3V0PTQwIGludHJhX3JlZnJlc2g9MCByY19sb29rYWhlYWQ9MTAgcmM9Y3JmIG1idHJlZT0xIGNyZj0yMy4wIHFjb21wPTAuNjAgcXBtaW49MCBxcG1heD02OSBxcHN0ZXA9NCBpcF9yYXRpbz0xLjQwIGFxPTE6MS4wMACAAAAADmWIhAU///8PRQABPf+AARggBwEYIAcBGCAHARggBwAAAAVBmiAU9QEYIAcBGCAHARggBwEYIAcAAAAFQZpAFPUBGCAHARggBwEYIAcBGCAHAAAABUGaYBL1ARggBwEYIAcBGCAHARggBw==" type="video/mp4">';
    document.body.appendChild(v); PWAKE.vid=v; } if(PWAKE.vid.paused) PWAKE.vid.play().catch(()=>{}); } else if(PWAKE.vid&&!PWAKE.vid.paused) PWAKE.vid.pause(); }
const pwOn=()=>ls.get('aldebaran.joueur.veille')!=='0';
async function pwApply(){ try{
  if(!PW_HAS()){ pwVideo(pwOn()&&NETP.want&&document.visibilityState==='visible'); }
  else if(pwOn()&&NETP.want&&document.visibilityState==='visible'){ if(!PWAKE.lock){ PWAKE.lock=await navigator.wakeLock.request('screen'); PWAKE.lock.addEventListener('release',()=>{ PWAKE.lock=null; }); } }
  else if(PWAKE.lock){ const l=PWAKE.lock; PWAKE.lock=null; await l.release(); }
}catch(e){} pwBtn(); }
function pwBtn(){ const b=$('tb-wake'); if(!b) return; const on=pwOn(); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false');
  b.title=on?'Pas de veille : activé':'Pas de veille : désactivé'; b.hidden=!NETP.want; }
/* 🔷 démo : une table d'essai, hors ligne, sans MJ */
(()=>{ const x=$('tb-leave'); if(!x) return; const b=document.createElement('button'); b.type='button'; b.className='tb-x tb-test'; b.id='tb-test'; b.title='Démo : une table d\'essai, hors ligne'; b.textContent='🔷'; b.hidden=true; b.style.setProperty('display','none','important');
  b.onclick=()=>tbDemo();
  x.parentNode.insertBefore(b,x);
  const st=document.createElement('style'); st.textContent='.tb-test{display:inline-grid;place-items:center}.tb-test svg{display:block}.tb-test.on{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 18%,transparent)}'; document.head.appendChild(st); })();
/* connecté à une table : le bouton 🔷 disparaît */
function tbTestUpd(){}
if($('tb-demo')) $('tb-demo').onclick=()=>tbDemo();
function tbDemo(){ if(netOpen()) return; NETP.test=true; if(typeof openDrawer==='function'&&!$('tabledrw').classList.contains('open')) openDrawer('tabledrw'); if(NETP.frame&&NETP.ready) tbToFrame({t:'test'}); else tbLive(); }
{ const _ts=tbStatus; tbStatus=function(){ _ts.apply(this,arguments); tbTestUpd(); }; }
/* « pas de veille » : se règle dans les paramètres (plus de bouton sur la table) */
document.addEventListener('visibilitychange',pwApply);
document.addEventListener('pointerdown',()=>{ if(!PW_HAS()&&pwOn()&&NETP.want) pwVideo(true); },true);
{ const _sj=tbShowJoin, _lv=tbLive; tbShowJoin=function(){ _sj.apply(this,arguments); pwApply(); }; tbLive=function(){ _lv.apply(this,arguments); pwApply(); }; }
$('tb-code').value=ls.get('aldebaran.joueur.table')||'';
tbStatus('off','Hors ligne');
if(window.__adbSrv){ try{ const u=new URL(window.__adbSrv); localStorage.setItem('aldebaran.peer',JSON.stringify({host:u.hostname,port:u.port?+u.port:(u.protocol==='https:'?443:80),path:u.pathname&&u.pathname!=='/'?u.pathname:'/',secure:u.protocol==='https:'})); }catch(e){} window.__adbSrv=null; }
if(window.__adbRelay){ try{ localStorage.setItem('aldebaran.turn',window.__adbRelay); }catch(e){} window.__adbRelay=null; }
if(window.__adbJoin){ const code=window.__adbJoin; window.__adbJoin=null; setTimeout(()=>{ openDrawer('tabledrw'); tbJoin(code); },1200); }

/* ===== Paysage : tablette (fiche + table au centre) et téléphone (table plein écran + fiche express) ===== */
{ const H=document.documentElement; let view='table';
  const css=document.createElement('style'); css.textContent=`
#tbseg,#phud,#pfab,#tbback{display:none}
html:not(.pl-body) #tbback{display:none}
html.pt-land #tbseg{display:flex;position:fixed;left:calc(var(--pw,350px) + 16px);top:calc(var(--bar) + 14px);z-index:36;padding:4px;background:var(--paper);border-radius:12px;box-shadow:0 6px 18px rgba(0,0,0,.3)}
#tbseg button{height:40px;padding:0 16px;border:0;border-radius:9px;background:none;font:700 13px var(--f-body);color:var(--ink);cursor:pointer}#tbseg button.on{background:var(--ink-strong);color:#fff}
html.tbcenter #tabledrw{transform:none!important;left:var(--pw,350px);right:40px;width:auto;padding:0;z-index:30;border:0;box-shadow:none!important;top:calc(var(--bar) + env(safe-area-inset-top,0px))}
html.tbcenter #tb-join,html.pl-land #tb-join{display:none!important}html.tbcenter #tabledrw .tb-head{display:none}html.tbcenter #tabledrw .tb-live{border:0;border-radius:0}
html.pl-land{--bar:0px}html.pl-land .appbar,html.pl-land .vtabs{display:none}html.pl-land.vt-show .vtabs{display:flex;top:0}
html.pl-land #tabledrw{transform:none!important;left:124px;right:0;top:0;bottom:0;width:auto;padding:0;z-index:30;border:0;box-shadow:none!important}
html.pl-land #tabledrw .tb-head{display:none}html.pl-land #tabledrw .tb-live{border:0;border-radius:0}
html.tbfull #tabledrw{left:var(--tbl,0px);right:var(--vtw,52px);top:calc(var(--bar) + env(safe-area-inset-top,0px));bottom:0;width:auto;max-width:none;padding:0;z-index:30;border:0;border-radius:0;box-shadow:none!important;transition:transform .38s cubic-bezier(.4,0,.2,1)}html.tbfull #tabledrw:not(.open){transform:translateX(calc(100% + var(--vtw,52px) + 4px))!important}html.tbfull #tabledrw.open{transform:none!important}@keyframes stIn{from{transform:translateX(-100%);clip-path:inset(0 0 0 100%)}to{transform:none;clip-path:inset(0 0 0 0)}}.st-in{animation:stIn .38s cubic-bezier(.4,0,.2,1)}
html.tbfull #tabledrw .tb-head,html.tbfull #tb-join{display:none!important}html.tbjoin #tabledrw{width:min(400px,calc(100vw - var(--vtw,52px)))!important;max-width:none!important}#tb-demo{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:8px}#tb-demo svg{width:16px;height:16px}.vtab .vt-st{display:none!important}html.tbfull .vtab[data-drawer="tabledrw"].on .vt-tb{display:none!important}html.tbfull .vtab[data-drawer="tabledrw"].on .vt-st{display:block!important}html.tbfull .vtab[data-drawer="tabledrw"].on{border-left-color:transparent;color:var(--ink)}html.tbfull #tabledrw .tb-live{border:0;border-radius:0}
html.pl-land #phud{display:flex;position:fixed;left:0;top:0;bottom:0;width:124px;z-index:31;flex-direction:column;align-items:center;gap:10px;padding:12px 8px;box-sizing:border-box;background:var(--paper);border-right:1px solid var(--rule)}
#phud .hpv{display:flex;align-items:center;gap:6px}#phud .hpv button{width:28px;height:28px;border-radius:50%;border:1px solid var(--rule);background:var(--paper);font:700 15px var(--f-body);color:var(--ink);padding:0}
#phud .ring{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--hc,#2a9d4b) var(--hp,100%),var(--rule) 0)}
#phud .ring span{width:44px;height:44px;border-radius:50%;background:var(--paper);display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 16px var(--f-body);line-height:1}#phud .ring small{font-size:9px;color:var(--ink-soft);letter-spacing:.08em}
#phud .hst{display:grid;grid-template-columns:repeat(2,44px);gap:10px}
#phud .sb{position:relative;width:44px;height:44px;border-radius:50%;border:1.5px solid #9aa0ad;background:var(--paper);display:grid;place-items:center;padding:0;font:400 19px var(--f-title);color:var(--ink-strong);cursor:pointer}
#phud .sb i{position:absolute;bottom:-4px;left:50%;transform:translateX(-50%);font:700 8px var(--f-body);font-style:normal;letter-spacing:.06em;background:var(--paper);padding:0 3px;border-radius:4px}
#phud .hpa{display:flex;gap:12px;font:700 12px var(--f-body);color:var(--ink-soft)}#phud .hpa b{color:var(--ink-strong)}
html.pl-land #pfab{display:flex;flex-direction:column;gap:4px;position:fixed;right:10px;top:10px;z-index:32;padding:4px;background:var(--paper);border-radius:14px;box-shadow:0 6px 18px rgba(0,0,0,.35)}
#pfab button,#tbback{width:40px;height:40px;border:0;border-radius:11px;background:none;color:var(--ink);display:grid;place-items:center;padding:0;cursor:pointer}#pfab svg,#tbback svg{width:21px;height:21px}
html.pl-body #tbback{display:grid;position:fixed;right:52px;bottom:14px;width:52px;height:52px;border-radius:50%;background:var(--ink-strong);color:#fff;z-index:45;box-shadow:0 6px 18px rgba(0,0,0,.35)}
html.pl-land .drawer:not(#tabledrw){top:0;right:0;z-index:40}`;
  document.head.appendChild(css);
  const svg=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const seg=document.createElement('div'); seg.id='tbseg'; seg.setAttribute('role','tablist');
  seg.innerHTML='<button type="button" data-v="body">Corps</button><button type="button" data-v="table">Table</button>'; document.body.appendChild(seg);
  seg.onclick=e=>{ const b=e.target.closest('[data-v]'); if(b){ view=b.dataset.v; lay(); } };
  const hud=document.createElement('aside'); hud.id='phud'; hud.setAttribute('aria-label','Fiche express');
  hud.innerHTML=`<div class="hpv"><button type="button" data-pm="pv" data-d="-1" aria-label="Retirer 1 PV">−</button><span class="ring" id="hud-ring"><span><b id="hud-pv"></b><small>PV</small></span></span><button type="button" data-pm="pv" data-d="1" aria-label="Ajouter 1 PV">+</button></div>
    <div class="hst">${STATS.map(k=>`<button class="sb" type="button" data-roll="${k}" aria-label="Lancer ${STAT_INFO[k].name}"><b id="hud-${k}"></b><i style="color:${STAT_INFO[k].col}">${k}</i></button>`).join('')}</div>
    <div class="hpa"><span>PA <b id="hud-pa"></b></span><span>PP <b id="hud-pp"></b></span></div>`; document.body.appendChild(hud);
  const fab=document.createElement('div'); fab.id='pfab';
  fab.innerHTML=`<button type="button" data-act="sheet" title="Fiche complète">${svg('<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>')}</button><button type="button" data-act="invpanel" title="Inventaire">${svg('<path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/>')}</button><button type="button" data-act="roller" title="Jet libre">${svg('<path d="M12 2.5L2.5 10 4 15.5 12 21.5l8-6 1.5-5.5z"/><path d="M12 2.5L8 12l4 3.5 4-3.5z"/>')}</button><button type="button" data-act="more" title="Autres volets">${svg('<circle cx="6" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18" cy="12" r="1.3" fill="currentColor"/>')}</button>`;
  document.body.appendChild(fab);
  fab.onclick=e=>{ const b=e.target.closest('[data-act]'); if(!b) return; const a=b.dataset.act;
    if(a==='sheet'){ view='body'; lay(); } else if(a==='more') H.classList.toggle('vt-show'); else openDrawer(a); };
  const back=document.createElement('button'); back.id='tbback'; back.type='button'; back.title='Revenir à la table'; back.innerHTML=svg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>'); document.body.appendChild(back);
  back.onclick=()=>{ view='table'; lay(); };
  function hudUpdate(){ if(!H.classList.contains('pl-land')) return; try{ const D=derive(C), mx=D.pvMax||1, p=Math.max(0,Math.min(1,C.pv/mx));
    $('hud-pv').textContent=C.pv; const r=$('hud-ring'); r.style.setProperty('--hp',(p*100)+'%'); r.style.setProperty('--hc',C.pv<=4?'#d23b3b':'#2a9d4b');
    STATS.forEach(k=>{ $('hud-'+k).textContent=D.r[k]; }); $('hud-pa').textContent=D.pa; $('hud-pp').textContent=D.pp; }catch(e){} }
  function lay(){ const live=!$('tb-live').hidden&&!!$('tb-live').firstChild, touch=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window);
    const land=innerWidth>innerHeight, pl=land&&innerHeight<=500, pt=land&&!pl&&innerWidth>=900&&touch;
    const pw=$('panel')?$('panel').getBoundingClientRect().width:350; H.style.setProperty('--pw',Math.round(pw)+'px');
    H.classList.toggle('pt-land',pt&&live); H.classList.toggle('tbcenter',pt&&live&&view==='table');
    H.classList.toggle('pl-land',pl&&live&&view==='table'); H.classList.toggle('tbfull',live&&!pt&&!pl); H.classList.toggle('tbjoin',!$('tb-join').hidden); { const P=$('panel'), r=P?P.getBoundingClientRect():null, side=r&&r.width>0&&r.width<innerWidth*.6&&r.left<5; H.style.setProperty('--tbl',(side?Math.round(r.right):0)+'px'); H.classList.toggle('tbside',!!side); } { const v=document.querySelector('.vtabs'); if(v) H.style.setProperty('--vtw',Math.round(v.getBoundingClientRect().width)+'px'); }   /* table en ligne : l'onglet Table bascule entre la fiche et la table, sans cadre */ H.classList.toggle('pl-body',pl&&live&&view==='body'); if(!(pl&&live&&view==='table')) H.classList.remove('vt-show');
    seg.querySelectorAll('[data-v]').forEach(b=>{ const on=b.dataset.v===view; b.classList.toggle('on',on); b.setAttribute('aria-selected',on); });
    hudUpdate(); }
  const _rd=renderDerived; renderDerived=function(){ const r=_rd.apply(this,arguments); hudUpdate(); return r; };
  new MutationObserver(lay).observe($('tb-live'),{attributes:true,childList:true}); { const D=$('tabledrw'); let was=D.classList.contains('open'); new MutationObserver(()=>{ const o=D.classList.contains('open'); if(was&&!o&&H.classList.contains('tbfull')&&!matchMedia('(prefers-reduced-motion:reduce)').matches){ const el=H.classList.contains('tbside')?$('center'):$('layout'); if(el){ el.classList.remove('st-in'); void el.offsetWidth; el.classList.add('st-in'); el.addEventListener('animationend',()=>el.classList.remove('st-in'),{once:true}); } } was=o; }).observe(D,{attributes:true,attributeFilter:['class']}); }
  let t=0; addEventListener('resize',()=>{ clearTimeout(t); t=setTimeout(lay,120); }); lay(); }
}

