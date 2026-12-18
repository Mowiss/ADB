
/* clic hors d'un volet : il se ferme (sauf pendant qu'un outil dessine ou pose sur le plateau) */
document.addEventListener('pointerdown',e=>{ if(isPlayer||!document.querySelector('.ldrawer.open')||e.button>0) return; const t=e.target;
  if(!t.closest||t.closest('.ldrawer,[data-left],.rail,dialog,#card,.msgbar,.timbar,.bbx,.toast,.chatac,.fracfly,#selbox')) return;
  if(t.closest('#board,#tmin')&&(tool||(typeof jetStampOn!=='undefined'&&jetStampOn))) return;
  closeLeft(); },true);
/* volets de création : chaque section (titre .subttl) se replie ; l'état est retenu */
const FOLD=(()=>{ try{ return new Set(JSON.parse(localStorage.getItem('adb-fold')||'[]')); }catch(e){ return new Set(); } })();
function foldify(box){ if(!box) return; let key=null; const did=(box.closest('.ldrawer')||{}).id||'';
  [...box.children].forEach(el=>{ if(el.classList.contains('subttl')){ key=did+'|'+(el.firstChild&&el.firstChild.nodeType===3?el.firstChild.textContent:el.textContent).trim(); el.classList.add('foldh'); el.dataset.fk=key; el.classList.toggle('shut',FOLD.has(key)); return; }
    if(key){ el.dataset.fsec=key; el.classList.toggle('foldhid',FOLD.has(key)); } }); }
document.addEventListener('click',e=>{ const h=e.target.closest('.ldrawer .subttl.foldh'); if(!h) return; const k=h.dataset.fk; if(FOLD.has(k)) FOLD.delete(k); else FOLD.add(k);
  try{ localStorage.setItem('adb-fold',JSON.stringify([...FOLD])); }catch(_){} foldify(h.parentElement); });
new MutationObserver(ms=>{ const S2=new Set(); ms.forEach(m=>{ const b=m.target.closest&&m.target.closest('.ldrawer .dscroll'); if(b) S2.add(b); }); S2.forEach(b=>foldify(b.firstElementChild&&b.firstElementChild.classList.contains('subttl')||b.querySelector(':scope>.subttl')?b:b.querySelector('.subttl')?.parentElement)); })
  .observe(document.body,{childList:true,subtree:true});
function openDrawer(id,force){ if(!id){ closeLeft(); return; } openLeft(id,force); }
/* ADB MAP côté MJ : interrupteur GPS (sinon neige NO SIGNAL chez les joueurs), pion du groupe et 5 épingles mémoire */
const gpsSt=()=>{ let G=S.gps; if(!G||typeof G.on==='object'){ const o=G||{}; G=S.gps={on:!!(o.on&&Object.values(o.on).some(Boolean)),grp:o.pos||o.grp||null,p:o.p||[]}; } if(!Array.isArray(G.p)) G.p=[]; return G; };
function gpsSend(pid,ping){ const G=gpsSt(); netTo(pid,{t:'gps',on:!!G.on,pos:G.on?G.grp:null,ping:ping?1:0}); }
function gpsSendAll(ping){ mnPlayers().forEach(P=>gpsSend(P.pid,ping)); }
function gpsOpen(){ const w=$('mapwrap'), G=gpsSt(); if(w._adm){ const b=w.querySelector('.adm-sw'); if(b) b.classList.toggle('on',!!G.on); w._adm.refresh(); return; }
  admMount(w,{mj:true,getPins:()=>({grp:gpsSt().grp,p:gpsSt().p}),
    setPin:(k,pos)=>{ const G=gpsSt(); if(k==='grp'){ G.grp=pos; gpsSendAll(); if(pos) chronoAdd('MJ','','📍 groupe déplacé sur ADB MAP'); } else G.p[+k]=pos; markDirty(); w._adm&&w._adm.pins(); },
    dock:`<button type="button" class="adm-sw${G.on?' on':''}" aria-label="GPS des joueurs"><span>GPS joueurs</span><i></i></button>`});
  const b=w.querySelector('.adm-sw'); b.addEventListener('pointerdown',e=>e.stopPropagation()); b.onclick=e=>{ e.stopPropagation(); const G=gpsSt(); G.on=!G.on; b.classList.toggle('on',G.on); gpsSendAll(G.on); markDirty(); chronoAdd('MJ','',`📡 GPS des joueurs ${G.on?'activé':'coupé'}`); toast(G.on?'GPS activé pour les joueurs':'GPS coupé : neige NO SIGNAL chez les joueurs'); }; }
function drawerOpened(id){ {
    if(id==='regles') rgRender();
    if(id==='mapdrw') gpsOpen(); } }
const STEP_LIM={'rl-n':[1,50],'rl-t':[2,10],'tm-m':[1,600]};
function bindSteppers(root){ root.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{ const i=$(b.dataset.step), L=STEP_LIM[b.dataset.step]||[0,99]; i.value=clamp((parseInt(i.value)||0)+(+b.dataset.d),L[0],L[1]); }); }

/* =========================================================
   Vue joueur : synchronisation (BroadcastChannel + stockage local)
   ========================================================= */
let bc=null; try{ if(!NETVIEW) bc=new BroadcastChannel('aldebaran-mj'); }catch(e){}
let seq=0, lastSeq=-1;
function send(m){ if(isPlayer) return; m.n=Date.now()*100+(seq++%100); m.from='mj';
  netSend(m);
  if(bc) try{ bc.postMessage(m); }catch(e){}
  if(bc&&m.t!=='state') return;   // le canal direct suffit ; le stockage local ne garde que l'état complet
  try{ localStorage.setItem(LS_SYNC,JSON.stringify(m)); }catch(e){ if(m.t==='state'){ const lite={...m,bg:m.bg&&m.bg.length>1.5e6?'':m.bg}; try{ localStorage.setItem(LS_SYNC,JSON.stringify(lite)); }catch(e2){} } } }
