const OBJ_G=[['melee','Corps à corps'],['fire','Armes à feu'],['energy','Armes à énergie'],['weapon','Explosifs & autres armes'],['armor','Habits & armures'],['care','Soins & drogues'],['food','Nourriture & boissons'],['book','Livres'],['misc','Divers'],['backpack','Sacs'],['cyb','Cyber & mutations']], OBJ_GL=Object.fromEntries(OBJ_G);
function objGroup(d,col){ if(col==='cyb') return 'cyb'; if(['melee','fire','energy','care','drug','book','food'].includes(d.cat)) return d.cat;
  return d.itemType==='weapon'||+d.hands>0?'weapon':d.itemType==='armor'?'armor':d.itemType==='backpack'?'backpack':'misc'; }
const objClean=d=>{ const o={}; Object.keys(d||{}).forEach(k=>{ if(!['id','cid','zone','equipped','bodyPart','_col'].includes(k)) o[k]=d[k]; }); return o; };
/* ce que reçoit la fiche du joueur qui prend l'objet */
function itemData(t){ const d=Object.assign({},t.data||{}); d.name=t.name||d.name||'Objet';
  if(!t.data){ const g=t.g||'misc'; if(['melee','fire','energy','care','drug'].includes(g)) d.cat=g; d.itemType=g==='armor'?'armor':g==='backpack'?'backpack':['melee','fire','energy','weapon'].includes(g)?'weapon':'misc'; if(d.itemType==='weapon') d.hands=1; d.weight=d.weight??1; if(t.note) d.specialAbility=t.note; if(g==='book'){ d.cat='book'; d.text=t.note||''; delete d.specialAbility; if(t.img) d.cover=t.img; d.weight=d.weight??0; } }   /* livre : texte + couverture */
  if(d.rar==null){ const r=rarOf(d,t.g); if(r!=null) d.rar=r; }
  if(!d.photo){ const ph=objImg(d.name)||(t.img&&/^res\/objets\//.test(t.img)?t.img:null); if(ph) d.photo=ph; }
  return d; }
function objNote(d){ const L=[]; if(d.stat&&+d.diceBonus) L.push(`${d.stat} ${+d.diceBonus>0?'+':''}${+d.diceBonus} D`); if(+d.successThreshold) L.push(`seuil ${d.successThreshold}`);
  if(+d.armorPoints) L.push(`${d.armorPoints} PP`); if(+d.weight) L.push(`${d.weight} PC 📦`); if(d.bastosCost&&d.bastosCost!=='-') L.push(`${d.bastosCost} ₿`);
  const t=L.join(' · '), x=d.specialAbility||d.ability||d.description||''; return [t,x].filter(Boolean).join('\n'); }
const objItem=(d,g,src,who)=>(g==='drug'&&(g='care'),{type:'prop',kind:'item',data:objClean(d),name:String(d.name||'Objet'),g,ico:'o_'+g,img:objImg(String(d.name||''))||d.photo||null,s:1,note:objNote(d),src,who});
function invAll(){ if(!Array.isArray(S.items)) S.items=[]; const M=new Map(), key=n=>normTxt(n);
  OBJ_BOOK.forEach(x=>M.set(key(x.data.name),objItem(x.data,x.g,'book')));
  if(typeof PL!=='undefined') PL.forEach(P=>{ const f=P.sheet&&P.sheet.full; if(!f) return;
    [['inv',f.inventory],['cyb',f.cybernetics]].forEach(([col,L])=>(L||[]).forEach(d=>{ if(d&&d.name&&!M.has(key(d.name))) M.set(key(d.name),objItem(d,objGroup(d,col),'player',P.name)); })); });
  S.items.filter(x=>x.kind==='item').forEach(x=>M.set(key(x.name),Object.assign({},x,{src:'mj'})));
  return [...M.values()].sort((a,b)=>a.name.localeCompare(b.name,'fr')); }
const itemProfile=r=>({type:'prop',kind:'item',data:r.data||null,inbox:!!r.inbox,name:r.name,g:r.g||'misc',ico:r.ico,img:r.img||null,s:r.s||1,note:r.note||''});
function saveItem(r){ if(!r.name){ toast('Donnez un nom à l\'objet',true); return; } if(!Array.isArray(S.items)) S.items=[]; S.items=S.items.filter(x=>x.kind==='item');
  const i=S.items.findIndex(x=>normTxt(x.name)===normTxt(r.name)), p=itemProfile(r);
  if(i>=0) S.items[i]=p; else S.items.push(p); markDirty(); toast(`« ${r.name} » enregistré à l'inventaire`); }
function openItem(o){ Object.assign(IP,{edit:null},o||{}); const P=$('litem'); if(!P.classList.contains('open')){ closeLeft(); P.classList.add('open'); document.querySelector('.rb[data-left="litem"]').setAttribute('aria-pressed','true'); } renderItemPanel(); }
/* fiche complète d'un objet (consultation) */
function itemSheetHTML(t){ const d=t.data||itemData(t), g=t.g||objGroup(d), r=rarOf(d,g,d.name), ph=t.img||d.photo||objImg(d.name), pr=priceOf(d,d.name);
  const W=d.itemType==='weapon'||+d.hands>0, row=(k,v)=>v===''||v==null?'':`<div class="isr"><span>${k}</span><b>${v}</b></div>`;
  const rows=[row('Catégorie',esc(OBJ_GL[g]||'Objet')+(d.sub?` · ${esc(d.sub)}`:'')),W?row('Mains',d.hands==2?'2 mains':'1 main'):'',d.stat?row('Statistique',esc(d.stat)):'',+d.diceBonus?row('Bonus de dés',`${+d.diceBonus>0?'+':''}${d.diceBonus} 🎲`):'',W||+d.successThreshold!==8?row('Seuil',`${d.successThreshold||8}+ 🏆`):'',
    d.weight!=null?row('Encombrement',`${d.weight} 📦`):'',+d.armorPoints?row('Protection',`${d.armorPoints} 💙`):'',d.bastosCost&&d.bastosCost!=='-'?row('Coût par tir',`${esc(d.bastosCost)} ₿`):'',
    d.loc?row('Emplacement',esc(d.loc)+(d.locN?` (${d.locN})`:'')):'',d.biotope?row('Biotope',esc(d.biotope)):'',pr?row('Prix',`${pr.toLocaleString('fr-FR')} ₿`):'',r!=null?row('Rareté',`<span style="color:${RARS[r][1]}">${RARS[r][0]}</span>`):'',d.dispo?row('Disponibilité',esc(d.dispo)):''].join('');
  const eff=d.specialAbility||d.ability||'', ds=d.description||(d.cat==='book'?d.text:'')||'';
  return `<div class="isheet">${ph?`<img class="isph" src="${esc(ph)}" alt="" draggable="false">`:`<div class="isic">${faceHTML(t,'sm')}</div>`}<h4${r!=null?` style="color:${RARS[r][1]}"`:''}>${esc(d.name||t.name||'Objet')}</h4>
    <div class="isrows">${rows}</div>${eff?`<div class="isb"><span class="cap">Effets & capacités</span><p>${esc(eff).replace(/\n/g,'<br>')}</p></div>`:''}${ds?`<div class="isb"><span class="cap">Description</span><p>${esc(ds).replace(/\n/g,'<br>')}</p></div>`:''}</div>`; }
function renderItemPanel(){ const box=$('litem-body'); if(!box) return; jetRead=null;
  const back=()=>{ IP.edit=null; renderItemPanel(); }, onChange=()=>stampGhost();
  const top=t=>`<div class="jback"><button class="btn ghost" type="button" id="it-back">${IB('left')}Retour</button><b>${t}</b></div>`;
  const grouped=(L,row,sc,q)=>OBJ_G.map(([k,l])=>{ const g=L.filter(x=>(x.g||'misc')===k); return g.length?bgrp(sc,k,l,g.length,g.map(row).join(''),q):''; }).join('');
  $('litem').style.setProperty('--tc','var(--brown)');
  if(IP.edit){ const t=clone(IP.edit); box.innerHTML='<div id="it-main"></div>';
    propForm($('it-main'),t,{edit:IP.edit,pid:'ie',noIcons:1,top:top('Modifier'),onBack:back}); $('it-back').onclick=back; jetStamp(false); return; }
  const SECS=[['inv','Inventaire','chest'],['doc','Document','scroll']]; if(IP.sec==='create') IP.sec='inv';   /* créer un objet : passe par la Forge */   /* le Commerçant se pose depuis la construction (Déco › Interactif) */ if(IP.sec==='board') IP.sec='inv';
  box.innerHTML=`<div class="jtabs" style="--n:${SECS.length}">${SECS.map(([k,l,ic])=>`<button type="button" class="wxb${IP.sec===k?' on':''}" data-is="${k}" style="--tc:var(--brown)" aria-pressed="${IP.sec===k}">${IB(ic,1.7)}<span>${l}</span></button>`).join('')}</div><div class="jbody" id="it-body"></div>`;
  box.querySelectorAll('[data-is]').forEach(b=>b.onclick=()=>{ IP.sec=IP.sec===b.dataset.is?null:b.dataset.is; IP.cfg=null; renderItemPanel(); });
  const body=$('it-body');
  if(IP.sec==='doc'){ const D=IP.doc=IP.doc||{title:'',content:'',att:null};   /* document : texte et/ou image (jpeg, png, webp) ou pdf, posé à plat sur la table, rangé dans les notes du joueur qui le prend */
    body.innerHTML=`<div class="docf"><input class="line-in" id="dc-t" placeholder="Titre du document" value="${esc(D.title)}"><textarea class="line-in" id="dc-c" rows="6" placeholder="Tapez votre texte ou faites glisser une pièce jointe">${esc(D.content)}</textarea>
      <div class="dc-att">${D.att?`<span class="dc-chip">${IB('scroll',1.7)}<b>${esc(D.att.name)}</b><button class="ib" type="button" id="dc-ax" title="Retirer la pièce jointe">${IB('x')}</button></span>`:`<button class="btn ghost" type="button" id="dc-a">${MN_CLIP} Joindre une image ou un PDF</button>`}<input type="file" id="dc-f" accept="image/jpeg,image/png,image/webp,application/pdf" hidden></div>
      <p class="meta" style="text-align:left;margin:4px 0">Sans poids : le joueur qui le prend le retrouve dans ses notes.</p>
      <button class="btn" type="button" id="dc-ok">${IB('scroll',1.7)} Poser sur la table</button></div>`;
    $('dc-t').oninput=e=>D.title=e.target.value; $('dc-c').oninput=e=>D.content=e.target.value;
    if($('dc-a')) $('dc-a').onclick=()=>$('dc-f').click(); if($('dc-ax')) $('dc-ax').onclick=()=>{ D.att=null; renderItemPanel(); };
    const take=f=>{ if(!f) return; if(!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(f.type)){ toast('Formats acceptés : JPEG, PNG, WEBP ou PDF',true); return; } if(f.size>4e6){ toast('Fichier trop lourd (4 Mo maximum)',true); return; }
      const r=new FileReader(); r.onload=()=>{ D.att={name:f.name,type:f.type,data:r.result}; if(!(D.title||'').trim()) D.title=f.name.replace(/\.[a-z0-9]+$/i,''); renderItemPanel(); }; r.readAsDataURL(f); };
    $('dc-f').onchange=e=>take(e.target.files[0]);
    const fz=body.querySelector('.docf'); fz.addEventListener('dragover',e=>{ if([...(e.dataTransfer&&e.dataTransfer.types||[])].includes('Files')){ e.preventDefault(); fz.classList.add('drop'); } }); fz.addEventListener('dragleave',e=>{ if(!fz.contains(e.relatedTarget)) fz.classList.remove('drop'); });
    fz.addEventListener('drop',e=>{ e.preventDefault(); fz.classList.remove('drop'); take(e.dataTransfer.files&&e.dataTransfer.files[0]); });   /* glisser un fichier = pièce jointe */
    $('dc-ok').onclick=()=>{ const title=(D.title||'').trim()||'Document'; if(!D.content.trim()&&!D.att&&!(D.title||'').trim()){ toast('Écrivez un texte ou joignez un fichier',true); return; }
      const t={type:'prop',kind:'item',name:title,g:'doc',ico:'scroll',img:null,s:1,hx:+((Math.random()-.5)*.5).toFixed(3),hy:+((Math.random()-.5)*.4).toFixed(3),doc:{id:Date.now(),title,content:D.content||'',att:D.att||null},data:{name:title,weight:0}};
      addToken(t); IP.doc=null; markDirty(); sync(); hubRender&&hubRender(true); renderItemPanel(); toast(`${title} posé sur la table`); };
    return; }
  if(IP.sec==='board'){ body.innerHTML=`<div class="bsearch"><input class="line-in" id="li-q" placeholder="Rechercher un objet…" autocomplete="off"></div><div class="jlist" id="li-list"></div>`;
    const draw=()=>{ const qq=normTxt($('li-q').value);
      const L=S.tokens.filter(t=>t.kind==='item'&&(!qq||normTxt(t.name||'').includes(qq))).sort((a,b)=>(a.name||'').localeCompare(b.name||'','fr'));
      const row=t=>`<div class="jrow${t.hidden?' hid':''}" data-id="${t.id}" style="--c:var(--brown)"><span class="bface">${faceHTML(t,'sm')}</span><b>${esc(t.name||'Objet')}</b>${boxChk(t)}<button class="ib" type="button" data-hide title="${t.hidden?'Montrer aux joueurs':'Cacher aux joueurs'}">${IB(t.hidden?'eyeoff':'eye')}</button><button class="ib del" type="button" data-rm title="Retirer du plateau">${IB('bin')}</button></div>`;
      $('li-list').innerHTML=L.length?grouped(L,row,'ib',qq):`<p class="meta" style="text-align:left;padding:6px 2px">Aucun objet dans cette scène.</p>`;
      $('li-list').querySelectorAll('.jrow').forEach(r=>{ const t=tok(r.dataset.id); if(!t) return; const cb=r.querySelector('[data-box]'); if(cb){ cb.onclick=e=>e.stopPropagation(); cb.onchange=()=>setInbox(t,cb.checked); } r.onclick=e=>{ if(e.target.closest('.boxchk')) return;
        if(e.target.closest('[data-hide]')){ t.hidden=!t.hidden; tokenEl(t); renderTracker(); renderFoW(); markDirty(); sync(); draw(); return; }
        if(e.target.closest('[data-rm]')){ removeToken(t.id); draw(); return; }
        centerOn(t.x,t.y); const el=document.querySelector(`.tk[data-id="${t.id}"]`); if(el){ el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); } }; }); };
    $('li-q').oninput=draw; draw(); IP.drawB=draw; }
  else if(IP.sec==='create'){ if(!IP.item) IP.item={type:'prop',kind:'item',name:'',ico:'o_misc',g:'misc',img:null,note:'',s:1};
    jetRead=propForm(body,IP.item,{pid:'ic',onChange,save:saveItem}); }
  else if(IP.sec==='shop'){ const SH=S.tokens.filter(t=>t.kind==='shop'); if(!SH.some(t=>t.id===IP.shop)) IP.shop=SH[0]?SH[0].id:null; const sh=IP.shop&&tok(IP.shop);
    body.innerHTML=`${SH.length>1?`<div class="jtabs" style="margin-top:6px">${SH.map(t=>`<button type="button" class="wxb${t.id===IP.shop?' on':''}" data-sh="${t.id}" style="--tc:var(--brown)">${IB('shop')}<span>${esc(t.name||'Vendeur')}</span></button>`).join('')}</div>`:''}
      ${sh?`<div class="shop-pm"><span class="cap" style="flex:1">Prix de ${esc(sh.name||'ce vendeur')}</span><button type="button" class="pmb" id="sh-pm-" title="−10 %">−</button><b id="sh-pmv">${sh.shop.pm>0?'+':''}${sh.shop.pm} %</b><button type="button" class="pmb" id="sh-pm+" title="+10 %">+</button></div>
        <div class="jlist shop-st" id="sh-st"></div>
        <div class="bsearch" style="margin-top:10px"><input class="line-in" id="sh-q" placeholder="Ajouter au stock : chercher un objet, un véhicule…" autocomplete="off"></div><div class="jlist" id="sh-add"></div>`
      :`<p class="meta" style="text-align:left;padding:6px 2px">Aucun commerce : posez-en un depuis la construction (Déco › Interactif).</p>`}`;
    body.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{ IP.shop=b.dataset.sh; renderItemPanel(); });
    if(sh){ const pm=d=>{ sh.shop.pm=clamp(sh.shop.pm+d,-90,500); $('sh-pmv').textContent=`${sh.shop.pm>0?'+':''}${sh.shop.pm} %`; drawSt(); markDirty(); sync(); };
      $('sh-pm-').onclick=()=>pm(-10); $('sh-pm+').onclick=()=>pm(10);
      const drawSt=()=>{ const L=sh.shop.stock; $('sh-st').innerHTML=L.length?L.map(x=>`<div class="jrow" data-k="${x.k}" style="--c:var(--brown)"><span class="bface">${faceHTML(x.veh?{type:'prop',ico:'car'}:{type:'prop',ico:'o_'+(x.g||'misc'),img:objImg(x.data.name)},'sm')}</span><b${rarSty(rarOf(x.data,x.g))}>${esc(x.data.name)}</b><span class="jhp px">${shopPrice(sh,x).toLocaleString('fr-FR')} ₿</span><span class="qty"><button type="button" data-q="-1">−</button>${x.qty}<button type="button" data-q="1">+</button></span><button class="ib del" type="button" data-rm title="Retirer du stock">${IB('bin')}</button></div>`).join(''):`<p class="meta" style="text-align:left;padding:6px 2px">Stock vide.</p>`;
        $('sh-st').querySelectorAll('.jrow').forEach(r=>{ const x=L.find(y=>y.k===r.dataset.k); r.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{ x.qty=Math.max(1,x.qty+(+b.dataset.q)); drawSt(); tokenEl(sh); markDirty(); sync(); });
          r.querySelector('[data-rm]').onclick=()=>{ L.splice(L.indexOf(x),1); drawSt(); tokenEl(sh); markDirty(); sync(); }; }); };
      const drawAdd=()=>{ const qq=normTxt($('sh-q').value); if(!qq){ $('sh-add').innerHTML=''; return; }
        const A=[...invAll().map(M=>({n:M.name,g:M.g,data:itemData(M)})),...VMODS.map(m=>({n:m.name,g:'vmod',data:modData(m)})),...VEH_CAT.map(v=>({n:v.name,g:'veh',veh:v,data:{name:v.name}}))].filter(x=>normTxt(x.n).includes(qq)).slice(0,30);
        $('sh-add').innerHTML=A.map((x,i)=>`<div class="jrow brow" data-i="${i}" style="--c:var(--brown)"><span class="bface">${faceHTML(x.veh?{type:'prop',ico:'car'}:{type:'prop',ico:'o_'+(x.g==='vmod'?'misc':x.g||'misc'),img:objImg(x.n)},'sm')}</span><b${x.veh?'':rarSty(rarOf(x.data,x.g,x.n))}>${esc(x.n)}</b><span class="jhp px">${priceOf(x.veh||x.data,x.n).toLocaleString('fr-FR')} ₿</span><button class="ib" type="button" title="Ajouter au stock">${IB('plus')}</button></div>`).join('')||`<p class="meta" style="text-align:left;padding:6px 2px">Rien trouvé.</p>`;
        $('sh-add').querySelectorAll('.jrow').forEach(r=>r.onclick=()=>{ const x=A[+r.dataset.i]; shopAdd(sh,x.veh?{name:x.veh.name}:x.data,x.g,x.veh); drawSt(); }); };
      $('sh-q').oninput=drawAdd; drawSt(); } }
  else if(IP.sec==='inv'){
    if(IP.cfg){ body.innerHTML=top(esc(IP.cfg.name||'Objet'))+itemSheetHTML(IP.cfg); $('it-back').onclick=()=>{ IP.cfg=null; renderItemPanel(); }; }   /* consulter : toute la fiche de l'objet, en lecture */
    else { body.innerHTML=`<div class="bsearch lv-bar"><input class="line-in" id="lv-q" placeholder="Rechercher un objet…" autocomplete="off"><span class="lv-sort" role="group" aria-label="Classer"><button type="button" data-sort="alpha" class="${IP.sort!=='rar'?'on':''}" title="Classer par ordre alphabétique">A→Z</button><button type="button" data-sort="rar" class="${IP.sort==='rar'?'on':''}" title="Classer par rareté (Unique en tête)">Rareté</button></span></div><div class="jlist" id="lv-list"></div>`;
      body.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{ IP.sort=b.dataset.sort; body.querySelectorAll('[data-sort]').forEach(x=>x.classList.toggle('on',x===b)); draw(); });
      const draw=()=>{ const qq=normTxt($('lv-q').value), ALL=invAll(), L=ALL.filter(x=>!qq||normTxt(x.name).includes(qq));
        if(IP.sort==='rar'){ const rv=x=>{ const r=rarOf(x.data,x.g,x.name); return r==null?-1:r; }; L.sort((a,b)=>rv(b)-rv(a)||priceOf(b.data,b.name)-priceOf(a.data,a.name)||a.name.localeCompare(b.name,'fr')); }   /* rareté : Unique en tête, puis par valeur */
        const row=x=>`<div class="jrow brow" data-k="${esc(x.name)}" style="--c:var(--brown)" title="Glisser sur le plateau · cliquer pour régler"><span class="bface">${faceHTML(x,'sm')}</span><b${rarSty(rarOf(x.data,x.g,x.name))}>${esc(x.name)}</b><span class="jhp${x.src==='player'||x.src==='mj'?'':' px'}">${x.src==='player'?esc(x.who||'Joueur'):x.src==='mj'?'perso':priceOf(x.data,x.name).toLocaleString('fr-FR')+' ₿'}</span><span></span>${x.src==='mj'?`<button class="ib del" type="button" data-del title="Retirer de l'inventaire">${IB('bin')}</button>`:'<span></span>'}</div>`;
        const VL=VEH_CAT.filter(v=>!qq||normTxt(v.name+' '+v.kind).includes(qq)), ML=VMODS.filter(m=>!qq||normTxt(m.name).includes(qq));
        const vrow=v=>`<div class="jrow brow" data-v="${v.cid}" style="--c:#e0761f" title="Glisser sur le plateau (ou sur un Commerçant)"><span class="bface">${faceHTML({type:'prop',ico:'car'},'sm')}</span><b>${esc(v.name)}</b><span class="jhp px">F${v.factor} · ${v.price.toLocaleString('fr-FR')} ₿</span><span></span><span></span></div>`;
        const mrow=m=>`<div class="jrow brow" data-m="${m.cid}" style="--c:#e0761f" title="${esc(m.desc)} · ${m.slot} PC de soute"><span class="bface">${faceHTML({type:'prop',ico:'o_misc'},'sm')}</span><b>${esc(m.name)}</b><span class="jhp px">${m.price.toLocaleString('fr-FR')} ₿</span><span></span><span></span></div>`;
        $('lv-list').innerHTML=(L.length||VL.length||ML.length)?grouped(L,row,'iv',qq)+(VEH_OFF?'':(VL.length?bgrp('iv','veh','Véhicules',VL.length,VL.map(vrow).join(''),qq):'')+(ML.length?bgrp('iv','vmod','Modules de véhicule',ML.length,ML.map(mrow).join(''),qq):'')):`<p class="meta" style="text-align:left;padding:6px 2px">Aucun objet ne correspond.</p>`;
        $('lv-list').querySelectorAll('[data-v]').forEach(r=>{ const v=VEH_CAT.find(x=>x.cid===r.dataset.v);
          dragOut(r,()=>faceHTML({type:'prop',ico:'car'}),(px,py)=>{ const sh=shopAt(px,py); if(sh){ shopAdd(sh,{name:v.name},'veh',v); return; } const t=vehToken(v,null); t.x=Math.round(px); t.y=Math.round(py); addToken(t); },()=>{ const t=addToken(vehToken(v,null)); toast(`${t.name} posé au centre du plateau`); }); });
        $('lv-list').querySelectorAll('[data-m]').forEach(r=>{ const m=VMODS.find(x=>x.cid===r.dataset.m), M=objItem(modData(m),'misc','book');
          dragOut(r,()=>faceHTML(M),(px,py)=>{ const sh=shopAt(px,py); if(sh){ shopAdd(sh,modData(m),'misc'); return; } const t=itemProfile(M); t.x=Math.round(px); t.y=Math.round(py); addToken(t); },()=>{ const t=addToken(itemProfile(M)); toast(`${t.name} posé au centre du plateau`); }); });
        $('lv-list').querySelectorAll('.jrow[data-k]').forEach(r=>{ const M=L.find(x=>x.name===r.dataset.k); if(!M) return;
          const d=r.querySelector('[data-del]'); if(d) d.onclick=e=>{ e.stopPropagation(); S.items=S.items.filter(x=>x.name!==M.name); markDirty(); toast(`« ${M.name} » retiré de l'inventaire`); draw(); };
          dragOut(r,()=>faceHTML(M),(x,y)=>{ const sh=shopAt(x,y); if(sh){ shopAdd(sh,itemData(M),M.g||'misc'); return; } const t=itemProfile(M); t.x=Math.round(x); t.y=Math.round(y); addToken(t); },()=>{ IP.cfg=itemProfile(M); renderItemPanel(); }); }); };
      $('lv-q').oninput=draw; draw(); } }
  jetStamp(stampWanted()); }
