


/* clavier de la construction : Maj (creuser / retirer), sélection (Suppr, Ctrl+C/X/V, R), polygone (Entrée / Échap) */
document.addEventListener('keydown',e=>{ if(isPlayer||tool!=='dgn') return; if(e.key==='Shift'&&!DG.shiftDown){ DG.shiftDown=true; drawDgLater(); }
  if((typeof dlg!=='undefined'&&dlg.open)||(e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]'))) return;
  const k=e.key.toLowerCase(), m=e.ctrlKey||e.metaKey, stop=()=>{ e.preventDefault(); e.stopPropagation(); };
  if(DG.tool==='rect'&&DG.poly){ if(k==='enter'){ stop(); dgPolyEnd(); return; } if(k==='escape'){ stop(); DG.poly=null; drawDgLater(); return; } }
  if(DG.tool!=='sel') return;
  if((k==='delete'||k==='backspace')&&(DG.zone||DG.edgeSel)){ stop(); if(DG.zone) dgZoneDel(); else { if(S.dg.ew) delete S.dg.ew[DG.edgeSel]; if(S.dg.d) delete S.dg.d[DG.edgeSel]; DG.edgeSel=null; dgChanged(); renderDgPanel(); } return; }
  if(m&&k==='c'&&DG.zone){ stop(); dgZoneCopy(); return; } if(m&&k==='x'&&DG.zone){ stop(); dgZoneCopy(true); return; } if(m&&k==='v'&&DG.clip){ stop(); dgZonePaste(); return; }
  if(!m&&!e.altKey&&k==='r'&&DG.zone){ stop(); dgZoneRotate(); return; }
  if(k==='escape'&&(DG.zone||DG.edgeSel)){ DG.zone=null; DG.edgeSel=null; drawDgLater(); renderDgPanel(); } },true);
document.addEventListener('keyup',e=>{ if(e.key==='Shift'&&DG.shiftDown){ DG.shiftDown=false; if(typeof drawDgLater==='function') drawDgLater(); } });
window.addEventListener('blur',()=>{ DG.shiftDown=false; });

/* volet TABLE (MJ) : qui est assis, ce qui est posé */
const TBOPEN=new Set();   /* sections du volet Table : repliées à l'ouverture */
function renderTablePanel(){ const box=$('ltable-body'); if(!box) return; const L=hubChars(), I=S.tokens.filter(t=>hubIsItem(t)||hubIsShop(t));
  const row=(t,it)=>{ const cls=it?' it':t.type==='player'?'':t.type==='npc'?' npc':' foe';
    return `<div class="row${cls}" data-id="${t.id}"><span class="f">${faceHTML(t,'sm')}</span><b>${esc(t.name||(it?'Objet':''))}</b>${!it&&t.hpMax?`<small>${t.hp??t.hpMax} / ${t.hpMax} PV</small>`:''}${it||t.type!=='player'?`<button class="ib" type="button" data-rm title="${it?'Retirer de la table':'Faire quitter la table'}">${IB('bin',1.8)}</button>`:''}</div>`; };
  const curD=((S.dg&&S.dg.tbl)||{}).k||'vide';
  box.innerHTML=`<div class="tbp">
    <details class="tbsec" data-k="wx" ${TBOPEN.has('wx')?'open':''}><summary class="cap2">Météo<i></i>${esc((WXS.find(w=>w[0]===(S.weather||''))||[,,''])[2])}</summary><div class="wxrow wxgrid">${WXS.map(([k,ic,l])=>`<button type="button" class="wxb${(S.weather||'')===k?' on':''}" data-twx="${k}" title="${l}" aria-pressed="${(S.weather||'')===k}">${IB(ic)}<span>${l}</span></button>`).join('')}</div></details>
    <details class="tbsec" data-k="hr" ${TBOPEN.has('hr')?'open':''}><summary class="cap2">Heure<i></i><span id="tb-hr">${typeof hhmm==='function'?hhmm(typeof dgHour==='function'?dgHour():(S.hour??14)):''}</span></summary><div class="tbclk">${typeof clockHTML==='function'?clockHTML()+tspdHTML():''}</div></details>
    <div>
      </div></div>`;
  box.querySelectorAll('details.tbsec').forEach(d=>d.ontoggle=()=>{ d.open?TBOPEN.add(d.dataset.k):TBOPEN.delete(d.dataset.k); });
  box.querySelectorAll('[data-twx]').forEach(b=>b.onclick=()=>{ setWeather(b.dataset.twx); renderTablePanel(); });
  if(box.querySelector('.tbclk #dg-clk')){ clockWire(); tspdWire(); }   /* l'heure se règle ici (plus d'horloge à part) */
  box.querySelectorAll('[data-sol]').forEach(b=>b.onclick=()=>{ if(!S.dg) S.dg=hubDg(); const k=b.dataset.sol; if(k==='none') delete S.dg.solk; else S.dg.solk=k; markDirty(); sync(); hubRender(true); renderTablePanel(); });
  { const bi=box.querySelector('.tbimp'); if(bi) bi.onclick=()=>{ const f=document.createElement('input'); f.type='file'; f.accept='image/*'; f.multiple=true; f.onchange=async()=>{ const F=[...f.files]; if(!F.length) return; S.decos=S.decos||[]; let last=null;   /* fonds importés : une bibliothèque, un par scène si on veut */
      for(const fl of F){ try{ const u=URL.createObjectURL(fl), im=new Image(); await new Promise((ok,ko)=>{ im.onload=ok; im.onerror=ko; im.src=u; }); URL.revokeObjectURL(u);
        const r=Math.min(1,1600/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*r); c.height=Math.round(im.height*r); c.getContext('2d').drawImage(im,0,0,c.width,c.height);
        let d=c.toDataURL('image/webp',.8); if(!/^data:image\/webp/.test(d)) d=c.toDataURL('image/jpeg',.82);
        last={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),lbl:(fl.name||'Fond').replace(/\.[a-z0-9]+$/i,'').slice(0,22),deco:d,ar:+(c.width/c.height).toFixed(3)}; S.decos.push(last); }catch(e){ toast('Image illisible : '+fl.name); } }
      if(last){ if(!S.dg) S.dg=hubDg(); S.dg.tbl={k:'p_'+last.id,sol:'',ar:last.ar}; markDirty(); sync(); hubRender(true); renderTablePanel(); toast(F.length>1?`${F.length} fonds importés`:'Fond importé'); } }; f.click(); }; }
  box.querySelectorAll('[data-pdec]').forEach(b=>b.onclick=e=>{ const id=b.dataset.pdec, d=(S.decos||[]).find(x=>x.id===id); if(!d) return;
    if(e.target.closest('.tbdel')){ S.decos=S.decos.filter(x=>x.id!==id); if(S.dg&&S.dg.tbl&&S.dg.tbl.k==='p_'+id) S.dg.tbl=null; markDirty(); sync(); hubRender(true); renderTablePanel(); return; }
    if(!S.dg) S.dg=hubDg(); S.dg.tbl={k:'p_'+id,sol:'',ar:d.ar}; markDirty(); sync(); hubRender(true); renderTablePanel(); });
  box.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>{ const d=TB_DECOR[b.dataset.dec]; if(!S.dg) S.dg=hubDg(); S.dg.tbl=d.deco?{k:b.dataset.dec,deco:d.deco,sol:d.sol||'',ar:d.ar||2}:null; markDirty(); sync(); hubRender(true); renderTablePanel(); });
  if($('tb-mob')) $('tb-mob').onclick=()=>openJet({view:'home',secBoard:false,secCreate:false,secBest:true,cfg:null}); if($('tb-obj')) $('tb-obj').onclick=()=>openLeft('litem'); if($('tb-shop')) $('tb-shop').onclick=()=>shopDialog(); if(0){ const t=shopToken(); t.x=2.5*CELL; t.y=2.5*CELL; const a=Math.random()*6.28; t.hx=+(Math.cos(a)*.15).toFixed(3); t.hy=+(Math.sin(a)*.15).toFixed(3); addToken(t); markDirty(); sync(); toast('Un commerçant s\'installe : garnissez son stock dans Items › Commerce'); };
  if($('tb-clear')) $('tb-clear').onclick=()=>confirmDialog('Débarrasser la table',`Les ${I.length} objet${I.length>1?'s':''} posé${I.length>1?'s':''} sur la table disparaissent.`,'Débarrasser',()=>{ I.filter(hubIsItem).forEach(t=>removeToken(t.id)); markDirty(); sync(); renderTablePanel(); });
  if($('tb-shopx')) $('tb-shopx').onclick=()=>{ const L=S.tokens.filter(hubIsShop); confirmDialog('Fermer les boutiques',`Les ${L.length} boutique${L.length>1?'s':''} quitte${L.length>1?'nt':''} la table, avec leur stock.`,'Fermer',()=>{ L.forEach(t=>removeToken(t.id)); markDirty(); sync(); hubRender(true); renderTablePanel(); toast('Boutiques fermées'); }); };
  if($('tb-wash')) $('tb-wash').onclick=()=>{ S.dg.tbb=[]; markDirty(); sync(); hubRender(true); renderTablePanel(); };
  box.querySelectorAll('.row').forEach(r=>r.onclick=e=>{ const id=r.dataset.id; if(e.target.closest('[data-rm]')){ removeToken(id); markDirty(); sync(); renderTablePanel(); return; } toggleCard(id); }); }