function publicState(){ const pub=t=>({race:t.type==='player'||t.type==='npc'?t.race:undefined,sexe:t.type==='player'?t.sexe:undefined,dir:t.dir,ang:t.ang,id:t.id,type:t.type,name:t.name,hp:t.hp,hpMax:t.hpMax,img:t.img,pim:t.type==='player'&&typeof PL!=='undefined'&&t.owner&&PL.get(t.owner)&&PL.get(t.owner).sheet?PL.get(t.owner).sheet.img||undefined:undefined,ico:t.ico,emo:t.emo,x:t.x,y:t.y,s:t.s,r:t.r,owner:t.owner||null,note:t.type==='prop'&&t.note?' ':'',kind:t.kind==='deco'?'deco':t.kind==='vehicle'?'vehicle':t.kind==='bomb'?'bomb':undefined,inveh:t.inveh||undefined,veh:t.kind==='vehicle'?{seats:(t.veh||{}).seats||0,factor:(t.veh||{}).factor||0,pax:paxOf(t).length,r:Math.round(vehR(t)*100)/100}:undefined,stamp:t.stamp||undefined,st:(ALIVE(t)&&effSt(t).length)?effSt(t):undefined,cfx:ALIVE(t)&&t.cfx&&t.cfx.length?t.cfx:undefined,avf:t.type==='player'?t.avf:undefined,avd:t.type==='player'?t.avd:undefined,lit:t.lit===false?false:undefined,dir:t.dir,ls:t.ls,lh:t.lh,lr:t.lr,hx:t.hx,hy:t.hy,rk:(t.type==='mob'||t.type==='npc')&&typeof mobRank==='function'?mobRank(t)||undefined:undefined,dl:t.type==='player'&&t.hp!=null&&t.hp<=0&&typeof deadLoot==='function'?deadLoot(t):undefined,off:t.type==='player'&&!plSeated(t.owner)?1:undefined});
  return {t:'state',atkOn:false,fight:S.fight||null,combat:S.combat?{phase:S.combat.phase,deco:S.combat.deco}:null,dexLock:!!S.dexLock,dg:dgPub(),hour:S.hour,bg:S.bg,bgKind:S.bgKind||'',bgW:S.bgW||0,bgH:S.bgH||0,geo:S.geo||null,light:S.light,weather:S.weather||'',ground:S.ground||null,grid:S.grid,drawings:S.drawings,seen:S.seen||{},blood:S.blood||[],tokens:S.tokens.filter(t=>!t.hidden&&!(t.inveh&&t.type!=='player')).map(t=>t.kind==='shop'?Object.assign(pub(t),{shop:{stock:t.shop.stock.filter(x=>x.on!==false&&x.qty>0).map(x=>({k:x.k,name:x.data.name,g:x.g,veh:!!x.veh,qty:x.qty,price:shopPrice(t,x),perPC:x.perPC?1:undefined,rar:x.veh?null:rarOf(x.data,x.g),img:x.veh?null:objImg(x.data.name)||undefined,w:x.veh||x.data.itemType==='backpack'||x.g==='cyb'?0:+x.data.weight||0,desc:x.veh?`Facteur ${x.veh.factor} · ${x.veh.kind}${x.veh.desc?'\n'+x.veh.desc:''}`:objNote(x.data)}))}}):t.kind==='item'&&!t.inbox?Object.assign(pub(t),{item:1,g:t.g||'misc',data:itemData(t),noteId:t.noteId||undefined,doc:t.doc?1:undefined}):t.inbox?{id:t.id,type:'prop',name:'',ico:'chest',img:null,x:t.x,y:t.y,s:Math.max(1,t.s||1),box:1,ct:t.ct||undefined,note:''}:pub(t)),order:S.order.filter(id=>{ const t=tok(id); return t&&!t.hidden; }),turn:turnIdForPlayers(),view:viewMsg()}; }
function turnIdForPlayers(){ const L=orderToks(), c=L[S.turn]; return c&&!c.hidden?c.id:null; }
let syncRaf=0; function sync(){ if((isPlayer||syncRaf)) return;   /* atelier : les joueurs ne voient rien */ syncRaf=requestAnimationFrame(()=>{ syncRaf=0; send(publicState()); }); }
let syncT=0; function syncLater(){ clearTimeout(syncT); syncT=setTimeout(sync,120); }
function viewMsg(){ const r=board.getBoundingClientRect(); return {cx:(r.width/2-V.x)/V.z,cy:(r.height/2-V.y)/V.z,z:V.z,w:r.width}; }
let viewRaf=0; function sendView(){ if(isPlayer||viewRaf) return; viewRaf=requestAnimationFrame(()=>{ viewRaf=0; send({t:'view',...viewMsg()}); }); }
let playerWin=null;
function openPlayerView(){ playerWin=window.open(location.href.split('?')[0].split('#')[0]+'?role=player','aldebaran-joueurs','width=1280,height=760');
  if(!playerWin){ toast('Fenêtre bloquée par le navigateur',true); return; } toast('Vue joueur ouverte : glissez-la sur le second écran'); setTimeout(sync,900); }
/* ciel : second affichage (vidéoprojecteur au plafond) qui suit l'heure et la météo de la table */
/* horloge (sous la chronologie) : change l'heure, donc la lumière des décors extérieurs intégrés et le ciel projeté */
function clkToggle(on){ const p=$('clkp'), tb=$('clk-tab'); if(!p) return; on=on==null?p.hidden:on; p.hidden=!on; tb.classList.toggle('on',on); tb.setAttribute('aria-expanded',on);
  if(on){ { const o=$('dg-clk'); if(o&&!p.contains(o)) o.closest('.dgclock').remove(); }   /* une seule horloge à la fois */ p.innerHTML='<div class="clkh"><b>Horloge</b><button type="button" class="chx" id="clk-x" aria-label="Fermer l\'horloge">'+$('clk-tab').innerHTML+'</button></div>'+clockHTML()+tspdHTML()+'<p class="clkn">Glisser ou molette pour régler l\'heure. ×1 = temps réel ; recliquer le bouton actif met en pause.</p>'; $('clk-x').onclick=()=>clkToggle(false); clockWire(); tspdWire(); }
  else p.innerHTML=''; }
