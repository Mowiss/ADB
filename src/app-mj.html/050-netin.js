function netIn(c,d){ CHR_NET=1; try{ return netIn0(c,d); }finally{ CHR_NET=0; } }
/* CONTRÔLE DES FICHES : on compare chaque fiche reçue à la précédente ; ce que le MJ n'a pas donné ou vendu est signalé dans la chronologie */
const shExp=pid=>{ const P=PL.get(pid); if(!P) return null; return P.exp=P.exp||{b:0,add:[],rm:[]}; };
function shExpect(pid,m){ const E=shExp(pid); if(!E) return;
  if(m.t==='given'){ if(m.item&&+m.item.bastos>0) E.b+=+m.item.bastos; else if(m.item&&m.item.name) E.add.push(m.item.name); }
  if(m.t==='bought'){ E.b-=+m.price||0; if(m.item&&m.item.name) E.add.push(m.item.name); } }
function shExpectIn(pid,d){ const E=shExp(pid); if(!E) return; const it=id=>{ const t=tok(String(id)); return t&&(t.name||(t.data&&t.data.name)); };
  if(d.t==='drop'){ if(+d.bastos>0) E.b-=+d.bastos; else if(d.item&&d.item.name) E.rm.push(d.item.name); }
  if(d.t==='use'&&d.name) E.rm.push(d.name); if(d.t==='shot') E.b-=+(d.b??d.n)||0; if(d.t==='tgive'){ const n=it(d.id); if(n) E.rm.push(n); } }
function sheetAudit(P,sh){ const A=P.sheet&&P.sheet.full, B=sh.full; if(!A||!B) return; const E=P.exp||{b:0,add:[],rm:[]}; P.exp={b:0,add:[],rm:[]}; const who=P.name, pid=P.pid;
  const tot=f=>(+f.bastos||0)+(+f.bankBastos||0), db=tot(B)-tot(A), un=db-E.b; if(un) chronoAdd(who,pid,`${un>0?'⚠️':'💸'} Bastos ${un>0?'ajoutés':'retirés'} par le joueur : ${un>0?'+':''}${un.toLocaleString('fr-FR')} ₿ (total ${tot(B).toLocaleString('fr-FR')} ₿)`,0,1);
  const nm=L=>(L||[]).map(x=>x&&x.name).filter(Boolean), cnt=L=>L.reduce((m,n)=>(m[n]=(m[n]||0)+1,m),{}), a=cnt([...nm(A.inventory),...nm(A.cybernetics),...nm(A.bankInventory)]), b=cnt([...nm(B.inventory),...nm(B.cybernetics),...nm(B.bankInventory)]);
  const addE=cnt(E.add), rmE=cnt(E.rm);
  new Set([...Object.keys(a),...Object.keys(b)]).forEach(n=>{ const d=(b[n]||0)-(a[n]||0); if(d>0){ const k=d-(addE[n]||0); if(k>0) chronoAdd(who,pid,`⚠️ ajoute lui-même ${k>1?k+' × ':''}${n} à sa fiche`,0,1); } else if(d<0){ const k=-d-(rmE[n]||0); if(k>0) chronoAdd(who,pid,`🗑️ retire ${k>1?k+' × ':''}${n} de sa fiche`,0,1); } });
  const sa=(P.sheet&&P.sheet.stats)||{}, sb=sh.stats||{}; Object.keys(sb).forEach(k=>{ if(sa[k]!=null&&+sa[k]!==+sb[k]) chronoAdd(who,pid,`📊 ${k} : ${sa[k]} → ${sb[k]}`,0,1); });
  if(P.sheet.pvMax!=null&&sh.pvMax!=null&&+P.sheet.pvMax!==+sh.pvMax) chronoAdd(who,pid,`❤️ PV max : ${P.sheet.pvMax} → ${sh.pvMax}`,0,1); }
