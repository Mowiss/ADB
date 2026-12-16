function wireTouch(){ if(isPlayer) return;
  const close=()=>{ ['msgbar','timbar'].forEach(i=>$(i).classList.remove('popd')); $('bb-sab').setAttribute('aria-expanded','false'); $('bb-msg').setAttribute('aria-expanded','false'); };
  const pop=(btn,bar,focus)=>{ const on=!bar.classList.contains('popd'); close(); if(on){ bar.classList.add('popd'); btn.setAttribute('aria-expanded','true'); if(focus) setTimeout(()=>focus.focus(),30); } };
  $('bb-sab').onclick=()=>pop($('bb-sab'),$('timbar')); $('bb-msg').onclick=()=>pop($('bb-msg'),$('msgbar'),$('mb-in'));
  document.addEventListener('pointerdown',e=>{ if(!e.target.closest('.msgbar,.timbar,.bbx')) close(); },true);
  const sab=()=>{ const n=document.querySelectorAll('#timers .timer').length, b=$('bb-sabn'); b.hidden=!n; b.textContent=n; };
  new MutationObserver(sab).observe($('timers'),{childList:true}); sab();
  const zc=f=>{ const r=board.getBoundingClientRect(); zoomAt(r.left+r.width/2,r.top+r.height/2,f); };
  $('zf-in').onclick=()=>zc(1.25); $('zf-out').onclick=()=>zc(.8); $('zf-fit').onclick=()=>fitBoard();
  touchLayout(); let t=0; addEventListener('resize',()=>{ clearTimeout(t); t=setTimeout(touchLayout,120); }); }