/* le temps qui passe : ×1 (temps réel), ×2, ×4 ; recliquer le bouton actif met en pause */
const TRI=n=>'<svg viewBox="0 0 '+(n*8+4)+' 12" width="'+(n*8+4)+'" height="12" fill="currentColor">'+Array.from({length:n},(_,i)=>`<path d="M${2+i*8} 1.5l7 4.5-7 4.5z"/>`).join('')+'</svg>';
function tspdHTML(){ const v=S.tspd||0; return '<div class="tspd" role="group" aria-label="Vitesse du temps">'+[1,2,4,10,50].map((k,i)=>`<button type="button" data-tspd="${k}" class="${v===k?'on':''}" aria-pressed="${v===k}" title="${v===k?'Mettre le temps en pause':'Le temps passe ×'+k}"><b>×${k}</b>${TRI(i+1)}</button>`).join('')+`<button type="button" data-tspd="0" class="tspd-p${v?'':' on'}" aria-pressed="${!v}"><b>Pause</b><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg></button>`+'</div>'; }
function tspdWire(){ document.querySelectorAll('[data-tspd]').forEach(b=>b.onclick=()=>{ const k=+b.dataset.tspd; S.tspd=k&&S.tspd!==k?k:0; TSPD.last=performance.now(); markDirty(); const g=b.closest('.tspd'); if(g) g.outerHTML=tspdHTML(); tspdWire(); toast(S.tspd?`Le temps passe ×${S.tspd}`:'Temps en pause'); }); }
const TSPD={last:performance.now(),acc:0};
/* le temps passe : ×1 = temps réel ; l'horloge avance à la minute */
setInterval(()=>{ const now=performance.now(), dt=(now-TSPD.last)/3600000; TSPD.last=now; if(typeof isPlayer!=='undefined'&&isPlayer) return; if(!S||!S.tspd){ TSPD.acc=0; return; }
  ; TSPD.acc+=dt*S.tspd; if(TSPD.acc>=1/60){ const q=Math.floor(TSPD.acc*60)/60; TSPD.acc-=q; setHour(dgHour()+q,true); } },1000);