function netIn0(c,d){ if(!d||typeof d!=='object') return; if(!isPlayer){ CHR_NET=0; chronoNet(c,d); CHR_NET=1; } if(!isPlayer&&c.pid) try{ shExpectIn(c.pid,d); }catch(e){}
  if(d.t==='ck'){ const K=c.ck||(c.ck=new Map()); let e=K.get(d.id); if(!e){ e={n:d.n,p:[],got:0}; K.set(d.id,e); } if(e.p[d.i]==null){ e.p[d.i]=d.s; e.got++; } if(e.got>=e.n){ K.delete(d.id); let o=null; try{ o=JSON.parse(e.p.join('')); }catch(x){} if(o) netIn(c,o); } return; }
  if(d.t==='join'||d.t==='sheet'){ if(d.t==='join'){ c.pid=String(d.pid||c.peer); NET.conns.forEach(x=>{ if(x!==c&&x.pid===c.pid){ NET.conns.delete(x); try{ x.close(); }catch(e){} } }); clearTimeout((PL.get(c.pid)||{}).bye); } if(!c.pid) return;
    const sh=d.sheet||{}, first=!PL.has(c.pid)||!PL.get(c.pid).online; if(d.t==='sheet'&&PL.has(c.pid)) sheetAudit(PL.get(c.pid),sh);
    const P=Object.assign(PL.get(c.pid)||{pid:c.pid},{name:String(sh.name||'Aventurier').slice(0,40),sheet:sh,online:true,left:0});
    PL.set(c.pid,P); c.name=P.name;
    let t=S.tokens.find(x=>x.owner===c.pid&&x.kind!=='vehicle');
    /* même aventurier revenu sous un autre identifiant (autre appareil, autre adresse) : on lui rend son jeton */
    if(!t&&sh.name){ const k=normTxt(String(sh.name).trim()); t=S.tokens.find(x=>x.type==='player'&&x.owner!==c.pid&&normTxt(String(x.name||'').trim())===k&&!(x.owner&&PL.get(x.owner)&&PL.get(x.owner).online));
      if(t){ const old=t.owner; if(old&&PL.has(old)&&!PL.get(old).online) PL.delete(old); S.tokens.forEach(v=>{ if(v.kind==='vehicle'&&v.owner===old) v.owner=c.pid; }); } }
    if(t) claimToken(c.pid,sh,t); vehFromSheet(c.pid,sh);
    if(!t&&d.t==='join'&&typeof hubNow==='function'&&hubNow()) setTimeout(()=>{ if(!S.tokens.some(x=>x.owner===c.pid&&x.type==='player')){ placePlayer(c.pid,2.5*CELL,2.5*CELL); markDirty(); sync(); } },50);   /* table de jeu : l'aventurier qui arrive s'assoit tout seul */
    if(first&&d.t==='join') toast(typeof hubNow==='function'&&hubNow()?`${P.name} s'assoit à la table`:`${P.name} rejoint la table : glissez son jeton depuis son onglet`);
    renderPtabs(); if(sheetPid===c.pid) sheetRefresh(); netStatus(NET.status);
    if(d.t==='join') setTimeout(()=>{ { const P=PL.get(c.pid); netTo(c.pid,{t:'catok',on:!!(P&&P.catOk)}); } mnResend(c.pid); fameResend(c.pid); if(typeof gpsSend==='function') gpsSend(c.pid); },800);
    if(d.t==='join'){ c.bgId=null; const st=publicState(); st.n=Date.now()*100+(seq++%100); st.from='mj'; netSendTo(c,st); } }
  else if(d.t==='bye'&&c.pid){ const P=PL.get(c.pid); if(P){ P.online=false; P.offAt=0; P.left=1; clearTimeout(P.bye); renderPtabs(); netStatus(NET.status); sync(); if(typeof hubRender==='function') hubRender(true); if(typeof tminRefresh==='function') tminRefresh(); toast(`${P.name} quitte la table`); } }   /* départ volontaire : la place se libère tout de suite */
  else if(d.t==='ptr'&&c.pid){ const m={t:'ptr',pid:c.pid,name:c.name,color:pcol(c.pid),x:Math.round(+d.x||0),y:Math.round(+d.y||0),end:d.end?1:0}; showPtr(m); send(m); }
  else if(d.t==='open'&&c.pid){ const t=tok(String(d.id)); if(!t||!t.inbox) return; t.inbox=false; tokenEl(t); renderTracker(); renderFoW(); if(cardId===t.id) renderCard(); jetRefresh(); markDirty();
    const it={name:t.name||'Objet',ico:t.ico,img:t.img||null,type:'prop'}; toast(`${c.name} ouvre le contenant : ${it.name}`); reveal(t.id,it,c.name); send({t:'opened',id:t.id,by:c.name,item:it}); sync(); }
  else if(d.t==='tburn'&&c.pid){ const t=tok(String(d.id)); if(t&&t.kind==='item'&&t.data&&t.data.burn){ removeToken(t.id); toast(`${c.name} a lu ${t.name} : le livre s'embrase !`); markDirty(); sync(); } }   /* livre à usage unique lu sur la table */
  else if(d.t==='take'&&c.pid){ const t=tok(String(d.id)); if(!t||t.kind!=='item'||t.inbox||t.hidden) return;
    const n=t.noteId&&mjNotes().find(x=>x.id===t.noteId);
    if(t.doc&&typeof t.doc==='object'){ removeToken(t.id); jetRefresh(); netTo(c.pid,{t:'note',id:t.doc.id,title:t.doc.title||t.name||'',content:t.doc.content||'',att:t.doc.att||null}); toast(`${c.name} prend le document : ${t.doc.title||t.name||'Document'}`); markDirty(); sync(); return; }   /* document : dans les notes du joueur */
    if(n){ removeToken(t.id); jetRefresh(); if(!(n.to||[]).includes(c.pid)) n.to=[...(n.to||[]),c.pid]; netTo(c.pid,{t:'note',id:n.id,title:n.title,content:n.content,att:n.att||null}); toast(`${c.name} prend le document : ${n.title||'note'}`); renderMjNotes(); markDirty(); sync(); return; }   /* document : la note rejoint son bloc-notes */
    const it=itemData(t), g=t.g||'misc'; removeToken(t.id); jetRefresh(); toast(`${c.name} prend : ${it.name}`); netTo(c.pid,{t:'given',g,item:it}); sync(); }
  else if(d.t==='boom'&&c.pid){ hubBoom(); }
  else if(d.t==='slate'&&c.pid){ slAdd(d.s,c.name,c.pid); }   /* ardoise : un trait de craie d'un joueur */
  else if(d.t==='slateclr'&&c.pid){ slClear(c.name,c.pid); }
  else if(d.t==='docget'&&c.pid&&tok(String(d.id))&&typeof tok(String(d.id)).doc==='object'){ const t=tok(String(d.id)); netTo(c.pid,{t:'docview',id:t.id,title:t.doc.title||t.name||'',content:t.doc.content||'',att:t.doc.att||null}); }
  else if(d.t==='docget'&&c.pid){ const t=tok(String(d.id)), n=t&&t.noteId&&mjNotes().find(x=>x.id===t.noteId); if(n) netTo(c.pid,{t:'docview',id:t.id,title:n.title||'',content:n.content||'',att:n.att||null}); }   /* lire un document posé sur la table */
  else if(d.t==='slatehold'&&c.pid){ slHoldSet(c.pid,c.name,!!d.on); }
  else if(d.t==='cam'&&c.pid){ camRelay(c,d); }   /* webcam d'un joueur : affichée et renvoyée aux autres */
  else if(d.t==='mqmv'&&c.pid){ const t=tok(String(d.id)); if(t&&t.owner===c.pid&&S.dg&&S.dg.maq&&isFinite(+d.x)&&isFinite(+d.y)){ S.dg.maq.p=S.dg.maq.p||{}; S.dg.maq.p[t.id]=[+d.x,+d.y]; markDirty(); sync(); } }
  else if(d.t==='use'&&c.pid){ const nm=String(d.name||'Objet').slice(0,60), ef=String(d.eff||'').slice(0,160); bubble(c.pid,`<span>💊 ${esc(nm)}${ef?`<small>${esc(ef)}</small>`:''}</span>`,'say',c.name); toast(`${c.name} consomme ${nm}${ef?' · '+ef:''}`); send({t:'say',pid:c.pid,who:c.name,text:`💊 consomme ${nm}`}); }   /* soin / drogue consommé */
  else if(d.t==='roll'&&c.pid){ const succ=+d.succ||0, label=String(d.label||'Jet').slice(0,60);
    CHR_NET=1; try{ logRoll(`${c.name} · ${label}`,Array.isArray(d.rolls)?d.rolls.slice(0,60):[],+d.th||8,succ); }finally{ CHR_NET=0; }
    const R=Array.isArray(d.rolls)?d.rolls.slice(0,60).map(Number):[], n=R.length, rr=rollRes(R,+d.th||8); bubble(c.pid,rollHTML(0,rr.n,rr.e),'',c.name); send({t:'roll',who:c.name,label,succ,dn:n,e:rr.e,rn:rr.n,pid:c.pid}); }
  else if(d.t==='drop'&&c.pid&&+d.bastos>0){ const n=Math.min(1e9,Math.round(+d.bastos)), me=S.tokens.find(x=>x.owner===c.pid&&x.type==='player');
    const nm=`${n.toLocaleString('fr-FR')} ₿`, t=objItem({name:nm,bastos:n,weight:0,itemType:'misc'},'misc','player',c.name); delete t.src; delete t.who; t.note=''; if(me){ t.x=me.x+40; t.y=me.y; }
    hubToss(t,me);
    addToken(t); toast(`${c.name} pose ${t.name} sur la table`); }
  else if(d.t==='drop'&&c.pid&&d.item){ const me=S.tokens.find(x=>x.owner===c.pid&&x.type==='player'), v=me&&me.inveh&&tok(me.inveh), o=v||me; const it=objClean(d.item); delete it.price;
    const t=objItem(it,d.g==='cyb'?'cyb':objGroup(it,'inv'),'player',c.name); delete t.src; delete t.who; const a=Math.random()*Math.PI*2, r=o?50*(o.s||1)+20:0;
    if(o){ t.x=Math.round(o.x+Math.cos(a)*r); t.y=Math.round(o.y+Math.sin(a)*r); }
    hubToss(t,me);   /* hub : l'objet est posé sur la table, devant lui */
    addToken(t); toast(`${c.name} ${hubNow()?'lance sur la table':'lâche'} : ${t.name}`); }
  else if(d.t==='buy'&&c.pid){ const sh=tok(String(d.sid)); if(!sh||sh.kind!=='shop') return; const x=sh.shop.stock.find(y=>y.k===d.k); if(!x||x.qty<1){ netTo(c.pid,{t:'sys',text:'Cet article n\'est plus disponible.',priv:1}); return; }
    const price=shopPrice(sh,x); if(+d.price!==price){ netTo(c.pid,{t:'sys',text:'Le prix a changé : réessayez.',priv:1}); sync(); return; }
    if(x.on===false){ netTo(c.pid,{t:'sys',text:'Cet article n\'est plus disponible.',priv:1}); return; } x.qty--; tokenEl(sh); if(cardId===sh.id) renderCard();
    const item=x.veh?null:objClean(x.data); if(item){ if(!item.photo&&objImg(item.name)) item.photo=objImg(item.name); if(item.rar==null){ const r=rarOf(x.data,x.g); if(r!=null) item.rar=r; } delete item.price; delete item.value; }
    let paid=price; if(x.perPC&&item){ const n=Math.max(1,Math.min(30,Math.round(+d.n||1))); paid=price*n; item.weight=n; item.name=`${item.name} (${n} PC)`; item.fixed=1; }   /* sac à dos : capacité choisie, payée au PC */
    netTo(c.pid,{t:'bought',price:paid,g:x.g,item,veh:x.veh?Object.fromEntries(Object.entries(x.veh).filter(([k])=>k!=='price')):null});
    toast(`${c.name} achète ${x.data.name} (${paid.toLocaleString('fr-FR')} ₿)`); markDirty(); sync(); if($('litem').classList.contains('open')&&IP.sec==='shop') renderItemPanel(); if(cardId===sh.id) renderCard(); }
  else if(d.t==='resync'&&c.pid){ c.bgId=null; const st=publicState(); st.n=Date.now()*100+(seq++%100); st.from='mj'; netSendTo(c,st); }
  else if(d.t==='diag'&&c.pid){ const own=S.tokens.some(x=>x.owner===c.pid&&x.type==='player'); if(!d.st) toast(`${c.name} n'a pas encore reçu la table (connexion lente ?)`,true); else if(own&&!d.me) toast(`${c.name} a reçu la table mais pas son jeton : réessayez`,true); }
  else if(d.t==='shot'&&c.pid){ const t=S.tokens.find(x=>x.owner===c.pid&&x.type==='player'); if(t&&typeof hubShells==='function') hubShells(t,+d.n||1); }
  else if(d.t==='tgive'&&c.pid){ const t=tok(String(d.id)); if(!t||!hubIsItem(t)||t.hidden) return; hubGive(t.id,String(d.to),c.name); }
  else if(d.t==='tmove'&&c.pid){ const t=tok(String(d.id)); if(!t||!hubIsItem(t)||!hubNow()) return; const L=Math.hypot(+d.hx||0,+d.hy||0)||1, k=L>1?1/L:1; t.hx=+((+d.hx||0)*k).toFixed(3); t.hy=+((+d.hy||0)*k).toFixed(3); markDirty(); sync(); }
  else if(d.t==='endturn'&&c.pid){ const t=S.tokens.find(x=>x.owner===c.pid&&x.type==='player'); if(S.fight&&t&&fightCur()&&fightCur().id===t.id){ toast(`${t.name||c.name} a fini son tour`); const b=$('b-next'); if(b){ b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); } } }
  else if(d.t==='dsw'&&c.pid){ const t=S.tokens.find(x=>x.owner===c.pid&&x.type==='player'&&!x.inveh); if(!t||!dgOn()||!S.dg.sw||!S.dg.sw[d.k]) return; const [ci,cj]=swCell(String(d.k)); if(Math.floor(t.x/CELL)===ci&&Math.floor(t.y/CELL)===cj) swToggle(String(d.k)); }
  else if(d.t==='ddoor'&&c.pid){ const t=S.tokens.find(x=>x.owner===c.pid&&x.type==='player'&&!x.inveh); if(!t||!dgOn()) return; const [i,j]=dgCell(+d.x,+d.y), [ni,nj]=dgCell(+d.nx,+d.ny), [i0,j0]=dgCell(t.x,t.y);
    if(i!==i0||j!==j0||Math.abs(ni-i)+Math.abs(nj-j)!==1||!dgToggleDoor(dgEK(i,j,ni,nj))) sync(); }
  else if(d.t==='dmove'&&c.pid){ const t=S.tokens.find(x=>x.owner===c.pid&&x.type==='player'&&!x.inveh); if(!t||!dgOn()) return;
    const back=()=>netTo(c.pid,{t:'mv',id:t.id,x:t.x,y:t.y,s:t.s,dir:t.dir||0,ang:t.ang});
    const [i,j]=dgCell(+d.x,+d.y), [i0,j0]=dgCell(t.x,t.y), moved=i!==i0||j!==j0, dir=((+d.dir|0)%4+4)%4;
    if(S.fight&&(fightCur()||{}).id!==t.id&&moved){ back(); return; }
    if(moved){ const busy=S.tokens.some(o=>o!==t&&!o.inveh&&!dgDead(o)&&['player','mob','npc'].includes(o.type)&&Math.floor(o.x/CELL)===i&&Math.floor(o.y/CELL)===j&&Math.hypot(o.x-(+d.x),o.y-(+d.y))<CELL*.5);
      const di=i-i0, dj=j-j0, okStep=Math.abs(di)<=1&&Math.abs(dj)<=1&&(Math.abs(di)+Math.abs(dj)===1?dgPass(i0,j0,i,j):(dgPass(i0,j0,i,j0)&&dgPass(i,j0,i,j))||(dgPass(i0,j0,i0,j)&&dgPass(i0,j,i,j)));
      if(!okStep||!dgOpen(i,j)||busy){ back(); return; }
      if(S.dexLock){ if(!t.dxa) t.dxa=[i0,j0]; if(!dexReach(t.dxa,Math.max(0,dexMax(t)-(t.paU||0))).has(i+','+j)){ back(); return; } } }
    t.x=Math.round(+d.x); t.y=Math.round(+d.y); t.dir=dir; if(d.ang!=null&&isFinite(+d.ang)) t.ang=+(+d.ang).toFixed(3); moveTokenEl(t); tokenEl(t); send({t:'mv',id:t.id,x:t.x,y:t.y,s:t.s,dir,ang:t.ang}); fowLater();  markDirty();
    if(moved&&dgPassAt(i0,j0,i,j)) setTimeout(()=>{ if(tok(t.id)) dgArrive(t,i,j,i0,j0); },120); }   /* passage : il suffit d'y entrer, même en le traversant */
  else if(d.t==='veh'&&c.pid){ const P=PL.get(c.pid), v=P&&P.sheet&&P.sheet.full&&P.sheet.full.vehicle, cur=S.tokens.find(x=>x.kind==='vehicle'&&x.owner===c.pid);
    if(cur){ removeToken(cur.id); toast(`${c.name} renvoie son véhicule`); return; }
    if(!v){ return; } const me=S.tokens.find(x=>x.owner===c.pid&&x.type==='player'), t=vehToken(v,c.pid);
    if(me){ const a=Math.random()*Math.PI*2; t.x=Math.round(me.x+Math.cos(a)*110); t.y=Math.round(me.y+Math.sin(a)*110); }
    addToken(t); toast(`${c.name} invoque : ${t.name}`); }
  else if(d.t==='say'&&c.pid){ let text=String(d.text||'').trim().slice(0,140); if(!text) return; const m=text.match(/^@(\S+)\s+([\s\S]+)$/);
    if(m){ const k=normTxt(m[1].replace(/_/g,' ')), msg=m[2].trim();
      if(k==='mj'||k==='md'||k==='maitre'){ if(typeof tminPush==='function') tminPush({who:c.name,text:msg,priv:1,to:'MJ'}); bubble(c.pid,`<span><small class="to">→ MJ (privé)</small>${esc(msg)}</span>`,'say priv',c.name); netTo(c.pid,{t:'say',pid:c.pid,who:c.name,text:msg,priv:1,to:'MJ'}); return; }
      const P=[...PL.values()].find(P=>P.pid!==c.pid&&(normTxt(P.name).startsWith(k)||normTxt(P.name).split(/\s+/).includes(k)));
      if(P){ if(typeof tminPush==='function') tminPush({who:c.name,text:msg,priv:1,to:P.name}); bubble(c.pid,`<span><small class="to">→ ${esc(P.name)}</small>${esc(msg)}</span>`,'say priv',c.name); const o={t:'say',pid:c.pid,who:c.name,text:msg,priv:1,to:P.name}; netTo(P.pid,o); netTo(c.pid,o); return; } }
    if(typeof tminPush==='function') tminPush({who:c.name,text}); bubble(c.pid,esc(text),'say',c.name); send({t:'say',pid:c.pid,who:c.name,text}); }
}
const PL_GRACE=20000;   /* un joueur qui décroche garde sa place 20 s (reconnexion d'un téléphone) */
const plSeated=pid=>{ const P=pid&&PL.get(pid); return !!P&&(P.online||(P.offAt&&Date.now()-P.offAt<PL_GRACE)); };
function playerGone(c){ if(!c.pid) return; const P=PL.get(c.pid); if(P&&![...NET.conns].some(x=>x!==c&&x.pid===c.pid)){ const left=P.left; P.online=false; P.offAt=left?0:Date.now(); renderPtabs(); if(typeof hubNow==='function'&&hubNow()){ sync(); hubRender(true); setTimeout(()=>{ if(!P.online){ sync(); hubRender(true); } },PL_GRACE+300); }   /* la table se met à jour : il quitte sa place */
    clearTimeout(P.bye); P.bye=setTimeout(()=>{ const Q=PL.get(P.pid); if(Q&&!Q.online){ PL.delete(P.pid); if(sheetPid===P.pid) closeSheet(); renderPtabs(); netStatus(NET.status); } },12000); } }