function jetRefresh(){ const j=$('ljet'); if(j&&j.classList.contains('open')&&JP.drawB&&document.activeElement!==$('lj-q')) JP.drawB();
  const it=$('litem'); if(it&&it.classList.contains('open')&&IP.sec==='board'&&IP.drawB&&document.activeElement!==$('li-q')) IP.drawB(); }
function renderBestPanel(){ const box=$('lbest-body'); if(!box) return; $('lbest').querySelector('header h3').textContent='Bestiaire'; importBook(); const todo=bookTodo(), q=$('lb-q')?$('lb-q').value:'';
  box.innerHTML=`<div class="bsearch"><input class="line-in" id="lb-q" placeholder="Rechercher un MOB…" autocomplete="off" value="${esc(q)}"></div>
    <div class="wxrow"><button type="button" class="wxb" id="lb-new">${IB('plus')}<span>Nouveau MOB</span></button>${todo?`<button type="button" class="wxb" id="lb-imp" title="Ajouter les créatures du livre Aldebaran">${IB('book')}<span>Importer le livre (${todo})</span></button>`:''}</div>

    <div class="blist" id="lb-list"></div>`;
  const draw=()=>{ const l=$('lb-list'); l.innerHTML=bestRows($('lb-q').value); bindBestList(l,m=>{ if(m) mobDialog(null,m); else draw(); },true); };
  $('lb-q').oninput=draw; $('lb-new').onclick=()=>mobDialog(); if($('lb-imp')) $('lb-imp').onclick=()=>{ const n=importBook(); toast(n?`Bestiaire du livre : ${n} créature${n>1?'s':''} ajoutée${n>1?'s':''}`:'Le bestiaire du livre est déjà complet'); renderBestPanel(); };
  draw(); }