/* palette déportée : les volets de la barre du haut passent dans une 2e fenêtre (second écran) ; la table reste nue sur l'écran de jeu */
function palOn(){ return !!(PAL.win&&!PAL.win.closed&&PAL.doc); }
function palToggle(){ if(palOn()){ PAL.win.close(); palClose(); return; } palOpen(); }
function palOpen(){ const w=window.open('','aldebaran-palette','width=1180,height=820'); if(!w){ toast('Fenêtre bloquée par le navigateur : autorisez les fenêtres pour ce site',true); return; }
  const d=w.document; d.open(); d.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aldebaran — palette</title><base href="${esc(location.href.split('?')[0].split('#')[0].replace(/[^/]*$/,''))}"></head><body></body></html>`); d.close();
  const cp=n=>{ if(n.nodeName==='STYLE'||(n.nodeName==='LINK'&&/stylesheet/i.test(n.rel))) d.head.appendChild(d.importNode(n,true)); };
  PAL.qsa.call(document,'head style,head link[rel~="stylesheet"]').forEach(cp);
  const st=d.createElement('style'); st.textContent=`html,body{margin:0;height:100%;background:#100d16;overflow:hidden}body{position:relative;font-family:Quicksand,sans-serif}
    .pal-bg{position:fixed;inset:-40px;background:center/cover no-repeat var(--pbg,none);filter:blur(18px) brightness(.55) saturate(1.1);transform:scale(1.05)}
    #tmin{position:fixed!important;inset:0!important;z-index:1!important;pointer-events:none}
    .pal-hint{position:fixed;left:0;right:0;bottom:14px;text-align:center;color:rgba(244,241,234,.45);font-size:12px;letter-spacing:.08em;pointer-events:none}`; d.head.appendChild(st);
  d.body.innerHTML='<div class="pal-bg"></div><div class="pal-hint">Palette du Maître du destin · fermez cette fenêtre pour ramener les volets sur la table</div>';
  const sync=()=>{ d.documentElement.className=document.documentElement.className+' palwin'; };
  sync(); PAL.mo=new MutationObserver(sync); PAL.mo.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  PAL.ho=new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(cp))); PAL.ho.observe(document.head,{childList:true});
  PAL.win=w; PAL.doc=d; PAL.L.forEach(([t,f,o])=>d.addEventListener(t,f,o)); d.addEventListener('pointerdown',()=>{ PAL.last=d; },true); d.addEventListener('pointermove',()=>{ PAL.last=d; },true);
  tminRender(); const t=PAL.qsa.call(document,'#tmin')[0]; if(t) palSplit(t,d);
  const bg=()=>{ const u=(hubTbl()||{}).deco||''; if(PAL.bgu!==u){ PAL.bgu=u; d.body.style.setProperty('--pbg',u?`url("${u}")`:'none'); } }; bg();
  clearInterval(PAL.iv); PAL.iv=setInterval(()=>{ if(!PAL.win||PAL.win.closed) palClose(); else bg(); },700);
  w.addEventListener('pagehide',()=>setTimeout(()=>{ if(PAL.win&&PAL.win.closed) palClose(); },50));
  palBtn(); toast('Palette ouverte : glissez la fenêtre sur le second écran'); }
/* la table (personnages, heure, sang) reste sur l'écran de jeu ; seuls la barre et les volets passent dans la palette, dans une copie de #tmin qui partage les écouteurs */
function palSplit(t,d){ const P=d.createElement('div'); P.id='tmin'; P.className=t.className; d.body.appendChild(P);
  ['.tm-bar','.tm-col'].forEach(q=>{ const e=Element.prototype.querySelector.call(t,':scope>'+q); if(e) P.appendChild(d.adoptNode(e)); });
  const EQ=Element.prototype.querySelector, EA=Element.prototype.querySelectorAll;
  t.querySelector=s=>EQ.call(t,s)||EQ.call(P,s); t.querySelectorAll=s=>{ const a=EA.call(t,s), b=EA.call(P,s); return b.length?[...a,...b]:a; };
  (t._L||[]).forEach(([ty,f,o])=>P.addEventListener(ty,f,o)); t._P=P;
  const mir=()=>{ P.className=t.className; P.hidden=t.hidden; }; PAL.tmo=new MutationObserver(mir); PAL.tmo.observe(t,{attributes:true,attributeFilter:['class','hidden']}); PAL.split={t,P}; }
function palClose(){ if(!PAL.doc) return; clearInterval(PAL.iv); [PAL.mo,PAL.ho,PAL.tmo].forEach(o=>o&&o.disconnect()); const d=PAL.doc;
  PAL.L.forEach(([ty,f,o])=>{ try{ d.removeEventListener(ty,f,o); }catch(e){} });
  if(PAL.split){ const {t,P}=PAL.split; ['.tm-bar','.tm-col'].forEach(q=>{ const e=Element.prototype.querySelector.call(P,':scope>'+q); if(e) t.appendChild(document.adoptNode(e)); }); delete t.querySelector; delete t.querySelectorAll; t._P=null; PAL.split=null; }
  PAL.doc=null; PAL.win=null; PAL.last=document; PAL.bgu=null; palBtn(); tminRender(); }
function palBtn(){ const b=$('b-sky'); if(b){ b.classList.toggle('on',palOn()); b.setAttribute('aria-pressed',palOn()); } }
addEventListener('pagehide',()=>{ if(PAL.win&&!PAL.win.closed) PAL.win.close(); });
function receive(m){ if(!m) return; if(m.t==='cam'){ camIn(m); return; } if(m.t==='docview'&&isPlayer){ docFill(m); return; } if(m.t==='test'&&isPlayer){ dgTestLoad(); return; } if(window.DGTEST&&m.t!=='veh') return;
  if(!isPlayer){ if(m.t==='hello') sync(); return; }
  if(m.t==='me'){ ME=m.id; renderTokens();  return; }
  if(m.t==='veh'){ const phNew=m.ph&&(!VEHME||VEHME.ph!==m.ph); VEHME=m;
    { const t=ME&&S.tokens.find(x=>x.type==='player'&&x.owner===ME); let ch=false; if(t){ if(m.pname&&t.name!==m.pname){ t.name=m.pname.slice(0,40); ch=true; } if(m.race&&t.race!==m.race){ t.race=m.race; ch=true; } if(m.sexe&&/^[hf]$/.test(m.sexe)&&t.sexe!==m.sexe){ t.sexe=m.sexe; ch=true; } }   /* pseudo, race : la fiche change, la table suit tout de suite */
      if(ch){ if(typeof hubRender==='function') setTimeout(()=>hubRender(true),0); if(typeof tminRefresh==='function') setTimeout(tminRefresh,0); } } if(m.tv&&typeof tminSet==='function') tminSet(m.tv); if(phNew&&typeof hubRender==='function') setTimeout(()=>hubRender(true),0);  if(m.purse!=null){ PURSE=m.purse; const w=$('shopdlg'); if(w&&w.dataset.id) shopDlg(w.dataset.id); } vehBtnPaint(); return; }
  if(m.t==='bg'){ S.bg=m.data||''; S.bgKind=m.kind||''; renderBoard(); return; }
  if(m.t==='deco'){ (window.HB_DECO=window.HB_DECO||{})[m.id]=m.data; if(typeof hubRender==='function') hubRender(true); return; }
  if(m.t==='full'){  return; }
  if(m.t==='boom'){ if(typeof hubBoom==='function') hubBoom(); return; }
  if(m.t==='sys'&&m.priv){ sysMsg(m.text,true); return; }
  if(m.t==='say'&&m.priv){ bubble(m.pid,`<span><small class="to">${m.pid===ME?'→ '+esc(m.to||''):'Message privé'}</small>${esc(m.text||'')}</span>`,'say priv',m.who); return; }
  if(m.t==='closed'){ $('pwait').classList.add('gone'); S.tokens=[]; S.order=[]; renderAllBoard();  return; }   /* table fermée : NO SIGNAL */
  if(m.from!=='mj'||m.n<=lastSeq) return; lastSeq=m.n;
  if(m.t==='state'){ $('pwait').classList.add('gone');
    if(m.bg!==undefined) S.bg=m.bg;
    Object.assign(S,{atkOn:!!m.atkOn,fight:m.fight||null,combat:m.combat||null,dexLock:!!m.dexLock,dg:m.dg||null,hour:m.hour,seen:m.seen||{},blood:m.blood||[],bgKind:m.bgKind||'',bgW:m.bgW||0,bgH:m.bgH||0,geo:m.geo||null,light:m.light,weather:m.weather||'',ground:m.ground||null,grid:m.grid,drawings:m.drawings,tokens:m.tokens,order:m.order}); const L=orderToks(); S.turn=L.findIndex(t=>t.id===m.turn);
    if(myDrag){ const t=tok(myDrag.id); if(t){ t.x=myDrag.x; t.y=myDrag.y; } }
    renderAllBoard(); }
  else if(m.t==='roll') bubble(m.pid,m.e?rollHTML(0,m.rn,m.e):rollHTML(m.succ,m.dn),'',m.who);
  else if(m.t==='boom') boomFx(m.x,m.y,m.s);
  else if(m.t==='say') bubble(m.pid,(m.priv?`<span><small class="to">${m.pid===ME?'→ '+esc(m.to||''):'Message privé'}</small>${esc(m.text||'')}</span>`:esc(m.text||'')),'say'+(m.priv?' priv':''),m.who);
  else if(m.t==='sys') sysMsg(m.text,false);
  else if(m.t==='mv'){ const t=tok(m.id); if(t&&!(myDrag&&myDrag.id===m.id)){ t.x=m.x; t.y=m.y; t.s=m.s; if(m.dir!=null) t.dir=m.dir; if(m.ang!=null) t.ang=m.ang; moveTokenEl(t);    } }
  else if(m.t==='scene') sceneTitle(m.title,m.idx);
}

/* pointeurs des joueurs : une couleur par joueur, visibles de tous */
const PCOL=['#2b79bd','#33964d','#c74990','#7556c2','#d24c45','#c79600','#0e9aa7','#e07b1a'];
const pcol=pid=>{ let h=0; for(const ch of String(pid)) h=(h*31+ch.charCodeAt(0))>>>0; return PCOL[h%PCOL.length]; };

/* Contenant : « Ouvrir ? » puis l'objet sort par le dessus, dans un halo */



/* bulles de BD au-dessus du jeton du joueur (ou en bas de l'écran s'il n'a pas de jeton) */
function bubble(pid,html,cls,who){ if(typeof hubBubble==='function'&&hubBubble(pid,html,cls,who)) return; const t=pid&&S.tokens.find(x=>x.owner===pid&&x.kind!=='vehicle'); const el=document.createElement('div'); el.className='bub '+(cls||'');
  if(t){ document.querySelectorAll(`.bub[data-pid="${CSS.escape(pid)}"]`).forEach(b=>b.remove()); el.dataset.pid=pid; el.style.left=t.x+'px'; el.style.top=(t.y-36*(t.s||1))+'px'; el.innerHTML=`<div>${html}</div>`; $('world').appendChild(el); }
  else { el.classList.add('bubfix'); el.innerHTML=`<div>${who?`<span><small>${esc(who)}</small>${html}</span>`:html}</div>`; document.body.appendChild(el); }
  const life=cls==='say'?6500:4200; setTimeout(()=>el.classList.add('out'),life); setTimeout(()=>el.remove(),life+600); }
/* bulle de jet : 🏆 que des 10 parmi les réussites · 👍 réussites classiques · 👎 aucun succès sans 1 · ♟️ aucun succès avec des 1 */
function rollRes(rolls,th){ th=+th||8; const ok=rolls.filter(r=>r>=th), cls=ok.filter(r=>r<10).length, ones=rolls.filter(r=>r===1).length;
  if(ok.length&&!cls) return {e:'🏆',n:ok.length}; if(cls) return {e:'👍',n:ok.length}; if(!ones) return {e:'👎',n:rolls.length}; return {e:'♟️',n:ones}; }
const RES_E=['🏆','👍','👎','♟️'];
const rollHTML=(succ,n,e)=>RES_E.includes(e)?`${D10ICO}<b>${n}</b>${e}`:`${D10ICO}<b>${succ>0?succ:Math.max(1,n||0)}</b>${succ>0?'👍':'👎'}`;
/* CHRONOLOGIE (MJ) : tout ce qui se passe, horodaté, avec la scène ; enregistré avec la partie */
var CHR_NET=0, CHR_Q=0;
const chrKind=t=>t.kind==='item'?'item':t.kind==='shop'?'shop':(t.type==='mob'||t.type==='npc')?'mob':'';
function chrTokAdd(t){ if(isPlayer||CHR_NET||CHR_Q||!S||S.scene===undefined) return; const k=chrKind(t), n=t.name||(t.data&&t.data.name)||'?';
  if(k==='item') chronoAdd('MJ','',`📦 pose ${n} sur la table`); else if(k==='shop') chronoAdd('MJ','',`🏪 ${n} ouvre boutique`); else if(k==='mob') chronoAdd(n,'mob:'+n,'👹 entre en scène'); }
function chrTokDel(t){ if(isPlayer||CHR_NET||CHR_Q||!t) return; const k=chrKind(t), n=t.name||(t.data&&t.data.name)||'?';
  if(k==='item') chronoAdd('MJ','',`🗑️ retire ${n}`); else if(k==='shop') chronoAdd('MJ','',`🏪 ${n} ferme boutique`); else if(k==='mob') chronoAdd(n,'mob:'+n,'🚪 quitte la scène'); }
function chronoAdd(who,pid,text,sep,ctl){ if(isPlayer||!S) return; const L=S.chrono=S.chrono||[]; L.push(Object.assign({t:Date.now(),who:String(who||'MJ').slice(0,40),pid:pid||'',text:String(text||'').slice(0,200),sc:S.scene,sep:sep?1:0},ctl?{ctl:1}:{})); if(ctl&&CHR_TAB!=='ctl') CHR_NEW++; if(L.length>800) L.splice(0,L.length-800); markDirty(); chronoPaint(); }
const chrDice=(label,rolls,th,succ)=>{ const R=(rolls||[]).map(Number).filter(x=>x>0); th=+th||8; if(!R.length) return `🎲 ${label} : ${+succ||0} réussite${+succ>1?'s':''}`; const ok=R.filter(r=>r>=th).length, cr=R.filter(r=>r===10).length, ko=R.length-ok, un=R.filter(r=>r===1).length;
  return `🎲 ${label} · ${R.length}D10 [${R.join(' ')}] seuil ${th} → ${ok} réussite${ok>1?'s':''}${cr?` dont ${cr} critique${cr>1?'s':''}`:''} · ${ko} échec${ko>1?'s':''}${un?` dont ${un} fumble${un>1?'s':''}`:''}`; };
function chronoNet(c,d){ const P=PL.get(c.pid), nm=(P&&P.name)||'Joueur', it=id=>{ const t=tok(String(id)); return t?(t.name||(t.data&&t.data.name)||'objet'):'objet'; };
  const T={roll:()=>chrDice(d.label||'Jet',d.rolls,d.th,d.succ), say:()=>`💬 ${String(d.text||'').slice(0,1000)}`, use:()=>/💥/.test(d.eff||'')?`💥 fait exploser ${d.name||'un explosif'}`:`💊 consomme ${d.name||'un objet'}${d.eff?' · '+d.eff:''}`, buy:()=>{ const sh=tok(String(d.sid)); return `🛒 achète ${d.name||'un article'}${sh?` chez ${sh.name}`:''} (${(+d.price||0).toLocaleString('fr-FR')} ₿)`; },
    take:()=>`✋ prend ${it(d.id)}`, tgive:()=>{ const to=tok(String(d.to)); return `🤝 donne ${it(d.id)}${to?` à ${to.name}`:''}`; }, drop:()=>+d.bastos>0?`₿ lâche ${(+d.bastos).toLocaleString('fr-FR')} ₿ sur la table`:`📦 pose ${(d.item&&d.item.name)||'un objet'} sur la table`, shot:()=>`🔫 tire (${+d.n||1} bastos)`, tburn:()=>`🔥 ${it(d.id)} s'embrase` };
  if(T[d.t]&&c.pid) try{ chronoAdd(nm,c.pid,T[d.t]()); }catch(e){} }
/* boîte noire : toutes les 1 s, on compare l'état des personnages (PV, états, mort, combat, tour) et on note ce qui a changé, quelle qu'en soit la source */
const chrCol=pid=>!pid?'#e0b545':/^mob:/.test(pid)?'#d0675b':pcol(pid);
const CHR_W={m:null,fight:null,turn:null};
setInterval(()=>{ if(isPlayer||!S||!S.tokens) return; const M=new Map(), STL=Object.fromEntries((typeof STATUS!=='undefined'?STATUS:[]).map(x=>[x[0],x[1]]));
  S.tokens.forEach(t=>{ if(t.hp==null||t.kind==='item'||t.kind==='shop') return; M.set(t.id,{hp:+t.hp,max:+t.hpMax,st:(typeof effSt==='function'?effSt(t):(t.st||[])).slice().sort(),name:t.name||'?',pid:t.owner||'',pl:t.type==='player'}); });
  const P=CHR_W.m; CHR_W.m=M; if(!P) { CHR_W.fight=!!S.fight; CHR_W.turn=S.turn; return; }
  M.forEach((n,id)=>{ const o=P.get(id); if(!o) return; const who=n.name, pid=n.pid||('mob:'+n.name);
    if(n.hp!==o.hp){ const d=n.hp-o.hp; chronoAdd(who,pid,`${d<0?'💔':'💚'} ${d>0?'+':''}${d} PV (${n.hp}/${n.max})`);
      const dead=x=>n.pl?x<0:x<=0; if(dead(n.hp)&&!dead(o.hp)) chronoAdd(who,pid,'💀 meurt'); else if(!dead(n.hp)&&dead(o.hp)) chronoAdd(who,pid,'✨ revient à la vie'); else if(n.pl&&n.hp===0&&o.hp>0) chronoAdd(who,pid,'😵 est sonné (0 PV)'); }
    n.st.filter(k=>!o.st.includes(k)).forEach(k=>chronoAdd(who,pid,`➕ état : ${STL[k]||k}`)); o.st.filter(k=>!n.st.includes(k)).forEach(k=>chronoAdd(who,pid,`➖ fin d'état : ${STL[k]||k}`)); });
  const f=!!S.fight; if(f!==CHR_W.fight){ CHR_W.fight=f; chronoAdd('MJ','',f?'⚔️ FIGHT ! Le combat commence':'🕊️ Fin du combat'); }
  if(S.turn!==CHR_W.turn){ CHR_W.turn=S.turn; const c=S.turn>=0&&typeof orderToks==='function'?orderToks()[S.turn]:null; if(c&&f) chronoAdd(c.name||'?',c.owner||('mob:'+(c.name||'')),'👉 à son tour'); } },1000);
var CHR_TAB='chr', CHR_NEW=0;
function chrList(tab){ const L=S.chrono||[]; if(tab!=='ctl') return L.filter(e=>!e.ctl).filter((e,i,A)=>!(e.sep&&A[i+1]&&A[i+1].sep));   /* une scène ouverte puis quittée sans rien : pas de séparateur vide */ const o=[]; L.forEach((e,i)=>{ if(e.ctl) o.push(e); else if(e.sep&&L.slice(i+1).some(x=>x.ctl&&!x.sep)&&(()=>{ for(let k=i+1;k<L.length;k++){ if(L[k].sep) return false; if(L[k].ctl) return true; } return false; })()) o.push(e); }); return o; }
function chrTabs(){ const box=$('chrono'); if(!box) return; box.querySelectorAll('[data-ctab]').forEach(b=>{ const on=b.dataset.ctab===CHR_TAB; b.classList.toggle('on',on); b.setAttribute('aria-selected',on); }); const n=$('chr-ctln'); if(n){ n.textContent=CHR_NEW||''; n.hidden=!CHR_NEW; } }
function chronoPaint(){ chrTabs(); const box=$('chrono'); if(!box||box.hidden) return; const L=chrList(CHR_TAB), hm=t=>new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
  box.querySelector('.chl').innerHTML=L.length?L.slice().reverse().map(e=>e.sep?`<div class="chsep">/// ${esc(e.text)} ///</div>`:`<div class="che" style="--pc:${chrCol(e.pid)}"><b>@${esc(e.who)}</b> <i>[${hm(e.t)}]</i> – ${esc(e.text)}</div>`).join(''):(CHR_TAB==='ctl'?'<div class="che vide">Aucune anomalie dans les fiches des joueurs.':'<div class="che vide">Rien pour l\'instant.')+'</div>'; }
/* FIN DE PARTIE : séparateur dans la chronologie + résumé envoyé dans les NOTES de chaque aventurier (sans les jets du MJ ni le contrôle) */
function gameSummary(){ const L=S.chrono||[]; let k=-1; L.forEach((e,i)=>{ if(e.end) k=i; }); const E=L.slice(k+1).filter(e=>!e.ctl&&!(e.who==='MJ'&&/^🎲/.test(e.text||'')));
  const hm=t=>new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}); return E.filter((e,i,A)=>!(e.sep&&(!A[i+1]||A[i+1].sep))).map(e=>e.sep?`\n— ${e.text} —`:`[${hm(e.t)}] ${e.who} : ${e.text}`).join('\n').trim(); }