/* battement de cœur : un joueur muet depuis 15 s est considéré parti (plus de joueurs fantômes) */
setInterval(()=>{ if(!netUp()) return; const now=Date.now();
  NET.conns.forEach(c=>{ if(now-(c.seen||now)>15000){ NET.conns.delete(c); try{ c.close(); }catch(e){} if(c.pid){ toast(`${c.name||'Un joueur'} a perdu la connexion`); playerGone(c); } netStatus(NET.status); }
    else netSendTo(c,{t:'hb'}); }); },4000);
/* le jeton du joueur suit sa fiche (nom, portrait, statistiques, PV) */
/* anciens portraits (carrés, fondu transparent) : on leur refait un corps noir prolongé, une fois, à l'affichage */
const AVT=new Map();
/* webcam des joueurs : dernière image par jeton (jamais enregistrée dans la partie) */
const CAM=new Map(); const camOk=f=>typeof f==='string'&&/^data:image\/(webp|png);base64,/.test(f)&&f.length<90000;
function camIn(m){ const me=typeof hubMe==='function'&&hubMe(), id=m.own?(me&&me.id):m.id; if(!id) return;
  if(m.off){ if(CAM.delete(id)){ HB.sig=''; hubRender(true); } return; } if(!camOk(m.f)) return;
  const had=CAM.has(id); CAM.set(id,{f:m.f,at:Date.now()});
  if(!had){ HB.sig=''; hubRender(true); return; } document.querySelectorAll(`.hubt .hs[data-id="${CSS.escape(id)}"] .pf.pav img.af,.hubt .hs[data-id="${CSS.escape(id)}"] .pf.pav img.ad.blk`).forEach(e=>{ e.src=m.f; }); }   /* webcam : la face, et la silhouette de dos s'il n'y a pas de photo de dos */
