const WX={raf:0,drops:[],kind:'',w:0,h:0,next:0};
/* vue en plan : ni pluie ni nuit dessinées, juste des pictos en haut à gauche */
function mapWxPaint(){ const b=$('mapwx'); if(!b) return; const k=S.weather||'', w=WXS.find(x=>x[0]===k), night=S.light===false;
  b.innerHTML=(night?`<span class="wnight" title="Nuit">${IB('moon')}</span>`:'')+(k&&w?`<span class="w${k}" title="${w[2]}">${IB(w[1])}</span>`:''); }
function renderWeather(){ const cv=$('wx'); if(!cv) return; const k=S.weather||'';  mapWxPaint();
  const vis=typeof hubNow==='function'&&hubNow()&&['rain','storm','acid','demo','cold'].includes(k); cv.hidden=!vis; const ht=board.querySelector('.hubt'); if(ht) ht.dataset.wx=k; cv.className=k; if(!vis){ cancelAnimationFrame(WX.raf); WX.raf=0; WX.kind=''; return; }
  if(WX.kind!==k){ WX.kind=k; WX.drops=[]; WX.next=performance.now()+2500+Math.random()*4000; }
  if(!WX.raf) WX.raf=requestAnimationFrame(wxTick); }
function wxTick(t){ WX.raf=0; const cv=$('wx'); if(!WX.kind||!cv||cv.hidden) return; if(document.hidden||(WX.lt&&t-WX.lt<30)){ WX.raf=requestAnimationFrame(wxTick); return; } WX.lt=t; WX.B=WX.B||[[],[],[]];   /* 30 images/s suffisent à la pluie (téléphone : moins de chauffe) */
  const r=board.getBoundingClientRect(), dpr=Math.min(2,devicePixelRatio||1), W=Math.round(r.width*dpr), H=Math.round(r.height*dpr);
  if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; }
  const K=WX.kind, storm=K==='storm'||K==='demo', snow=K==='cold', N=Math.round(r.width*r.height/(snow?3200:storm?1400:2600)), wind=snow?.05:storm?.32:.12, x=cv.getContext('2d');
  while(WX.drops.length<N) WX.drops.push({x:Math.random()*r.width*1.3-r.width*.15,y:Math.random()*r.height,v:snow?.8+Math.random()*1.2:(storm?17:12)+Math.random()*7,l:snow?1.5+Math.random()*2.5:(storm?20:14)+Math.random()*12,a:snow?.5+Math.random()*.4:.18+Math.random()*.3,p:Math.random()*6.3});
  if(WX.drops.length>N) WX.drops.length=N;
  x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,r.width,r.height); x.lineCap='round'; x.lineWidth=K==='acid'||K==='demo'?1.4:1.1; x.strokeStyle=K==='acid'?'#7dff4a':K==='demo'?'#b77bff':'#cfdcf0'; x.fillStyle='#fff';
  for(const d of WX.drops){ d.y+=d.v*2; d.x+=snow?Math.sin(t/900+d.p):d.v*wind*2; if(d.y>r.height+20){ d.y=-d.l-Math.random()*60; d.x=Math.random()*r.width*1.3-r.width*.15; }
    const b=d.a<.3?0:d.a<.4?1:2; (WX.B[b]=WX.B[b]||[]).push(d);
    if(K==='demo'&&((d.p*10|0)+(t/120|0))%7===0){ x.fillStyle=d.p>3?'#ffd6ff':'#fff2a8'; x.fillRect(d.x-1,d.y-1,2,2); } }
  [.24,.36,.5].forEach((al,b)=>{ const L=WX.B&&WX.B[b]; if(!L||!L.length) return; x.globalAlpha=snow?al+.25:al; x.beginPath(); for(const d of L){ if(snow){ x.moveTo(d.x+d.l,d.y); x.arc(d.x,d.y,d.l,0,7); } else { x.moveTo(d.x,d.y); x.lineTo(d.x-d.l*wind,d.y-d.l); } } snow?x.fill():x.stroke(); L.length=0; });   /* un seul tracé par niveau de transparence : bien moins de travail par image */
  x.globalAlpha=1;
  if(storm&&t>WX.next){ $('flash').style.background=K==='demo'?'#c79bff':''; WX.next=t+3500+Math.random()*9000; const f=$('flash'); if(f.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches) f.animate([{opacity:0},{opacity:.75,offset:.06},{opacity:.1,offset:.2},{opacity:.55,offset:.3},{opacity:0}],{duration:700,easing:'ease-out'}); }
  WX.raf=requestAnimationFrame(wxTick); }
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) renderWeather(); });