/* Fiche joueur .adb (appli joueur) → jeton */
function playerFromAdb(o){
  const c=o.character||{}; const st={}; STATS.forEach(s=>st[s]=+(c.stats&&c.stats[s])||0);
  const hpMax=st.RES+5, t={type:'player',name:c.name||'Joueur',ico:'person',img:null,stats:st,hpMax,hp:clamp(+c.pv||hpMax,-1,hpMax),attacks:[],r:250};
  const done=()=>{ const ex=S.tokens.find(x=>x.type==='player'&&x.name===t.name);
    if(ex){ Object.assign(ex,{stats:t.stats,hpMax:t.hpMax,hp:t.hp,img:t.img||ex.img}); tokenEl(ex); renderTracker(); markDirty(); sync(); toast(`${t.name} mis à jour depuis sa fiche`); }
    else { addToken(t); toast(`${t.name} rejoint la table`); } };
  if(!c.photo){ done(); return; }
  const im=new Image(); im.onload=()=>{ const cv=document.createElement('canvas'); cv.width=cv.height=128; const x=cv.getContext('2d'), pc=c.photoCrop;
    if(pc&&pc.w){ x.drawImage(im,(-pc.l)*128,(-pc.t)*128,pc.w*128,pc.h*128); }
    else { const s=Math.min(im.width,im.height); x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,128,128); }
    t.img=cv.toDataURL('image/webp',.85); done(); }; im.onerror=done; im.src=c.photo;
}

/* =========================================================
   Dés : pool de D10, seuil 8, 10 = critique, 1 = échec
   ========================================================= */
let rollHist=[];
const dieHTML=(r,cls,delay)=>`<div class="die ${cls}" style="animation-delay:${delay}ms">${D10SVG}<b>${r}</b></div>`;
function rollPool(n,th){ const rolls=[]; for(let i=0;i<n;i++) rolls.push(1+Math.floor(Math.random()*10)); const succ=rolls.filter(r=>r===10||(r!==1&&r>=th)).length; return {rolls,succ}; }
function diceBlock(n,th){ const {rolls,succ}=rollPool(n,th);
  const html=`<div class="dice">${rolls.map((r,i)=>dieHTML(r,r===10?'crit':r===1?'fail':r>=th?'ok':'',i*45)).join('')||'<span class="meta">Aucun dé</span>'}</div>
   <div class="verdict ${succ?'win':'lose'}">${succ} réussite${succ>1?'s':''}</div><p class="meta">${n} D10 · seuil ${th} · 10 = critique · 1 = échec</p>`;
  return {html,rolls,succ}; }
function logRoll(label,rolls,th,succ){ if(!CHR_NET&&!isPlayer) chronoAdd('MJ','',chrDice(label,rolls,th,succ)); rollHist.unshift({label,rolls,th,succ}); rollHist=rollHist.slice(0,14);
  $('rl-hist').innerHTML=rollHist.map(h=>`<div class="h"><b>${esc(h.label)}</b><span class="s ${h.succ?'win':'lose'}">${h.succ} réussite${h.succ>1?'s':''}</span><span class="r">${h.rolls.join(' · ')||'—'} — seuil ${h.th}</span></div>`).join(''); }
const threshold=()=>clamp(parseInt($('rl-t').value)||8,2,10);
function showRoll(label,n){ const th=threshold(), R=diceBlock(n,th); logRoll(label,R.rolls,th,R.succ);
  openDialog(`<h3>${esc(label)}</h3>${R.html}<div class="actions"><button class="btn ghost" type="button" id="rr-again">${IB('dice')}Relancer</button><button class="btn" type="button" data-close>Fermer</button></div>`);
  $('rr-again').onclick=()=>showRoll(label,n); }

/* =========================================================
   Scénario : scènes (fond, nuit/jour, tracés, jetons de scène)
   ========================================================= */
function snapshot(){ if(S.hub) return; if(S.scene<0||!S.scenes[S.scene]||S.scenes[S.scene].locked) return; if(S.scEdit!==S.scene) return;   /* la scène ne s'enregistre qu'en mode chantier */ S.tokens.forEach(t=>t.scene=true); const sc=S.scenes[S.scene], ids=new Set(S.tokens.filter(t=>t.scene).map(t=>t.id));
  Object.assign(sc,{bg:S.bg,bgKind:S.bgKind||'',bgW:S.bgW||0,bgH:S.bgH||0,bgNW:S.bgNW||0,bgNH:S.bgNH||0,bgScale:S.bgScale||1,geo:S.geo?{...S.geo}:null,light:S.light,weather:S.weather||'',ground:S.ground?{...S.ground}:null,seen:clone(S.seen||{}),blood:clone(S.blood||[]),fogAuto:S.fogAuto,hour:S.hour,fight:S.fight?clone(S.fight):null,combat:S.combat?clone(S.combat):null,dg:S.dg?clone(S.dg):null,drawings:clone(S.drawings),tokens:clone(S.tokens.filter(t=>t.scene)),order:S.order.filter(id=>ids.has(id))}); }