function camRelay(c,d){ const t=S.tokens.find(x=>x.type==='player'&&x.owner===c.pid); if(!t) return; const m=d.off?{t:'cam',id:t.id,off:1}:{t:'cam',id:t.id,f:d.f}; if(!d.off&&!camOk(d.f)) return;
  camIn(m); NET.conns.forEach(o=>{ if(o.pid&&o.pid!==c.pid) try{ const dc=o.dataChannel; if(!dc||dc.bufferedAmount<200000) netSendTo(o,m); }catch(e){} }); try{ if(bc) bc.postMessage(Object.assign({from:'mj'},m)); }catch(e){} }
setInterval(()=>{ let ch=false; CAM.forEach((v,k)=>{ if(Date.now()-v.at>5000){ CAM.delete(k); ch=true; } }); if(ch&&typeof hubRender==='function'){ HB.sig=''; hubRender(true); } },1500);   /* plus d'images depuis 5 s : retour au portrait */
const AV3_ON=false;   /* avatar scan 3D désactivé : retour au portrait photo */
function avTall(u){ if(AVT.has(u)) return AVT.get(u)||u; AVT.set(u,null); const im=new Image(); im.onload=()=>{ const W=im.naturalWidth,H=im.naturalHeight; if(!W||H>W){ AVT.set(u,u); return; }
    const c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'); g.drawImage(im,0,0); const D=g.getImageData(0,0,W,H), d=D.data, y0=Math.floor(H*.56), y1=Math.floor(H*.94);
    for(let y=y0;y<H;y++) for(let x=0;x<W;x++){ const i=(y*W+x)*4, j=((y>y1?y1:y)*W+x)*4; if(y>y1){ d[i]=d[j];d[i+1]=d[j+1];d[i+2]=d[j+2];d[i+3]=d[j+3]; } else if(d[i+3]>6) d[i+3]=255; }
    g.putImageData(D,0,0); const X=Math.round(H*.55), o=document.createElement('canvas'); o.width=W; o.height=H+X; const q=o.getContext('2d'); q.imageSmoothingEnabled=false; q.drawImage(c,0,0);
    q.globalCompositeOperation='source-atop'; const dk=q.createLinearGradient(0,H*.5,0,H*.92); dk.addColorStop(0,'rgba(13,13,16,0)'); dk.addColorStop(1,'rgba(13,13,16,1)'); q.fillStyle=dk; q.fillRect(0,0,W,H);
    q.globalCompositeOperation='source-over'; q.drawImage(o,0,H-1,W,1,0,H,W,X); const fa=q.createLinearGradient(0,H+X*.2,0,H+X); fa.addColorStop(0,'rgba(0,0,0,1)'); fa.addColorStop(1,'rgba(0,0,0,0)'); q.globalCompositeOperation='destination-in'; q.fillStyle=fa; q.fillRect(0,0,W,H+X);
    const v=o.toDataURL('image/png'); AVT.set(u,v); document.querySelectorAll('.pf.pav img').forEach(e=>{ if(e.getAttribute('src')===u) e.src=v; }); };
  im.src=u; return u; }
