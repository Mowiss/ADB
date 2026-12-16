const DRAWERS=['scenario','notes','roller','loot','mapdrw','regles'];
/* clic hors d'un volet : il se ferme (sauf pendant qu'un outil dessine ou pose sur le plateau) */
document.addEventListener('pointerdown',e=>{ if(isPlayer||!document.querySelector('.ldrawer.open')||e.button>0) return; const t=e.target;
  if(!t.closest||t.closest('.ldrawer,[data-left],.rail,dialog,#card,#openask,#fpsprev,.msgbar,.timbar,.bbx,.toast,#covertip,.chatac,.fracfly,#selbox')) return;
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
function publicState(){ const pub=t=>({race:t.type==='player'||t.type==='npc'?t.race:undefined,sexe:t.type==='player'?t.sexe:undefined,dxa:t.type==='player'&&S.dexLock?(t.dxa||dexCell(t)):undefined,dxm:t.type==='player'&&S.dexLock?Math.max(0,dexMax(t)-(t.paU||0)):undefined,dir:t.dir,ang:t.ang,id:t.id,type:t.type,name:t.name,hp:t.hp,hpMax:t.hpMax,img:t.img,pim:t.type==='player'&&typeof PL!=='undefined'&&t.owner&&PL.get(t.owner)&&PL.get(t.owner).sheet?PL.get(t.owner).sheet.img||undefined:undefined,ico:t.ico,emo:t.emo,x:t.x,y:t.y,s:t.s,r:t.r,owner:t.owner||null,note:t.type==='prop'&&t.note?' ':'',kind:t.kind==='deco'?'deco':t.kind==='vehicle'?'vehicle':t.kind==='bomb'?'bomb':undefined,inveh:t.inveh||undefined,veh:t.kind==='vehicle'?{seats:(t.veh||{}).seats||0,factor:(t.veh||{}).factor||0,pax:paxOf(t).length,r:Math.round(vehR(t)*100)/100}:undefined,stamp:t.stamp||undefined,st:(ALIVE(t)&&effSt(t).length)?effSt(t):undefined,cfx:ALIVE(t)&&t.cfx&&t.cfx.length?t.cfx:undefined,avf:t.type==='player'?t.avf:undefined,av3:t.type==='player'?t.av3:undefined,avd:t.type==='player'?t.avd:undefined,lit:t.lit===false?false:undefined,dir:t.dir,ls:t.ls,lh:t.lh,lr:t.lr,hx:t.hx,hy:t.hy,rk:(t.type==='mob'||t.type==='npc')&&typeof mobRank==='function'?mobRank(t)||undefined:undefined,dl:t.type==='player'&&t.hp!=null&&t.hp<=0&&typeof deadLoot==='function'?deadLoot(t):undefined,off:t.type==='player'&&!plSeated(t.owner)?1:undefined});
  return {t:'state',atkOn:false,fight:S.fight||null,combat:S.combat?{phase:S.combat.phase,deco:S.combat.deco}:null,dexLock:!!S.dexLock,dg:dgPub(),hour:S.hour,bg:S.bg,bgKind:S.bgKind||'',bgW:S.bgW||0,bgH:S.bgH||0,geo:S.geo||null,light:S.light,weather:S.weather||'',ground:S.ground||null,grid:S.grid,drawings:S.drawings,seen:S.seen||{},blood:S.blood||[],tokens:S.tokens.filter(t=>!t.hidden&&!(t.inveh&&t.type!=='player')).map(t=>t.kind==='shop'?Object.assign(pub(t),{shop:{stock:t.shop.stock.filter(x=>x.on!==false&&x.qty>0).map(x=>({k:x.k,name:x.data.name,g:x.g,veh:!!x.veh,qty:x.qty,price:shopPrice(t,x),perPC:x.perPC?1:undefined,rar:x.veh?null:rarOf(x.data,x.g),img:x.veh?null:objImg(x.data.name)||undefined,w:x.veh||x.data.itemType==='backpack'||x.g==='cyb'?0:+x.data.weight||0,desc:x.veh?`Facteur ${x.veh.factor} · ${x.veh.kind}${x.veh.desc?'\n'+x.veh.desc:''}`:objNote(x.data)}))}}):t.kind==='item'&&!t.inbox?Object.assign(pub(t),{item:1,g:t.g||'misc',data:itemData(t),noteId:t.noteId||undefined,doc:t.doc?1:undefined}):t.inbox?{id:t.id,type:'prop',name:'',ico:'chest',img:null,x:t.x,y:t.y,s:Math.max(1,t.s||1),box:1,ct:t.ct||undefined,note:''}:pub(t)),order:S.order.filter(id=>{ const t=tok(id); return t&&!t.hidden; }),turn:turnIdForPlayers(),view:viewMsg()}; }
function turnIdForPlayers(){ const L=orderToks(), c=L[S.turn]; return c&&!c.hidden?c.id:null; }
let syncRaf=0; function sync(){ if(isPlayer||syncRaf||(window.ATL&&ATL.on)) return;   /* atelier : les joueurs ne voient rien */ syncRaf=requestAnimationFrame(()=>{ syncRaf=0; send(publicState()); }); }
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
  if(window.ATL&&ATL.on) return; TSPD.acc+=dt*S.tspd; if(TSPD.acc>=1/60){ const q=Math.floor(TSPD.acc*60)/60; TSPD.acc-=q; setHour(dgHour()+q,true); } },1000);