function gameEnd(){ const sum=gameSummary(), ps=mnPlayers(); openDialog(`<h3>Fin de partie ?</h3><p>Un séparateur « FIN DE PARTIE » est ajouté à la chronologie, et le résumé de la séance part dans les NOTES de ${ps.length?ps.map(P=>esc(P.name||'?')).join(', '):'chaque aventurier'}.</p><p class="hint">Les jets du maître du destin et l'onglet Contrôle n'y figurent pas. Les joueurs restent connectés.</p><div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn" type="button" id="ge-ok">Terminer la partie</button></div>`);
  $('ge-ok').onclick=()=>{ dlg.close(); const d=new Date(), title=`Résumé — partie du ${d.toLocaleDateString('fr-FR')}`;
    if(sum&&ps.length){ const n={id:Date.now(),title,content:sum.slice(0,20000),to:ps.map(P=>P.pid)}; mjNotes().unshift(n); n.to.forEach(pid=>netTo(pid,{t:'note',id:n.id,title:n.title,content:n.content,att:null})); renderMjNotes(); }
    chronoAdd('MJ','','FIN DE PARTIE',1); const e=S.chrono[S.chrono.length-1]; if(e) e.end=1; chronoPaint(); markDirty(); toast(sum?'Partie terminée : résumé envoyé dans les notes des joueurs':'Partie terminée'); }; }