function loadScene(i){ const wasPlay=S.scPlay!=null&&S.scPlay===S.scene; if(S.scEdit!==i) S.scEdit=null; SCJ.sel=i; SCJ.open=null;
  const livePl=S.tokens.filter(t=>t.type==='player');   /* les aventuriers restent tels qu'ils sont (PV, place) */
  closeCard(); const keep=S.tokens.filter(t=>!t.scene&&(t.type==='player'||t.kind==='vehicle'));   /* MOBs, PNJ et objets appartiennent à la scène qu'on quitte */ S.tokens=keep; S.order=S.order.filter(id=>keep.some(t=>t.id===id)); S.scene=i; { const sc0=S.scenes[i], last=(S.chrono||[]).slice(-1)[0]; if(sc0&&!(window.ATL&&ATL.on)&&!(last&&last.sep&&last.sc===i)) chronoAdd('MJ','',`SCÈNE N°${i+1}${sc0.title?' · '+sc0.title:''}`,1); }
  const sc=S.scenes[i]; S.dg=sc&&sc.dg?clone(sc.dg):null; S.combat=sc&&sc.combat?clone(sc.combat):null; S.fight=sc&&sc.fight?clone(sc.fight):null; if(typeof fightBtnPaint==='function') fightBtnPaint(); S.hour=sc&&sc.hour!=null?sc.hour:undefined;
  if(sc){ S.bg=sc.bg||''; S.bgKind=sc.bgKind||''; S.bgW=sc.bgW||0; S.bgH=sc.bgH||0; S.bgNW=sc.bgNW||0; S.bgNH=sc.bgNH||0; S.bgScale=sc.bgScale||1; S.geo=sc.geo?{...sc.geo}:null; S.light=sc.light!==false; S.weather=sc.weather||''; S.seen=clone(sc.seen||{}); S.blood=clone(sc.blood||[]); S.fogAuto=sc.fogAuto; FOG.sig=''; S.ground=sc.ground?{...sc.ground}:null; S.drawings=clone(sc.drawings||[]); S.tokens.push(...clone(sc.tokens||[])); S.order.push(...(sc.order||[]).filter(id=>tok(id))); }
  livePl.forEach(p=>{ const k=S.tokens.findIndex(t=>t.id===p.id); if(k>=0){ const o=S.tokens[k]; S.tokens[k]=Object.assign(clone(p),{x:o.x,y:o.y,scene:true}); } else if(!S.tokens.some(t=>t.type==='player'&&p.owner&&t.owner===p.owner)){ const c=clone(p); c.scene=true; S.tokens.push(c); if(!S.order.includes(c.id)) S.order.push(c.id); } });
  S.scPlay=wasPlay?i:null;
  if(typeof PL!=='undefined') S.tokens.forEach(t=>{ const P=t.owner&&t.kind!=='vehicle'&&PL.get(t.owner); if(P&&P.sheet) Object.assign(t,tokenData(P.sheet)); });
  S.turn=-1; renderAllBoard(); renderScenes(); markDirty(); sync(); if(typeof renderPtabs==='function') renderPtabs();
  if(sc&&!(window.ATL&&ATL.on)) send({t:'scene',title:sc.title||`Scène ${i+1}`,idx:i+1});
}
function gotoScene(i){ if(S.hub) hubOff(); setTimeout(histInit,400); if(i<0||i>=S.scenes.length||i===S.scene) return; snapshot(); loadScene(i); }
function newSceneDialog(){ if(typeof MAP_OFF!=='undefined'&&MAP_OFF){ scNew(); return; }   /* en veille : une scène, c'est une nouvelle table */
  const t3=true;   /* toutes les scènes sont en 3D */
  /* toujours une scène vierge : une table de jeu, ou un donjon 3D à creuser */
  openDialog(`<h3>Nouvelle scène</h3>
    <div class="choice" style="grid-template-columns:repeat(3,1fr)">
    <button type="button" id="ns-hub"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5.2"/><circle cx="12" cy="3.4" r="1.5"/><circle cx="12" cy="20.6" r="1.5"/><circle cx="3.4" cy="12" r="1.5"/><circle cx="20.6" cy="12" r="1.5"/></svg><b>Table de jeu</b><span>Une table ronde dans le noir : les aventuriers s'y assoient, on joue sans carte et on s'y passe les objets.</span></button>
    <button type="button" id="ns-dg">${dgI('dgn',1.7)}<b>Donjon 3D <small style="font-weight:700;letter-spacing:.08em;color:var(--c-per,#8e5bd6)">BETA</small></b><span>Un bloc de roche à creuser, exploré en vue 3D ; les jetons des joueurs retournent dans leurs onglets.</span></button>
    <button type="button" id="ns-chase" class="soon" disabled aria-disabled="true"><i class="soonico">🏗️</i><b>Course-poursuite</b><span>Coming soon…</span></button></div>
    <div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button></div>`,'var(--c-per)');
  $('ns-hub').onclick=()=>{ dlg.close(); hubScene(); };

  $('ns-dg').onclick=()=>{ dlg.close(); snapshot(); S.scenes.push({id:nid(),title:`Scène ${S.scenes.length+1}`,content:'',bg:'',bgW:0,bgH:0,geo:null,light:true,ground:GROUND0(),drawings:[],tokens:[],order:[],dg:{on:true,v2:true,th:'pierre',c:{},d:{},ew:{}}}); loadScene(S.scenes.length-1); startCreation(); };
}
function focusScene(){ setTimeout(()=>{ const i=document.querySelector('.scn.on .stt'); if(i){ i.focus({preventScroll:true}); i.select(); i.scrollLeft=0; $('scenes').scrollLeft=0; i.scrollIntoView({block:'nearest',inline:'nearest'}); $('scenes').scrollLeft=0; } },340); }
function sceneCounts(sc,live){ const L=live?S.tokens:(sc.tokens||[]); return {m:L.filter(t=>t.type==='mob'&&t.scene).length,p:L.filter(t=>(t.type==='prop'||t.type==='light')&&t.scene).length}; }
const lockBtn=sc=>`<button type="button" class="slock${sc.locked?' on':''}" data-lock title="${sc.locked?'Scène terminée (verrouillée) — cliquer pour déverrouiller':'Verrouiller : la scène est terminée, le plateau ne la modifiera plus'}">${IB(sc.locked?'lock':'unlock',1.8)}</button>`;
/* première ouverture : couverture animée, rien n'est dessinable tant qu'aucune scène n'existe */
function coverPaint(){ if(isPlayer) return; const none=S.scene<0||!S.scenes.length, c=$('cover'), tip=$('covertip'); if(none&&!S.scenes.length&&typeof hubScene==='function'&&!coverPaint.busy){ coverPaint.busy=1; setTimeout(()=>{ coverPaint.busy=0; if(!S.scenes.length) hubScene(); },0); }   /* mode classique : sans scène, on ouvre une table de jeu */ document.documentElement.classList.toggle('noscene',none); c.hidden=!none; tip.hidden=!none;
  if(!none) return; if(!c.dataset.on){ c.dataset.on=1; const ci=c.querySelector('.ci'); let h='';
    for(let i=0;i<18;i++) h+=`<i class="tw" style="left:${8+Math.random()*84}%;top:${3+Math.random()*30}%;--d:${(2+Math.random()*4).toFixed(1)}s;--o:${(Math.random()*-6).toFixed(1)}s"></i>`;
    for(let i=0;i<26;i++){ const z=1+Math.random()*2.5; h+=`<i class="ff" style="left:${4+Math.random()*92}%;top:${55+Math.random()*42}%;width:${z}px;height:${z}px;--d:${(7+Math.random()*9).toFixed(1)}s;--o:${(Math.random()*-16).toFixed(1)}s;--x:${(Math.random()*60-30).toFixed(0)}px"></i>`; }
    ci.insertAdjacentHTML('beforeend',h); tip.onclick=newSceneDialog; addEventListener('resize',placeTip); }
  placeTip(); if(tool) setTool(tool); }
function placeTip(){ const c=$('cover'); if(c&&!c.hidden){ const r=c.getBoundingClientRect(), k=Math.max(r.width/2576,r.height/1093), ox=(r.width-2576*k)*.5, oy=(r.height-1093*k)*.4; c.style.setProperty('--dx',(ox+1262*k)+'px'); c.style.setProperty('--dy',(oy+455*k)+'px'); }
  const t=$('covertip'), b=$('b-scen'); if(!t||t.hidden||!b) return; const r=b.getBoundingClientRect(); t.style.left=Math.max(8,r.left+r.width/2-34)+'px'; t.style.top=(r.bottom+14)+'px'; }
/* nouvelle scène : on passe directement aux outils de création (dessin en 2D, donjon en 3D) */
function startCreation(){ closeLeft(); fitBoard(); if(sceneIs3D()){ DG.tool='sel'; openLeft('dgdrw'); if(tool!=='dgn') setTool('dgn'); } else openLeft('ldraw'); }
/* ---------- SCÉNARIO : on PRÉPARE une scène dans l'atelier (bac à sable, les joueurs ne voient rien), on la JOUE en conduite, étape par étape ---------- */
const SCJ=window.SCJ=window.SCJ||{sel:null,open:null};
const ATL=window.ATL=window.ATL||{on:false,i:-1,live:null,orig:null,ids:null,pick:null,q:''};
if(typeof IC==='object'&&IC){
  IC.play=IC.play||'<path d="M8 5.2v13.6L18.6 12z"/>';
  IC.chantier='<path d="M12.4 8.2 17.2 2.9a1.5 1.5 0 0 1 2.2 2l-4.9 5.4"/><path d="M16.1 4.1l2.2 2"/><path d="M8.9 12.6 7 14.6l-2.4 5.6 5.4-2.8 1.2-1.3"/><path d="M7 14.6l3 2.8"/><path d="M10.4 10.2c1.4-1.4 3.6-1.5 5-.1l2.3 2.3c1.4 1.4 1.4 3.6 0 5l-1.3 1.3"/><path d="M9.5 11.6c.5-.9 1.5-1.2 2.4-.8l2.6 1.1c.9.4 1.1 1.6.4 2.3"/><path d="M9.2 13.7c.9.9 2.3 1.1 3.4.4"/><path d="M11 16.3c1.2 1.1 3 1.1 4.1 0"/><path d="M15.2 18.8l2.9-2.9 2.3 2.3-2.9 2.9z"/>';
  IC.chrono='<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.6M10 2.6h4M12 2.6V6M18.2 6.8l1.6-1.6"/>';
  IC.cloudsun='<path d="M9 2.6v1.6M3.2 8.4h1.6M4.9 4.3 6 5.4M13.2 4.3l-1.1 1.1"/><path d="M5.9 11.7A3.7 3.7 0 1 1 12.5 8"/><path d="M8.8 20.4h8.7a3.6 3.6 0 0 0 .3-7.2 5 5 0 0 0-9.5 1.4 2.9 2.9 0 0 0 .5 5.8z"/>';
  IC.check=IC.check||'<path d="m5 12.5 4.2 4.2L19 7"/>'; }
const scIsDoc=t=>t.type==='prop'&&!!(t.doc||t.noteId);
const scIsIt=t=>hubIsItem(t)&&!scIsDoc(t);
const scElem=t=>t.type==='mob'||t.type==='npc'||(t.type==='prop'&&hubIsItem(t));
const scSteps=sc=>{ if(!sc) return []; if(!Array.isArray(sc.steps)||!sc.steps.length) sc.steps=[{id:'s0',name:'Départ'}]; return sc.steps; };
const scStepOf=(sc,t)=>{ const St=scSteps(sc), k=St.findIndex(s=>s.id===t.step); return k<0?0:k; };
function scDecor(tbl){ if(!tbl||!tbl.k) return null; if(TB_DECOR[tbl.k]&&TB_DECOR[tbl.k].deco) return {lbl:TB_DECOR[tbl.k].lbl,img:TB_DECOR[tbl.k].deco};
  if(/^p_/.test(tbl.k)){ const d=(S.decos||[]).find(x=>'p_'+x.id===tbl.k); return {lbl:d?d.lbl:'Fond importé',img:d?d.deco:tbl.deco||''}; } return null; }