/* sang sur la table (et à côté) : rouge (humains, elfes, démons, bêtes), vert (trifides, trolls), huile noire et boulons (robots) */
function hubBloodKind(t){ if(t&&t.type==='npc'&&!t.race&&typeof NPC_BASE!=='undefined'){ const nm=String(t.name||'').replace(/\s+\d+$/,'').trim(), b=NPC_BASE.flatMap(g=>g[1]).find(x=>x.name===nm); if(b) t.race=npcRace(b); }   /* PNJ posé avant que sa race soit notée */
  if(isRobot(t)) return 'rob'; const s=((t.race||'')+' '+(t.name||'')+' '+(t.cat||'')).toLowerCase(); if(/trifid|troll|peau-?verte|gobelin|orc|ork/.test(s)||t.emo==='👽') return 'green'; const b=(S.bestiary||[]).find(x=>x.name===String(t.name||'').replace(/\s+\d+$/,'').trim()); return b&&b.emo==='👽'?'green':'red'; }
function hubBleed(t,n,dead){ if(!hubNow()||(typeof TMIN!=='undefined'&&TMIN.on)) return;   /* vue minimale : le sang est sur l'écran de chacun, pas dans l'état partagé */ if(!S.dg) S.dg=hubDg(); const a=hubSeatA(t.id); if(a==null) return; const K=hubBloodKind(t), T=S.dg.tbb=S.dg.tbb||[], rnd0=()=>(Math.random()*1e5)|0;
  const at=(r,j)=>{ const b=a+(Math.random()-.5)*j; return [Math.round(Math.cos(b)*r*100),Math.round(Math.sin(b)*r*100)]; };
  const drop=K==='rob'?'o':K==='green'?'g':'d', big=K==='rob'?'b':K==='green'?'G':'s';
  const N=Math.min(dead?12:7,2+Math.round(n));
  for(let i=0;i<N;i++){ const onTable=Math.random()<.62, [x,y]=at(onTable?.72+Math.random()*.24:1.05+Math.random()*.35,.9);
    if(K==='rob'&&Math.random()<.45) T.push({k:'n',x,y,r:3+Math.round(Math.random()*2),n:rnd0()}); else T.push({k:drop,x,y,r:2+Math.round(Math.random()*3),n:rnd0()}); }
  if(dead||n>=3){ const [x,y]=at(dead?.88:.82,.4); T.push({k:big,x,y,r:dead?16:9+Math.round(Math.random()*4),n:rnd0()}); }
  if(T.length>400) T.splice(0,T.length-400); markDirty(); syncLater(); hubRender(); }