/* le panneau se met à jour quand le fond change (sauf pendant qu'on règle le curseur) */
let fondHold=false, fondCat=false;
const isImgFile=f=>f&&(/^image\//.test(f.type)||/\.(jpe?g|png|webp|gif|avif|bmp)$/i.test(f.name||''));

/* tout le volet accepte une image déposée (fichier, ou image glissée depuis une page web) */



/* =========================================================
   TABLE EN LIGNE — connexion pair-à-pair (PeerJS / WebRTC)
   Le MJ ouvre la table sous un code ; chaque joueur s'y connecte
   depuis sa fiche Aventurier (onglet Table) : il voit le plateau et
   partage sa fiche. Chaque joueur connecté a un onglet au-dessus du
   bandeau bas : on glisse son jeton sur la table (il n'apparaît pas
   tout seul), un clic sur l'onglet ouvre sa fiche.
   Rien n'est stocké sur un serveur : PeerJS sert seulement à se trouver.
   ========================================================= */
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
async function localProbe(){ try{ const ctl=new AbortController(), t=setTimeout(()=>ctl.abort(),1800);
    const base=adbLocalPage()?location.origin:`http://127.0.0.1:${ADB_LOCAL_PORT}`;
    const r=await fetch(base+'/info',{cache:'no-store',signal:ctl.signal,targetAddressSpace:adbLocalPage()?undefined:'loopback'}); clearTimeout(t); const j=await r.json(); return j&&j.app==='aldebaran-local'?j:null; }catch(e){ return null; } }

const PEERJS=['res/lib/peerjs.min.js','https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js','https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js','https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'];
function loadScript(urls){ return new Promise((res,rej)=>{ const go=i=>{ if(i>=urls.length){ rej(new Error('script')); return; } const s=document.createElement('script'); s.src=urls[i]; s.onload=res; s.onerror=()=>{ s.remove(); go(i+1); }; document.head.appendChild(s); }; go(0); }); }
const loadPeer=()=>window.Peer?Promise.resolve():loadScript(PEERJS);
/* serveur de rendez-vous : PeerJS public par défaut, réglable via localStorage « aldebaran.peer » (JSON) */
function peerOpts(){ let o={debug:0}; try{ const x=JSON.parse(localStorage.getItem('aldebaran.peer')||'null'); if(x) o=Object.assign(o,x); }catch(e){} return o; }
/* serveurs STUN/TURN : ceux de PeerJS + un relais personnel facultatif (URL d'identifiants Metered, réglée par le MJ) */
const ICE_BASE=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}];
const relayUrl=()=>{ const u=(localStorage.getItem('aldebaran.turn')||'').trim(); return /^https:\/\//.test(u)?u:''; };
async function relayIce(u){ const r=await fetch(u,{cache:'no-store'}); const j=await r.json(); if(!Array.isArray(j)||!j.length) throw new Error('vide'); return j; }
/* relais TURN intégré (Open Relay, identifiants temporaires signés : aucun compte nécessaire) */
async function openRelayIce(){ try{ const user=(Math.floor(Date.now()/1000)+12*3600)+':aldebaran', te=new TextEncoder();
  const k=await crypto.subtle.importKey('raw',te.encode('openrelayprojectsecret'),{name:'HMAC',hash:'SHA-1'},false,['sign']);
  const sig=new Uint8Array(await crypto.subtle.sign('HMAC',k,te.encode(user))), cred=btoa(String.fromCharCode(...sig)), h='staticauth.openrelay.metered.ca';
  return [{urls:[`turn:${h}:80`,`turn:${h}:80?transport=tcp`,`turn:${h}:443`,`turns:${h}:443?transport=tcp`],username:user,credential:cred}]; }catch(e){ return []; } }
async function iceOpts(){ const o=peerOpts(); if(o.config) return o; let ice=ICE_BASE.concat(await openRelayIce()); const u=relayUrl(); if(u){ try{ ice=ice.concat(await relayIce(u)); }catch(e){ toast('Serveur relais injoignable : connexion sans relais',true); } } o.config={iceServers:ice}; return o; }
const CODE_CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode=()=>Array.from({length:5},()=>CODE_CH[Math.floor(Math.random()*CODE_CH.length)]).join('');
const peerId=code=>'aldebaran-'+String(code).toLowerCase();
const NET={peer:null,lpeer:null,lon:false,local:null,conns:new Set(),pending:new Set(),status:'off',code:null};
const netUp=()=>!!(NET.peer||NET.lpeer);
const bgId=bg=>bg?bg.length+':'+bg.slice(-48):'';
const players=()=>[...NET.conns].filter(c=>c.pid);

/* envoi : le fond de carte ne part qu'une fois par joueur (et quand il change) */
/* gros messages (état de la table, fond, portraits) découpés en morceaux : WebRTC refuse ou perd les paquets trop gros */
let ckSeq=0;
function csend(c,o){ const j=JSON.stringify(o); if(j.length<14000){ c.send(o); return; } const id=(++ckSeq).toString(36)+Date.now().toString(36), N=12000, n=Math.ceil(j.length/N);
  for(let i=0;i<n;i++) c.send({t:'ck',id,i,n,s:j.slice(i*N,(i+1)*N)}); }
function netSendTo(c,m){ if(!c.open) return; try{
  if(m.t==='state'){ const id=bgId(m.bg); if(c.bgId!==id){ csend(c,{t:'bg',data:m.bg||'',kind:m.bgKind||''}); c.bgId=id; }
    { const k=m.dg&&m.dg.tbl&&m.dg.tbl.k; if(k&&/^p_/.test(k)){ c.decos=c.decos||new Set(); const di=k.slice(2); if(!c.decos.has(di)){ const d=(S.decos||[]).find(x=>x.id===di); if(d){ csend(c,{t:'deco',id:di,data:d.deco}); c.decos.add(di); } } } }   /* fond importé : envoyé une seule fois par joueur */
    const o=Object.assign({},m); delete o.bg; csend(c,o); }
  else csend(c,m); }catch(e){ console.warn('envoi au joueur impossible',e); } }
function netSend(m){ if(!NET.conns.size) return; NET.conns.forEach(c=>{ if(c.pid) netSendTo(c,m); }); }
const PL=new Map();   // joueurs de la séance : pid → {pid,name,sheet,online}
function netTo(pid,m){ if(m&&(m.t==='given'||m.t==='bought')) try{ shExpect(pid,m); }catch(e){} NET.conns.forEach(c=>{ if(c.pid===pid) netSendTo(c,m); }); }

function netStatus(st){ if(st==='wait'&&NET.lon) st='on'; NET.status=st; const b=$('b-net'); if(!b) return;
  b.classList.toggle('on',st==='on'); b.classList.toggle('wait',st==='wait');
  const n=players().length; $('net-n').textContent=st!=='off'&&n?n:'';
  b.title=st==='off'?'Table en ligne : les joueurs se connectent depuis leur fiche Aventurier':`Table en ligne · code ${NET.code} · ${n} joueur${n>1?'s':''}`;
  renderNetBody(); }

/* une connexion de joueur (en ligne ou locale : même traitement) */
function wireConn(c){
  NET.pending.add(c); netStatus(NET.status);
  c.on('open',()=>{ c.seen=Date.now(); NET.pending.delete(c); NET.conns.add(c); netStatus(NET.status); });
  c.on('iceStateChanged',st=>{ if(st==='failed'&&NET.pending.has(c)){ NET.pending.delete(c); netStatus(NET.status); toast('Un joueur n\'a pas pu se connecter (réseau bloquant) : activez le serveur relais',true); } });
  c.on('data',d=>{ c.seen=Date.now(); if(d&&d.t==='hb') return; netIn(c,d); });
  const gone=()=>{ if(NET.pending.delete(c)) netStatus(NET.status); if(NET.conns.delete(c)){ if(c.pid){ toast(`${c.name||'Un joueur'} a quitté la table`); playerGone(c); } netStatus(NET.status); } };
  c.on('close',gone); c.on('error',gone); }
/* partie locale : le serveur local tourne sur ce PC → la table y est aussi ouverte */
async function localOpen(quiet){ if(NET.lpeer||!NET.code) return !!NET.lpeer; const info=await localProbe(); NET.local=info; if(!info) return false;
  const p=new LocalPeer(peerId(NET.code)); NET.lpeer=p;
  p.on('open',()=>{ if(NET.lpeer!==p) return; const first=!NET.lon; NET.lon=true; netStatus('on'); if(first&&!quiet) toast('Partie locale ouverte : les joueurs du wifi scannent le QR code'); });
  p.on('connection',wireConn);
  const again=()=>setTimeout(()=>{ if(NET.lpeer===p&&!p.destroyed) p.reconnect(); },2500);
  p.on('disconnected',()=>{ if(NET.lpeer!==p) return; NET.lon=false; netStatus(NET.peer&&NET.peer.open?'on':'wait'); again(); });
  p.on('error',e=>{ if(NET.lpeer!==p) return;
    if(e.type==='unavailable-id'){ NET.lpeer=null; NET.lon=false; toast('Cette table est ouverte en local sur un autre onglet',true); netStatus(NET.peer?NET.status:'off'); }
    else if(e.type==='network'){ NET.lon=false; again(); } });
  return true; }
async function openTable(){
  if(netUp()) return; netStatus('wait');
  if(!S.netCode){ S.netCode=newCode(); markDirty(); }
  NET.code=S.netCode;
  await localOpen();
  try{ await loadPeer(); }catch(e){ if(NET.lpeer){ toast('Pas d\'internet : table ouverte en local seulement'); netStatus(NET.lon?'on':'wait'); } else { netStatus('off'); toast('Module réseau introuvable : vérifiez la connexion internet',true); } return; }
  const p=new Peer(peerId(NET.code),await iceOpts()); NET.peer=p;
  p.on('open',()=>{ if(NET.peer!==p) return; netStatus('on'); toast(`Table ouverte · code ${NET.code}`); });
  p.on('connection',wireConn);
  p.on('disconnected',()=>{ if(NET.peer===p&&!p.destroyed){ netStatus('wait'); setTimeout(()=>{ try{ if(NET.peer===p&&!p.destroyed) p.reconnect(); }catch(e){} },1500); } });
  p.on('error',e=>{ if(NET.peer!==p) return;
    if(e.type==='unavailable-id'){ toast('Ce code est déjà ouvert sur un autre appareil : fermez l\'autre table ou prenez un nouveau code',true); closeTable(); }
    else if(['network','server-error','socket-error','socket-closed'].includes(e.type)) netStatus('wait');
    else if(e.type==='browser-incompatible'){ toast('Ce navigateur ne gère pas la connexion directe (WebRTC)',true); closeTable(); }
    else if(e.type!=='peer-unavailable') toast('Réseau : '+e.type,true); });
}
function closeTable(){ if(typeof hubNow==='function'&&hubNow()&&S.tokens.some(t=>t.type==='player'&&t.owner)){ S.tokens=S.tokens.filter(t=>!(t.type==='player'&&t.owner)); S.order=S.order.filter(id=>tok(id)); renderAllBoard(); renderTracker(); markDirty(); }   /* table fermée : les aventuriers quittent la table */
  const p=NET.peer, lp=NET.lpeer; NET.peer=null; NET.lpeer=null; NET.lon=false; if(lp) setTimeout(()=>{ try{ lp.destroy(); }catch(e){} },100); PL.forEach(P=>clearTimeout(P.bye)); PL.clear(); if(sheetPid) closeSheet(); setTimeout(renderPtabs); NET.conns.forEach(c=>{ try{ c.send({t:'closed'}); setTimeout(()=>{ try{ c.close(); }catch(e){} },300); }catch(e){} }); NET.pending.clear(); NET.conns.clear(); if(p) try{ p.destroy(); }catch(e){} netStatus('off'); }

/* messages reçus des joueurs */