const avOk=u=>typeof u==='string'&&/^data:image\/png;base64,/.test(u)&&u.length<120000;
function tokenData(sh){ sh=sh||{}; const st={}; STATS.forEach(s=>st[s]=Math.max(0,+(sh.stats&&sh.stats[s])||0));
  const data={name:String(sh.name||'Aventurier').slice(0,40),stats:st,hpMax:Math.max(1,+sh.pvMax||st.RES+5)};
  data.hp=Number.isFinite(+sh.pv)?clamp(+sh.pv,-1,data.hpMax):data.hpMax;
  if(typeof sh.img==='string'&&sh.img.startsWith('data:image/')&&sh.img.length<120000) data.img=sh.img;
  const F=sh.full||{}, ast=[]; data.race=F.race||'humain'; data.sexe=F.sexe==='f'?'f':'h'; data.frac=(F.fractures||[]).slice(); if((F.fractures||[]).length) ast.push('fracture');
  const AI=F.avatarImg||{}; data.avf=avOk(AI.f)?AI.f:undefined; data.avd=undefined; { const V=AV3_ON&&(F.avatar3d||{}).v; data.av3=Array.isArray(V)&&V.length===8&&V.every(avOk)?V.slice():undefined; }   /* scan 3D : 8 vues, tous les 45° */   /* plus de photo de dos : de dos, silhouette noire */   /* portrait de la cabine photo : vu de face ou de dos à la table */ if(data.hp<5&&data.hp>0) ast.push('pastop');
  const PK={burn:'brulure',bleed:'saignement',stun:'etourdi',hypoesthesia:'hypostasie',pasTop:'pastop',snare:'entrave',sick:'maladie',frenzy:'frenesie',pompette1:'pompette',pompette2:'pinte',pompette3:'eclate',crado:'crado',terrified:'terrifie',piteux:'piteux',encumbered:'encombre',soaked:'trempe',fracture:'fracture'};
  (F.effects||[]).forEach(e=>{ const k=PK[e&&e.key]; if(k&&!ast.includes(k)) ast.push(k); }); data.ast=ast;
  data.cfx=(F.effects||[]).filter(e=>e&&!PK[e.key]&&e.name).slice(0,8).map(e=>({n:String(e.name).slice(0,24),k:['buff','malus'].includes(e.kind)?e.kind:'etat'}));   /* effets créés à la main : affichés aussi à la table */
  return data; }
const spFull=P=>{ const f=Object.assign({},(P.sheet&&P.sheet.full)||{}); if(!f.photo&&P.sheet&&P.sheet.img){ f.photo=P.sheet.img; delete f.photoCrop; } return f; };
function claimToken(pid,sh,t){ Object.assign(t,tokenData(sh),{owner:pid}); tokenEl(t); renderTracker(); if(cardId===t.id) renderCard(); markDirty(); sync(); }