function hubHit(t){ setTimeout(()=>hubHpFx(t.id,-1,1),80); return; const s=document.querySelector(`.hubt .hs[data-id="${CSS.escape(t.id)}"] .pw`); if(!s) return; s.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(-3px)'},{transform:'translateX(0)'}],{duration:380}); }
/* ---------- Décors : une mosaïque dans la palette du haut, comme les autres volets ---------- */
function tmDec(){ const curD=((S.dg&&S.dg.tbl)||{}).k||(window.TM_INTRO?TM_INTRO.k:'');
  const tile=(attr,lbl,img,on,del)=>`<button type="button" class="dm-t${on?' on':''}" ${attr} aria-pressed="${on}"><span class="dm-i">${img?`<img src="${esc(img)}" alt="" loading="lazy" draggable="false">`:''}${del?`<i class="dm-x" data-dmdel="1" role="button" aria-label="Retirer ce fond">${IB('x',2)}</i>`:''}</span><span class="dm-l">${esc(lbl)}</span></button>`;
  const L=Object.entries(TB_DECOR).filter(([k,d])=>d.deco&&!/^(noir|vide|videch)$/.test(k));
  const cur=/^p_/.test(curD)?((S.decos||[]).find(d=>'p_'+d.id===curD)||{lbl:''}).lbl:(TB_DECOR[curD]||{}).lbl||'';
  return [cur,`<div class="dm-g">${L.map(([k,d])=>tile(`data-dmk="${k}"`,d.lbl,d.deco,k===curD)).join('')}${(S.decos||[]).map(d=>tile(`data-dmp="${d.id}"`,d.lbl,d.deco,curD==='p_'+d.id,1)).join('')}<button type="button" class="dm-t dm-imp" data-dmimp><span class="dm-i">${IB('plus',1.6)}</span><span class="dm-l">Importer</span></button></div>`]; }
function decSet(tbl){ if(!S.dg) S.dg=hubDg(); S.dg.tbl=tbl; markDirty(); sync(); hubRender(true); if(typeof tminRefresh==='function') tminRefresh(); }
function decPick(b,e){
  if(b.dataset.dmk){ const k=b.dataset.dmk, d=TB_DECOR[k]; decSet({k,deco:d.deco,sol:d.sol||'',ar:d.ar||2}); return; }
  if(b.dataset.dmp){ const id=b.dataset.dmp, d=(S.decos||[]).find(x=>x.id===id); if(!d) return;
    if(e&&e.target.closest('[data-dmdel]')){ S.decos=S.decos.filter(x=>x.id!==id); if(S.dg&&S.dg.tbl&&S.dg.tbl.k==='p_'+id) S.dg.tbl=null; markDirty(); sync(); hubRender(true); tminRefresh(); return; }
    decSet({k:'p_'+id,sol:'',ar:d.ar}); return; }
  const f=document.createElement('input'); f.type='file'; f.accept='image/*'; f.multiple=true; f.onchange=async()=>{ const F=[...f.files]; if(!F.length) return; S.decos=S.decos||[]; let last=null;
    for(const fl of F){ try{ const u=URL.createObjectURL(fl), im=new Image(); await new Promise((ok,ko)=>{ im.onload=ok; im.onerror=ko; im.src=u; }); URL.revokeObjectURL(u);
      const r=Math.min(1,1600/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*r); c.height=Math.round(im.height*r); c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      let d=c.toDataURL('image/webp',.8); if(!/^data:image\/webp/.test(d)) d=c.toDataURL('image/jpeg',.82);
      last={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),lbl:(fl.name||'Fond').replace(/\.[a-z0-9]+$/i,'').slice(0,22),deco:d,ar:+(c.width/c.height).toFixed(3)}; S.decos.push(last); }catch(err){ toast('Image illisible : '+fl.name); } }
    if(last){ toast(F.length>1?`${F.length} fonds importés`:'Fond importé'); decSet({k:'p_'+last.id,sol:'',ar:last.ar}); } }; f.click(); }
