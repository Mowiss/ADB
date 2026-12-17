

const r1=v=>Math.round(v*10)/10;

/* pictos lumineux : halo coloré, scintillement, faisceau tournant du phare ; ils éclairent la nuit */
const LIGHTS={candelabre:{r:180,c:'warm',fx:'flick'},bougies:{r:120,c:'warm',fx:'flick'},torche:{r:180,c:'warm',fx:'flick'},brasero:{r:280,c:'warm',fx:'flick'},feu_camp:{r:320,c:'warm',fx:'flick'},
  lanterne:{r:200,c:'warm',fx:'flick'},lustre:{r:280,c:'warm',fx:'flick'},lampadaire:{r:240,c:'warm'},reverbere:{r:300,c:'cool'},projecteur:{r:440,c:'cool'},enseigne:{r:170,c:'neon',fx:'neon'},
  feu_tricolore:{r:90,c:'red',fx:'traffic'},lampion:{r:200,c:'warm'},guirlande:{r:220,c:'warm'},lanterne_pierre:{r:180,c:'warm',fx:'flick'},lucioles:{r:120,c:'lime',fx:'blink'},cristal:{r:240,c:'cool'},balise:{r:150,c:'red',fx:'blink'},phare:{r:560,c:'warm',fx:'beam'}};



const hashStr=s=>{ let h=0; for(const c of String(s)) h=(h*31+c.charCodeAt(0))>>>0; return h; };

const lightState=t=>t.ls||(t.lit===false?'off':'on');
const lightOf=t=>t&&t.stamp&&LIGHTS[t.stamp]&&lightState(t)!=='off'?LIGHTS[t.stamp]:null;
const lightR=t=>{ const L=lightOf(t); if(!L) return 0; const r=t.lr||Math.round(L.r*(t.s||1)); return lightState(t)==='broken'?Math.round(r*.6):r; };
/* halo / faisceau d'un picto lumineux (dans le jeton, donc à diviser par sa taille) */

const decoTok=(key,x,y,size)=>({type:'prop',kind:'deco',stamp:key,name:'',ico:'box',img:null,note:'',x:Math.round(x),y:Math.round(y),s:clamp(Math.round((size||72)/72*10)/10,.5,5)});
/* anciens pictos dessinés sur la carte : ils deviennent des jetons */
function decoMigrate(){ if(isPlayer||!Array.isArray(S.drawings)) return; const L=S.drawings.filter(d=>d&&d.type==='svg'); if(!L.length) return;
  S.drawings=S.drawings.filter(d=>!(d&&d.type==='svg')); L.forEach(d=>S.tokens.push(Object.assign(decoTok(d.key,d.x,d.y,d.size),{id:nid()})));  }

/* =========================================================
   Volets de gauche : Dessin, Bestiaire
   ========================================================= */
function closeLeft(){  if(typeof jetStamp==='function') jetStamp(false); document.querySelectorAll('.ldrawer.open:not(.tmh)').forEach(d=>{ d.classList.remove('open'); }); document.querySelectorAll('[data-left]').forEach(b=>b.setAttribute('aria-pressed','false')); }
function openLeft(id,force){ if(typeof tmHostOpen==='function'&&tmHostOpen(id,force)) return; if(cardId&&!force) closeCard(); if(typeof sheetPid!=='undefined'&&sheetPid&&typeof closeSheet==='function') closeSheet();   /* un seul volet à la fois, fiche d'un jeton comprise */ const was=$(id).classList.contains('open'); if(was&&force) return; closeLeft();  if(was) return;
  $(id).classList.add('open'); document.querySelectorAll(`[data-left="${id}"]`).forEach(b=>b.setAttribute('aria-pressed','true')); drawerOpened(id);
  if(id==='lbest') renderBestPanel(); else if(id==='ljet'){ renderJetPanel(); } else if(id==='litem'){ renderItemPanel(); } else if(id==='lpnj'){ renderNpcPanel(); } else if(id==='ltable'){ renderTablePanel(); } else if(id==='taro') renderTaro(); else if(id==='forge') renderForge(); else if(id==='nara') naraOpen(); else if(id==='famed') renderFame(); }