function chronoPdf(){ const L=chrList(CHR_TAB), T=CHR_TAB==='ctl'?'CONTRÔLE DES FICHES':'CHRONOLOGIE'; if(!L.length){ toast(CHR_TAB==='ctl'?'Le contrôle est vide':'La chronologie est vide'); return; } const hm=t=>new Date(t).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  const html=`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${T} — ALDEBARAN</title><style>@page{size:A4;margin:14mm}body{font:10.5pt/1.5 Bastos,Quicksand,Arial,sans-serif;color:#222;margin:0}h1{font:300 22pt Bastos,'Josefin Sans',Arial,sans-serif;letter-spacing:.3em;margin:0 0 4px}.sub{color:#888;font-size:9pt;margin-bottom:14px}
  .e{margin:0 0 4px;break-inside:avoid}.e b{color:var(--pc)}.e i{font-style:normal;color:#888}.slp{display:block;width:100%;border:1px solid #bbb;margin-top:6px;break-inside:avoid}.sep{margin:14px 0 6px;font-weight:800;letter-spacing:.14em;color:#a07a12;border-bottom:1px solid #e3d6a8;padding-bottom:2px;break-after:avoid}</style></head><body>
  <h1>${T}</h1><div class="sub">ALDEBARAN · ${L.length} entrées · du ${hm(L[0].t)} au ${hm(L[L.length-1].t)}</div>
  ${L.map(e=>e.sep?`<div class="sep">/// ${esc(e.text)} ///</div>`:`<div class="e" style="--pc:${e.pid?chrCol(e.pid):'#a07a12'}"><b>@${esc(e.who)}</b> <i>[${hm(e.t)}]</i> – ${esc(e.text)}</div>`).join('')}</body></html>`;
  const w=window.open('','_blank'); if(!w){ toast('Fenêtre bloquée par le navigateur',true); return; } w.document.open(); w.document.write(html); w.document.close(); setTimeout(()=>w.print(),500); }