let skyWin=null;
function openSkyView(){ skyWin=window.open(location.href.split('?')[0].split('#')[0].replace(/[^/]*$/,'')+'res/ciel/ciel.html','aldebaran-ciel','width=1280,height=760');
  if(!skyWin){ toast('Fenêtre bloquée par le navigateur',true); return; } toast('Ciel ouvert : glissez-le sur le second affichage, double-clic pour le plein écran'); setTimeout(sync,900); }
function receive(m){ if(!m) return; if(m.t==='cam'){ camIn(m); return; } if(m.t==='docview'&&isPlayer){ docFill(m); return; } if(m.t==='test'&&isPlayer){ dgTestLoad(); return; } if(m.t==='cast'&&isPlayer){ CASTV=!!m.on; document.documentElement.classList.toggle('castv',CASTV); fpsSync(); if(CASTV) castFit(); else followMe(); renderFoW(); return; } if(window.DGTEST&&m.t!=='veh') return;
  if(!isPlayer){ if(m.t==='hello') sync(); return; }
  if(m.t==='me'){ ME=m.id; renderTokens(); followMe(); return; }
  if(m.t==='veh'){ const phNew=m.ph&&(!VEHME||VEHME.ph!==m.ph); VEHME=m;
    { const t=ME&&S.tokens.find(x=>x.type==='player'&&x.owner===ME); let ch=false; if(t){ if(m.pname&&t.name!==m.pname){ t.name=m.pname.slice(0,40); ch=true; } if(m.race&&t.race!==m.race){ t.race=m.race; ch=true; } if(m.sexe&&/^[hf]$/.test(m.sexe)&&t.sexe!==m.sexe){ t.sexe=m.sexe; ch=true; } }   /* pseudo, race : la fiche change, la table suit tout de suite */
      if(ch){ if(typeof hubRender==='function') setTimeout(()=>hubRender(true),0); if(typeof tminRefresh==='function') setTimeout(tminRefresh,0); } } if(m.tv&&typeof tminSet==='function') tminSet(m.tv); if(phNew&&typeof hubRender==='function') setTimeout(()=>hubRender(true),0); if(typeof FPS!=='undefined'){ if(m.per!=null){ FPS.per=+m.per; fpsLater(); } fpsHands(); } if(m.purse!=null){ PURSE=m.purse; const w=$('shopdlg'); if(w&&w.dataset.id) shopDlg(w.dataset.id); } vehBtnPaint(); return; }
  if(m.t==='bg'){ S.bg=m.data||''; S.bgKind=m.kind||''; renderBoard(); return; }
  if(m.t==='deco'){ (window.HB_DECO=window.HB_DECO||{})[m.id]=m.data; if(typeof hubRender==='function') hubRender(true); return; }
  if(m.t==='full'){ noRoom(m.id); return; }
  if(m.t==='boom'){ if(typeof hubBoom==='function') hubBoom(); return; }
  if(m.t==='sys'&&m.priv){ sysMsg(m.text,true); return; }
  if(m.t==='say'&&m.priv){ bubble(m.pid,`<span><small class="to">${m.pid===ME?'→ '+esc(m.to||''):'Message privé'}</small>${esc(m.text||'')}</span>`,'say priv',m.who); return; }
  if(m.t==='closed'){ followMe.closed=1; $('pwait').classList.add('gone'); S.tokens=[]; S.order=[]; renderAllBoard(); followMe(); return; }   /* table fermée : NO SIGNAL */
  if(m.from!=='mj'||m.n<=lastSeq) return; lastSeq=m.n;
  if(m.t==='state'){ $('pwait').classList.add('gone');
    if(m.bg!==undefined) S.bg=m.bg;
    Object.assign(S,{atkOn:!!m.atkOn,fight:m.fight||null,combat:m.combat||null,dexLock:!!m.dexLock,dg:m.dg||null,hour:m.hour,seen:m.seen||{},blood:m.blood||[],bgKind:m.bgKind||'',bgW:m.bgW||0,bgH:m.bgH||0,geo:m.geo||null,light:m.light,weather:m.weather||'',ground:m.ground||null,grid:m.grid,drawings:m.drawings,tokens:m.tokens,order:m.order}); const L=orderToks(); S.turn=L.findIndex(t=>t.id===m.turn);
    if(myDrag){ const t=tok(myDrag.id); if(t){ t.x=myDrag.x; t.y=myDrag.y; } }
    if(typeof fpsKeepMine==='function'&&typeof FPS!=='undefined'&&FPS.self) fpsKeepMine(tok(FPS.self));
    followMe.got=1; followMe.closed=0; renderAllBoard(); if(NETVIEW) followMe(); else if(m.view) setPlayerView(m.view); if(typeof FPS!=='undefined'&&FPS.el) fpsLater(); }
  else if(m.t==='opened'){ reveal(m.id,m.item||{},m.by); }
  else if(m.t==='roll') bubble(m.pid,m.e?rollHTML(0,m.rn,m.e):rollHTML(m.succ,m.dn),'',m.who);
  else if(m.t==='boom') boomFx(m.x,m.y,m.s);
  else if(m.t==='say') bubble(m.pid,(m.priv?`<span><small class="to">${m.pid===ME?'→ '+esc(m.to||''):'Message privé'}</small>${esc(m.text||'')}</span>`:esc(m.text||'')),'say'+(m.priv?' priv':''),m.who);
  else if(m.t==='sys') sysMsg(m.text,false);
  else if(m.t==='view'){ if(!NETVIEW) setPlayerView(m); }
  else if(m.t==='ptr'){ if(m.pid!==ME) showPtr(m); }
  else if(m.t==='mv'){ const t=tok(m.id); if(t&&!(myDrag&&myDrag.id===m.id)){ if(typeof fpsKeepMine==='function'&&fpsKeepMine(Object.assign({},t,{x:m.x,y:m.y}))) return; t.x=m.x; t.y=m.y; t.s=m.s; if(m.dir!=null) t.dir=m.dir; if(m.ang!=null) t.ang=m.ang; moveTokenEl(t); fowLater(); if(typeof fpsLater==='function') fpsLater(); if(NETVIEW&&(t.owner===ME||t.kind==='vehicle')) followMe(); } }
  else if(m.t==='ping') ping(m.x,m.y);
  else if(m.t==='measure'){ if(m.on) drawMeasure(m); else { measure=null; $('over').innerHTML=''; $('mlabel').hidden=true; } }
  else if(m.t==='scene') sceneTitle(m.title,m.idx);
}
let lastView=null;
/* pointeurs des joueurs : une couleur par joueur, visibles de tous */
const PCOL=['#2b79bd','#33964d','#c74990','#7556c2','#d24c45','#c79600','#0e9aa7','#e07b1a'];
const pcol=pid=>{ let h=0; for(const ch of String(pid)) h=(h*31+ch.charCodeAt(0))>>>0; return PCOL[h%PCOL.length]; };
const PTRS=new Map();
/* Contenant : « Ouvrir ? » puis l'objet sort par le dessus, dans un halo */
function openAsk(id,at){ const t=tok(id); if(!t) return; if(t.shop){ shopDlg(t.id); return; } let a=$('openask'); if(!a){ a=document.createElement('div'); a.id='openask'; board.appendChild(a); }
  const b=board.getBoundingClientRect(); at=at||(typeof fpsScreenOf==='function'&&fpsScreenOf(id)); if(at){ a.style.left=(at[0]-b.left)+'px'; a.style.top=(at[1]-b.top-8)+'px'; } else { const [sx,sy]=toScreen(t.x,t.y); a.style.left=(sx-b.left)+'px'; a.style.top=(sy-b.top-(t.s||1)*V.z*36-14)+'px'; }
  const box=t.box||t.inbox; a.classList.remove('full'); a.innerHTML=box?`<button type="button" class="oa-go">${IB('chest',1.8)}Ouvrir ?</button><button type="button" class="oa-x" title="Laisser fermé">${IB('x',2)}</button>`
    :`<b class="oa-n">${esc(t.name||'Objet')}</b><button type="button" class="oa-go">${IB('o_backpack',1.8)}Prendre</button><button type="button" class="oa-x" title="Laisser">${IB('x',2)}</button>`; a.hidden=false;
  a.querySelector('.oa-go').onpointerdown=e=>{ e.stopPropagation(); a.hidden=true;
    if(window.DGTEST){ /* mode test : pas de MJ, on joue l'ouverture et la prise sur place */
      const it={name:(t.data&&t.data.name)||t.name||'Objet',ico:t.ico,img:t.img||null,type:'prop'};
      if(box){ t.box=false; t.inbox=false; if(t.data&&t.data.name) t.name=t.data.name; if(typeof FPS!=='undefined'&&FPS.sprites) FPS.sprites.clear(); renderTokens(); reveal(t.id,it,'Vous'); }
      else { S.tokens=S.tokens.filter(x=>x.id!==t.id); renderTokens(); toast(`${t.name||'Objet'} : ramassé (test, rien n'est ajouté au sac)`); }
      if(typeof fpsLater==='function') fpsLater(); return; }
    up(box?{t:'open',id}:{t:'take',id}); };
  a.querySelector('.oa-x').onpointerdown=e=>{ e.stopPropagation(); a.hidden=true; }; }
