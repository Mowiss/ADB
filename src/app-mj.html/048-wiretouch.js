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
  $('purge-ok').onclick=()=>{ S.chrono=(S.chrono||[]).filter(e=>ctl?!e.ctl:(e.ctl)); if(ctl) CHR_NEW=0; markDirty(); chronoPaint(); dlg.close(); toast(ctl?'Contrôle purgé':'Chronologie purgée'); }; }; if($('chr-x')) $('chr-x').onclick=()=>chronoToggle(false); $('b-undo').innerHTML=IB('undo'); $('b-redo').innerHTML=IB('redo'); $('b-undo').onclick=undo; $('b-redo').onclick=redo; $('b-fit').innerHTML=dgI('fit',1.8); $('b-fit').onclick=()=>dgOn()?dgFit():fitBoard(); $('b-prev').innerHTML=IB('eye'); $('b-prev').onclick=()=>{ const el=$('fpsprev'); if(el&&el.querySelector('.fps')){ el.querySelector('.fps-x').click(); return; } fpsPreview(); };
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
  $('rb-draw').innerHTML=IB('pen'); $('rb-jet').innerHTML=IB('skull'); $('rb-pnj').innerHTML='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="8.5" r="3.5"/><path d="M3 20.5c0-3.6 2.9-6.2 6.5-6.2s6.5 2.6 6.5 6.2"/><path d="M14.5 3.5h6a1 1 0 0 1 1 1v3.6a1 1 0 0 1-1 1h-3.3L15.5 11V9.1h-1a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z"/></svg>'; $('rb-item').innerHTML=IB('box'); $('rb-fond').innerHTML=IB('envir'); $('rb-dgn').innerHTML=dgI('dgn',1.7);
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
    if(TP.size===2){ if(gesture&&gesture.k==='map'){ mapLive=null; drawMapLater(); } if(gesture&&gesture.k==='measure'){ measure=null; $('over').innerHTML=''; $('mlabel').hidden=true; }
      gesture=null; board.classList.remove('panning'); const m=tpMid(), r=board.getBoundingClientRect(); pinch={m,z:V.z,wx:(m.x-r.left-V.x)/V.z,wy:(m.y-r.top-V.y)/V.z}; e.stopImmediatePropagation(); e.preventDefault(); } },true);
  window.addEventListener('pointermove',e=>{ if(!TP.has(e.pointerId)) return; TP.set(e.pointerId,{x:e.clientX,y:e.clientY}); if(!pinch||TP.size<2) return;
    e.stopImmediatePropagation(); const m=tpMid(), r=board.getBoundingClientRect(), z=clamp(pinch.z*m.d/pinch.m.d,S.geo?1e-6:.15,S.geo?8:3.5);
    V.z=z; V.x=m.x-r.left-pinch.wx*z; V.y=m.y-r.top-pinch.wy*z; applyView(); },true);
  const tpEnd=e=>{ if(!TP.delete(e.pointerId)) return; if(TP.size<2&&pinch){ pinch=null; gesture=null; e.stopImmediatePropagation(); } };
  window.addEventListener('pointerup',tpEnd,true); window.addEventListener('pointercancel',tpEnd,true);
  board.addEventListener('mousedown',e=>{ if(e.button===1) e.preventDefault(); });   // pas de défilement automatique au clic molette
  board.addEventListener('dragstart',e=>e.preventDefault()); window.addEventListener('pointermove',boardMove);
  window.addEventListener('pointerup',boardUp); window.addEventListener('pointercancel',boardUp);
  board.addEventListener('wheel',e=>{ if(e.shiftKey) return; e.preventDefault(); zoomAt(e.clientX,e.clientY,e.deltaY>0?1/1.12:1.12); },{passive:false});
  board.addEventListener('contextmenu',e=>{ e.preventDefault(); if(tool==='dgn'&&DG.tool==='erase') return; if(e.target.closest('.tk')||e.target.closest('#card')) return; if((gesture&&gesture.k==='rsel')||Date.now()-rselAt<600) return; const [x,y]=toWorld(e.clientX,e.clientY); ping(x,y); send({t:'ping',x,y}); });
  bindFondDrop();
  board.addEventListener('dragover',e=>e.preventDefault());
  if(!isPlayer){ window.addEventListener('dragover',e=>{ if([...(e.dataTransfer&&e.dataTransfer.types||[])].includes('Files')) e.preventDefault(); });
    window.addEventListener('drop',async e=>{ const f=e.dataTransfer&&e.dataTransfer.files[0]; if(!f||!/\.adb$/i.test(f.name)||e.defaultPrevented) return; e.preventDefault(); loadText(await f.text(),null,f.name); }); }
  board.addEventListener('drop',async e=>{ e.preventDefault(); const f=e.dataTransfer.files[0]; if(!f) return;
    if(/\.adb$|\.json$/i.test(f.name)){ loadText(await f.text(),null,f.name); return; }
    if(isImgFile(f)) setBackground(f); });
  // rail
  document.querySelectorAll('.rb[data-tool]').forEach(b=>{
    b.onclick=()=>setTool(b.dataset.tool); });
  // haut
  if($('b-player')) $('b-player').onclick=openPlayerView; $('b-sky').innerHTML='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 3v1.6M3.8 5.1l1.1 1.1M2 9.6h1.6M13.2 5.1l-1.1 1.1"/><path d="M5.3 12.3a3.4 3.4 0 1 1 6.2-2.9"/><path d="M8.8 20h8.7a3.6 3.6 0 0 0 .5-7.2 5 5 0 0 0-9.6 1.4 2.9 2.9 0 0 0 .4 5.8z"/></svg>'; $('b-sky').onclick=openSkyView; $('b-net').onclick=netDialog; $('sp-close').innerHTML=IB('x'); $('sp-close').onclick=closeSheet; netStatus('off'); $('b-settings').onclick=settings;
  $('b-full').onclick=()=>{ if(!document.fullscreenElement) document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen(); else document.exitFullscreen(); };
  $('sc-prev').onclick=()=>gotoScene(S.scene-1); $('sc-next').onclick=()=>gotoScene(S.scene+1); $('sc-num').onclick=()=>openDrawer('scenario',true);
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
  $('b-next').onclick=nextTurn; $('b-dex').onclick=()=>dexLock(!S.dexLock); dexPaint(); $('b-fight').onclick=fightToggle; fightBtnPaint();
  const tr=$('tracker'); let dragId=null;
  tr.onclick=e=>{ const x=e.target.closest('.trx'); if(x&&S.fight){ e.stopPropagation(); const id=x.dataset.x; S.fight.ids=(S.fight.ids||[]).filter(i=>i!==id); const L=orderToks(); if(S.turn>=L.length) S.turn=0; toast(`${(tok(id)||{}).name||'Combattant'} exclu du combat`); renderTracker(); markTurn(); drawDgLater(); markDirty(); sync(); return; }   /* le MJ retire un PNJ du combat */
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
    if((e.ctrlKey||e.metaKey)&&k==='z'&&tool==='map'&&wallDraft){ e.preventDefault(); mapUndo(); return; }
    if((e.ctrlKey||e.metaKey)&&(k==='y'||(k==='z'&&e.shiftKey))){ e.preventDefault(); redo(); return; }
    if((e.ctrlKey||e.metaKey)&&k==='z'){ e.preventDefault(); undo(); return; }
    if(tool==='map'&&wallDraft&&k==='enter'){ e.preventDefault(); finishWall(); return; }
    if(k==='delete'&&!(tool==='map')){ const ids=SEL.size?[...SEL]:(cardId?[cardId]:[]); if(ids.length){ e.preventDefault(); removeTokens(ids); } return; }
    if(k==='escape'&&typeof DG!=='undefined'&&tool==='dgn'&&$('dgdrw')&&$('dgdrw').classList.contains('open')&&(DG.tool!=='sel'||DG.cfgFn||DG.edgeSel||DG.zone||DG.poly||DG.rect)){ DG.linkSw=null; DG.swSel=null; DG.picSel=null; DG.tool='sel'; DG.cfgFn=null; DG.edgeSel=null; DG.zone=null; DG.sel=null; DG.poly=null; DG.rect=null; DG.glow=null; DG.glowE=null; renderDgPanel(); drawDgLater(); return; }   /* 1er Échap : on quitte l'outil, le tiroir reste ouvert ; 2e Échap : on ferme */
    if(k==='escape'){ if(typeof DG!=='undefined'){ DG.linkSw=null; DG.swSel=null; DG.picSel=null; DG.tool='sel'; DG.cfgFn=null; DG.edgeSel=null; DG.zone=null; DG.sel=null; DG.poly=null; DG.rect=null; DG.glow=null; DG.glowE=null; } selClear(); if(wallDraft) finishWall(); arrowTip=null; mapPrev=null; closeLeft(); if(tool) setTool(tool); jetStamp(false); closeCard(); closePop(); if(sheetPid) closeSheet(); drawMapLater(); }
    else if((MODS_OFF||document.documentElement.classList.contains('noscene'))&&(k==='m'||k==='d'||k==='j'||k==='i'||k==='b'||(k==='f'&&!e.ctrlKey&&!e.metaKey))){ }
    else if(k==='m'&&!sceneIs3D()){ if(!$('ldraw').classList.contains('open')) openLeft('ldraw'); pickMapTool('measure'); } else if(k==='d') openLeft(sceneIs3D()?'dgdrw':'ldraw'); else if(k==='b') openJet({secBest:true,secCreate:false,secProp:false}); else if(k==='j') openLeft('ljet'); else if(k==='i') openLeft('litem'); else if(k==='f'&&!e.ctrlKey&&!e.metaKey) openLeft('fond'); else if(k==='0') fitBoard();
    else if(e.code==='Space'){ e.preventDefault(); nextTurn(); } });
  document.addEventListener('pointerdown',e=>{ if(!e.target.closest('.pop')&&!e.target.closest('[data-tool="draw"]')) closePop(); });
}
/* un joueur attaque : la première attaque lance le combat ; chaque attaque coûte 1 PA */
function atkRecv(c,d){ return;   /* plus d'attaque des joueurs : le combat se joue autour de la table, le MJ retire les PV sur les jetons */ const a=S.tokens.find(x=>x.owner===c.pid&&x.type==='player'&&!x.inveh), tg=tok(String(d.tid)); if(!a||!atkTarget(tg)) return;
  if(S.fight){ const cu=fightCur(); if(!cu||cu.id!==a.id){ netTo(c.pid,{t:'sys',text:'Ce n\'est pas votre tour',priv:1}); return; } if(paLeft(a)<1){ netTo(c.pid,{t:'sys',text:'Plus de PA',priv:1}); return; } }
  else atkStart(a,tg);
  a.paU=(a.paU||0)+1; const R=d.R||{}, txt=`${a.name||c.name} attaque ${tg.name||'la cible'} · ${String(d.w||'jet libre').slice(0,60)} · ${String(R.e||'')} ${String(R.t||'').slice(0,40)}`;
  toast(txt); netSend({t:'sys',text:txt});
  if(tg.kind==='bomb'&&R.win){ setTimeout(()=>bombBoom(tg.id),700); }   /* baril touché : il explose */
  renderTracker(); drawDgLater(); markDirty(); sync(); }