function bestRows(q){ q=normTxt(q); const L=S.bestiary.map((m,i)=>({m,i})).filter(x=>!q||normTxt(x.m.name).includes(q));
  const row=x=>{ const m=x.m; return `<div class="brow" data-i="${x.i}" title="Glisser sur le plateau · cliquer pour ouvrir"><span class="bface">${faceHTML({...m,type:'mob'},'sm')}</span><b>${esc(m.name)}</b><span class="bv">${m.hpMax}</span><span class="bv">${m.pp||0}</span><span class="bss">${STATS.map(s=>`<i style="--sc:${STAT_INFO[s].col}" title="${s}">${m.stats&&m.stats[s]!=null?m.stats[s]:0}</i>`).join('')}</span>${m.cat?'<span class="nodel"></span>':`<button class="ib del" type="button" data-del="${x.i}" title="Retirer du bestiaire">${IB('bin')}</button>`}</div>`; };
  const cats=[...BEST_CATS,...new Set(L.map(x=>x.m.cat).filter(c=>c&&!BEST_CATS.includes(c)))], mine=L.filter(x=>!x.m.cat);
  let h=mine.length?bgrp('best','perso','MOBs perso',mine.length,mine.map(row).join(''),q):'';
  cats.forEach(c=>{ const g=L.filter(x=>x.m.cat===c); if(g.length) h+=bgrp('best',c,c,g.length,g.map(row).join(''),q); });
  const head=`<div class="bhead"><span></span><span></span><span class="bv" title="Points de vie">❤️</span><span class="bv" title="Points de protection (armure)">💙</span><span class="bss">${STATS.map(s=>`<i style="--sc:${STAT_INFO[s].col}" title="${STAT_INFO[s].name}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${STAT_INFO[s].ico}</svg></i>`).join('')}</span><span></span></div>`;
  return h?head+h:`<p class="meta" style="text-align:left;padding:10px 4px">${S.bestiary.length?'Aucun MOB ne correspond.':'Le bestiaire est vide : importez les créatures du livre, ou enregistrez vos propres MOBs depuis « Nouveau MOB ».'}</p>`; }
function bindBestList(list,onPick,drag){ { const bh=list.querySelector('.bhead'); if(bh) list.style.setProperty('--bh',bh.offsetHeight+'px'); }
  list.querySelectorAll('.brow').forEach(r=>{ const m=()=>S.bestiary[+r.dataset.i];
    const dl=r.querySelector('[data-del]'); if(dl) dl.onclick=e=>{ e.stopPropagation(); const x=m(); S.bestiary.splice(+r.dataset.i,1); markDirty(); toast(`« ${x.name} » retiré du bestiaire`); onPick(null); };
    if(!drag){ r.onclick=e=>{ if(!e.target.closest('[data-del]')) onPick(m()); }; return; }
    r.querySelectorAll('img').forEach(i=>i.draggable=false);
    r.onpointerdown=e=>{ if(e.button!==0||e.target.closest('[data-del]')) return; if(e.pointerType==='mouse') e.preventDefault();   /* sinon le navigateur glisse l'image et la pastille ne se pose jamais */ const M=m(), sx=e.clientX, sy=e.clientY; let gh=null;
      const mv=ev=>{ if(!gh){ if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<6) return; gh=document.createElement('div'); gh.className='bghost'; gh.innerHTML=faceHTML({...M,type:'mob'}); document.body.appendChild(gh); }
        ev.preventDefault(); gh.style.left=ev.clientX+'px'; gh.style.top=ev.clientY+'px'; const ob=document.elementFromPoint(ev.clientX,ev.clientY); gh.classList.toggle('ok',!!(ob&&ob.closest('#board,#tmin'))); };
      const up=ev=>{ document.removeEventListener('pointermove',mv); document.removeEventListener('pointerup',up); document.removeEventListener('pointercancel',up);
        if(!gh){ if(ev.type==='pointerup') onPick(M); return; } gh.remove(); if(ev.type!=='pointerup') return;
        const ob=document.elementFromPoint(ev.clientX,ev.clientY);
        if(ob&&ob.closest('#board,#tmin')){ const [wx,wy]=toWorld(ev.clientX,ev.clientY), t=Object.assign(clone(M),{type:'mob',hp:M.hpMax,x:Math.round(wx),y:Math.round(wy)}); delete t.cat; addToken(t); } };
      document.addEventListener('pointermove',mv,{passive:false}); document.addEventListener('pointerup',up); document.addEventListener('pointercancel',up); }; }); }
/* Volet JETONS : créer (cliquer, ou glisser sur le plateau) et retrouver les jetons de la scène */
/* =========================================================
   Volet JETONS : trois onglets fixes (MOB · Mobilier · Lumière).
   Le jeton configuré agit comme un TAMPON : chaque clic sur le plateau en pose un.
   ========================================================= */

const JP={view:'home',edit:null,cfg:null,secBoard:true,secCreate:false,secBest:false,secProp:false,secLight:false,newMob:null,prop:null,light:null};
let jetRead=null, jetStampOn=false;
function openJet(o){ Object.assign(JP,{view:'home',edit:null},o||{}); const P=$('ljet');
  if(typeof tmHostOpen==='function'&&tmHostOpen('ljet',true)){ $('ljet-body').scrollTop=0; return; }
  if(!P.classList.contains('open')){ closeLeft(); P.classList.add('open'); document.querySelector('.rb[data-left="ljet"]').setAttribute('aria-pressed','true'); }
  renderJetPanel(); $('ljet-body').scrollTop=0; }