/* onglets des joueurs au-dessus du bandeau bas */
let ptDrag=false, ptDirty=false;
const RACE_LBL={humain:'Humain',troll:'Troll',elfe:'Elfe',demon:'Démon',droide:'Droïde',trifide:'Trifide'};
function renderPtabs(){ const box=$('ptabs'); if(!box) return; if(ptDrag){ ptDirty=true; return; }
  box.innerHTML=[...PL.values()].map(P=>{ const placed=S.tokens.some(t=>t.owner===P.pid), img=P.sheet&&P.sheet.img;
    const ini=esc((P.name||'?').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase());
    const F=(P.sheet&&P.sheet.full)||{}, st=F.stats||(P.sheet&&P.sheet.stats)||{}, pow=Object.values(st).reduce((a,v)=>a+(+v||0),0), race=RACE_LBL[F.race]||F.race||'';
    return `<div class="ptab${P.online?'':' off'}${sheetPid===P.pid?' on':''}" data-pid="${esc(P.pid)}" aria-label="${esc(P.name)} : glisser le jeton sur la table, clic pour la fiche">
      <span class="pt-tok${placed?' placed':''}">${img?`<img src="${img}" alt="" draggable="false">`:`<span class="ini">${ini}</span>`}<i class="pt-dot"></i></span>
      <span class="pt-info"><b>${esc(P.name)}</b>${race?`<span>${esc(race)}</span>`:''}<span>Power : ${pow}</span></span></div>`; }).join('');
  box.querySelectorAll('.ptab').forEach(bindPtab);
  const bb=$('pbubs'); if(bb) bb.innerHTML=[...PL.values()].map(P=>{ const img=P.sheet&&P.sheet.img, ini=esc((P.name||'?').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase());
    return `<button type="button" class="pbub${P.online?'':' off'}${sheetPid===P.pid?' on':''}" data-pid="${esc(P.pid)}" title="${esc(P.name)}" aria-label="Fiche de ${esc(P.name)}"><i>${img?`<img src="${img}" alt="" draggable="false">`:`<span>${ini}</span>`}</i></button>`; }).join(''); }   /* pastilles des joueurs, posées sur le bandeau du bas */
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('.pbub'); if(b) toggleSheet(b.dataset.pid); });
function bindPtab(el){ el.addEventListener('pointerdown',e=>{ if(e.button!==0) return; e.preventDefault();
  const pid=el.dataset.pid, P=PL.get(pid); if(!P) return; const sx=e.clientX, sy=e.clientY; let ghost=null;
  ptDrag=true;
  const mv=ev=>{ if(!ghost){ if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<6) return;
      ghost=el.querySelector('.pt-tok').cloneNode(true); ghost.className='pt-ghost'; document.body.appendChild(ghost); }
    ghost.style.left=ev.clientX+'px'; ghost.style.top=ev.clientY+'px';
    const r=board.getBoundingClientRect(); ghost.classList.toggle('ok',ev.clientX>r.left&&ev.clientX<r.right&&ev.clientY>r.top&&ev.clientY<r.bottom); };
  const upf=ev=>{ document.removeEventListener('pointermove',mv); document.removeEventListener('pointerup',upf); document.removeEventListener('pointercancel',upf);
    ptDrag=false; if(ptDirty){ ptDirty=false; setTimeout(renderPtabs); }
    if(!ghost){ toggleSheet(pid); return; } ghost.remove();
    const r=board.getBoundingClientRect(); if(!(ev.clientX>r.left&&ev.clientX<r.right&&ev.clientY>r.top&&ev.clientY<r.bottom)) return;
    const [x,y]=toWorld(ev.clientX,ev.clientY); placePlayer(pid,bx(Math.round(x)),by(Math.round(y))); };
  document.addEventListener('pointermove',mv); document.addEventListener('pointerup',upf); document.addEventListener('pointercancel',upf); }); }
function placePlayer(pid,x,y){ const P=PL.get(pid); if(!P) return; let t=S.tokens.find(z=>z.owner===pid&&z.type==='player');   /* sa pastille, pas son véhicule */
  if(!t) t=S.tokens.find(z=>z.type==='player'&&!z.owner&&z.name&&z.name===P.name);
  if(t){ t.x=x; t.y=y; t.hidden=false; claimToken(pid,P.sheet,t); moveTokenEl(t); renderFoW(); }
  else addToken(Object.assign({type:'player',ico:'person',img:null,attacks:[],r:250,owner:pid,x,y},tokenData(P.sheet)));
  renderPtabs(); }

/* fiche du joueur : l'appli Aventurier en lecture, mise à jour en direct */
let sheetPid=null;
function toggleSheet(pid){ if(sheetPid===pid){ closeSheet(); return; } sheetPid=pid; const P=PL.get(pid); if(!P) return;
  const sp=$('sheetpanel'), html=window.__ADB_APPS&&window.__ADB_APPS.ply;
  if(!html&&window.adbApp){ sheetPid=null; window.adbApp('ply').then(()=>{ if(sheetPid!==pid) toggleSheet(pid); }).catch(()=>toast('Impossible de charger la fiche : vérifiez la connexion',true)); return; }
  $('sp-name').textContent=P.name; spTok(P); sp.hidden=false;
  if(!html){ $('sp-body').innerHTML='<p class="meta" style="padding:20px">La fiche n\'est pas disponible dans cette version.</p>'; renderPtabs(); return; }
  const data=JSON.stringify(spFull(P)).replace(/</g,'\\u003c');
  $('sp-body').innerHTML=''; const f=document.createElement('iframe'); f.title='Fiche de '+P.name;
  f.srcdoc=html.replace('<head>','<head><script>window.__ADB_SHEET_VIEW=1;window.__ADB_SHEET_DATA='+data+'<'+'/script>'); $('sp-body').appendChild(f);
  renderPtabs(); }
function sheetRefresh(){ const P=PL.get(sheetPid), f=$('sp-body').querySelector('iframe'); if(!P||!f||!f.contentWindow) return;
  $('sp-name').textContent=P.name; spTok(P); f.contentWindow.postMessage({__adbSheet:spFull(P)},'*'); }
function spTok(P){ const img=P.sheet&&P.sheet.img; $('sp-tok').innerHTML=img?`<img src="${img}" alt="">`:`<span class="ini">${esc((P.name||'?').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase())}</span>`; }
window.addEventListener('message',e=>{ const f=$('sp-body')&&$('sp-body').querySelector('iframe'); if(!f||e.source!==f.contentWindow||!sheetPid||!e.data) return; const pid=sheetPid, P=PL.get(pid);
  if(e.data.__adbFx){ if(!P||!P.online){ toast('Joueur hors ligne : effet non envoyé',true); return; } const x=e.data.__adbFx;
    if(x.key) netTo(pid,{t:'fx',key:String(x.key),on:!!x.on}); else if(x.add) netTo(pid,{t:'fx',add:x.add}); else if(x.edit) netTo(pid,{t:'fx',edit:x.edit}); else if(x.del!=null) netTo(pid,{t:'fx',del:+x.del});
    toast('Effet envoyé sur sa fiche'); }
  if(e.data.__adbPv){ const t=S.tokens.find(t=>t.type==='player'&&t.owner===pid); if(t){ t.hp=clamp(t.hp+(+e.data.__adbPv),-1,t.hpMax); tokenEl(t); renderCard(); renderTracker(); markDirty(); sync(); } if(P&&P.online) netTo(pid,{t:'pv',v:t?t.hp:undefined,d:t?undefined:+e.data.__adbPv}); }
});   /* fiche vue par le MJ : effets et PV renvoyés au joueur */
function closeSheet(){ sheetPid=null; $('sheetpanel').hidden=true; $('sp-body').innerHTML=''; renderPtabs(); }

/* serveur local : téléchargement, état, lien et QR code pour les joueurs du wifi */
const SRV_URL=new URL('Aldebaran-Serveur.exe',location.protocol==='https:'&&/github\.io$/.test(location.hostname)?location.href:'https://mowiss.github.io/ADB/').href;
const isWinPC=()=>/Windows/i.test(navigator.userAgent)&&!/Phone|Mobile/i.test(navigator.userAgent);
let LOC_TXT='Jouer sur le même wifi, même sans Internet.';
async function locMsg(){ const e=$('loc-msg'); if(!e) return; if(!isWinPC()){ e.textContent='Serveur pour PC Windows : à installer sur le PC du MJ.'; return; }
  const i=await localProbe(); const t=i?`Serveur lancé sur ce PC · ${i.players?i.players+' joueur'+(i.players>1?'s':'')+' connecté'+(i.players>1?'s':''):'aucun joueur connecté'}`:LOC_TXT; if($('loc-msg')) $('loc-msg').textContent=t; }