function chronoToggle(on){ const box=$('chrono'), tb=$('chr-tab'); if(!box) return; on=on==null?box.hidden:on; box.hidden=!on; tb.classList.toggle('on',on); tb.setAttribute('aria-expanded',on); if(on){ box.querySelector('.chl').scrollTop=0; chronoPaint(); } }
function sysMsg(text,priv){ const box=$('sysbox'); if(!box) return; const el=document.createElement('div'); el.className='sysm';
  el.innerHTML=`${IB('mega',1.7)}<span><small>Maître du destin${priv?' · pour vous':''}</small>${nkHTML(text)}</span>`; el.onclick=()=>el.remove(); box.appendChild(el);
  setTimeout(()=>el.classList.add('out'),9000); setTimeout(()=>el.remove(),9600); }


function placePtrs(){  }
/* vue à distance : la caméra suit le jeton du joueur ; sans jeton posé, pas de signal */





function sceneTitle(title,n){ const st=$('stitle'), tx=st.querySelector('text'); tx.innerHTML=[...String(title).toUpperCase()].map(ch=>`<tspan>${ch===' '?'&#160;':esc(ch)}</tspan>`).join('');
  st.querySelector('.cap').textContent=`Scène ${n}`; st.classList.add('on');
  const sp=[...tx.querySelectorAll('tspan')]; sp.forEach((s,i)=>s.animate([{strokeOpacity:1,strokeDasharray:'300 300',strokeDashoffset:300,fillOpacity:0},{strokeOpacity:1,strokeDasharray:'300 300',strokeDashoffset:0,fillOpacity:0,offset:.7},{strokeOpacity:0,strokeDasharray:'300 300',strokeDashoffset:0,fillOpacity:1}],{delay:i*60,duration:600,fill:'backwards',easing:'ease-out'}));
  const a=st.animate([{opacity:1},{opacity:1,offset:.8},{opacity:0}],{duration:3600+sp.length*60}); a.onfinish=()=>st.classList.remove('on'); }