function wire(){ wireTouch(); if($('chr-end')) $('chr-end').onclick=gameEnd; if($('chr-tab')) $('chr-tab').onclick=()=>chronoToggle(); if($('clk-tab')) $('clk-tab').onclick=()=>clkToggle(); if($('chr-pdf')) $('chr-pdf').onclick=chronoPdf; document.querySelectorAll('#chrono [data-ctab]').forEach(b=>b.onclick=()=>{ CHR_TAB=b.dataset.ctab; if(CHR_TAB==='ctl') CHR_NEW=0; chronoPaint(); }); if($('chr-purge')) $('chr-purge').onclick=()=>{ const ctl=CHR_TAB==='ctl', n=(S.chrono||[]).filter(e=>ctl?e.ctl:!e.ctl).length, nm=ctl?'le contrôle':'la chronologie'; if(!n){ toast(ctl?'Le contrôle est déjà vide':'La chronologie est déjà vide'); return; }
  openDialog(`<h3>Purger ${nm} ?</h3><p>Les <b>${n}</b> entrées ${ctl?'du contrôle':'de la chronologie'} seront effacées définitivement. Pensez à exporter le PDF avant si vous voulez les garder.</p><div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn danger" type="button" id="purge-ok">Purger</button></div>`);
  $('purge-ok').onclick=()=>{ S.chrono=(S.chrono||[]).filter(e=>ctl?!e.ctl:(e.ctl)); if(ctl) CHR_NEW=0; markDirty(); chronoPaint(); dlg.close(); toast(ctl?'Contrôle purgé':'Chronologie purgée'); }; }; if($('chr-x')) $('chr-x').onclick=()=>chronoToggle(false); $('b-undo').innerHTML=IB('undo'); $('b-redo').innerHTML=IB('redo'); $('b-undo').onclick=undo; $('b-redo').onclick=redo; $('b-fit').innerHTML='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><circle cx="12" cy="12" r="2.5"/></svg>'; $('b-fit').onclick=()=>fitBoard(); $('b-prev').innerHTML=IB('eye'); $('b-prev').onclick=()=>{ const el=$('fpsprev'); if(el&&el.querySelector('.fps')){ el.querySelector('.fps-x').click(); return; }  };
  if($('mb-ico')){ $('mb-ico').innerHTML=IB('mega',1.7); $('mb-go').innerHTML=IB('send',1.8); $('mb-go').onclick=sysSend;
    const ac=$('mb-ac'); let acL=[], acI=0;
    const acHide=()=>{ ac.hidden=true; acL=[]; };
    const acPick=P=>{ const i=$('mb-in'), rest=i.value.replace(/^@\S*\s?/,''); i.value='@'+P.name.trim().replace(/\s+/g,'_')+' '+rest; acHide(); i.focus(); i.setSelectionRange(i.value.length,i.value.length); };
    const acShow=()=>{ const i=$('mb-in'), m=i.value.match(/^@(\S*)$/); if(!m||i.selectionStart<i.value.length&&i.selectionStart>m[0].length){ acHide(); return; }
      const k=normTxt(m[1].replace(/_/g,' ')), all=typeof PL!=='undefined'?[...PL.values()].filter(P=>P.name):[];
      acL=all.filter(P=>!k||normTxt(P.name).startsWith(k)||normTxt(P.name).split(/\s+/).some(w=>w.startsWith(k))).sort((a,b)=>(b.online?1:0)-(a.online?1:0)||a.name.localeCompare(b.name)); acI=Math.min(acI,Math.max(0,acL.length-1));
      ac.innerHTML=acL.length?acL.map((P,j)=>`<button type="button" data-j="${j}" class="${j===acI?'on':''}"><i class="${P.online?'on':''}"></i>${esc(P.name)}<small>${P.online?'en ligne':'hors ligne'}</small></button>`).join(''):`<div class="none">${all.length?'Aucun joueur de ce nom':'Aucun joueur à la table'}</div>`;
      ac.hidden=false; };
    ac.addEventListener('pointerdown',e=>{ const b=e.target.closest('[data-j]'); if(!b) return; e.preventDefault(); acPick(acL[+b.dataset.j]); });
    $('mb-in').addEventListener('input',()=>{ acI=0; acShow(); });
    $('mb-in').addEventListener('blur',()=>setTimeout(acHide,120));
    $('mb-in').addEventListener('keydown',e=>{
      if(!ac.hidden&&acL.length){ if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); acI=(acI+(e.key==='ArrowDown'?1:-1)+acL.length)%acL.length; acShow(); return; }
        if(e.key==='Enter'||e.key==='Tab'){ e.preventDefault(); acPick(acL[acI]); return; } }
      if(e.key==='Escape'&&!ac.hidden){ e.preventDefault(); acHide(); return; }
      if(e.key==='Enter'){ e.preventDefault(); acHide(); sysSend(); } else if(e.key==='Escape') e.target.blur(); }); }
  // icônes de l'interface
  $('sc-ico').innerHTML=IB('film'); $('sc-prev').innerHTML=IB('left',2); $('sc-next').innerHTML=IB('right',2); $('sc-up').innerHTML=IB('up',2); $('sc-down').innerHTML=IB('down',2);
  if($('b-player')) $('b-player').innerHTML='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="8" width="13.5" height="9.5" rx="1.5"/><path d="M7.5 8V5a1.5 1.5 0 0 1 1.5-1.5h10.5A1.5 1.5 0 0 1 21 5v7.5a1.5 1.5 0 0 1-1.5 1.5H16M6.5 21h5.5M9.25 17.5V21"/></svg>'; $('b-player').classList.add('icon'); $('b-net').insertAdjacentHTML('afterbegin','<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 9.2a14 14 0 0 1 19 0"/><path d="M5.8 12.6a9.3 9.3 0 0 1 12.4 0"/><path d="M9.1 16a4.6 4.6 0 0 1 5.8 0"/><circle cx="12" cy="19.4" r="1.4" fill="currentColor" stroke="none"/></svg>');   /* table en ligne : ondes wifi */ $('b-full').innerHTML=IB('full'); $('b-settings').insertAdjacentHTML('afterbegin',IB('gear'));
  $('rb-jet').innerHTML=IB('skull'); $('rb-pnj').innerHTML='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="8.5" r="3.5"/><path d="M3 20.5c0-3.6 2.9-6.2 6.5-6.2s6.5 2.6 6.5 6.2"/><path d="M14.5 3.5h6a1 1 0 0 1 1 1v3.6a1 1 0 0 1-1 1h-3.3L15.5 11V9.1h-1a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z"/></svg>'; $('rb-item').innerHTML=IB('box');
  $('rb-notes').innerHTML=IB('note'); $('rb-roll').innerHTML=D10ICO; $('rb-loot').innerHTML=IB('coins'); $('rb-taro').innerHTML=TARO_ICO; $('rb-forge').innerHTML=FORGE_ICO; $('rb-nara').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 14l3-7 3 7 2.3-4.6q2.2-4.4 4.5 0l1.5 4.6 3-8.4"/><circle cx="19.6" cy="18.6" r="1.7" fill="#e3262b" stroke="none"/></svg>'; $('rb-map').innerHTML='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(45 13.5 10)"><rect x="3.4" y="8.6" width="6.2" height="2.8"/><rect x="11.2" y="7.7" width="4.6" height="4.6"/><rect x="17.4" y="8.6" width="6.2" height="2.8"/><path d="M9.6 10h1.6M15.8 10h1.6"/></g><path d="M12.7 15.9A6 6 0 0 1 7.6 10.8M12.3 18.7A8.8 8.8 0 0 1 4.8 11.2M11.9 21.5A11.6 11.6 0 0 1 2.0 11.6"/></svg>'; $('rb-regles').innerHTML=IB('book'); $('scn-ico').innerHTML=IB('scroll',1.5);
  document.querySelectorAll('[data-left]').forEach(b=>b.onclick=()=>openLeft(b.dataset.left));
  $('b-shuffle').innerHTML=IB('shuffle'); $('b-next').innerHTML=IB('next'); $('b-timer').innerHTML=IB('hourglass');
  $('bin').innerHTML=IB('bin'); $('sc-pdf').innerHTML=IB('print'); $('sc-new').innerHTML=IB('plus'); $('sc-clean').innerHTML=IB('eraser'); $('sc-wipe').innerHTML=IB('bin'); $('sc-save').innerHTML=IB('save');
  const VT={scenario:IB('scroll'),notes:IB('note'),roller:D10ICO,loot:IB('coins'),fond:IB('planet'),mapdrw:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(45 13.5 10)"><rect x="3.4" y="8.6" width="6.2" height="2.8"/><rect x="11.2" y="7.7" width="4.6" height="4.6"/><rect x="17.4" y="8.6" width="6.2" height="2.8"/><path d="M9.6 10h1.6M15.8 10h1.6"/></g><path d="M12.7 15.9A6 6 0 0 1 7.6 10.8M12.3 18.7A8.8 8.8 0 0 1 4.8 11.2M11.9 21.5A11.6 11.6 0 0 1 2.0 11.6"/></svg>',regles:IB('book')};
  $('rg-print').innerHTML=IB('print'); $('rg-print').onclick=rgPrint;
  try{ $('rg-tr').checked=localStorage.getItem('adb.tranche')==='1'; $('rg-bl').checked=localStorage.getItem('adb.bleed')==='1'; }catch(e){} $('rg-bl').onchange=e=>{ try{ localStorage.setItem('adb.bleed',e.target.checked?'1':'0'); }catch(_){} }; $('rg-tr').onchange=e=>{ try{ localStorage.setItem('adb.tranche',e.target.checked?'1':'0'); }catch(_){} };   /* tranche ajoutée en dernière page du livret */
  $('rg-imp').innerHTML=IB('upload'); $('rg-imp').onclick=()=>$('rg-file').click(); $('rg-file').onchange=e=>{ rgImport([...e.target.files]); e.target.value=''; }; rgWire();
  document.querySelectorAll('.vtab').forEach(b=>{ b.insertAdjacentHTML('afterbegin',VT[b.dataset.drawer]); b.title=b.textContent.trim(); b.onclick=()=>openDrawer(b.dataset.drawer); });
  document.querySelectorAll('svg.ttl text').forEach(t=>{ const s=t.textContent; t.innerHTML=[...s].map(ch=>`<tspan>${ch===' '?'&#160;':esc(ch)}</tspan>`).join(''); });
  if(isPlayer) return;

  // plateau
  board.addEventListener('pointerdown',boardDown);
  /* au doigt : pincer à deux doigts pour zoomer (et glisser pour déplacer la vue en même temps) */
  const TP=new Map(); let pinch=null;
  const tpMid=()=>{ const a=[...TP.values()]; return {x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1}; };
  board.addEventListener('pointerdown',e=>{ if(isPlayer||e.pointerType!=='touch'||e.target.closest('#card')) return; TP.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(TP.size===2){ gesture=null; board.classList.remove('panning'); const m=tpMid(), r=board.getBoundingClientRect(); pinch={m,z:V.z,wx:(m.x-r.left-V.x)/V.z,wy:(m.y-r.top-V.y)/V.z}; e.stopImmediatePropagation(); e.preventDefault(); } },true);
  window.addEventListener('pointermove',e=>{ if(!TP.has(e.pointerId)) return; TP.set(e.pointerId,{x:e.clientX,y:e.clientY}); if(!pinch||TP.size<2) return;
    e.stopImmediatePropagation(); const m=tpMid(), r=board.getBoundingClientRect(), z=clamp(pinch.z*m.d/pinch.m.d,S.geo?1e-6:.15,S.geo?8:3.5);
    V.z=z; V.x=m.x-r.left-pinch.wx*z; V.y=m.y-r.top-pinch.wy*z; applyView(); },true);
  const tpEnd=e=>{ if(!TP.delete(e.pointerId)) return; if(TP.size<2&&pinch){ pinch=null; gesture=null; e.stopImmediatePropagation(); } };
  window.addEventListener('pointerup',tpEnd,true); window.addEventListener('pointercancel',tpEnd,true);
  board.addEventListener('mousedown',e=>{ if(e.button===1) e.preventDefault(); });   // pas de défilement automatique au clic molette
  board.addEventListener('dragstart',e=>e.preventDefault()); window.addEventListener('pointermove',boardMove);
  window.addEventListener('pointerup',boardUp); window.addEventListener('pointercancel',boardUp);
  board.addEventListener('wheel',e=>{ if(e.shiftKey) return; e.preventDefault(); zoomAt(e.clientX,e.clientY,e.deltaY>0?1/1.12:1.12); },{passive:false});
  board.addEventListener('contextmenu',e=>{ e.preventDefault(); if(e.target.closest('.tk')||e.target.closest('#card')) return; if((gesture&&gesture.k==='rsel')||Date.now()-rselAt<600) return; const [x,y]=toWorld(e.clientX,e.clientY); ping(x,y); send({t:'ping',x,y}); });
  
  board.addEventListener('dragover',e=>e.preventDefault());
  if(!isPlayer){ window.addEventListener('dragover',e=>{ if([...(e.dataTransfer&&e.dataTransfer.types||[])].includes('Files')) e.preventDefault(); });
    window.addEventListener('drop',async e=>{ const f=e.dataTransfer&&e.dataTransfer.files[0]; if(!f||!/\.adb$/i.test(f.name)||e.defaultPrevented) return; e.preventDefault(); loadText(await f.text(),null,f.name); }); }
  board.addEventListener('drop',async e=>{ e.preventDefault(); const f=e.dataTransfer.files[0]; if(!f) return;
    if(/\.adb$|\.json$/i.test(f.name)){ loadText(await f.text(),null,f.name); return; }
     });
  // rail
  document.querySelectorAll('.rb[data-tool]').forEach(b=>{
    b.onclick=()=>setTool(b.dataset.tool); });
  // haut
  if($('b-player')) $('b-player').onclick=openPlayerView; $('b-sky').innerHTML='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 3v1.6M3.8 5.1l1.1 1.1M2 9.6h1.6M13.2 5.1l-1.1 1.1"/><path d="M5.3 12.3a3.4 3.4 0 1 1 6.2-2.9"/><path d="M8.8 20h8.7a3.6 3.6 0 0 0 .5-7.2 5 5 0 0 0-9.6 1.4 2.9 2.9 0 0 0 .4 5.8z"/></svg>'; $('b-sky').onclick=openSkyView; $('b-net').onclick=netDialog; $('sp-close').innerHTML=IB('x'); $('sp-close').onclick=closeSheet; netStatus('off'); $('b-settings').onclick=settings;
  $('b-full').onclick=()=>{ if(!document.fullscreenElement) document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen(); else document.exitFullscreen(); };
  $('sc-prev').onclick=()=>scNav(-1); $('sc-next').onclick=()=>scNav(1); $('sc-num').onclick=()=>openDrawer('scenario',true);
  // scénario
  $('sc-new').onclick=newSceneDialog; $('sc-clean').onclick=cleanTable; $('sc-wipe').onclick=newTable; $('sc-save').onclick=saveScenario; $('sc-up').onclick=()=>gotoScene(S.scene-1); $('sc-down').onclick=()=>gotoScene(S.scene+1); $('sc-pdf').onclick=exportScenario;
  $('mn-add').onclick=()=>{ mjNotes().unshift({id:Date.now(),title:'Nouvelle entrée',content:'',to:[]}); renderMjNotes(); markDirty(); const i=$('mn-list').querySelector('input'); if(i){ i.focus(); i.select(); } };
  $('mn-list').addEventListener('input',e=>{ const el=e.target.closest('[data-mf]'), id=el&&+el.closest('.mnote').dataset.id, n=id&&mjNotes().find(x=>x.id===id); if(!n) return; n[el.dataset.mf]=el.value; markDirty(); mnShareLater(n); });
  $('mn-list').addEventListener('click',e=>{ const card=e.target.closest('.mnote'); if(!card) return; const n=mjNotes().find(x=>x.id===+card.dataset.id); if(!n) return;
    if(e.target.closest('[data-a="mndel"]')){ (n.to||[]).forEach(pid=>netTo(pid,{t:'unnote',id:n.id})); S.mjnotes=mjNotes().filter(x=>x!==n); renderMjNotes(); markDirty(); return; }
    if(e.target.closest('[data-a="mnatt"]')){ const inp=document.createElement('input'); inp.type='file'; inp.onchange=async()=>{ try{ n.att=await attRead(inp.files[0]); renderMjNotes(); markDirty(); mnShareLater(n); }catch(x){} }; inp.click(); return; }
    if(e.target.closest('[data-a="attdel"]')){ delete n.att; renderMjNotes(); markDirty(); mnShareLater(n); return; }
    if(e.target.closest('[data-a="attview"]')){ e.preventDefault(); attView(n.att); return; }
    if(e.target.closest('[data-a="mnshare"]')){ const b=card.querySelector('.mn-bub'); const op=b.hidden; $('mn-list').querySelectorAll('.mn-bub').forEach(x=>x.hidden=true); b.hidden=!op; if(op) mnBubble(n,b); return; }
    const pp=e.target.closest('[data-mp]'); if(pp){ const pid=pp.dataset.mp, on=!(n.to||[]).includes(pid); n.to=on?[...(n.to||[]),pid]:(n.to||[]).filter(x=>x!==pid);
      netTo(pid,on?{t:'note',id:n.id,title:n.title,content:n.content,att:n.att||null}:{t:'unnote',id:n.id}); markDirty(); mnBubble(n,card.querySelector('.mn-bub')); card.querySelector('[data-a="mnshare"]').classList.toggle('on',n.to.length>0);
      toast(on?`Note partagée avec ${(PL.get(pid)||{}).name||'le joueur'}`:`Note retirée à ${(PL.get(pid)||{}).name||'le joueur'}`); return; }
    if(e.target.closest('[data-a="mnall"]')){ const ps=mnPlayers(), all=ps.every(P=>(n.to||[]).includes(P.pid)); ps.forEach(P=>{ const has=(n.to||[]).includes(P.pid); if(all&&has) netTo(P.pid,{t:'unnote',id:n.id}); if(!all&&!has) netTo(P.pid,{t:'note',id:n.id,title:n.title,content:n.content,att:n.att||null}); });
      n.to=all?[]:ps.map(P=>P.pid); markDirty(); mnBubble(n,card.querySelector('.mn-bub')); card.querySelector('[data-a="mnshare"]').classList.toggle('on',n.to.length>0); } });
  // initiative
  $('b-shuffle').onclick=()=>{ const ids=orderToks().map(t=>t.id); for(let i=ids.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [ids[i],ids[j]]=[ids[j],ids[i]]; }
    S.order=ids.concat(S.order.filter(id=>!ids.includes(id))); S.turn=-1; renderTracker(); markTurn(); markDirty(); sync(); };
  $('b-next').onclick=nextTurn;  $('b-fight').onclick=fightToggle; fightBtnPaint();
  const tr=$('tracker'); let dragId=null;
  tr.onclick=e=>{ const x=e.target.closest('.trx'); if(x&&S.fight){ e.stopPropagation(); const id=x.dataset.x; S.fight.ids=(S.fight.ids||[]).filter(i=>i!==id); const L=orderToks(); if(S.turn>=L.length) S.turn=0; toast(`${(tok(id)||{}).name||'Combattant'} exclu du combat`); renderTracker(); markTurn();  markDirty(); sync(); return; }   /* le MJ retire un PNJ du combat */
    const b=e.target.closest('.tr'); if(!b) return; const t=tok(b.dataset.id);
    if(t&&S.fight&&typeof hubNow==='function'&&hubNow()){ const cur=curTurnId(), O=S.fight.out=S.fight.out||[], k=O.indexOf(t.id); if(k>=0) O.splice(k,1); else O.push(t.id);   /* clic dans la frise : il sort du combat (ou y revient) */
      const L=orderToks(); let j=L.findIndex(x=>x.id===cur); if(j<0) j=Math.min(S.turn,L.length-1); S.turn=Math.max(0,j); toast(`${t.name||'Combattant'} ${k>=0?'revient dans':'sort du'} combat`); renderTracker(); markTurn(); markDirty(); sync(); if(typeof hubRender==='function') hubRender(true); return; }
    if(t){ centerOn(t.x,t.y); openCard(t.id); } };
  tr.addEventListener('dragstart',e=>{ const b=e.target.closest('.tr'); if(!b) return; dragId=b.dataset.id; e.dataTransfer.effectAllowed='move'; });
  tr.addEventListener('dragover',e=>{ e.preventDefault(); tr.querySelectorAll('.tr').forEach(x=>x.classList.toggle('dragover',x===e.target.closest('.tr')&&x.dataset.id!==dragId)); });
  tr.addEventListener('drop',e=>{ e.preventDefault(); const b=e.target.closest('.tr'); tr.querySelectorAll('.dragover').forEach(x=>x.classList.remove('dragover')); if(!b||!dragId||b.dataset.id===dragId) return;
    const cur=orderToks()[S.turn]; S.order=S.order.filter(id=>id!==dragId); S.order.splice(S.order.indexOf(b.dataset.id),0,dragId);
    if(cur) S.turn=orderToks().findIndex(t=>t.id===cur.id); dragId=null; renderTracker(); markTurn(); markDirty(); sync(); });
  // dés, butin, sabliers
  bindSteppers(document);
  $('rl-go').onclick=()=>{ const n=clamp(parseInt($('rl-n').value)||1,1,50), th=threshold(), R=diceBlock(n,th); $('rl-out').innerHTML=R.html; logRoll('Jet libre',R.rolls,th,R.succ); };
  $('lt-go').onclick=genLoot; $('b-timer').onclick=timerDialog;
  // clavier
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){ e.preventDefault(); e.shiftKey?saveAs():save(); return; }
    if(e.key==='Escape'&&!dlg.open&&e.target.closest('.ldrawer,#card,.pop')&&e.target.closest('input,textarea,select')) e.target.blur();
    else if(e.target.closest('input,textarea,select')||dlg.open) return;
    const k=e.key.toLowerCase();
    if((e.ctrlKey||e.metaKey)&&(k==='y'||(k==='z'&&e.shiftKey))){ e.preventDefault(); redo(); return; }
    if((e.ctrlKey||e.metaKey)&&k==='z'){ e.preventDefault(); undo(); return; }
    if(k==='delete'){ const ids=SEL.size?[...SEL]:(cardId?[cardId]:[]); if(ids.length){ e.preventDefault(); removeTokens(ids); } return; }
    if(k==='escape'){ selClear(); closeLeft(); if(tool) setTool(tool); jetStamp(false); closeCard(); closePop(); if(sheetPid) closeSheet();  }
    else if(((document.documentElement.classList.contains('noscene')))&&(k==='m'||k==='d'||k==='j'||k==='i'||k==='b'||(k==='f'&&!e.ctrlKey&&!e.metaKey))){ }
    else if(k==='b') openJet({secBest:true,secCreate:false,secProp:false}); else if(k==='j') openLeft('ljet'); else if(k==='i') openLeft('litem'); else if(k==='0') fitBoard();
    else if(e.code==='Space'){ e.preventDefault(); nextTurn(); } });
  document.addEventListener('pointerdown',e=>{ if(!e.target.closest('.pop')&&!e.target.closest('[data-tool="draw"]')) closePop(); });
}