/* le combat : l'attaquant, sa cible, tous ceux qui voient la scène (Perception) ; le MJ pourra en exclure */
function atkStart(a,tg){ const seesAny=p=>p===a||p===tg||sees(p,a)||sees(p,tg)||sees(a,p);
  const ins=S.tokens.filter(t=>['player','mob','npc'].includes(t.type)&&!t.hidden&&!t.inveh&&ALIVE(t)&&seesAny(t));
  const pts=ins.map(t=>[t.x/CELL,t.y/CELL]); if(tg.kind==='bomb') pts.push([tg.x/CELL,tg.y/CELL]); const C=encCircle(pts); C.r=Math.max(2.5,C.r+1.5);
  const rest=ins.filter(t=>t!==a).sort((x,y)=>dexOf(y)-dexOf(x)||Math.random()-.5), L=[a,...rest];
  S.fight={c:C,ids:L.map(t=>t.id),dx:!S.dexLock}; S.order=L.map(t=>t.id).concat(S.order.filter(id=>!L.some(t=>t.id===id))); S.turn=0; S.dexLock=true; dexPaint();
  L.forEach(t=>{ delete t.paU; if(t.type==='player') dexAnchor(t); }); fightBtnPaint(); markTurn(); toast(`FIGHT ! ${L.length} combattant${L.length>1?'s':''}`); }