function scPic(t){ if(scIsIt(t)){ const ph=t.img||(t.data&&(t.data.photo||t.data.cover))||(typeof objImg==='function'?objImg(t.name||''):''); if(ph) return `<img src="${esc(ph)}" alt="" draggable="false">`; }
  if(scIsDoc(t)){ const a=t.doc&&t.doc.att; if(a&&/^image\//.test(a.type||'')) return `<img src="${a.data}" alt="" draggable="false">`; } return faceHTML(t,'sm'); }
function scRang(t){ if(t.type==='mob'){ const r=typeof mobRank==='function'?mobRank(t):0; return r?`<span class="scrg">${'★'.repeat(r)}</span>`:''; }
  if(scIsIt(t)&&t.data&&typeof rarOf==='function'){ const r=rarOf(t.data,t.g,t.name); return r!=null&&RARS[r]?`<span class="scrg" style="color:${RARS[r][1]}">${RARS[r][0]}</span>`:''; } return ''; }
function tminRefresh(){ if(typeof TMIN!=='undefined'&&TMIN.sig){ for(const k in TMIN.sig) TMIN.sig[k]=null; if(typeof tminRender==='function') tminRender(); } }
const scRefresh=()=>{ if(typeof hubRender==='function') try{ hubRender(true); }catch(e){} tminRefresh(); if(typeof renderTracker==='function') renderTracker(); };
const scPlaying=()=>S.scPlay!=null&&S.scPlay===S.scene&&S.scene>=0&&!ATL.on;

/* ---------- ATELIER ---------- */
const ATL_KEYS=['scene','tokens','order','dg','hour','weather','bg','bgKind','bgW','bgH','bgNW','bgNH','bgScale','geo','light','ground','seen','blood','fogAuto','drawings','combat','fight','turn','scPlay','scStep','scEdit'];
function atlOpen(i){ if(!S.scenes[i]) return;
  if(ATL.on){ if(ATL.i===i) return; atlClose(true,true); }
  if(S.hub) hubOff(); closeCard();
  ATL.live={}; ATL_KEYS.forEach(k=>ATL.live[k]=S[k]===undefined?undefined:clone(S[k]));
  ATL.on=true; ATL.i=i; ATL.pick=null; ATL.orig=clone(S.scenes[i]); scSteps(S.scenes[i]);
  S.scEdit=null; loadScene(i); S.scEdit=i; S.scPlay=null;
  ATL.ids=new Set(S.tokens.filter(scElem).map(t=>t.id));
  document.documentElement.classList.add('atelier'); atlRender(); renderScenes(); scRefresh();
  if(!$('scenario').classList.contains('open')) openLeft('scenario'); }
/* enregistrer (ou annuler), puis la table revient exactement où en était la partie */
function atlClose(save,keepLeft){ if(!ATL.on) return; const i=ATL.i, sc=S.scenes[i];
  if(save&&sc){ const St=scSteps(sc); S.tokens.filter(scElem).forEach(t=>{ if(!St.some(s=>s.id===t.step)) t.step=St[0].id; t.hidden=scStepOf(sc,t)>0; });
    snapshot(); }
  else if(sc&&ATL.orig) S.scenes[i]=ATL.orig;
  const L=ATL.live, prep=save&&sc?clone(sc.tokens||[]):null; ATL.on=false; ATL.pick=null;
  ATL_KEYS.forEach(k=>{ S[k]=L[k]===undefined?undefined:L[k]; });
  /* la scène retouchée est celle qu'on joue : les ajouts arrivent sur la table (cachés tant que leur étape n'est pas venue), les retraits s'en vont */
  if(prep&&S.scene===i){ const cur=S.scStep||0, live=new Set(S.tokens.map(t=>t.id)), keep=new Set(prep.map(t=>t.id));
    prep.filter(scElem).forEach(t=>{ if(!live.has(t.id)){ const c=clone(t); c.hidden=scStepOf(sc,c)>cur; S.tokens.push(c); } });
    S.tokens=S.tokens.filter(t=>!(scElem(t)&&ATL.ids.has(t.id)&&!keep.has(t.id))); S.order=S.order.filter(id=>tok(id)); }
  document.documentElement.classList.remove('atelier'); renderAllBoard(); renderScenes(); scRefresh(); markDirty(); sync();
  if(save) toast(`Scène ${i+1} enregistrée`); }
function atlAdd(kind,src,stId){ const sc=S.scenes[ATL.i]; if(!sc) return; const St=scSteps(sc), k=Math.max(0,St.findIndex(s=>s.id===stId));
  let t=null;
  if(kind==='mob'){ t=Object.assign(clone(src),{type:'mob',hp:src.hpMax}); delete t.cat; }
  else if(kind==='npc'){ t=npcTok(src); }
  else if(kind==='it'){ t=itemProfile(src); t.hx=+((Math.random()-.5)*.6).toFixed(3); t.hy=+((Math.random()-.5)*.45).toFixed(3); }
  else if(kind==='doc'){ const title=(src.title||'').trim()||'Document'; t={type:'prop',kind:'item',name:title,g:'doc',ico:'scroll',img:null,s:1,hx:+((Math.random()-.5)*.5).toFixed(3),hy:+((Math.random()-.5)*.4).toFixed(3),doc:{id:Date.now(),title,content:src.content||'',att:src.att||null},data:{name:title,weight:0}}; }
  if(!t) return; const same=S.tokens.filter(z=>z.name===t.name||(z.name||'').startsWith(t.name+' ')).length; if(same&&kind!=='it'&&kind!=='doc') t.name+=' '+(same+1);
  t=addToken(t)||t; t.step=St[k].id; t.hidden=k>0; t.scene=true; scRefresh(); atlRender(); }
function atlPickList(kind){ const q=normTxt(ATL.q||''), f=x=>!q||normTxt(x).includes(q);
  if(kind==='mob'){ if(typeof importBook==='function') importBook(); return S.bestiary.map((m,i)=>({i,name:m.name,face:faceHTML({...m,type:'mob'},'sm'),rg:(()=>{ const r=CAT_STARS[m.cat]; return r?'★'.repeat(r):''; })()})).filter(x=>f(x.name)); }
  if(kind==='npc'){ const L=[...npcMine().map((p,j)=>({k:'m:'+j,p})),...NPC_BASE.flatMap((g,gi)=>g[1].map((p,j)=>({k:'b:'+gi+':'+j,p})))]; return L.filter(x=>f(x.p.name)).map(x=>({i:x.k,name:x.p.name,face:faceHTML({type:'npc',ico:'emoji',emo:x.p.emo,img:x.p.img},'sm'),rg:x.p.role||''})); }
  if(kind==='it'){ return invAll().map((x,i)=>({i,name:x.name,face:faceHTML(x,'sm'),rg:(()=>{ const r=rarOf(x.data,x.g,x.name); return r!=null&&RARS[r]?`<span style="color:${RARS[r][1]}">${RARS[r][0]}</span>`:''; })()})).filter(x=>f(x.name)); }
  return []; }
function atlPickGet(kind,i){ if(kind==='mob') return S.bestiary[+i]; if(kind==='it') return invAll()[+i];
  if(kind==='npc'){ const a=String(i).split(':'); return a[0]==='m'?npcMine()[+a[1]]:NPC_BASE[+a[1]][1][+a[2]]; } }
const ATL_KINDS=[['mob','MOB','skull'],['npc','PNJ','person'],['it','Objet','box'],['doc','Document','scroll']];
function atlRender(){ let P=$('atl'); if(!ATL.on){ if(P) P.innerHTML=''; return; }
  if(!P){ P=document.createElement('aside'); P.id='atl'; P.setAttribute('aria-label','Atelier de scène'); document.body.appendChild(P); }
  const i=ATL.i, sc=S.scenes[i], St=scSteps(sc), curD=((S.dg&&S.dg.tbl)||{}).k||'';
  const ELS=S.tokens.filter(scElem), keepScroll=P.querySelector('.atl-in')?P.querySelector('.atl-in').scrollTop:0;
  const decs=[['','Aucun',null],...Object.entries(TB_DECOR).filter(([k,d])=>d.deco&&!/^(noir|vide|videch)$/.test(k)).map(([k,d])=>[k,d.lbl,d.deco]),...(S.decos||[]).map(d=>['p_'+d.id,d.lbl,d.deco])];
  const wxOpt=(v,none)=>`${none?`<option value="~"${v==null?' selected':''}>${none}</option>`:''}${WXS.map(([k,,l])=>`<option value="${k}"${v===k?' selected':''}>${esc(l)}</option>`).join('')}`;
  const row=t=>`<div class="atl-el${t.hidden?' hid':''}" data-el="${esc(t.id)}"><span class="f">${scPic(t)}</span><b>${esc(t.name||'Objet')}</b>${scRang(t)}<button type="button" class="atl-x" data-rm="${esc(t.id)}" aria-label="Retirer">${IB('x',1.8)}</button></div>`;
  const picker=st=>{ const pk=ATL.pick; if(!pk||pk.st!==st.id) return '';
    if(pk.kind==='doc') return `<div class="atl-pk"><input class="line-in" id="atl-dt" placeholder="Titre du document"><textarea class="line-in" id="atl-dc" rows="3" placeholder="Texte du document"></textarea><div class="atl-pkb"><button type="button" class="btn ghost" data-pkx>Fermer</button><button type="button" class="btn" data-dok>Ajouter</button></div></div>`;
    const L=atlPickList(pk.kind), N=L.slice(0,60);
    return `<div class="atl-pk"><input class="line-in" id="atl-q" placeholder="Rechercher…" value="${esc(ATL.q||'')}" autocomplete="off"><div class="atl-pl">${N.map(x=>`<button type="button" class="atl-pr" data-pk="${esc(String(x.i))}"><span class="f">${x.face}</span><b>${esc(x.name)}</b><span class="scrg">${x.rg}</span>${IB('plus',2)}</button>`).join('')||'<p class="meta">Rien ne correspond.</p>'}${L.length>N.length?`<p class="meta">${L.length-N.length} de plus : affinez la recherche.</p>`:''}</div><div class="atl-pkb"><button type="button" class="btn ghost" data-pkx>Fermer</button></div></div>`; };
  P.innerHTML=`<div class="atl-in">
    <div class="atl-hd"><span class="cap">Atelier · scène ${i+1}</span><input class="stt" id="atl-t" value="${esc(sc.title||'')}" placeholder="Titre de la scène"><textarea id="atl-c" rows="3" placeholder="Description, déroulé, répliques…">${esc(sc.content||'')}</textarea></div>
    <section><h4>${IB('image',1.6)}Décor <small>${esc((decs.find(d=>d[0]===curD)||['','Aucun'])[1])}</small></h4><div class="atl-dec">${decs.map(([k,l,u])=>`<button type="button" class="atl-d${k===curD?' on':''}" data-dec="${esc(k)}" aria-label="${esc(l)}" aria-pressed="${k===curD}">${u?`<i style="background-image:url('${String(u).replace(/'/g,'%27')}')"></i>`:'<i class="none"></i>'}<span>${esc(l)}</span></button>`).join('')}</div></section>
    <section class="atl-amb"><label>${IB('chrono',1.6)}<span>Heure</span><input type="time" id="atl-h" value="${S.hour!=null?hhmm(S.hour):''}"></label><label>${IB('cloudsun',1.6)}<span>Météo</span><select id="atl-w">${wxOpt(S.weather||'')}</select></label></section>
    <section><h4>${IB('next',1.6)}Étapes <small>la première est en place au lancement, les suivantes se révèlent en jeu</small></h4>
      ${St.map((s,k)=>{ const L=ELS.filter(t=>(scStepOf(sc,t))===k); return `<div class="atl-st" data-st="${esc(s.id)}"><div class="atl-sh"><i>${k+1}</i><input class="line-in" data-sn="${esc(s.id)}" value="${esc(s.name||'')}" placeholder="${k?'Nom de l\'étape':'Départ'}">${k?`<button type="button" class="atl-x" data-sdel="${esc(s.id)}" aria-label="Supprimer l'étape">${IB('bin',1.6)}</button>`:''}</div>
        ${k?`<div class="atl-sx"><label>${IB('chrono',1.5)}<input type="time" data-sh="${esc(s.id)}" value="${s.hour!=null?hhmm(s.hour):''}"></label><label>${IB('cloudsun',1.5)}<select data-sw="${esc(s.id)}">${wxOpt(s.wx==null?null:s.wx,'Météo inchangée')}</select></label></div>`:''}
        <div class="atl-els">${L.map(row).join('')||'<p class="atl-e">Rien pour l\'instant.</p>'}</div>
        <div class="atl-add">${ATL_KINDS.map(([kk,l,ic])=>`<button type="button" class="atl-ab${ATL.pick&&ATL.pick.st===s.id&&ATL.pick.kind===kk?' on':''}" data-add="${kk}">${IB(ic,1.6)}<span>${l}</span></button>`).join('')}</div>${picker(s)}</div>`; }).join('')}
      <button type="button" class="atl-new" id="atl-ns">${IB('plus',1.8)}Ajouter une étape</button></section></div>
    <div class="atl-ft"><button type="button" class="atl-del" id="atl-del" aria-label="Supprimer la scène">${IB('bin',1.7)}</button><span class="spacer"></span><button type="button" class="btn ghost" id="atl-no">Annuler</button><button type="button" class="btn" id="atl-ok">Enregistrer</button></div>`;
  P.querySelector('.atl-in').scrollTop=keepScroll;
  $('atl-t').oninput=e=>{ sc.title=e.target.value; renderScenes(); renderSceneNav(); }; $('atl-c').oninput=e=>{ sc.content=e.target.value; };
  P.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>{ const k=b.dataset.dec; if(!S.dg) S.dg=hubDg();
    if(!k) S.dg.tbl=null; else if(/^p_/.test(k)){ const d=(S.decos||[]).find(x=>'p_'+x.id===k); S.dg.tbl={k,sol:'',ar:d?d.ar:2}; } else { const d=TB_DECOR[k]; S.dg.tbl={k,deco:d.deco,sol:d.sol||'',ar:d.ar||2}; }
    scRefresh(); atlRender(); renderScenes(); });
  $('atl-h').onchange=e=>{ const v=e.target.value; if(!v){ S.hour=undefined; } else { const [h,m]=v.split(':').map(Number); setHour(h+m/60,true); } scRefresh(); };
  $('atl-w').onchange=e=>{ setWeather(e.target.value); scRefresh(); };
  P.querySelectorAll('[data-sn]').forEach(n=>n.oninput=()=>{ const s=St.find(x=>x.id===n.dataset.sn); if(s) s.name=n.value; renderScenes(); });
  P.querySelectorAll('[data-sh]').forEach(n=>n.onchange=()=>{ const s=St.find(x=>x.id===n.dataset.sh); if(!s) return; if(!n.value) delete s.hour; else { const [h,m]=n.value.split(':').map(Number); s.hour=h+m/60; } });
  P.querySelectorAll('[data-sw]').forEach(n=>n.onchange=()=>{ const s=St.find(x=>x.id===n.dataset.sw); if(!s) return; if(n.value==='~') delete s.wx; else s.wx=n.value; });
  P.querySelectorAll('[data-sdel]').forEach(b=>b.onclick=()=>{ const id=b.dataset.sdel, k=St.findIndex(s=>s.id===id); if(k<1) return; const prev=St[k-1].id;
    S.tokens.filter(scElem).forEach(t=>{ if(t.step===id){ t.step=prev; t.hidden=k-1>0; } }); St.splice(k,1); scRefresh(); atlRender(); renderScenes(); });
  $('atl-ns').onclick=()=>{ St.push({id:'s'+nid(),name:`Étape ${St.length+1}`}); atlRender(); renderScenes(); const ins=P.querySelectorAll('[data-sn]'); const last=ins[ins.length-1]; if(last){ last.focus(); last.select(); } };
  P.querySelectorAll('[data-rm]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); removeToken(b.dataset.rm); scRefresh(); atlRender(); });
  P.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{ const st=b.closest('.atl-st').dataset.st, kk=b.dataset.add; ATL.pick=ATL.pick&&ATL.pick.st===st&&ATL.pick.kind===kk?null:{st,kind:kk}; ATL.q=''; atlRender(); const q=$('atl-q')||$('atl-dt'); if(q&&matchMedia('(pointer:fine)').matches) q.focus(); });
  P.querySelectorAll('[data-pkx]').forEach(b=>b.onclick=()=>{ ATL.pick=null; atlRender(); });
  if($('atl-q')) $('atl-q').oninput=e=>{ ATL.q=e.target.value; const pos=e.target.selectionStart; atlRender(); const q=$('atl-q'); if(q){ q.focus(); q.setSelectionRange(pos,pos); } };
  P.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{ const pk=ATL.pick, src=pk&&atlPickGet(pk.kind,b.dataset.pk); if(src) atlAdd(pk.kind,src,pk.st); });
  if(P.querySelector('[data-dok]')) P.querySelector('[data-dok]').onclick=()=>{ const ti=$('atl-dt').value, tx=$('atl-dc').value; if(!ti.trim()&&!tx.trim()){ toast('Écrivez un titre ou un texte',true); return; } atlAdd('doc',{title:ti,content:tx},ATL.pick.st); ATL.pick=null; atlRender(); };
  /* glisser un élément d'une étape à l'autre */
  P.querySelectorAll('.atl-el').forEach(r=>{ r.onpointerdown=e=>{ if(e.button>0||e.target.closest('button')) return; const id=r.dataset.el, x0=e.clientX, y0=e.clientY; let g=null;
    const over=ev=>{ const o=document.elementFromPoint(ev.clientX,ev.clientY); return o&&o.closest&&o.closest('.atl-st'); };
    const mv=ev=>{ if(!g){ if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<6) return; g=r.cloneNode(true); g.classList.add('atl-gh'); g.style.width=r.offsetWidth+'px'; document.body.appendChild(g); r.classList.add('drag'); }
      ev.preventDefault(); g.style.left=ev.clientX+'px'; g.style.top=ev.clientY+'px'; P.querySelectorAll('.atl-st').forEach(s=>s.classList.toggle('drop',s===over(ev))); };
    const up=ev=>{ removeEventListener('pointermove',mv); removeEventListener('pointerup',up); if(!g) return; g.remove(); r.classList.remove('drag'); P.querySelectorAll('.atl-st.drop').forEach(s=>s.classList.remove('drop'));
      const s=over(ev), t=tok(id); if(s&&t){ const k=St.findIndex(x=>x.id===s.dataset.st); if(k>=0){ t.step=St[k].id; t.hidden=k>0; scRefresh(); atlRender(); } } };
    addEventListener('pointermove',mv,{passive:false}); addEventListener('pointerup',up); }; });
  $('atl-ok').onclick=()=>atlClose(true); $('atl-no').onclick=()=>atlClose(false);
  $('atl-del').onclick=()=>{ const n=ATL.i; confirmDialog('Supprimer la scène',`« ${esc(sc.title||'Scène')} » et tout ce qu'elle contient seront effacés. C'est définitif.`,'Supprimer',()=>{ atlClose(false); scDelete(n); }); }; }