/* fin de tour : rappel du test de [RES] pour chaque effet actif (sauf Fracture, Trempé, Encombré et l'ivresse) */
const ST_NORES=['fracture','trempe','encombre','pompette','pinte','eclate','terrifie','piteux','crado'];   /* l'ivresse passe avec le temps (conseil : un sablier) */
function endTurnRes(t){ if(!t||!ALIVE(t)) return; const K=effSt(t).filter(k=>!ST_NORES.includes(k)); if(!K.length) return; const N=K.map(k=>(STATUS.find(x=>x[0]===k)||[0,k])[1]);
  const txt=`Fin de tour : test de RES pour mettre fin à ${N.join(', ')}`; toast(`${t.name||'?'} · ${txt}`,true); chronoAdd('MJ','',`${t.name||'?'} · ${txt}`);
  if(t.type==='player'&&t.owner&&typeof netTo==='function') netTo(t.owner,{t:'sys',text:txt,priv:1,vib:1}); }
function nextTurn(){ const L=orderToks(); if(!L.length) return; if(S.turn>=0) endTurnRes(L[S.turn]); S.turn=(S.turn+1)%L.length; for(let g=0;g<L.length&&L[S.turn]&&L[S.turn].type!=='player'&&L[S.turn].hpMax&&(L[S.turn].hp??1)<=0;g++) S.turn=(S.turn+1)%L.length;   /* un mort ne joue plus (sa dépouille reste) */ if(L[S.turn]) delete L[S.turn].paU; if(L[S.turn]&&L[S.turn].type==='player'){  if(S.dexLock) setTimeout(sync,0); } combatPing(); fightPing(); renderTracker(); markTurn(); const on=$('tracker').querySelector('.tr.on'); if(on) on.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'}); const t=L[S.turn]; if(t) centerOnIfOut(t); markDirty(); sync(); }
function centerOnIfOut(t){ const r=board.getBoundingClientRect(), [sx,sy]=toScreen(t.x,t.y); if(sx<r.left+60||sx>r.right-60||sy<r.top+60||sy>r.bottom-60) centerOn(t.x,t.y); }

/* Orthophoto (IGN, repli Esri ; recherche OpenStreetMap) à l'échelle 1 : un jeton ≈ 1 m, un humain vu de dessus. Le plateau reste infini. */
   // mètres par pixel du plateau

   // pixels du plateau par pixel de tuile

/* Météos spéciales (règles « Simulation ») : effets appliqués d'office aux aventuriers exposés */
const WXS=[['','fine','Beau temps'],['rain','rain','Pluie'],['storm','storm','Orage'],['acid','acid','Pluie radio-acide'],['demo','demo','Démorage'],['comet','comet','Comète millénaire'],['align','align','Alignement boréal'],['hot','hot','Canicule'],['cold','cold','Grand froid']];
const WXFX={acid:{pm:1,tick:1,d:'−1 PV max · −1 PV / 10 min (Trifide −2)'},demo:{pm:1,tick:1,d:'−1 PV max · −1 PV / 10 min (Trifide −2)'},align:{d:'−1 🎲 Perception'},hot:{fx:'pasTop',d:'Pas top top 💦'},cold:{fx:'pasTop',d:'Pas top top 💦'}};

function setWeather(w){ if((S.weather||'')===w) w=''; S.weather=w; S.wxSeq=(S.wxSeq||0)+1; S.wxT0=Date.now(); S.wxLast={}; wxApply(); renderBoard(); markDirty(); sync(); }
function wxApply(){ const F=WXFX[S.weather||''], now=Date.now(); let ch=false; S.wxPm=S.wxPm||{}; S.wxFx=S.wxFx||{}; S.wxLast=S.wxLast||{};
  S.tokens.forEach(t=>{ if(t.type!=='player'||!t.owner||t.kind==='vehicle') return; const P=typeof PL!=='undefined'&&PL.get(t.owner), on=!!(P&&P.online&&typeof netTo==='function'), exp=!!F&&!(S.wxOff||{})[t.id];
    if(!on) return;
    if(exp&&F.pm&&S.wxPm[t.id]!==S.wxSeq){ S.wxPm[t.id]=S.wxSeq; t.hpMax=Math.max(1,(+t.hpMax||1)-1); t.hp=Math.min(t.hp,t.hpMax); netTo(t.owner,{t:'pvmax',d:1}); S.wxLast[t.id]=now; ch=true; }
    if(exp&&F.tick){ if(!S.wxLast[t.id]) S.wxLast[t.id]=now; else if(now-S.wxLast[t.id]>=600000){ S.wxLast[t.id]=now; const n=t.race==='trifide'?2:1; t.hp=clamp(t.hp-n,-1,t.hpMax); netTo(t.owner,{t:'pv',v:t.hp}); ch=true; } } else S.wxLast[t.id]=0;
    const want=exp&&F.fx||'', have=S.wxFx[t.id]||'';
    if(want!==have.replace(/^=/,'')){ if(have&&have[0]!=='=') netTo(t.owner,{t:'fx',key:have,on:false});
      if(want){ if(want==='pasTop'&&effSt(t).includes('pastop')) S.wxFx[t.id]='='+want; else { netTo(t.owner,{t:'fx',key:want,on:true}); S.wxFx[t.id]=want; } } else delete S.wxFx[t.id]; ch=true; } });
  if(ch){ S.tokens.forEach(t=>t.type==='player'&&tokenEl(t)); renderTracker(); if(cardId) renderCard(); markDirty(); syncLater(); } }
setInterval(()=>{ try{ if(S&&S.tokens) wxApply(); }catch(e){} },15000);