function dragOut(btn,face,onDrop,onClick){ btn.querySelectorAll('img').forEach(i=>i.draggable=false); btn.onpointerdown=e=>{ if(e.button!==0) return; if(e.pointerType==='mouse') e.preventDefault(); const sx=e.clientX, sy=e.clientY; let gh=null;
  const mv=ev=>{ if(!gh){ if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<6) return; gh=document.createElement('div'); gh.className='bghost'; gh.innerHTML=face(); document.body.appendChild(gh); }
    ev.preventDefault(); gh.style.left=ev.clientX+'px'; gh.style.top=ev.clientY+'px'; const ob=document.elementFromPoint(ev.clientX,ev.clientY); gh.classList.toggle('ok',!!(ob&&ob.closest('#board,#tmin'))); };
  const up=ev=>{ document.removeEventListener('pointermove',mv); document.removeEventListener('pointerup',up); document.removeEventListener('pointercancel',up);
    if(!gh){ if(ev.type==='pointerup') onClick(); return; } gh.remove(); if(ev.type!=='pointerup') return; const ob=document.elementFromPoint(ev.clientX,ev.clientY);
    if(ob&&ob.closest('#board,#tmin')){ const pt=ob.closest('[data-pt]'); window.DROP_PT=pt?pt.dataset.pt:null; const [wx,wy]=toWorld(ev.clientX,ev.clientY); try{ onDrop(wx,wy); } finally{ window.DROP_PT=null; } } };
  document.addEventListener('pointermove',mv,{passive:false}); document.addEventListener('pointerup',up); document.addEventListener('pointercancel',up); }; }
/* tampon : actif tant qu'un jeton est configuré dans le volet (pas en modification d'un jeton posé) */
function jetStamp(on){ jetStampOn=!!on; board.classList.toggle('stamping',jetStampOn); if(!jetStampOn) stampGhost(null); else stampGhost(); }
function stampGhost(ev){ let g=$('stampgh'); if(!jetStampOn||ev===null){ if(g) g.hidden=true; return; }
  if(!g){ g=document.createElement('div'); g.id='stampgh'; g.className='bghost ok'; board.appendChild(g); }
  const r=jetRead&&jetRead(); if(!r) return; g.style.setProperty('--gc',TYPES[r.type].col); const key=JSON.stringify([r.type,r.ico,r.emo,(r.img||'').length,r.name]); if(g.dataset.k!==key){ g.dataset.k=key; g.innerHTML=faceHTML(r); }
  g.style.transform=`scale(${((r.type==='light'?52/72:(r.s||1))*V.z*72/64).toFixed(3)})`;
  if(ev&&ev.clientX!=null){ const b=board.getBoundingClientRect(); g.hidden=false; g.style.left=(ev.clientX-b.left)+'px'; g.style.top=(ev.clientY-b.top)+'px'; } }
function jetStampAt(wx,wy){ const r=jetRead&&jetRead(); if(!r) return; const t=clone(r); delete t.id; delete t.cat; delete t.scene; t.x=Math.round(wx); t.y=Math.round(wy);
  if(t.type==='mob'||t.type==='npc') t.hp=t.hpMax;
  if(t.name){ const same=S.tokens.filter(x=>x.name===t.name||(x.name||'').startsWith(t.name+' ')).length; if(same) t.name=t.name+' '+(same+1); }
  addToken(t); }