function srvDownload(){ const a=document.createElement('a'); a.href=SRV_URL; a.download='Aldebaran-Serveur.exe'; if(new URL(SRV_URL).origin!==location.origin){ a.target='_blank'; a.rel='noopener'; } document.body.appendChild(a); a.click(); a.remove();
  openDialog(`<h3>Serveur local</h3><div class="srvsteps">
    <div class="ss"><i>1</i><div><b>Ouvrez Aldebaran-Serveur.exe</b> (dans vos Téléchargements). Rangez-le où vous voulez, sur le bureau par exemple.</div></div>
    <div class="ss"><i>2</i><div><b>Première fois seulement :</b> Windows prévient qu'il ne connaît pas ce programme.<div class="mock smart"><b>Windows a protégé votre ordinateur</b><span class="lk">Informations complémentaires</span><span class="bt hl">Exécuter quand même</span></div></div></div>
    <div class="ss"><i>3</i><div>Le serveur propose de s'<b>installer</b> : répondez Oui. Un raccourci <b>Aldebaran Serveur</b> arrive sur le bureau ; le fichier téléchargé peut ensuite être supprimé.</div></div>
    <div class="ss"><i>4</i><div><b>Pare-feu :</b> autorisez sur le réseau privé, sinon les joueurs ne pourront pas se connecter.<div class="mock fw"><b>Pare-feu Windows</b><span><em class="ck"></em>Réseaux privés</span><span class="bt hl">Autoriser</span></div></div></div>
    <div class="ss"><i>5</i><div>La page <b>Serveur local</b> s'ouvre : adresse et QR code pour les joueurs. Ouvrez ensuite la table comme d'habitude. Si le navigateur demande l'accès aux <b>appareils du réseau local</b>, répondez <b>Autoriser</b>.</div></div>
    </div><div class="actions"><button class="btn" type="button" data-close>OK</button></div>`,'var(--ok)');
  dlg.querySelectorAll('[data-close]').forEach(x=>x.onclick=()=>dlg.close()); }
const localBase=()=>adbLocalPage()?location.origin:`http://127.0.0.1:${ADB_LOCAL_PORT}`;
const localLink=ip=>`http://${ip}:${(NET.local&&NET.local.port)||ADB_LOCAL_PORT}/?table=${NET.code}`;
function localHTML(){
  if(!isWinPC()&&!NET.lpeer) return '';
  if(NET.lon&&NET.local&&!NET.local.ip) return `<div class="subttl">Partie locale <small>même wifi</small></div><div class="nlink locoff"><span>Aucun réseau wifi détecté sur ce PC</span></div>`;
  if(NET.lon&&NET.local&&NET.local.ip){ const ips=NET.local.ips||[NET.local.ip], ip=NET.localIp&&ips.includes(NET.localIp)?NET.localIp:ips[0], L=localLink(ip);
    return `<div class="subttl">Partie locale <small>même wifi</small></div>
      <div class="nqr"><img id="loc-qr" alt="QR code de la partie locale" src="${localBase()}/qr.svg?t=${encodeURIComponent(L)}"></div>
      <div class="nlink"><input readonly value="${esc(L)}" aria-label="Adresse de la partie locale">${ips.length>1?`<select class="mini" id="loc-ip" title="Carte réseau">${ips.map(x=>`<option${x===ip?' selected':''}>${x}</option>`).join('')}</select>`:''}<button class="mini" type="button" id="loc-copy">${IB('copy')}Copier</button></div>`; }
  return `<div class="subttl">Partie locale <small>même wifi</small></div><div class="nlink locoff"><span>${NET.lpeer?'Connexion au serveur local…':'Serveur local non lancé sur ce PC'}</span>${NET.lpeer?'':`<button class="mini" type="button" id="loc-retry">Réessayer</button><button class="mini" type="button" id="loc-dl" title="PC du MJ uniquement — Windows. Les joueurs n'installent rien.">${IB('server')}Télécharger</button>`}</div>`; }
function localWire(b){
  const c=b.querySelector('#loc-copy'); if(c) c.onclick=()=>{ const i=c.parentNode.querySelector('input'); (navigator.clipboard?navigator.clipboard.writeText(i.value):Promise.reject()).then(()=>toast('Adresse copiée')).catch(()=>{ i.select(); document.execCommand('copy'); toast('Adresse copiée'); }); };
  const s=b.querySelector('#loc-ip'); if(s) s.onchange=()=>{ NET.localIp=s.value; renderNetBody(); };
  const r=b.querySelector('#loc-retry'); if(r) r.onclick=async()=>{ r.disabled=true; const ok=await localOpen(); if(!ok){ r.disabled=false; toast('Serveur local introuvable : lancez Aldebaran-Serveur.exe',true); } renderNetBody(); };
  const d=b.querySelector('#loc-dl'); if(d) d.onclick=srvDownload; }

/* fenêtre « Table en ligne » */
function netLink(){ if(!location.protocol.startsWith('http')||!NET.code) return ''; const u=relayUrl(); const sv=(localStorage.getItem('aldebaran.peer')||'').trim(); return location.origin+location.pathname+'?table='+NET.code+(u?'&relay='+encodeURIComponent(u):'')+(sv?'&srv='+encodeURIComponent(sv):''); }
function netDialog(){ if(netUp()&&!NET.lpeer&&isWinPC()) localOpen(true).then(ok=>{ if(ok) renderNetBody(); });
  if(NET.lpeer) localProbe().then(i=>{ if(i&&JSON.stringify(i.ips)!==JSON.stringify(NET.local&&NET.local.ips)){ NET.local=i; renderNetBody(); } });
  openDialog(`<h3>Table en ligne</h3><div id="net-body" style="display:flex;flex-direction:column;gap:14px"></div>`,'var(--ok)'); renderNetBody(); }