function noRoom(id){ const el=document.querySelector(`.tk[data-id="${id}"]`); if(el){ el.classList.remove('nofit'); void el.offsetWidth; el.classList.add('nofit'); setTimeout(()=>el.classList.remove('nofit'),900); }
  const t=tok(id); if(!t) return; openAsk(id); const a=$('openask'); a.classList.add('full'); a.innerHTML=`${IB('o_backpack',1.8)}<b>Plus de place</b>`; clearTimeout(noRoom.T); noRoom.T=setTimeout(()=>{ a.hidden=true; },1800); }
function reveal(id,it,by){ const t=tok(id); if(!t) return; const fa=typeof fpsScreenOf==='function'&&fpsScreenOf(id,1); if(fa&&typeof FPS!=='undefined'){ fpsBurst(id,t.ct); return; }   /* vue 3D : l'animation se joue dans le décor */ const [sx,sy]=fa?[fa[0],fa[1]]:toScreen(t.x,t.y), b=board.getBoundingClientRect(), k=fa?1.3:clamp(V.z*(t.s||1)*1.4,1,2.2);
  const el=document.createElement('div'); el.className='reveal'; el.style.left=(sx-b.left)+'px'; el.style.top=(sy-b.top)+'px'; el.style.setProperty('--k',k);
  /* le contenant éclate en petits morceaux ; l'objet monte doucement et flotte dans un halo de lumière */
  const PAL={tech:['#5b6670','#8a96a0','#2fd4e8','#3a434b'],jarre:['#b4602e','#d9824a','#7a3a1a','#e8a46a'],coffre:['#7a4a22','#a8743c','#d4a24a','#4a2c12'],caisse:['#8a5a2c','#b5803e','#d9a65a','#5a3818']}[t.ct]||['#8a5a2c','#b5803e','#d9a65a','#5a3818'];
  let bits=''; for(let i=0;i<22;i++){ const a=Math.random()*Math.PI*2, d=26+Math.random()*46, sz=3+Math.random()*6; bits+=`<i style="--x:${(Math.cos(a)*d).toFixed(0)}px;--y:${(-20-Math.random()*40).toFixed(0)}px;--g:${(30+Math.random()*30).toFixed(0)}px;--r:${(Math.random()*720-360).toFixed(0)}deg;--w:${sz.toFixed(1)}px;--h:${(sz*(.5+Math.random())).toFixed(1)}px;background:${PAL[i%PAL.length]};animation-delay:${(Math.random()*.05).toFixed(2)}s"></i>`; }
  el.innerHTML=`<i class="rv-halo"></i><i class="rv-rays"></i><span class="rv-bits">${bits}</span><div class="rv-float"><div class="rv-item">${faceHTML(Object.assign({type:'prop'},it))}</div></div><b class="rv-name">${esc(it.name||'Objet')}${by?`<small>${esc(by)}</small>`:''}</b>`;
  board.appendChild(el); setTimeout(()=>el.classList.add('out'),5200); setTimeout(()=>el.remove(),6000); }