/* fin de tour : rappel du test de [RES] pour chaque effet actif (sauf Fracture, Trempé, Encombré et l'ivresse) */
const ST_NORES=['fracture','trempe','encombre','pompette','pinte','eclate','terrifie','piteux','crado'];   /* l'ivresse passe avec le temps (conseil : un sablier) */
function endTurnRes(t){ if(!t||!ALIVE(t)) return; const K=effSt(t).filter(k=>!ST_NORES.includes(k)); if(!K.length) return; const N=K.map(k=>(STATUS.find(x=>x[0]===k)||[0,k])[1]);
  const txt=`Fin de tour : test de RES pour mettre fin à ${N.join(', ')}`; toast(`${t.name||'?'} · ${txt}`,true); chronoAdd('MJ','',`${t.name||'?'} · ${txt}`);
  if(t.type==='player'&&t.owner&&typeof netTo==='function') netTo(t.owner,{t:'sys',text:txt,priv:1,vib:1}); }
function nextTurn(){ const L=orderToks(); if(!L.length) return; if(S.turn>=0) endTurnRes(L[S.turn]); S.turn=(S.turn+1)%L.length; for(let g=0;g<L.length&&L[S.turn]&&L[S.turn].type!=='player'&&L[S.turn].hpMax&&(L[S.turn].hp??1)<=0;g++) S.turn=(S.turn+1)%L.length;   /* un mort ne joue plus (sa dépouille reste) */ if(L[S.turn]) delete L[S.turn].paU; if(L[S.turn]&&L[S.turn].type==='player'){ dexAnchor(L[S.turn]); if(S.dexLock) setTimeout(sync,0); } combatPing(); fightPing(); renderTracker(); markTurn(); const on=$('tracker').querySelector('.tr.on'); if(on) on.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'}); const t=L[S.turn]; if(t) centerOnIfOut(t); markDirty(); sync(); }
function centerOnIfOut(t){ const r=board.getBoundingClientRect(), [sx,sy]=toScreen(t.x,t.y); if(sx<r.left+60||sx>r.right-60||sy<r.top+60||sy>r.bottom-60) centerOn(t.x,t.y); }
/* Fond image : importé de l'ordinateur ou pris dans le catalogue ; sa taille est réglable */
function useImage(url,nw,nh,msg){ S.geo=null; S.bg=url; S.bgKind='img'; S.bgNW=nw; S.bgNH=nh; S.bgScale=1; S.bgW=nw; S.bgH=nh;
  S.tokens.forEach(t=>{ t.x=bx(t.x,t); t.y=by(t.y,t); }); renderAllBoard(); fitBoard(); markDirty(); sync(); toast(msg||`Fond appliqué : ${nw} × ${nh} px`); }
function setBgScale(k){ if(!S.bg) return; if(!S.bgNW){ S.bgNW=S.bgW; S.bgNH=S.bgH; } k=clamp(k,.02,20);
  const W=Math.max(40,Math.round(S.bgNW*k)), H=Math.max(40,Math.round(S.bgNH*k)), fx=W/S.bgW, fy=H/S.bgH; if(fx===1&&fy===1) return;
  S.bgScale=k; S.bgW=W; S.bgH=H;
  /* ce qui est posé sur la carte reste au même endroit de l'image */
  S.tokens.forEach(t=>{ t.x=bx(Math.round(t.x*fx),t); t.y=by(Math.round(t.y*fy),t); moveTokenEl(t); });
  S.drawings.forEach(d=>scaleDrawing(d,fx,fy));
  renderBoard(); renderDrawings(); fowLater(); markDirty(); syncLater(); }
function setBackground(f){ const r=new FileReader(); r.onload=()=>{ const im=new Image(); im.onload=()=>{ const M=4096, k=Math.min(1,M/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k);
  c.getContext('2d').drawImage(im,0,0,c.width,c.height); useImage(c.toDataURL('image/jpeg',.86),c.width,c.height,`Fond de carte appliqué : ${c.width} × ${c.height} px — taille réglable dans « Fond de carte »`); }; im.src=r.result; }; r.readAsDataURL(f); }
/* Catalogue des fonds de carte : le dossier « fonds/ » à côté de l'appli (photos et images).
   Un fichier déposé dans le dossier sur GitHub apparaît tout seul ; fonds/catalogue.json peut lui donner un joli nom. */
const FONDS='fonds/', FOND_RE=/\.(jpe?g|png|webp|gif|avif)$/i;
const fondName=f=>{ const n=f.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').trim(); return n.charAt(0).toUpperCase()+n.slice(1); };
let fondsCache=null;
async function loadFonds(){ if(fondsCache) return fondsCache; const out=new Map();
  try{ const r=await fetch(FONDS+'catalogue.json',{cache:'no-store'}); if(r.ok){ const j=await r.json(); (Array.isArray(j)?j:j.fonds||[]).forEach(x=>{ if(x&&x.fichier&&FOND_RE.test(x.fichier)) out.set(x.fichier,{f:x.fichier,nom:x.nom||fondName(x.fichier)}); }); } }catch(e){}
  try{ const m=location.hostname.match(/^([^.]+)\.github\.io$/i), repo=location.pathname.split('/').filter(Boolean)[0];
    if(m&&repo){ const r=await fetch(`https://api.github.com/repos/${m[1]}/${repo}/contents/fonds`); if(r.ok){ (await r.json()).forEach(x=>{ if(x.type==='file'&&FOND_RE.test(x.name)&&!out.has(x.name)) out.set(x.name,{f:x.name,nom:fondName(x.name)}); }); } } }catch(e){}
  fondsCache=[...out.values()]; return fondsCache; }
function setFond(f){ const url=FONDS+f, im=new Image(); im.onload=()=>useImage(url,im.naturalWidth,im.naturalHeight,`Fond « ${fondName(f)} » : ${im.naturalWidth} × ${im.naturalHeight} px`); im.onerror=()=>toast('Ce fond est introuvable ou illisible',true); im.src=url; }

/* Orthophoto (IGN, repli Esri ; recherche OpenStreetMap) à l'échelle 1 : un jeton ≈ 1 m, un humain vu de dessus. Le plateau reste infini. */
const M0=1/PX_M;   // mètres par pixel du plateau
const GEO_ESRI=(z,y,x)=>`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
/* Orthophotos IGN (Géoplateforme) : la meilleure qualité en France ; ailleurs, repli sur l'imagerie Esri */
const GEO_IGN=(z,y,x)=>`https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&TILEMATRIXSET=PM&FORMAT=image/jpeg&TILEMATRIX=${z}&TILEROW=${y}&TILECOL=${x}`;
const geoTiles=new Map();
function geoProj(lat,lon,z){ const n=256*Math.pow(2,z), si=Math.sin(lat*Math.PI/180); return [(lon+180)/360*n,(0.5-Math.log((1+si)/(1-si))/(4*Math.PI))*n]; }
const geoScale=z=>156543.03392*Math.cos(S.geo.lat*Math.PI/180)/Math.pow(2,z)/M0;   // pixels du plateau par pixel de tuile
let geoRaf=0; function geoLater(){ if(!S.geo||geoRaf) return; geoRaf=requestAnimationFrame(()=>{ geoRaf=0; renderGeo(); }); }
function renderGeo(){ const L=$('geo'); if(!L) return;
  const G=$('ggrid');
  if(!S.geo){ if(geoTiles.size){ L.innerHTML=''; geoTiles.clear(); } $('geo-attr').hidden=true; G.hidden=true; return; }
  $('geo-attr').hidden=false; const r=board.getBoundingClientRect(); if(!r.width) return;
  { const gx=Math.floor(-V.x/V.z/CELL)*CELL, gy=Math.floor(-V.y/V.z/CELL)*CELL; G.hidden=V.z*CELL<7; G.style.opacity=clamp((V.z*CELL-7)/24,0,1).toFixed(2); Object.assign(G.style,{left:gx+'px',top:gy+'px',width:(r.width/V.z+2*CELL)+'px',height:(r.height/V.z+2*CELL)+'px'}); }
  const key=S.geo.lat+','+S.geo.lon; if(L.dataset.k!==key){ L.innerHTML=''; geoTiles.clear(); L.dataset.k=key; }
  const z=clamp(Math.round(Math.log2(156543.03392*Math.cos(S.geo.lat*Math.PI/180)*V.z/M0)),3,19), sc=geoScale(z), [ox,oy]=geoProj(S.geo.lat,S.geo.lon,z), N=Math.pow(2,z);
  const wx0=-V.x/V.z, wy0=-V.y/V.z, wx1=(r.width-V.x)/V.z, wy1=(r.height-V.y)/V.z;
  const tx0=Math.floor(ox/256+wx0/sc/256), tx1=Math.floor(ox/256+wx1/sc/256), ty0=Math.floor(oy/256+wy0/sc/256), ty1=Math.floor(oy/256+wy1/sc/256);
  if((tx1-tx0+1)*(ty1-ty0+1)>160) return;
  const want=new Set();
  for(let ty=Math.max(0,ty0);ty<=Math.min(N-1,ty1);ty++) for(let tx=tx0;tx<=tx1;tx++){ const k=z+'/'+ty+'/'+tx; want.add(k); if(geoTiles.has(k)) continue;
    const im=document.createElement('img'); im.className='gt'; im.alt=''; im.draggable=false; im.dataset.z=z; im.style.zIndex=z;
    im.style.left=((tx*256-ox)*sc)+'px'; im.style.top=((ty*256-oy)*sc)+'px'; im.style.width=im.style.height=(256*sc+1)+'px';
    im.onload=()=>{ im.dataset.ok=1; geoClean(); }; const X=((tx%N)+N)%N; im.onerror=()=>{ if(!im.dataset.alt){ im.dataset.alt=1; im.src=GEO_ESRI(z,ty,X); return; } im.dataset.ok=1; im.style.visibility='hidden'; geoClean(); };
    im.src=GEO_IGN(z,ty,X); L.appendChild(im); geoTiles.set(k,im); }
  geoTiles.forEach((im,k)=>{ if(!want.has(k)&&+im.dataset.z===z){ im.remove(); geoTiles.delete(k); } });
  renderGeo.want=want; geoClean(); }
/* les tuiles d'un autre niveau de zoom restent en dessous tant que les nouvelles chargent */
function geoClean(){ const w=renderGeo.want; if(!w) return; for(const k of w){ const im=geoTiles.get(k); if(im&&!im.dataset.ok) return; }
  geoTiles.forEach((im,k)=>{ if(!w.has(k)){ im.remove(); geoTiles.delete(k); } }); }
const fmtM=m=>(m>=100?Math.round(m):m.toFixed(1).replace('.',','))+'';
function scaleAsk(g){ const L=Math.hypot(g.x2-g.x1,g.y2-g.y1); if(L<8/V.z||!S.bg){ toast('Tracez une ligne plus longue sur la carte',true); return; }
  const cur=L/PX_M;
  openDialog(`<h3>Mettre à l'échelle</h3><p>La ligne tracée mesure actuellement <b>${fmtM(cur)} m</b> (un jeton ≈ 1 m). Quelle longueur doit-elle faire en vrai ?</p>
    <div class="georow" style="align-items:center"><input class="line-in" id="ech-m" type="number" min="0.1" step="0.1" value="${cur.toFixed(1)}" style="text-align:right"><span>mètres</span></div>
    <div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn" type="button" id="ech-ok">Appliquer</button></div>`);
  const i=$('ech-m'); setTimeout(()=>{ i.focus(); i.select(); },50);
  const go=()=>{ const m=parseFloat(String(i.value).replace(',','.')); if(!(m>0)) { i.focus(); return; } dlg.close(); setBgScale((S.bgScale||1)*m/cur); toast(`Carte à l'échelle : ${fmtM(S.bgW/PX_M)} × ${fmtM(S.bgH/PX_M)} m`); };
  $('ech-ok').onclick=go; i.onkeydown=e=>{ if(e.key==='Enter') go(); }; }
/* Sol du plateau : couleur unie ou texture (parchemin, herbe, sable, terre), sous la carte, infini */
const GROUNDS={color:'Couleur unie',parchment:'Parchemin',grass:'Herbe',sand:'Sable',dirt:'Terre'};
const GROUND_TS=256, groundTiles={};
function seedRnd(n){ let x=n>>>0||1; return ()=>((x=Math.imul(x^x>>>15,x|1)^(x+Math.imul(x^x>>>7,x|61)),((x^x>>>14)>>>0)/4294967296)); }
function groundTile(k){ if(groundTiles[k]) return groundTiles[k]; const T=GROUND_TS, c=document.createElement('canvas'); c.width=c.height=T; const x=c.getContext('2d'), R=seedRnd(k.length*977+13);
  const wrap=(f)=>{ for(const dx of [-T,0,T]) for(const dy of [-T,0,T]){ x.save(); x.translate(dx,dy); f(); x.restore(); } };
  const blot=(n,cols,r0,r1,a)=>{ for(let i=0;i<n;i++){ const px=R()*T, py=R()*T, r=r0+R()*(r1-r0), col=cols[Math.floor(R()*cols.length)]; wrap(()=>{ const g=x.createRadialGradient(px,py,0,px,py,r); g.addColorStop(0,col.replace('A',a)); g.addColorStop(1,col.replace('A','0')); x.fillStyle=g; x.fillRect(px-r,py-r,2*r,2*r); }); } };
  const dots=(n,cols,r0,r1)=>{ for(let i=0;i<n;i++){ const px=R()*T, py=R()*T, r=r0+R()*(r1-r0); x.fillStyle=cols[Math.floor(R()*cols.length)]; wrap(()=>{ x.beginPath(); x.arc(px,py,r,0,Math.PI*2); x.fill(); }); } };
  if(k==='parchment'){ x.fillStyle='#ece0c3'; x.fillRect(0,0,T,T); blot(26,['rgba(196,168,118,A)','rgba(214,190,140,A)'],20,70,'.35'); blot(10,['rgba(160,120,70,A)'],6,22,'.18'); dots(140,['rgba(120,90,50,.10)','rgba(255,250,235,.35)'],.4,1.1); }
  else if(k==='grass'){ x.fillStyle='#7f9a5a'; x.fillRect(0,0,T,T); blot(22,['rgba(98,128,64,A)','rgba(140,166,96,A)'],20,60,'.45');
    x.lineCap='round'; for(let i=0;i<620;i++){ const px=R()*T, py=R()*T, L=4+R()*7, a=-Math.PI/2+(R()-.5)*.9; x.strokeStyle=R()<.5?'rgba(66,92,40,.55)':'rgba(170,196,120,.5)'; x.lineWidth=.8+R()*.7; wrap(()=>{ x.beginPath(); x.moveTo(px,py); x.lineTo(px+Math.cos(a)*L,py+Math.sin(a)*L); x.stroke(); }); } }
  else if(k==='sand'){ x.fillStyle='#e3cc94'; x.fillRect(0,0,T,T); blot(20,['rgba(205,176,112,A)','rgba(240,222,170,A)'],24,70,'.45'); dots(900,['rgba(150,118,60,.35)','rgba(255,246,214,.5)'],.3,.9);
    x.strokeStyle='rgba(170,138,80,.25)'; x.lineWidth=1.2; for(let i=0;i<9;i++){ const py=R()*T, ph=R()*6; wrap(()=>{ x.beginPath(); for(let px=0;px<=T;px+=4){ const yy=py+Math.sin(px/T*Math.PI*4+ph)*5; px?x.lineTo(px,yy):x.moveTo(px,yy); } x.stroke(); }); } }
  else if(k==='dirt'){ x.fillStyle='#8a6a48'; x.fillRect(0,0,T,T); blot(28,['rgba(110,82,54,A)','rgba(160,128,92,A)'],16,60,'.45'); dots(420,['rgba(60,42,26,.35)','rgba(190,160,120,.35)'],.4,1.3);
    for(let i=0;i<40;i++){ const px=R()*T, py=R()*T, rx=2+R()*4, ry=1.5+R()*3; const col=R()<.5?'#9c8f80':'#7d7166'; wrap(()=>{ x.fillStyle=col; x.strokeStyle='rgba(40,30,20,.45)'; x.lineWidth=.8; x.beginPath(); x.ellipse(px,py,rx,ry,R()*3,0,Math.PI*2); x.fill(); x.stroke(); }); } }
  return groundTiles[k]=c.toDataURL('image/jpeg',.9); }
function renderGround(){ const el=$('ground'); if(!el) return; if(!S.ground) S.ground=GROUND0(); const G=S.ground; board.classList.toggle('grounded',!!G);
  if(G&&G.k==='color') G.c='#2a2e36';
  if(!G){ el.hidden=true; if(MAP.setTheme(false)){ mapVer++; drawMapLater(); } board.classList.remove('dkmap'); return; } el.hidden=false;
  const dark=G.k==='color'?(()=>{ const h=(G.c||'#2a2e36').replace('#',''), n=parseInt(h.length===3?h.split('').map(c=>c+c).join(''):h,16); return ((n>>16&255)*.3+(n>>8&255)*.59+(n&255)*.11)<128; })():G.k==='dirt'||G.k==='grass';
  const dkm=dark&&G.k==='color'; if(MAP.setTheme(dkm)){ mapVer++; drawMapLater(); } board.classList.toggle('dkmap',dkm);
  const line=dark?'rgba(255,255,255,.14)':'rgba(47,51,64,.12)', grid=S.grid!==false&&!S.bg&&!S.geo;
  el.dataset.grid=grid?'1':''; el.style.backgroundColor=G.k==='color'?(G.c||'#2a2e36'):'transparent';
  el.style.backgroundImage=[grid?`linear-gradient(to right,${line} 1px,transparent 1px),linear-gradient(to bottom,${line} 1px,transparent 1px)`:'',G.k!=='color'?`url("${groundTile(G.k)}")`:''].filter(Boolean).join(',')||'none';
  groundView(); }
function groundView(){ const el=$('ground'); if(!el||el.hidden||!S.ground) return; const g=CELL*V.z, t=GROUND_TS*V.z, grid=el.dataset.grid==='1', tex=S.ground.k!=='color';
  el.style.backgroundSize=[grid?`${g}px ${g}px`:'',grid?`${g}px ${g}px`:'',tex?`${t}px ${t}px`:''].filter(Boolean).join(',');
  el.style.backgroundPosition=[grid?`${V.x}px ${V.y}px`:'',grid?`${V.x}px ${V.y}px`:'',tex?`${V.x}px ${V.y}px`:''].filter(Boolean).join(','); }

/* Météos spéciales (règles « Simulation ») : effets appliqués d'office aux aventuriers exposés */
const WXS=[['','fine','Beau temps'],['rain','rain','Pluie'],['storm','storm','Orage'],['acid','acid','Pluie radio-acide'],['demo','demo','Démorage'],['comet','comet','Comète millénaire'],['align','align','Alignement boréal'],['hot','hot','Canicule'],['cold','cold','Grand froid']];
const WXFX={acid:{pm:1,tick:1,d:'−1 PV max · −1 PV / 10 min (Trifide −2)'},demo:{pm:1,tick:1,d:'−1 PV max · −1 PV / 10 min (Trifide −2)'},align:{d:'−1 🎲 Perception'},hot:{fx:'pasTop',d:'Pas top top 💦'},cold:{fx:'pasTop',d:'Pas top top 💦'}};
let WXOPEN=false;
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
/* Météo : pluie et orage dessinés par-dessus le plateau (aussi chez les joueurs) */