function propForm(box,t,o){ const T=TYPES[t.type], light=t.type==='light', P=o.pid||'p', $p=id=>$(P+'-'+id), item=t.kind==='item', ICS=item?OBJ_G.map(g=>'o_'+g[0]):T.icons;
  box.innerHTML=`<div class="mform">${o.top||''}
    <div class="who"><button class="portrait ${light?'':'sq'}" type="button" id="${P}-face" title="${light?'':'Image depuis l\'ordinateur'}"></button>
      <div style="display:flex;flex-direction:column;gap:10px;min-width:0"><div class="field"><label class="cap" for="${P}-name">Nom</label><input id="${P}-name" class="line-in name-in" placeholder="${light?'Torche, lampe…':item?'Pistolet, medkit…':'Caisse, porte…'}" value="${esc(t.name||'')}" autocomplete="off"></div>
      ${light||item&&o.noIcons?'':`<div class="picks sq" id="${P}-icons" style="--c:${item?'var(--brown)':T.col}">${ICS.map(k=>`<button type="button" data-ico="${k}" class="${!t.img&&t.ico===k?'on':''}" title="${item?OBJ_GL[k.slice(2)]:k}">${IB(k,1.8)}</button>`).join('')}<button type="button" class="up" data-ico="upload" title="Image depuis l'ordinateur">${IB('upload',1.8)}</button></div>`}</div></div>
    ${light?`<div class="subttl">Portée de la lumière</div><div class="bgscale"><input type="range" id="${P}-r" min="40" max="900" step="10" value="${t.r||200}" aria-label="Portée"><b id="${P}-rv" style="min-width:64px"></b></div>`
      :('')}
    ${o.edit?`<div class="actions"><button class="btn ghost" type="button" id="${P}-cancel">Annuler</button><button class="btn" type="button" id="${P}-ok" style="background:${T.col};border-color:${T.col}">Valider</button></div>`
      :(o.save?`${item?boxChk(t,P+'-box'):''}<div class="actions jstamp"><button class="btn ghost" type="button" id="${P}-save">${IB('chest')}Enregistrer à l'inventaire</button></div>`:'')}</div>`;
  const face=()=>{ $p('face').innerHTML=faceHTML({...t,name:$p('name').value||t.name}); };
  const rv=()=>{ if($p('r')) $p('rv').textContent=`${(t.r/PX_M).toFixed(1).replace('.',',')} m`; };
  const read=()=>{ t.name=$p('name').value.trim(); if($p('s')){ t.s=+$p('s').value; $p('sv').textContent=fmtMm(t.s); } if($p('note')) t.note=$p('note').value; if($p('r')) t.r=+$p('r').value; if(item&&/^o_/.test(t.ico||'')) t.g=t.ico.slice(2); if($p('box')){ t.inbox=$p('box').checked; $p('box').parentNode.classList.toggle('on',t.inbox); } return t; };
  const upl=()=>{ imgTarget=img=>{ t.img=img; box.querySelectorAll('#'+P+'-icons [data-ico]').forEach(b=>b.classList.remove('on')); face(); o.onChange&&o.onChange(); }; $('file-img').click(); };
  if(!light){ $p('face').onclick=upl; box.querySelectorAll('#'+P+'-icons [data-ico]').forEach(b=>b.onclick=()=>{ if(b.dataset.ico==='upload'){ upl(); return; } t.img=null; t.ico=b.dataset.ico; if(item&&$p('note')){ const bk=t.ico==='o_book', cap=$p('note').previousElementSibling; if(cap) cap.textContent=bk?'Texte du livre':'Description'; $p('note').classList.toggle('booktx',bk); } box.querySelectorAll('#'+P+'-icons [data-ico]').forEach(x=>x.classList.toggle('on',x===b)); face(); o.onChange&&o.onChange(); }); }
  box.oninput=()=>{ read(); rv(); face(); o.onChange&&o.onChange(); };
  if($p('cancel')) $p('cancel').onclick=()=>o.onBack();
  if($p('ok')) $p('ok').onclick=()=>{ Object.assign(o.edit,read()); tokenEl(o.edit); renderTracker();  if(cardId===o.edit.id) renderCard(); markDirty(); sync(); o.onBack(); };
  if($p('save')) $p('save').onclick=()=>o.save(read());
  face(); rv(); return read; }

/* Bestiaire en mosaïque : recherche, une rangée de catégories, à gauche les pastilles (5 de front), à droite le résumé de la bête */
const MZ_ICO={'Formes de vie intelligentes':'<path d="M12 3c-4.4 0-7.5 3.2-7.5 7.3 0 4.7 4 9.7 7.5 10.7 3.5-1 7.5-6 7.5-10.7C19.5 6.2 16.4 3 12 3z"/><path d="M7.3 11.3c2 0 3.5 1.1 3.9 2.9-2 .3-3.7-.6-3.9-2.9zM16.7 11.3c-2 0-3.5 1.1-3.9 2.9 2 .3 3.7-.6 3.9-2.9z"/>',
  'Organismes':'<circle cx="12" cy="12" r="5.2"/><circle cx="10.4" cy="11" r="1.2"/><circle cx="13.7" cy="13.5" r=".8"/><path d="M12 6.8V4M12 17.2V20M6.8 12H4M17.2 12H20M8.3 8.3 6.4 6.4M15.7 15.7l1.9 1.9M15.7 8.3l1.9-1.9M8.3 15.7l-1.9 1.9"/><circle cx="12" cy="3.4" r=".7"/><circle cx="12" cy="20.6" r=".7"/><circle cx="3.4" cy="12" r=".7"/><circle cx="20.6" cy="12" r=".7"/>',
  heros:'<path d="M12 3.2a4.2 4.2 0 1 1 0 8.4 4.2 4.2 0 0 1 0-8.4z"/><path d="M7.9 6.9c1.3-.7 2.7-.7 4.1.2 1.4-.9 2.8-.9 4.1-.2-.2 1.4-1.2 2.1-2.3 2.1-.8 0-1.4-.4-1.8-.9-.4.5-1 .9-1.8.9-1.1 0-2.1-.7-2.3-2.1z"/><path d="M4.5 21c.6-4.2 3.6-7 7.5-7s6.9 2.8 7.5 7"/><path d="M7.6 15.6 4 21M16.4 15.6 20 21"/>',
  perso:'<circle cx="12" cy="8" r="3.6"/><path d="M5 20.5c0-3.9 3.1-6.6 7-6.6s7 2.7 7 6.6"/>'};