function renderNetBody(){ const b=$('net-body'); if(!b||!dlg.open) return;
  if(NET.status==='off'){
    b.innerHTML=`<p>Les joueurs rejoignent la table depuis leur fiche <b>Aventurier</b>, sur téléphone ou ordinateur : onglet <b>Table</b>, puis le code. Chacun arrive directement à sa place autour de la table, avec son avatar. La petite page posée devant sa place ouvre sa fiche, à jour en direct. Leurs jets de dés et leurs messages arrivent ici.</p>
      <p class="meta" style="text-align:left">Connexion directe d'appareil à appareil (WebRTC) : rien n'est stocké sur un serveur, mais il faut internet pour se trouver.${S.netCode?` Code de cette table : <b>${S.netCode}</b>.`:''}</p>
      <div class="actions"><button class="btn ghost" type="button" data-close>Fermer</button><button class="btn" type="button" id="net-open">${IB('wifi')}Ouvrir la table</button></div>`;
    $('net-open').onclick=openTable;
  } else {
    const L=players(), link=netLink();
    b.innerHTML=`${NET.status==='wait'?'<p class="meta">Connexion au réseau…</p>':''}<span class="cap" style="text-align:center">Code de la table</span><div class="ncode">${NET.code}</div>
      ${link?`<div class="nlink"><input readonly value="${esc(link)}" aria-label="Lien d'invitation"><button class="mini" type="button" id="net-copy">${IB('copy')}Copier</button></div><div class="nqr" id="net-qr"></div>`
        :'<p class="meta">Ouvrez l\'appli depuis son adresse en ligne (GitHub Pages) pour obtenir un lien et un QR code à partager.</p>'}
      <div class="subttl">Joueurs connectés</div>${NET.pending.size?`<p class="meta" style="text-align:left">${NET.pending.size} joueur${NET.pending.size>1?'s':''} en cours de connexion…</p>`:''}
      <div class="nplayers">${L.length?L.map(c=>{ const t=S.tokens.find(x=>x.owner===c.pid&&x.kind!=='vehicle'); return `<div class="np"><i></i><b>${esc(c.name)}</b><small>${t?`${t.hp} / ${t.hpMax} PV`:''}</small></div>`; }).join(''):'<p class="meta" style="text-align:left">Personne pour l\'instant.</p>'}</div>
      ${localHTML()}
      <div class="actions"><button class="btn ghost" type="button" id="net-new" style="margin-right:auto" title="Changer le code de la table">Nouveau code</button><button class="btn danger" type="button" id="net-close">Fermer la table</button><button class="btn" type="button" data-close>OK</button></div>`;
    $('net-close').onclick=()=>{ const k=players().length; confirmDialog('Fermer la table',`La table en ligne sera fermée${k?` et ${k} joueur${k>1?'s':''} déconnecté${k>1?'s':''}`:''}. Vous pourrez la rouvrir avec le même code.`,'Fermer la table',()=>{ closeTable(); toast('Table fermée'); }); };
    $('net-new').onclick=()=>{ confirmDialog('Nouveau code','La table est fermée puis rouverte sous un nouveau code : les joueurs connectés devront se reconnecter avec ce code.','Changer de code',()=>{ closeTable(); S.netCode=newCode(); markDirty(); openTable().then(netDialog); }); };
    localWire(b);
    if(link){ $('net-copy').onclick=()=>{ (navigator.clipboard?navigator.clipboard.writeText(link):Promise.reject()).then(()=>toast('Lien copié')).catch(()=>{ b.querySelector('.nlink input').select(); document.execCommand('copy'); toast('Lien copié'); }); };
      loadScript(['res/lib/qrcode.min.js','https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js']).then(()=>{ const q=$('net-qr'); if(q&&!q.firstChild&&window.QRCode) new QRCode(q,{text:link,width:300,height:300,colorDark:'#2f3340',colorLight:'#ffffff'}); }).catch(()=>{}); }
  }
  { const sv=(()=>{ try{ return JSON.parse(localStorage.getItem('aldebaran.peer')||'null'); }catch(e){ return null; } })(), txt=sv&&sv.host?`${sv.secure===false?'http':'https'}://${sv.host}${sv.port?':'+sv.port:''}${sv.path||''}`:'';
  b.insertAdjacentHTML('beforeend',`<details class="nrelay"><summary>Serveur de rendez-vous${txt?' · personnel':' · public'}</summary>
    <p class="meta" style="text-align:left">Par défaut, les joueurs se retrouvent via le serveur public gratuit de PeerJS. S'il est en panne ou saturé, vous pouvez utiliser votre propre serveur PeerJS (ou celui d'un ami) : collez son adresse, par exemple https://monserveur.fr:9000/aldebaran. Elle part dans le lien d'invitation et le QR code ; laissez vide pour revenir au serveur public.</p>
    <div class="nlink"><input id="srv-in" placeholder="https://monserveur.fr:9000/aldebaran" value="${esc(txt)}"><button class="mini" type="button" id="srv-ok">Garder</button></div></details>`);
  $('srv-ok').onclick=()=>{ const v=$('srv-in').value.trim(); if(!v){ localStorage.removeItem('aldebaran.peer'); toast('Serveur public PeerJS'); } else { let u; try{ u=new URL(v); }catch(e){ toast('Adresse invalide',true); return; }
      localStorage.setItem('aldebaran.peer',JSON.stringify({host:u.hostname,port:u.port?+u.port:(u.protocol==='https:'?443:80),path:u.pathname&&u.pathname!=='/'?u.pathname:'/',secure:u.protocol==='https:'})); toast('Serveur personnel enregistré'); }
    if(NET.peer){ closeTable(); openTable(); } else renderNetBody(); }; }
  b.insertAdjacentHTML('beforeend',`<details class="nrelay"${relayUrl()?'':''}><summary>Serveur relais${relayUrl()?' · activé':''}</summary>
    <p class="meta" style="text-align:left">Si un joueur reste bloqué sur « Connexion directe… » (téléphone en 4G/5G, réseau d'entreprise), la connexion doit passer par un relais. Créez un compte gratuit sur metered.ca (Open Relay, 20 Go/mois), puis collez ici l'adresse « TURN credentials » (https://…metered.live/api/v1/turn/credentials?apiKey=…). Elle est transmise aux joueurs par le lien et le QR code.</p>
    <div class="nlink"><input id="relay-in" placeholder="https://votre-appli.metered.live/api/v1/turn/credentials?apiKey=…" value="${esc(relayUrl())}"><button class="mini" type="button" id="relay-ok">Tester et garder</button></div></details>`);
  $('relay-ok').onclick=async()=>{ const v=$('relay-in').value.trim();
    if(!v){ localStorage.removeItem('aldebaran.turn'); toast('Relais retiré'); if(NET.peer){ closeTable(); openTable(); } else renderNetBody(); return; }
    if(!/^https:\/\//.test(v)){ toast('L\'adresse doit commencer par https://',true); return; }
    try{ const L=await relayIce(v); localStorage.setItem('aldebaran.turn',v); toast(`Relais actif : ${L.length} serveurs`); if(NET.peer){ closeTable(); openTable(); } else renderNetBody(); }
    catch(e){ toast('Relais injoignable : vérifiez l\'adresse et la clé',true); } };
  b.querySelectorAll('[data-close]').forEach(x=>x.onclick=()=>dlg.close());
}

/* vue à distance : seul le MJ déplace les jetons */