/* bulles de BD au-dessus du jeton du joueur (ou en bas de l'écran s'il n'a pas de jeton) */
function bubble(pid,html,cls,who){ if(typeof hubBubble==='function'&&hubBubble(pid,html,cls,who)) return; const t=pid&&S.tokens.find(x=>x.owner===pid&&x.kind!=='vehicle'); const el=document.createElement('div'); el.className='bub '+(cls||'');
  const fpm=document.documentElement.classList.contains('fpsmode'); if(t&&fpm) who=who||t.name;
  if(t&&!fpm){ document.querySelectorAll(`.bub[data-pid="${CSS.escape(pid)}"]`).forEach(b=>b.remove()); el.dataset.pid=pid; el.style.left=t.x+'px'; el.style.top=(t.y-36*(t.s||1))+'px'; el.innerHTML=`<div>${html}</div>`; $('world').appendChild(el); }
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
  const T={roll:()=>chrDice(d.label||'Jet',d.rolls,d.th,d.succ), say:()=>`💬 ${String(d.text||'').slice(0,140)}`, use:()=>/💥/.test(d.eff||'')?`💥 fait exploser ${d.name||'un explosif'}`:`💊 consomme ${d.name||'un objet'}${d.eff?' · '+d.eff:''}`, buy:()=>{ const sh=tok(String(d.sid)); return `🛒 achète ${d.name||'un article'}${sh?` chez ${sh.name}`:''} (${(+d.price||0).toLocaleString('fr-FR')} ₿)`; },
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
  ${L.map(e=>e.sep?`<div class="sep">/// ${esc(e.text)} ///</div>`:`<div class="e" style="--pc:${e.pid?chrCol(e.pid):'#a07a12'}"><b>@${esc(e.who)}</b> <i>[${hm(e.t)}]</i> – ${esc(e.text)}</div>`).join('')}${CHR_TAB!=='ctl'&&typeof slPrint==='function'&&slPrint()?`<div class="sep" style="break-before:auto">/// ARDOISE ///</div><img class="slp" src="${slPrint()}" alt="Dessin de l'ardoise">`:''}</body></html>`;
  const w=window.open('','_blank'); if(!w){ toast('Fenêtre bloquée par le navigateur',true); return; } w.document.open(); w.document.write(html); w.document.close(); setTimeout(()=>w.print(),500); }
function chronoToggle(on){ const box=$('chrono'), tb=$('chr-tab'); if(!box) return; on=on==null?box.hidden:on; box.hidden=!on; tb.classList.toggle('on',on); tb.setAttribute('aria-expanded',on); if(on){ box.querySelector('.chl').scrollTop=0; chronoPaint(); } }
function sysMsg(text,priv){ const box=$('sysbox'); if(!box) return; const el=document.createElement('div'); el.className='sysm';
  el.innerHTML=`${IB('mega',1.7)}<span><small>Maître du destin${priv?' · pour vous':''}</small>${nkHTML(text)}</span>`; el.onclick=()=>el.remove(); box.appendChild(el);
  setTimeout(()=>el.classList.add('out'),9000); setTimeout(()=>el.remove(),9600); }
function showPtr(m){ let p=PTRS.get(m.pid); if(!p){ const el=document.createElement('div'); el.className='ptr'; el.innerHTML='<i></i><b></b>'; board.appendChild(el); p={el}; PTRS.set(m.pid,p); }
  p.x=+m.x||0; p.y=+m.y||0; p.el.style.setProperty('--pc',m.color||pcol(m.pid)); p.el.querySelector('b').textContent=m.name||''; p.el.classList.remove('fade'); clearTimeout(p.t);
  placePtr(p); if(!m.end) p.t=setTimeout(()=>{ p.el.classList.add('fade'); p.t=setTimeout(()=>{ p.el.remove(); PTRS.delete(m.pid); },700); },3000);
  /* au relâcher : un petit écho à la couleur du joueur, puis le pointeur s'estompe */
  if(m.end){ const col=m.color||pcol(m.pid), sx=V.x+p.x*V.z, sy=V.y+p.y*V.z;
    ['','b'].forEach(c=>{ const e=document.createElement('div'); e.className='ping sm '+c; e.style.setProperty('--pc',col); e.style.left=sx+'px'; e.style.top=sy+'px'; board.appendChild(e); setTimeout(()=>e.remove(),1800); });
    p.t=setTimeout(()=>{ p.el.classList.add('fade'); p.t=setTimeout(()=>{ p.el.remove(); PTRS.delete(m.pid); },700); },350); } }
function placePtr(p){ p.el.style.left=(V.x+p.x*V.z)+'px'; p.el.style.top=(V.y+p.y*V.z)+'px'; }
function placePtrs(){ if(typeof PTRS!=='undefined') PTRS.forEach(placePtr); }
/* vue à distance : la caméra suit le jeton du joueur ; sans jeton posé, pas de signal */
function followMe(){ if(!NETVIEW) return; const t=ME?S.tokens.find(x=>x.owner===ME&&x.kind!=='vehicle'):null;
  document.documentElement.classList.remove('nosignal'); if(!t) fpsSync(); noiseRun(false);   /* la neige NO SIGNAL ne sert plus qu'au GPS (ADB MAP) */ { const w=$('nosig-why'); if(w) w.textContent=t?'':followMe.closed?'La table est fermée':followMe.got?'Le MJ doit poser votre jeton':''; } if(!t) return;
  if(CASTV){ castFit(); fpsSync(); renderFoW(); return; }
  if(!followMe.z0){ followMe.z0=1; if(V.z<.9) V.z=1.1; }
  const r=board.getBoundingClientRect(); V.x=r.width/2-t.x*V.z; V.y=r.height/2-t.y*V.z; applyView(); fpsSync(); }
let noiseOn=false;
function noiseRun(on){ if(on===noiseOn) return; noiseOn=on; if(on) noiseTick(); }
function noiseTick(){ if(!noiseOn) return; const cv=$('nosig-cv'), x=cv.getContext('2d'), d=x.createImageData(cv.width,cv.height), a=d.data;
  for(let i=0;i<a.length;i+=4){ const v=Math.random()*255|0; a[i]=a[i+1]=a[i+2]=v; a[i+3]=255; }
  x.putImageData(d,0,0); const y=(performance.now()/9)%(cv.height+20)-10; x.fillStyle='rgba(255,255,255,.12)'; x.fillRect(0,y,cv.width,5); x.fillStyle='rgba(0,0,0,.18)'; x.fillRect(0,(y*2.3)%cv.height,cv.width,3);
  setTimeout(()=>requestAnimationFrame(noiseTick),45); }
function setPlayerView(v){ lastView=v; const r=board.getBoundingClientRect(), k=v.w?r.width/v.w:1; V.z=clamp(v.z*Math.max(.6,Math.min(1.6,k)),.1,4); V.x=r.width/2-v.cx*V.z; V.y=r.height/2-v.cy*V.z; applyView(); }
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
function saveLocal(quiet,force){ if(isPlayer||IMG_BOOT||(window.ATL&&ATL.on)) return true; snapshot(); S.view={...V}; const body=JSON.stringify(S); if(!force&&body===lastBody) return true;
  const at=new Date().toISOString(), txt=imgPack('{"format":"aldebaran-adb","kind":"mj","version":1,"savedAt":"'+at+'","table":'+body+'}'); lastBody=body;
  const ok=ls.set(LS_TABLE,txt); if(!ok){ try{ localStorage.removeItem(LS_TABLE); }catch(e){} } kv.set('table',txt); bakSnap(txt,at);
  if(!ok&&!quiet&&!saveLocal.warned){ saveLocal.warned=1; toast('Table volumineuse : sauvegardée dans la base du navigateur. Pensez aussi au fichier.'); } return true; }
/* toute modification est rattrapée, même sans markDirty : on compare l'état toutes les 8 s */
setInterval(()=>{ if(isPlayer||document.hidden) return; const b=lastBody; saveLocal(true); if(lastBody!==b&&b){ dirty=true; updateSaveState(); } },8000);
const flushLocal=()=>{ if(!isPlayer) saveLocal(true); };
window.addEventListener('pagehide',flushLocal); document.addEventListener('visibilitychange',()=>{ if(document.hidden) flushLocal(); });
function fileBase(){ const sc=S.scenes[0]; return 'table_mj'+(sc&&sc.title?'_'+sc.title.trim().replace(/[^\p{L}\p{N}_-]+/gu,'_'):''); }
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