/* poser un MOB du bestiaire, visible ou invisible (caché aux joueurs, le MJ le voit en transparence) */
function mzPlaceMob(M,wx,wy,hid){ const t=Object.assign(clone(M),{type:'mob',hp:M.hpMax,x:Math.round(wx||0),y:Math.round(wy||0)}); delete t.cat; if(hid) t.hidden=true;
  const same=S.tokens.filter(z=>z.name===t.name||(z.name||'').startsWith(t.name+' ')).length; if(same) t.name+=' '+(same+1);
  addToken(t); toast(`${t.name} ${hid?'posé invisible sur la table':'rejoint la table'}`); }
function mzRender(host,onNew){ const B=S.bestiary.map((m,i)=>({key:'b'+i,m,i,cat:m.cat||'perso'}));
  const H=[...npcMine().map((p,i)=>({key:'m:'+i,p,mine:1})),...NPC_BASE.flatMap(([g,L],gi)=>L.map((p,i)=>({key:'b:'+gi+':'+i,p})))].map(x=>Object.assign(x,{cat:'heros'})).sort((a,b)=>(b.mine||0)-(a.mine||0)||a.p.name.localeCompare(b.p.name,'fr'));
  const U=[...H,...B], nm=x=>x.p?x.p.name:x.m.name;
  const cats=['heros',...(B.some(x=>x.cat==='perso')?['perso']:[]),...BEST_CATS.filter(c=>B.some(x=>x.cat===c)),...new Set(B.map(x=>x.m.cat).filter(c=>c&&!BEST_CATS.includes(c)))];
  if(!cats.includes(JP.mzCat)) JP.mzCat=cats.find(c=>BEST_CATS.includes(c))||cats[0];
  const LBL={heros:'Héros (PNJ)',perso:'MOBs perso'}, catBtn=c=>{ const st=CAT_STARS[c], n=U.filter(x=>x.cat===c).length;
    return `<button type="button" class="mz-c${JP.mzCat===c?' on':''}" data-mzc="${esc(c)}" aria-pressed="${JP.mzCat===c}" aria-label="${esc(LBL[c]||c)} (${n})">${st?`<span class="stars">${'★'.repeat(st)}<i>${'☆'.repeat(5-st)}</i></span>`:MZ_ICO[c]?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${MZ_ICO[c]}</svg>`:`<span class="mz-cl">${esc(c)}</span>`}<small>${n}</small></button>`; };
  host.innerHTML=`<div class="mz"><div class="bsearch"><input class="line-in" id="lb-q" placeholder="Rechercher un héros ou un MOB…" autocomplete="off" value="${esc(JP.mzQ||'')}"></div>
    <div class="mz-cats">${cats.map(catBtn).join('')}</div>
    <div class="mz-main"><div class="mz-grid" id="mz-grid"></div><div class="mz-sum" id="mz-sum"></div></div>
    <div class="mz-drop" id="mz-drop" aria-hidden="true">${IB('down',1.8)}<span>Lâchez ici pour le poser sur la table</span></div></div>`;
  const grid=$('mz-grid'), sum=$('mz-sum'), faceOf=x=>x.p?faceHTML({type:'npc',ico:'emoji',emo:x.p.emo,img:x.p.img}):faceHTML({...x.m,type:'mob'});
  const list=()=>{ const q=normTxt(JP.mzQ||''); return q?U.filter(x=>normTxt(nm(x)+' '+(x.p&&x.p.role||'')).includes(q)):U.filter(x=>x.cat===JP.mzCat); };
  const statRow=v=>`<div class="mz-st">${STATS.map(s=>`<span style="--sc:${STAT_INFO[s].col}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${STAT_INFO[s].ico}</svg><b>${v(s)}</b><small>${s}</small></span>`).join('')}</div>`;
  const drawSum=()=>{ const x=U.find(y=>y.key===JP.mzSel); if(!x){ sum.innerHTML='<p class="mz-hint">Choisissez une pastille pour voir le personnage.</p>'; return; }
    if(x.p){ const p=x.p, rc=RACE_G[npcRace(p)];
      sum.innerHTML=`<div class="mz-sh"><span class="mz-sf">${faceOf(x)}</span><div class="mz-sn"><b>${esc(p.name)}</b><span>${esc(p.role||(rc?rc[0]:'PNJ'))}${x.mine?' · Mes PNJ':''}</span><div class="mz-vit"><span>❤️ <b>${p.hp||0}</b> PV</span></div></div></div>
        ${statRow(s=>(p.st||[])[NPC_STK.indexOf(s)]||0)}
        ${(p.atk||[]).length?`<div class="mz-at">${p.atk.map(a=>`<span>${esc(a[0])} <small>${NPC_STK[a[1]]||''}${a[2]?'+'+a[2]:''}</small></span>`).join('')}</div>`:''}
        ${(p.inv||p.bag||[]).length?`<p class="mz-no"><b>Sac :</b> ${(p.inv||p.bag).map(it=>esc(Array.isArray(it)?it[0]:it.name)).join(', ')}</p>`:''}
        ${p.note?`<p class="mz-no">${esc(p.note)}</p>`:''}
        <div class="mz-act"><button type="button" class="btn mz-put" data-put="0">Poser sur la table${IB('eye')}</button><button type="button" class="btn ghost mz-put" data-put="1">Poser sur la table${IB('eyeoff')}</button>${x.mine?`<button type="button" class="btn ghost" id="mz-del">${IB('bin')}Retirer de Mes PNJ</button>`:''}</div>`;
      sum.querySelectorAll('[data-put]').forEach(b=>b.onclick=()=>npcPlace(p,null,null,b.dataset.put==='1'));
      if($('mz-del')) $('mz-del').onclick=()=>{ npcMine().splice(+x.key.split(':')[1],1); JP.mzSel=null; markDirty(); toast(`« ${p.name} » retiré du catalogue`); renderJetPanel(); };
      return; }
    const m=x.m, st=CAT_STARS[m.cat];
    sum.innerHTML=`<div class="mz-sh"><span class="mz-sf">${faceOf(x)}</span><div class="mz-sn"><b>${esc(m.name)}</b><span>${esc(m.cat||'MOB perso')}${st?` <span class="stars">${'★'.repeat(st)}<i>${'☆'.repeat(5-st)}</i></span>`:''}</span>
      <div class="mz-vit"><span>❤️ <b>${m.hpMax||0}</b> PV</span><span>💙 <b>${m.pp||0}</b> PP</span>${m.pa!=null?`<span><b>${m.pa}</b> PA</span>`:''}</div></div></div>
      ${statRow(s=>m.stats&&m.stats[s]!=null?m.stats[s]:0)}
      ${(m.attacks||[]).length?`<div class="mz-at">${m.attacks.map(a=>`<span>${esc(a.name||'Attaque')}${a.stat?` <small>${esc(a.stat)}${a.bonus?(a.bonus>0?'+':'')+a.bonus:''}</small>`:''}</span>`).join('')}</div>`:''}
      ${m.note?`<p class="mz-no">${esc(m.note)}</p>`:''}
      <div class="mz-act"><button type="button" class="btn mz-put" data-put="0">Poser sur la table${IB('eye')}</button><button type="button" class="btn ghost mz-put" data-put="1">Poser sur la table${IB('eyeoff')}</button>${m.cat?'':`<button type="button" class="btn ghost" id="mz-del">${IB('bin')}Retirer du bestiaire</button>`}</div>`;
    sum.querySelectorAll('[data-put]').forEach(b=>b.onclick=()=>mzPlaceMob(m,0,0,b.dataset.put==='1'));
    if($('mz-del')) $('mz-del').onclick=()=>{ S.bestiary.splice(x.i,1); JP.mzSel=null; markDirty(); toast(`« ${m.name} » retiré du bestiaire`); renderJetPanel(); }; };
  const drawGrid=()=>{ const G=list(); if(!G.some(x=>x.key===JP.mzSel)) JP.mzSel=G.length?G[0].key:null;
    grid.innerHTML=G.length?G.map(x=>`<button type="button" class="mz-p${x.p?' hero':''}${x.key===JP.mzSel?' on':''}" data-mzk="${esc(x.key)}" aria-label="${esc(nm(x))}"><span class="bface">${faceOf(x)}</span><span class="mz-n">${esc(nm(x))}</span></button>`).join(''):'<p class="mz-hint">Aucun résultat.</p>';
    host.querySelectorAll('.mz-c').forEach(b=>b.classList.toggle('dim',!!JP.mzQ));
    grid.querySelectorAll('.mz-p').forEach(b=>{ const x=U.find(y=>y.key===b.dataset.mzk);
      mzDrag(b,()=>faceOf(x),(wx,wy)=>{ if(x.p) npcPlace(x.p,wx,wy); else mzPlaceMob(x.m,wx,wy); },
        ()=>{ JP.mzSel=x.key; grid.querySelectorAll('.mz-p').forEach(y=>y.classList.toggle('on',y===b)); drawSum(); }); });
    drawSum(); };
  host.querySelectorAll('[data-mzc]').forEach(b=>b.onclick=()=>{ JP.mzCat=b.dataset.mzc; JP.mzQ=''; $('lb-q').value=''; host.querySelectorAll('[data-mzc]').forEach(y=>{ y.classList.toggle('on',y===b); y.setAttribute('aria-pressed',y===b); }); JP.mzSel=null; drawGrid(); });
  $('lb-q').oninput=()=>{ JP.mzQ=$('lb-q').value; drawGrid(); };
  drawGrid(); }
/* glisser une pastille : la zone de dépôt apparaît sous la mosaïque ; lâcher sur la zone ou sur la table pose le MOB */
function mzDrag(btn,face,onDrop,onClick){ btn.querySelectorAll('img').forEach(i=>i.draggable=false);
  btn.onpointerdown=e=>{ if(e.button!==0) return; if(e.pointerType==='mouse') e.preventDefault(); const sx=e.clientX, sy=e.clientY, dz=$('mz-drop'); let gh=null;
    const mv=ev=>{ if(!gh){ if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<6) return; gh=document.createElement('div'); gh.className='bghost'; gh.innerHTML=face(); document.body.appendChild(gh); if(dz) dz.classList.add('on'); }
      ev.preventDefault(); gh.style.left=ev.clientX+'px'; gh.style.top=ev.clientY+'px'; const ob=document.elementFromPoint(ev.clientX,ev.clientY), inZ=!!(ob&&dz&&dz.contains(ob)), ok=inZ||!!(ob&&ob.closest('#board')&&!ob.closest('#tmin'));
      gh.classList.toggle('ok',ok); if(dz) dz.classList.toggle('hot',inZ); };
    const up=ev=>{ document.removeEventListener('pointermove',mv); document.removeEventListener('pointerup',up); document.removeEventListener('pointercancel',up);
      const ob=document.elementFromPoint(ev.clientX,ev.clientY), inZ=!!(ob&&dz&&dz.contains(ob)); if(dz) dz.classList.remove('on','hot');   /* la zone se lit avant de disparaître */
      if(!gh){ if(ev.type==='pointerup') onClick(); return; } gh.remove(); if(ev.type!=='pointerup') return;
      if(inZ||ob&&ob.closest('#board')&&!ob.closest('#tmin')){ const b=board.getBoundingClientRect(), [wx,wy]=inZ?toWorld(b.left+b.width/2,b.top+b.height/2):toWorld(ev.clientX,ev.clientY); onDrop(wx,wy); } };
    document.addEventListener('pointermove',mv,{passive:false}); document.addEventListener('pointerup',up); document.addEventListener('pointercancel',up); };
  btn.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); onClick(); } }; }
function renderJetPanel(){ const box=$('ljet-body'); if(!box) return; jetRead=null; document.onpaste=null; $('ljet').style.setProperty('--tc','var(--danger)');
  const back=()=>{ JP.view='home'; JP.edit=null; JP.cfg=null; renderJetPanel(); }, onChange=()=>stampGhost();
  const top=title=>`<div class="jback"><button class="btn ghost" type="button" id="jt-back">${IB('left')}Retour</button><b>${title}</b></div>`;
  /* modification d'un jeton posé : le volet entier lui est consacré */
  if(JP.view==='config'&&JP.edit){ const t=clone(JP.edit), tab=t.type;
    box.innerHTML='<div id="jt-main"></div>'; $('ljet').style.setProperty('--tc',TYPES[tab].col);
    if(tab==='mob'){ STATS.forEach(s=>{ if(!t.stats) t.stats={}; if(t.stats[s]==null) t.stats[s]=TYPES.mob.stat; }); mobForm($('jt-main'),t,{edit:JP.edit,top:top('Modifier ce MOB'),onBack:back}); }
    else propForm($('jt-main'),t,{edit:JP.edit,top:top('Modifier'),onBack:back});
    $('jt-back').onclick=back; jetStamp(false); return; }
  /* boutons en tête de volet : un seul contenu affiché à la fois ; recliquer le bouton actif replie tout */
  const SECS=([['secBest','Bestiaire','book','var(--danger)'],['secCreate','Créer un MOB','plus','var(--danger)']]);
  if((JP.secBoard)){ JP.secBoard=false; if(!JP.secCreate) JP.secBest=true; }   /* à la table, le bestiaire d'abord */
  const cur=SECS.find(x=>JP[x[0]]);
  const MO1=(true);   /* à la table : pas d'onglets, le bestiaire directement ; « + » à côté de la recherche pour créer */
  box.innerHTML=`${MO1?(cur&&cur[0]==='secCreate'?top('Créer un MOB'):''):`<div class="jtabs">${SECS.map(([k,l,ic,col])=>`<button type="button" class="wxb${JP[k]?' on':''}" data-sec="${k}" style="--tc:${col}" aria-pressed="${JP[k]?'true':'false'}">${IB(ic,1.7)}<span>${l}</span></button>`).join('')}</div>`}
    <div class="jbody" id="jt-body">${!cur?''
      :cur[0]==='secBoard'?`<div class="bsearch"><input class="line-in" id="lj-q" placeholder="Rechercher un jeton…" autocomplete="off"></div><div class="jlist" id="lj-list"></div>`
      :cur[0]==='secCreate'?'<div id="jt-create"></div>':cur[0]==='secBest'?'<div id="jt-best"></div>'
      :`<div id="jt-prop"></div><details class="jsec sub" data-sub="secLight" ${JP.secLight?'open':''} style="--sc:var(--gold)"><summary>${IB('bulb',1.7)}<span>Lumière</span></summary><div class="jsec-in"><div id="jt-light"></div></div></details>`}</div>`;
  if(cur) $('ljet').style.setProperty('--tc',cur[3]);
  box.querySelectorAll('.jtabs [data-sec]').forEach(b=>b.onclick=()=>{ const k=b.dataset.sec, was=JP[k]; SECS.forEach(x=>JP[x[0]]=false); JP[k]=!was; renderJetPanel(); });
  const FORMS=['secCreate','secBest','secProp'], readers={};
  if(JP.secCreate){ if(!JP.newMob) JP.newMob=mobBase(); readers.secCreate=mobForm($('jt-create'),JP.newMob,{look:true,onChange}); }
  if(MO1&&JP.secCreate&&$('jt-back')) $('jt-back').onclick=()=>{ JP.secCreate=false; JP.secBest=true; renderJetPanel(); };
  if(JP.secBest){ const host=$('jt-best');
    if(JP.cfg){ readers.secBest=mobForm(host,JP.cfg,{top:top(esc(JP.cfg.name||'MOB')),onChange}); $('jt-back').onclick=()=>{ JP.cfg=null; renderJetPanel(); }; }
    else { importBook(); mzRender(host,()=>{ SECS.forEach(x=>JP[x[0]]=false); JP.secCreate=true; renderJetPanel(); }); } }
  if(JP.secProp){ if(!JP.prop) JP.prop={type:'prop',name:'',ico:'box',img:null,note:''}; readers.secProp=propForm($('jt-prop'),JP.prop,{pid:'pp',onChange});
    if(JP.secLight){ if(!JP.light) JP.light={type:'light',name:'',ico:'bulb',img:null,r:200}; readers.secLight=propForm($('jt-light'),JP.light,{pid:'pl',onChange}); }
    box.querySelector('[data-sub="secLight"]').addEventListener('toggle',e=>{ if(JP.secLight===e.target.open) return; JP.secLight=e.target.open; renderJetPanel(); }); }
  { const jt=box.querySelector('.jtabs'); if(jt) box.style.setProperty('--jt',jt.offsetHeight+'px'); }
  const act=JP.secProp&&JP.secLight?'secLight':FORMS.find(k=>JP[k]&&readers[k]);
  jetRead=act?readers[act]:null;
  if(!JP.secBoard){ JP.drawB=null; jetStamp(stampWanted()); return; }
  const drawB=()=>{ const qq=normTxt($('lj-q').value), order=['player','npc','mob','prop','light'], GL={player:'Joueurs',npc:'PNJ',mob:'MOBs',prop:'Mobilier',light:'Lumières'};
    const L=S.tokens.filter(t=>(JP.kinds||['player','npc','mob']).includes(t.type)&&(!qq||normTxt(t.name||TYPES[t.type].label).includes(qq))).sort((a,b)=>(a.name||'').localeCompare(b.name||'','fr'));
    const row=t=>`<div class="jrow${t.hidden?' hid':''}" data-id="${t.id}" style="--c:${TYPES[t.type].col}" title="Centrer la vue sur ce jeton"><span class="bface">${faceHTML(t,'sm')}</span><b>${esc(t.name||TYPES[t.type].label)}</b><span class="jhp">${t.type==='player'||t.type==='mob'||t.type==='npc'?`❤️ ${t.hp}/${t.hpMax}`:''}</span>
      ${t.type!=='player'?`<button class="ib" type="button" data-hide title="${t.hidden?'Montrer aux joueurs':'Cacher aux joueurs'}">${IB(t.hidden?'eyeoff':'eye')}</button><button class="ib del" type="button" data-rm title="Retirer du plateau">${IB('bin')}</button>`:'<span></span><span></span>'}</div>`;
    $('lj-list').innerHTML=L.length?order.map(k=>{ const g=L.filter(t=>t.type===k); return g.length?bgrp('jb',k,GL[k],g.length,g.map(row).join(''),qq):''; }).join('')
      :`<p class="meta" style="text-align:left;padding:6px 2px">${S.tokens.length?'Aucun jeton ne correspond.':'Aucun jeton dans cette scène.'}</p>`;
    $('lj-list').querySelectorAll('.jrow').forEach(r=>{ const t=tok(r.dataset.id); if(!t) return;
      r.onclick=e=>{ const h=e.target.closest('[data-hide]'), d=e.target.closest('[data-rm]');
        if(h){ t.hidden=!t.hidden; tokenEl(t); renderTracker();  markDirty(); sync(); drawB(); return; }
        if(d){ removeToken(t.id); drawB(); return; }
        centerOn(t.x,t.y); const el=document.querySelector(`.tk[data-id="${t.id}"]`); if(el){ el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); } }; }); };
  $('lj-q').oninput=drawB; drawB(); JP.drawB=drawB;
  jetStamp(stampWanted()); }