/* un MOB posé ou retiré à la main sur la table pendant l'atelier : la liste suit */
setInterval(()=>{ if(!ATL.on) return; const P=$('atl'); if(!P||P.contains(document.activeElement)&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  const sig=S.tokens.filter(scElem).map(t=>t.id+(t.step||'')).join(','); if(sig!==atlRender.sig){ const had=atlRender.sig!=null; atlRender.sig=sig; if(had){ const sc=S.scenes[ATL.i], St=scSteps(sc); S.tokens.filter(scElem).forEach(t=>{ if(!t.step){ t.step=St[0].id; t.hidden=false; } }); atlRender(); } } },700);

/* ---------- CONDUITE ---------- */
function scDelete(i){ const sc=S.scenes[i]; if(!sc) return; const wasCur=i===S.scene; S.scenes.splice(i,1);
  const fix=v=>v==null?v:v>i?v-1:v===i?null:v; S.scPlay=fix(S.scPlay); S.scEdit=null;
  if(!wasCur){ if(i<S.scene) S.scene--; renderScenes(); markDirty(); return; }
  S.scPlay=null; if(S.scenes.length) loadScene(Math.max(0,i-1)); else { S.tokens=S.tokens.filter(t=>!t.scene||t.type==='player'); S.order=S.order.filter(id=>tok(id)); S.scene=-1; renderAllBoard(); renderScenes(); markDirty(); sync(); } }
function deleteScene(i){ if(i==null) i=S.scene; const sc=S.scenes[i]; if(!sc) return; confirmDialog('Supprimer la scène',`« ${esc(sc.title||'Scène')} » et tout ce qu'elle contient seront effacés. C'est définitif.`,'Supprimer',()=>scDelete(i)); }
function scPlay(i,quiet){ const go=()=>{ if(ATL.on) atlClose(true); S.scEdit=null; if(S.hub) hubOff(); loadScene(i); S.scPlay=i; S.scStep=0; renderScenes(); scRefresh(); if(!quiet) toast(`Scène ${i+1} lancée`); };
  if(S.scPlay===i&&S.scene===i&&!quiet){ confirmDialog('Relancer la scène',`« ${esc(S.scenes[i].title||'Scène')} » repart de sa préparation : les MOBs, objets et documents reviennent comme au départ.`,'Relancer',go); return; } go(); }
/* passer d'une étape à l'autre : ce qui appartient aux étapes atteintes apparaît, l'heure et la météo suivent */
function stepGo(k){ if(!scPlaying()) return; const sc=S.scenes[S.scene], St=scSteps(sc), c=S.scStep||0; k=Math.max(0,Math.min(St.length-1,k)); if(k===c) return;
  const els=S.tokens.filter(t=>scElem(t)&&t.step);
  if(k>c){ for(let j=c+1;j<=k;j++){ els.filter(t=>t.step===St[j].id).forEach(t=>{ if(t.hidden){ t.hidden=false; } }); if(St[j].hour!=null) setHour(St[j].hour,true); if(St[j].wx!=null) setWeather(St[j].wx); } }
  else { for(let j=k+1;j<=c;j++) els.filter(t=>t.step===St[j].id).forEach(t=>t.hidden=true); }
  S.scStep=k; renderScenes(); scRefresh(); markDirty(); sync(); toast(`${St[k].name||'Étape '+(k+1)}`); }
function scNav(d){ if(scPlaying()){ const St=scSteps(S.scenes[S.scene]), c=S.scStep||0;
    if(d>0&&c<St.length-1){ stepGo(c+1); return; } if(d<0&&c>0){ stepGo(c-1); return; }
    const n=S.scene+d; if(n>=0&&n<S.scenes.length) scPlay(n,true); return; }
  gotoScene(S.scene+d); }
function scEye(id){ const t=tok(id); if(!t) return; t.hidden=!t.hidden; scRefresh(); markDirty(); sync(); toast(`${t.name||'Élément'} : ${t.hidden?'caché aux joueurs':'visible par les joueurs'}`); renderScenes(); }
function scNew(){ const n=S.scenes.length; S.scenes.push({id:nid(),title:`Scène ${n+1}`,content:'',bg:'',bgW:0,bgH:0,geo:null,light:true,ground:GROUND0(),drawings:[],tokens:[],order:[],dg:hubDg(),steps:[{id:'s0',name:'Départ'}]}); markDirty(); atlOpen(n); }
function renderScenes(){ coverPaint(); const box=$('scenes'); if(!box) return;
  const play=scPlaying();
  box.innerHTML=S.scenes.length?S.scenes.map((sc,i)=>{ const St=scSteps(sc), d=scDecor((i===S.scene?S.dg:sc.dg)&&(i===S.scene?S.dg:sc.dg).tbl), isPlay=play&&i===S.scene, isAtl=ATL.on&&i===ATL.i;
    const nM=(sc.tokens||[]).filter(t=>t.type==='mob'||t.type==='npc').length;
    let h=`<div class="scr${isPlay?' play':''}${isAtl?' atl':''}" data-i="${i}"><div class="scr-row"><span class="scr-th"${d&&d.img?` style="background-image:url('${String(d.img).replace(/'/g,'%27')}')"`:''}><i>${i+1}</i></span><span class="scr-t"><b>${esc(sc.title||'Sans titre')}</b><small>${St.length} étape${St.length>1?'s':''}${nM?` · ${nM} personnage${nM>1?'s':''}`:''}${isAtl?' · en atelier':isPlay?' · en jeu':''}</small></span>
      <button type="button" class="scbt${isAtl?' on':''}" data-atl aria-label="Préparer dans l'atelier">${IB('chantier',1.6)}</button>${ATL.on?'':`<button type="button" class="scbt${isPlay?' on':''}" data-play aria-label="Lancer la scène">${IB('play',1.8)}</button>`}</div>`;
    if(isPlay){ const c=S.scStep||0, R=S.tokens.filter(t=>scElem(t)&&t.hidden);
      h+=`<div class="scr-play">${sc.content?`<div class="scr-c">${esc(sc.content)}</div>`:''}
        <div class="scr-st">${St.map((s,k)=>`<button type="button" class="scr-s${k<c?' done':k===c?' cur':''}" data-step="${k}"><i>${k<c?IB('check',2.2):k+1}</i><span>${esc(s.name||'Étape '+(k+1))}</span></button>`).join('')}</div>
        ${c<St.length-1?`<button type="button" class="btn scr-next" data-next>${IB('next',1.8)}Étape suivante : ${esc(St[c+1].name||'Étape '+(c+2))}</button>`:''}
        <div class="scr-rs"><div class="cap">En réserve <small>${R.length}</small></div>${R.length?R.map(t=>`<div class="scjrow hid"><span class="f">${scPic(t)}</span><b>${esc(t.name||'Objet')}</b>${scRang(t)}<button type="button" class="scje" data-jeye="${esc(t.id)}" aria-label="Montrer aux joueurs">${IB('eyeoff',1.8)}</button></div>`).join(''):'<p class="atl-e">Tout est déjà visible.</p>'}</div></div>`; }
    return h+'</div>'; }).join('')
    :`<div class="empty">Aucune scène.<br>Créez une scène avec le bouton +, préparez-la dans l'atelier, puis lancez-la avec Play.</div>`;
  box.querySelectorAll('[data-atl]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); const i=+b.closest('.scr').dataset.i; if(ATL.on&&ATL.i===i) return; atlOpen(i); });
  box.querySelectorAll('[data-play]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); scPlay(+b.closest('.scr').dataset.i); });
  box.querySelectorAll('.scr-row').forEach(r=>r.onclick=e=>{ if(e.target.closest('button')) return; const i=+r.closest('.scr').dataset.i; if(ATL.on){ if(ATL.i!==i) atlOpen(i); } });
  box.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>stepGo(+b.dataset.step));
  box.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>stepGo((S.scStep||0)+1));
  box.querySelectorAll('[data-jeye]').forEach(b=>b.onclick=()=>scEye(b.dataset.jeye));
  if($('sc-up')){ $('sc-up').disabled=S.scene<=0; $('sc-down').disabled=S.scene<0||S.scene>=S.scenes.length-1; }
  renderSceneNav();
}
setInterval(()=>{ if(isPlayer||ATL.on) return; const d=$('scenario'); if(!d||!d.classList.contains('open')) return;
  const sig=S.scenes.length+'|'+S.scene+'|'+S.scPlay+'|'+S.scStep+'|'+S.tokens.map(t=>t.id+(t.hidden?'h':'')).join(','); if(sig===renderScenes.sig) return; renderScenes.sig=sig; renderScenes(); },1200);
function renderSceneNav(){ const sc=S.scenes[S.scene], b=$('sc-title');
  const pl=typeof scPlaying==='function'&&scPlaying(), St=pl?scSteps(sc):[], c=S.scStep||0; b.textContent=pl?`${S.scene+1} · ${St[c]&&St[c].name||'Étape '+(c+1)}`:S.scene+1; $('sc-num').hidden=!pl; document.documentElement.classList.toggle('scplay',pl); $('sc-num').title=sc?(sc.title||`Scène ${S.scene+1}`)+` — ${S.scene+1} / ${S.scenes.length}`:'Aucune scène'; b.classList.toggle('none',!sc);
  $('sc-prev').disabled=S.scene<=0&&!(pl&&c>0); $('sc-next').disabled=(S.scene<0||S.scene>=S.scenes.length-1)&&!(pl&&c<St.length-1); }
function exportScenario(){
  if(!S.scenes.length){ toast('Le scénario est vide',true); return; } snapshot();
  const e=s=>esc(s).replace(/\n/g,'<br>');
  const html=`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Scénario — Aldebaran</title>
  <link rel="stylesheet" href="${new URL('res/lib/fonts.css',location.href).href}"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@300;400&family=Quicksand:wght@500;700&display=swap"><style>@font-face{font-family:"Josefin Sans";src:url(data:font/woff;base64,d09GRk9UVE8AAARkAAkAAAAABKQAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAABDRkYgAAACEAAAAkgAAAJx9SFLCE9TLzIAAAFAAAAANQAAAGBFmGTCY21hcAAAAdAAAAAzAAAAPEFv395oZWFkAAAA4AAAADYAAAA2MO+XgGhoZWEAAAEYAAAAHwAAACQHBQLFaG10eAAABFgAAAAMAAAADAafADxtYXhwAAABOAAAAAYAAAAGAANQAG5hbWUAAAF4AAAAVQAAAGaRmJ//cG9zdAAAAgQAAAAMAAAAIAADAAAAAQAAAAEAAE4jp/RfDzz1AAMD6AAAAADnLKn0AAAAAOcsqfQAPP9WA0MDYgAAAAMAAgAAAAAAAHicY2BkYGBu+c/GwMBcz2DDYMPszMDIgAqYAUuBAtIAAABQAAADAAB4nGNgZjJlnMDAysDCQBgwMjAwMME49vb29gwMDAoK+5lb/rMxMDC3MPxCU6/AwAAA1KEGAAAAAHicLca7CcAgAADR0wjBJoSMkCEygCPoBBZiowh+CrcPhrziOEDxIFgE+usi2dFsCKURXJz/Sw5u41svzc1sQxzJVwyeRqfQcEwylkBkkPDUF6SBDb4AAAB4nCXKOw0AIRQAsPLJKUAAIz4QjhRySh4JTF2KjIKmSNdq4FMlWe8rgmf8e96FA54TCWgAeJxjYGbACwAAfQAEeJxFyslrE2EYgPGZ2G9mEKxrLxNJ8OLBizcR0QreelFR0EOLdsGF1iK1tjFtmmT2mfd9M5NvJmbSWiUFC5VC1S64oSgG9aCoJw+Cf4Fn0xoPUi/ynB74iUJbQhBFceuJvtGb10fPZoc3b8/63sT7VufGt41f7ON23GC7vu4UEqIo7+j/x/5jQRBE0RG2JARRaBPkxL51t735uv337vU3rc6OaxKtsjl6taLSCq5SRbnbZHJIrEKxH21W5gEvR5Ff9n0e+7zE/SpVlVKMDyBiXs2t2FU31GoWtwM9NH3TLwRGSXFMIiutEWvtl450ESAchePproa8OA+YRBwfSXfLp4gNduONZM+KRHV8To+Uh/RuSaUl/EDLyjK9XVBpAV/SotJotsn0gz2lx4hzCPOpFxIMsHE439cH/YYKU6yV8CSEy71p6MWLuqoDGYif4HuyeVAqU0gBKRFVA+5Xy/HtsOLzcsUPg2l/Dmah6s44kV0rzhQinet+LlAMOkNsaIQgCXUpxjpNp+43mVwDdgcq3oxzz6lr01poxxo3a/n4VpgNCkHOn1RKGvZ4OvOm0PNMt2BOmEU9l8/ltaJh2DlLcaEEjIB73J01anqcVyKDm7zINd8OikqUCUaGVQ3GPD3lZqyMNeVajuE5tmHpplHIF4oT+qSmORkra4+7o6DkAA6zCwCXEIdwMPkn0zzWMbUmlZrb8Bl9UWgNn9RUirHRaODneZVe/ESwmYvn4GSqdQBaA96hVAGuDKmn5avEsmNoJNv/AnyDG6QB9AAAASwAAAN/ADw=) format("woff");unicode-range:U+20BF;font-weight:100 900;font-style:normal}@font-face{font-family:"Quicksand";src:url(data:font/woff;base64,d09GRk9UVE8AAARkAAkAAAAABKQAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAABDRkYgAAACEAAAAkgAAAJx9SFLCE9TLzIAAAFAAAAANQAAAGBFmGTCY21hcAAAAdAAAAAzAAAAPEFv395oZWFkAAAA4AAAADYAAAA2MO+XgGhoZWEAAAEYAAAAHwAAACQHBQLFaG10eAAABFgAAAAMAAAADAafADxtYXhwAAABOAAAAAYAAAAGAANQAG5hbWUAAAF4AAAAVQAAAGaRmJ//cG9zdAAAAgQAAAAMAAAAIAADAAAAAQAAAAEAAE4jp/RfDzz1AAMD6AAAAADnLKn0AAAAAOcsqfQAPP9WA0MDYgAAAAMAAgAAAAAAAHicY2BkYGBu+c/GwMBcz2DDYMPszMDIgAqYAUuBAtIAAABQAAADAAB4nGNgZjJlnMDAysDCQBgwMjAwMME49vb29gwMDAoK+5lb/rMxMDC3MPxCU6/AwAAA1KEGAAAAAHicLca7CcAgAADR0wjBJoSMkCEygCPoBBZiowh+CrcPhrziOEDxIFgE+usi2dFsCKURXJz/Sw5u41svzc1sQxzJVwyeRqfQcEwylkBkkPDUF6SBDb4AAAB4nCXKOw0AIRQAsPLJKUAAIz4QjhRySh4JTF2KjIKmSNdq4FMlWe8rgmf8e96FA54TCWgAeJxjYGbACwAAfQAEeJxFyslrE2EYgPGZ2G9mEKxrLxNJ8OLBizcR0QreelFR0EOLdsGF1iK1tjFtmmT2mfd9M5NvJmbSWiUFC5VC1S64oSgG9aCoJw+Cf4Fn0xoPUi/ynB74iUJbQhBFceuJvtGb10fPZoc3b8/63sT7VufGt41f7ON23GC7vu4UEqIo7+j/x/5jQRBE0RG2JARRaBPkxL51t735uv337vU3rc6OaxKtsjl6taLSCq5SRbnbZHJIrEKxH21W5gEvR5Ff9n0e+7zE/SpVlVKMDyBiXs2t2FU31GoWtwM9NH3TLwRGSXFMIiutEWvtl450ESAchePproa8OA+YRBwfSXfLp4gNduONZM+KRHV8To+Uh/RuSaUl/EDLyjK9XVBpAV/SotJotsn0gz2lx4hzCPOpFxIMsHE439cH/YYKU6yV8CSEy71p6MWLuqoDGYif4HuyeVAqU0gBKRFVA+5Xy/HtsOLzcsUPg2l/Dmah6s44kV0rzhQinet+LlAMOkNsaIQgCXUpxjpNp+43mVwDdgcq3oxzz6lr01poxxo3a/n4VpgNCkHOn1RKGvZ4OvOm0PNMt2BOmEU9l8/ltaJh2DlLcaEEjIB73J01anqcVyKDm7zINd8OikqUCUaGVQ3GPD3lZqyMNeVajuE5tmHpplHIF4oT+qSmORkra4+7o6DkAA6zCwCXEIdwMPkn0zzWMbUmlZrb8Bl9UWgNn9RUirHRaODneZVe/ESwmYvn4GSqdQBaA96hVAGuDKmn5avEsmNoJNv/AnyDG6QB9AAAASwAAAN/ADw=) format("woff");unicode-range:U+20BF;font-weight:100 900;font-style:normal}@font-face{font-family:"Bastos";src:url(data:font/woff;base64,d09GRk9UVE8AAARkAAkAAAAABKQAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAABDRkYgAAACEAAAAkgAAAJx9SFLCE9TLzIAAAFAAAAANQAAAGBFmGTCY21hcAAAAdAAAAAzAAAAPEFv395oZWFkAAAA4AAAADYAAAA2MO+XgGhoZWEAAAEYAAAAHwAAACQHBQLFaG10eAAABFgAAAAMAAAADAafADxtYXhwAAABOAAAAAYAAAAGAANQAG5hbWUAAAF4AAAAVQAAAGaRmJ//cG9zdAAAAgQAAAAMAAAAIAADAAAAAQAAAAEAAE4jp/RfDzz1AAMD6AAAAADnLKn0AAAAAOcsqfQAPP9WA0MDYgAAAAMAAgAAAAAAAHicY2BkYGBu+c/GwMBcz2DDYMPszMDIgAqYAUuBAtIAAABQAAADAAB4nGNgZjJlnMDAysDCQBgwMjAwMME49vb29gwMDAoK+5lb/rMxMDC3MPxCU6/AwAAA1KEGAAAAAHicLca7CcAgAADR0wjBJoSMkCEygCPoBBZiowh+CrcPhrziOEDxIFgE+usi2dFsCKURXJz/Sw5u41svzc1sQxzJVwyeRqfQcEwylkBkkPDUF6SBDb4AAAB4nCXKOw0AIRQAsPLJKUAAIz4QjhRySh4JTF2KjIKmSNdq4FMlWe8rgmf8e96FA54TCWgAeJxjYGbACwAAfQAEeJxFyslrE2EYgPGZ2G9mEKxrLxNJ8OLBizcR0QreelFR0EOLdsGF1iK1tjFtmmT2mfd9M5NvJmbSWiUFC5VC1S64oSgG9aCoJw+Cf4Fn0xoPUi/ynB74iUJbQhBFceuJvtGb10fPZoc3b8/63sT7VufGt41f7ON23GC7vu4UEqIo7+j/x/5jQRBE0RG2JARRaBPkxL51t735uv337vU3rc6OaxKtsjl6taLSCq5SRbnbZHJIrEKxH21W5gEvR5Ff9n0e+7zE/SpVlVKMDyBiXs2t2FU31GoWtwM9NH3TLwRGSXFMIiutEWvtl450ESAchePproa8OA+YRBwfSXfLp4gNduONZM+KRHV8To+Uh/RuSaUl/EDLyjK9XVBpAV/SotJotsn0gz2lx4hzCPOpFxIMsHE439cH/YYKU6yV8CSEy71p6MWLuqoDGYif4HuyeVAqU0gBKRFVA+5Xy/HtsOLzcsUPg2l/Dmah6s44kV0rzhQinet+LlAMOkNsaIQgCXUpxjpNp+43mVwDdgcq3oxzz6lr01poxxo3a/n4VpgNCkHOn1RKGvZ4OvOm0PNMt2BOmEU9l8/ltaJh2DlLcaEEjIB73J01anqcVyKDm7zINd8OikqUCUaGVQ3GPD3lZqyMNeVajuE5tmHpplHIF4oT+qSmORkra4+7o6DkAA6zCwCXEIdwMPkn0zzWMbUmlZrb8Bl9UWgNn9RUirHRaODneZVe/ESwmYvn4GSqdQBaA96hVAGuDKmn5avEsmNoJNv/AnyDG6QB9AAAASwAAAN/ADw=) format("woff");unicode-range:U+20BF;font-weight:100 900;font-style:normal}</style>
  <style>@page{size:A4;margin:16mm}body{font-family:Bastos,Quicksand,sans-serif;color:#2f3340;max-width:760px;margin:0 auto;padding:10px;font-size:11pt;line-height:1.55}
  .br{font-family:Bastos,'Josefin Sans',sans-serif;letter-spacing:.4em;font-size:9pt;color:#8d92a2}.br i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#e3262b;margin-right:8px}
  h1{font-family:Bastos,'Josefin Sans',sans-serif;font-weight:300;letter-spacing:.2em;text-transform:uppercase;font-size:24pt;margin:4px 0 14px;border-bottom:1px solid #2f3340;padding-bottom:8px}
  .sc{break-inside:avoid;margin:0 0 18px;padding-left:14px;border-left:3px solid #b5a1e1}
  h2{font-family:Bastos,'Josefin Sans',sans-serif;font-weight:400;letter-spacing:.14em;text-transform:uppercase;font-size:14pt;margin:0 0 6px}h2 small{color:#7556c2;margin-right:10px}
  .m{font-size:8.5pt;color:#8d92a2;letter-spacing:.06em;text-transform:uppercase;margin-top:6px}</style></head><body>
  <div class="br"><i></i>ALDEBARAN</div><h1>Scénario</h1>${S.scenes.map((sc,i)=>{ const k=sceneCounts(sc,false);
    return `<div class="sc"><h2><small>${i+1}</small>${esc(sc.title||'Sans titre')}</h2><div>${e(sc.content||'') || '<i style="color:#8d92a2">Pas de description.</i>'}</div><div class="m">${sc.light===false?'Nuit':'Jour'}${sc.bg?' · fond de carte':''} · ${k.m} monstre${k.m>1?'s':''} · ${k.p} décor${k.p>1?'s':''} &amp; lumière${k.p>1?'s':''}</div></div>`; }).join('')}</body></html>`;
  const w=window.open('','_blank'); if(!w){ toast('Fenêtre bloquée par le navigateur',true); return; }
  w.document.open(); w.document.write(html); w.document.close(); setTimeout(()=>w.print(),600);
}

/* =========================================================
   Butin
   ========================================================= */
function renderProf(){ $('prof').innerHTML=PROF.map(([n,c],i)=>`<button type="button" style="--pc:${c}" data-p="${i}" class="${S.profusion===i?'on':''}">${n}</button>`).join('');
  $('prof').querySelectorAll('button').forEach(b=>b.onclick=()=>{ S.profusion=+b.dataset.p; renderProf(); markDirty(); }); }
function genLoot(){ const prof=S.profusion, rows=[];
  for(let i=1;i<=10;i++){ let sel=LOOT[0]; if(Math.random()*100<10+i*8+prof*15){ const pool=LOOT.filter(l=>l.t>=Math.max(1,Math.floor(i/3))&&l.t<=Math.min(10,Math.ceil(i/2+prof+1))); if(pool.length) sel=pool[Math.floor(Math.random()*pool.length)]; } rows.push(sel); }
  /* un objet d'item : une arme du catalogue de la même rareté (couleurs du catalogue), à glisser sur la table */
  const W=invAll().filter(x=>rarOf(x.data,x.g,x.name)!=null), pick=r=>{ const P=W.filter(x=>rarOf(x.data,x.g,x.name)===r); return P.length?P[Math.floor(Math.random()*P.length)]:null; };
  const cash=l=>{ const base=+String(l.n).replace(/\D/g,'')||50, n=Math.max(10,Math.round(base*(.8+Math.random()*.4)/10)*10), M=objItem({name:`${n.toLocaleString('fr-FR')} ₿`,bastos:n,weight:0,itemType:'misc'},'misc','mj'); M.ico='coins'; M.note=''; delete M.src; return M; };   /* bastos : un montant précis autour de la valeur annoncée, ramassable */
  const its=rows.map(l=>l.r!=null?pick(l.r):l.b?cash(l):null);
  $('lt-out').innerHTML=rows.map((l,i)=>`<div class="lt ${l.t?'':'none'}${its[i]?' lt-it':''}" style="--lc:${l.c};animation-delay:${i*40}ms"${its[i]?` data-li="${i}" title="Glisser sur la table, ou cliquer pour le poser au centre"`:''}><i>${i+1}</i><u></u><b>${l.b?l.n.replace('Bastos ','')+' ₿':l.n}${l.b?'<small>Bastos</small>':''}${its[i]&&!l.b?`<small class="lt-n">${esc(its[i].name)}</small>`:''}${its[i]&&l.b?`<small class="lt-n lt-cash">${esc(its[i].name)} exactement</small>`:''}</b></div>`).join('');
  $('lt-out').insertAdjacentHTML('beforeend',`<button class="btn" type="button" id="lt-drop" disabled>${IB('down',1.8)}Lâcher sur la table</button>`);
  const sel=new Set(), btn=$('lt-drop'), upd=()=>{ btn.disabled=!sel.size; btn.lastChild.textContent=sel.size?`Lâcher sur la table (${sel.size})`:'Lâcher sur la table'; };
  $('lt-out').querySelectorAll('[data-li]').forEach(r=>{ const i=+r.dataset.li, M=its[i];
    r.insertAdjacentHTML('beforeend','<span class="lt-ck" aria-hidden="true"></span>'); r.setAttribute('role','checkbox'); r.setAttribute('aria-checked','false'); r.title='Cocher pour lâcher sur la table · glisser pour le poser à un endroit précis';
    const tog=()=>{ if(sel.has(i)) sel.delete(i); else sel.add(i); r.classList.toggle('on',sel.has(i)); r.setAttribute('aria-checked',sel.has(i)); upd(); };
    dragOut(r,()=>faceHTML(M),(x,y)=>{ const t=itemProfile(M); t.x=Math.round(x); t.y=Math.round(y); addToken(t); },tog); });
  btn.onclick=()=>{ const ids=[]; [...sel].forEach(i=>{ const t=itemProfile(its[i]); t.hx=+((Math.random()-.5)*.6).toFixed(3); t.hy=+((Math.random()-.5)*.45).toFixed(3); const k=addToken(t); ids.push(k.id); const r=$('lt-out').querySelector(`[data-li="${i}"]`); if(r){ r.classList.remove('on'); r.classList.add('dropped'); r.setAttribute('aria-checked','false'); } });   /* lâchés : décochés */
    const n=sel.size; sel.clear(); upd(); markDirty(); sync();
    if(typeof hubRender==='function'&&hubNow()){ hubRender(true); const el=board.querySelector('.hubt'); if(el) ids.forEach((id,k)=>setTimeout(()=>hubFall(el,id),k*140)); }
    toast(n>1?`${n} objets lâchés sur la table`:'Objet lâché sur la table'); }; }

/* =========================================================
   Sabliers
   ========================================================= */
let timers=[];
function timerDialog(){
  openDialog(`<h3>Sablier</h3><div class="field"><label class="cap" for="tm-l">Libellé</label><input class="line-in" id="tm-l" placeholder="Renforts, effondrement…" style="font-weight:700;font-size:15px"></div>
    <div class="rl-row"><div class="rl-f"><span class="cap">Minutes</span><div class="stepper"><button type="button" data-step="tm-m" data-d="-1">−</button><input id="tm-m" inputmode="numeric" value="5"><button type="button" data-step="tm-m" data-d="1">+</button></div></div></div>
    ${PL.size?`<span class="cap" style="display:block;margin-top:10px">Prévenir à la fin</span><div class="tm-pl">${[...PL.values()].map(P=>{ const img=P.sheet&&P.sheet.img, ini=esc((P.name||'?').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase()); return `<button type="button" class="tm-p" data-pid="${esc(P.pid)}" aria-pressed="false" title="${esc(P.name)}"><span class="pt-tok">${img?`<img src="${img}" alt="">`:`<span class="ini">${ini}</span>`}</span><span>${esc(P.name)}</span></button>`; }).join('')}</div>`:''}
    <div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn" type="button" id="tm-go">${IB('hourglass')}Démarrer</button></div>`,'var(--gold)');
  bindSteppers($('dlg-body'));
  $('dlg-body').querySelectorAll('.tm-p').forEach(b=>b.onclick=()=>{ const on=b.getAttribute('aria-pressed')!=='true'; b.setAttribute('aria-pressed',on); });
  $('tm-go').onclick=()=>{ const m=Math.max(.1,parseFloat($('tm-m').value)||5); timers.push({id:nid(),label:$('tm-l').value.trim()||'Sablier',total:m*60000,rem:m*60000,paused:false,pids:[...$('dlg-body').querySelectorAll('.tm-p[aria-pressed="true"]')].map(b=>b.dataset.pid)}); { const T=timers[timers.length-1], who=(T.pids||[]).map(pid=>(PL.get(pid)||{}).name).filter(Boolean); chronoAdd('MJ','',`⏳ sablier « ${T.label} » lancé · ${m} min${who.length?' → '+who.join(', '):''}`); } dlg.close(); renderTimers(); };
}
function fmt(ms){ const s=Math.ceil(ms/1000); return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`; }
function renderTimers(){ $('timers').innerHTML=(timers.length?'':'<span class="tim-empty">Sabliers</span>')+timers.map(t=>`<div class="timer ${t.rem<=0?'done':''} ${t.paused?'paused':''}" data-id="${t.id}"><div class="r1"><span title="${esc(t.label)}${(t.pids||[]).length?' → '+t.pids.map(p=>(PL.get(p)||{}).name||'?').join(', '):''}">${(t.pids||[]).length?`<i class="tm-n">${t.pids.length}</i>`:''}${t.tid&&tok(t.tid)&&tok(t.tid).name!==t.label?esc(tok(t.tid).name)+' · ':''}${esc(t.label)}</span><b>${fmt(t.rem)}</b>
  <button class="tb" type="button" data-tp title="${t.paused?'Reprendre':'Pause'}">${IB(t.paused?'play':'pause',2)}</button><button class="tb" type="button" data-tx title="Supprimer">${IB('x',2)}</button></div><div class="bar"><i style="width:${t.rem/t.total*100}%"></i></div></div>`).join(''); }
setInterval(()=>{ let ch=false; timers.forEach(t=>{ if(t.paused||t.rem<=0) return; t.rem-=1000; ch=true; if(t.rem<=0){ t.rem=0; toast(`Temps écoulé : ${t.label}`,true); chronoAdd('MJ','',`⌛ sablier « ${t.label} » écoulé`); (t.pids||[]).forEach(pid=>netTo(pid,{t:'sys',text:`⏳ ${t.label}`,priv:1,vib:1})); } });
  if(ch) timers.forEach(t=>{ const el=document.querySelector(`.timer[data-id="${t.id}"]`); if(!el) return; el.querySelector('b').textContent=fmt(t.rem); el.querySelector('.bar i').style.width=(t.rem/t.total*100)+'%'; el.classList.toggle('done',t.rem<=0); }); },1000);
$('timers').onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const id=b.closest('.timer').dataset.id, t=timers.find(x=>x.id===id);
  if(b.hasAttribute('data-tx')){ if(t&&t.rem>0) chronoAdd('MJ','',`✖️ sablier « ${t.label} » annulé`); timers=timers.filter(x=>x.id!==id); } else if(t&&t.rem>0){ t.paused=!t.paused; const r=Math.ceil(t.rem/1000), mm=`${Math.floor(r/60)}:${String(r%60).padStart(2,'0')}`; chronoAdd('MJ','',`${t.paused?'⏸️':'▶️'} sablier « ${t.label} » ${t.paused?'en pause':'relancé'} (reste ${mm})`); } renderTimers(); };

/* =========================================================
   Volets latéraux : un seul ouvert à la fois
   ========================================================= */