if(bc) bc.onmessage=e=>receive(e.data);
window.addEventListener('storage',e=>{ if(!NETVIEW&&e.key===LS_SYNC&&e.newValue){ try{ receive(JSON.parse(e.newValue)); }catch(err){} } });

/* =========================================================
   Sauvegarde : fichier .adb (table MJ), sauvegarde auto réglable
   ========================================================= */
/* Partager la sauvegarde : menu de partage du téléphone (« Enregistrer dans Fichiers », Drive, mail…), sinon téléchargement */
async function shareSave(txt,name,done){
  /* Chrome Android refuse de partager les extensions inconnues (.adb) : on y partage « nom.adb.txt » (texte), que l'appli rouvre normalement */
  const andro=/Android/i.test(navigator.userAgent), f=andro?new File([txt],name+'.txt',{type:'text/plain'}):new File([txt],name,{type:'application/json'});
  if(navigator.share&&navigator.canShare&&navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f],title:name}); done&&done(); return; }catch(e){ if(e.name==='AbortError') return; } }
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'})); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); done&&done(); }
const SHARE_I='<path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v8h14v-8"/>';
if(typeof IC==='object'&&IC){ IC.share=SHARE_I; IC.volume='<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'; }
function serialize(){ snapshot(); S.view={...V}; return JSON.stringify({format:'aldebaran-adb',kind:'mj',version:1,savedAt:new Date().toISOString(),table:S}); }
/* sauvegarde locale : localStorage (rapide, ~5 Mo) + copie IndexedDB (sans limite pratique : fonds, photos, pièces jointes). Au démarrage, la plus récente gagne. */
let lastBody='';
var IMG_BOOT=false;
function saveLocal(quiet,force){ if((isPlayer||IMG_BOOT)) return true; snapshot(); S.view={...V}; const body=JSON.stringify(S); if(!force&&body===lastBody) return true;
  const at=new Date().toISOString(), txt=imgPack('{"format":"aldebaran-adb","kind":"mj","version":1,"savedAt":"'+at+'","table":'+body+'}'); lastBody=body;
  const ok=ls.set(LS_TABLE,txt); if(!ok){ try{ localStorage.removeItem(LS_TABLE); }catch(e){} } kv.set('table',txt); bakSnap(txt,at);
  if(!ok&&!quiet&&!saveLocal.warned){ saveLocal.warned=1; toast('Table volumineuse : sauvegardée dans la base du navigateur. Pensez aussi au fichier.'); } return true; }
/* toute modification est rattrapée, même sans markDirty : on compare l'état toutes les 8 s */
setInterval(()=>{ if(isPlayer||document.hidden) return; const b=lastBody; saveLocal(true); if(lastBody!==b&&b){ dirty=true; updateSaveState(); } },8000);
const flushLocal=()=>{ if(!isPlayer) saveLocal(true); };
window.addEventListener('pagehide',flushLocal); document.addEventListener('visibilitychange',()=>{ if(document.hidden) flushLocal(); });

function savePrefs(){ ls.set(LS_PREF,JSON.stringify(prefs)); }
/* mode essentiel (Paramètres) : cache les outils avancés du MJ, sans rien supprimer */
function essApply(){ document.documentElement.classList.toggle('ess',!!prefs.ess&&!isPlayer);
  if(prefs.ess&&!isPlayer){ const open=document.querySelector('.rb[aria-pressed="true"]'); if(open&&open.matches('#rb-loot,#rb-taro,#rb-fame,#rb-nara,#rb-map')) open.click(); } }
/* Dossier partagé avec les fiches Aventurier : la campagne (campagne.adb) va à côté des personnages */
const CAMP='campagne.adb', LS_FILE='aldebaran.mj.fichier';
/* historique horodaté : une copie de la table au plus toutes les 5 min (et à chaque ouverture), les 20 dernières, dans la base du navigateur */
/* IMAGES HORS DES SAUVEGARDES LOCALES : chaque image (photo, fond, avatar…) est rangée une seule fois dans la base du navigateur, sous son empreinte ;
   la copie locale de la table et l'historique ne gardent que « idb:empreinte ». Le fichier .adb exporté et le réseau, eux, restent complets.
   Garde-fou : tant qu'une image n'est pas confirmée en base, la sauvegarde garde l'image entière. */
const IMG_RE=/"(data:image\/[a-z+.-]+;base64,[A-Za-z0-9+\/=]{4000,})"/g, IMG_OK=new Set(), IMG_ING=new Set();
const imgHash=d=>{ let a=5381,b=52711; for(let i=0;i<d.length;i+=7){ const c=d.charCodeAt(i); a=(a*33)^c; b=(b*31+c)|0; } return (a>>>0).toString(36)+(b>>>0).toString(36)+d.length.toString(36); };
function imgPack(txt){ let all=true; const out=txt.replace(IMG_RE,(m,d)=>{ const h=imgHash(d); if(IMG_OK.has(h)) return '"idb:'+h+'"';
    all=false; if(!IMG_ING.has(h)){ IMG_ING.add(h); kv.get('img:'+h).then(x=>x===d?1:kv.set('img:'+h,d).then(()=>kv.get('img:'+h)).then(y=>y===d?1:0)).then(ok=>{ IMG_ING.delete(h); if(ok) IMG_OK.add(h); }); } return m; });
  return out; }
async function imgUnpack(txt){ if(!txt||txt.indexOf('"idb:')<0) return {txt,miss:0}; const H=[...new Set([...txt.matchAll(/"idb:([a-z0-9]+)"/g)].map(m=>m[1]))], M={}; let miss=0;
  for(const h of H){ const d=await kv.get('img:'+h); if(d){ M[h]=d; IMG_OK.add(h); } else miss++; }
  return {txt:txt.replace(/"idb:([a-z0-9]+)"/g,(m,h)=>M[h]?'"'+M[h]+'"':'""'),miss}; }
