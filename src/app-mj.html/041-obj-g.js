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
const objItem=(d,g,src,who)=>(g==='drug'&&(g='care'),{type:'prop',kind:'item',data:objClean(d),name:String(d.name||'Objet'),g,ico:'o_'+g,img:objImg(String(d.name||''))||d.photo||d.cover||null,s:1,note:objNote(d),src,who});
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
/* capacités d'arme : chaque nom connu (table de création d'armes) est suivi de son explication */
function itemTraits(eff){ const out=[]; if(!eff||typeof FG_CAP==='undefined') return out; const nk=x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'').replace(/(.)\1+/g,'$1');
  const G={}; Object.values(FG_CAP).forEach(c=>c.L.forEach(([n,e])=>{ G[nk(n)]=[n,e]; })); G.tazer=G.taser; const used=new Set(); let rest=[];
  String(eff).split(/\s*(?:\+|\/|,|\.\s|\n)\s*/).forEach(p=>{ const k=nk(p); const hit=G[k]||Object.keys(G).find(x=>x.length>3&&k.startsWith(x))&&G[Object.keys(G).find(x=>x.length>3&&k.startsWith(x))];
    if(hit&&!used.has(hit[0])){ used.add(hit[0]); out.push(hit); } else if(!hit&&p.trim()) rest.push(p.trim()); });
  out.rest=out.length?rest.join(' · '):''; return out; }
function itemSheetHTML(t){ const d=t.data||itemData(t), g=t.g||objGroup(d), r=rarOf(d,g,d.name), ph=t.img||d.photo||objImg(d.name), pr=priceOf(d,d.name);
  const W=d.itemType==='weapon'||+d.hands>0, row=(k,v)=>v===''||v==null?'':`<div class="isr"><span>${k}</span><b>${v}</b></div>`;
  const rows=[row('Catégorie',esc(OBJ_GL[g]||'Objet')+(d.sub?` · ${esc(d.sub)}`:'')),W?row('Mains',d.hands==2?'2 mains':'1 main'):'',d.stat?row('Statistique',esc(d.stat)):'',+d.diceBonus?row('Bonus de dés',`${+d.diceBonus>0?'+':''}${d.diceBonus} 🎲`):'',W||+d.successThreshold!==8?row('Seuil',`${d.successThreshold||8}+ 🏆`):'',
    d.weight!=null?row('Encombrement',`${d.weight} 📦`):'',+d.armorPoints?row('Protection',`${d.armorPoints} 💙`):'',d.bastosCost&&d.bastosCost!=='-'?row('Coût par tir',`${esc(d.bastosCost)} ₿`):'',
    d.loc?row('Emplacement',esc(d.loc)+(d.locN?` (${d.locN})`:'')):'',d.biotope?row('Biotope',esc(d.biotope)):'',pr?row('Prix',`${pr.toLocaleString('fr-FR')} ₿`):'',r!=null?row('Rareté',`<span style="color:${RARS[r][1]}">${RARS[r][0]}</span>`):'',d.dispo?row('Disponibilité',esc(d.dispo)):''].join('');
  const eff=d.specialAbility||d.ability||'', ds=(g==='book'||d.cat==='book')?'':(d.description||''), ex=itemTraits(eff);
  return `<div class="isheet">${ph?`<img class="isph" src="${esc(ph)}" alt="" draggable="false">`:`<div class="isic">${faceHTML(t,'sm')}</div>`}<h4${r!=null?` style="color:${RARS[r][1]}"`:''}>${esc(d.name||t.name||'Objet')}</h4>
    <div class="isrows">${rows}</div>${eff?`<div class="isb"><span class="cap">Effets & capacités</span>${ex.length?`<ul class="istr">${ex.map(([n,e])=>`<li><b>${esc(n)}</b> : ${esc(e)}</li>`).join('')}</ul>`:''}${ex.length&&ex.rest?`<p>${esc(ex.rest)}</p>`:ex.length?'':`<p>${esc(eff).replace(/\n/g,'<br>')}</p>`}</div>`:''}${ds?`<div class="isb"><span class="cap">Description</span><p>${esc(ds).replace(/\n/g,'<br>')}</p></div>`:''}</div>`; }
function renderItemPanel(){ const box=$('litem-body'); if(!box) return; jetRead=null;
  const back=()=>{ IP.edit=null; renderItemPanel(); }, onChange=()=>stampGhost();
  const top=t=>`<div class="jback"><button class="btn ghost" type="button" id="it-back">${IB('left')}Retour</button><b>${t}</b></div>`;
  const grouped=(L,row,sc,q)=>OBJ_G.map(([k,l])=>{ const g=L.filter(x=>(x.g||'misc')===k); return g.length?bgrp(sc,k,l,g.length,g.map(row).join(''),q):''; }).join('');
  $('litem').style.setProperty('--tc','var(--brown)');
  if(IP.edit){ const t=clone(IP.edit); box.innerHTML='<div id="it-main"></div>';
    propForm($('it-main'),t,{edit:IP.edit,pid:'ie',noIcons:1,top:top('Modifier'),onBack:back}); $('it-back').onclick=back; jetStamp(false); return; }
  const SECS=[['inv','Inventaire','chest'],['doc','Document et Bastos','scroll']]; if(IP.sec==='create') IP.sec='inv';   /* créer un objet : passe par la Forge */   /* le Commerçant se pose depuis la construction (Déco › Interactif) */ if(IP.sec==='board') IP.sec='inv';
  box.innerHTML=`<div class="jtabs" style="--n:${SECS.length}">${SECS.map(([k,l,ic])=>`<button type="button" class="wxb${IP.sec===k?' on':''}" data-is="${k}" style="--tc:var(--brown)" aria-pressed="${IP.sec===k}">${IB(ic,1.7)}<span>${l}</span></button>`).join('')}</div><div class="jbody" id="it-body"></div>`;
  box.querySelectorAll('[data-is]').forEach(b=>b.onclick=()=>{ IP.sec=IP.sec===b.dataset.is?null:b.dataset.is; IP.cfg=null; renderItemPanel(); });
  const body=$('it-body');
  if(IP.sec==='doc'){ const D=IP.doc=IP.doc||{title:'',content:'',att:null};   /* document : texte et/ou image (jpeg, png, webp) ou pdf, posé à plat sur la table, rangé dans les notes du joueur qui le prend */
    body.innerHTML=`<div class="dcbz"><div class="docf"><span class="cap">Document</span><input class="line-in" id="dc-t" placeholder="Titre du document" value="${esc(D.title)}"><textarea class="line-in" id="dc-c" rows="6" placeholder="Tapez votre texte ou faites glisser une pièce jointe">${esc(D.content)}</textarea>
      <div class="dc-att">${D.att?`<span class="dc-chip">${IB('scroll',1.7)}<b>${esc(D.att.name)}</b><button class="ib" type="button" id="dc-ax" title="Retirer la pièce jointe">${IB('x')}</button></span>`:`<button class="btn ghost" type="button" id="dc-a">${MN_CLIP} Joindre une image ou un PDF</button>`}<input type="file" id="dc-f" accept="image/jpeg,image/png,image/webp,application/pdf" hidden></div>
      <p class="meta" style="text-align:left;margin:4px 0">Sans poids : le joueur qui le prend le retrouve dans ses notes.</p>
      <button class="btn" type="button" id="dc-ok">${IB('scroll',1.7)} Poser sur la table</button></div>
      <div class="bzf-w"><span class="cap">Bastos</span>${TM_BZF}<p class="meta" style="text-align:left;margin:4px 0">Les bastos posés se ramassent sur la table.</p></div></div>`;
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
        if(e.target.closest('[data-hide]')){ t.hidden=!t.hidden; tokenEl(t); renderTracker();  markDirty(); sync(); draw(); return; }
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
    else itemMz(body); }
  jetStamp(stampWanted()); }
/* objets en mosaïque, comme le bestiaire : recherche + classement, une rangée de catégories, pastilles à gauche, fiche à droite, pose visible ou invisible */
function itemMz(body){ const ALL=invAll(), G=OBJ_G.filter(([k])=>ALL.some(x=>(x.g||'misc')===k));
  if(!G.some(([k])=>k===IP.mzCat)) IP.mzCat=G.length?G[0][0]:null;
  body.innerHTML=`<div class="mz imz"><div class="bsearch lv-bar"><input class="line-in" id="lv-q" placeholder="Rechercher un objet…" autocomplete="off" value="${esc(IP.mzQ||'')}"><span class="lv-sort" role="group" aria-label="Classer"><button type="button" data-sort="alpha" class="${IP.sort!=='rar'?'on':''}">A→Z</button><button type="button" data-sort="rar" class="${IP.sort==='rar'?'on':''}">Rareté</button></span></div>
    <div class="mz-cats">${G.map(([k,l])=>{ const n=ALL.filter(x=>(x.g||'misc')===k).length; return `<button type="button" class="mz-c${IP.mzCat===k?' on':''}" data-izc="${k}" aria-pressed="${IP.mzCat===k}" aria-label="${esc(l)} (${n})">${IB('o_'+k,1.6)}<small>${n}</small><span class="mz-n">${esc(l)}</span></button>`; }).join('')}</div>
    <div class="mz-main"><div class="mz-grid" id="iz-grid"></div><div class="mz-sum" id="iz-sum"></div></div></div>`;
  const grid=$('iz-grid'), sum=$('iz-sum'), rarv=x=>{ const r=rarOf(x.data,x.g,x.name); return r==null?-1:r; };
  const place=(M,x,y,hid)=>{ const t=itemProfile(M); t.x=0; t.y=0; if(hid) t.hidden=true; addToken(t); toast(`${t.name} ${hid?'posé invisible sur la table':'posé sur la table'}`); };
  const list=()=>{ const q=normTxt(IP.mzQ||''), L=ALL.filter(x=>q?normTxt(x.name).includes(q):(x.g||'misc')===IP.mzCat);
    if(IP.sort==='rar') L.sort((a,b)=>rarv(b)-rarv(a)||priceOf(b.data,b.name)-priceOf(a.data,a.name)||a.name.localeCompare(b.name,'fr')); return L; };
  const drawSum=()=>{ const M=ALL.find(x=>x.name===IP.mzSel); if(!M){ sum.innerHTML='<p class="mz-hint">Choisissez une pastille pour voir l\'objet.</p>'; return; }
    sum.innerHTML=`<div class="mz-sc"><div class="mz-isheet">${itemSheetHTML(itemProfile(M))}</div></div><div class="mz-act"><button type="button" class="btn mz-put" data-put="0">Poser sur la table${IB('eye')}</button><button type="button" class="btn ghost mz-put" data-put="1">Poser sur la table${IB('eyeoff')}</button><button type="button" class="btn ghost mz-dl" id="iz-dl" aria-label="Télécharger la fiche (PNG)">${IB('dlcard')}</button>${M.src==='mj'?`<button type="button" class="btn ghost" id="iz-del" aria-label="Retirer de l'inventaire">${IB('bin')}</button>`:''}</div>`;
    sum.querySelectorAll('[data-put]').forEach(b=>b.onclick=()=>place(M,null,null,b.dataset.put==='1'));
    if($('iz-dl')) $('iz-dl').onclick=()=>itemCardDownload(itemProfile(M));
    if($('iz-del')) $('iz-del').onclick=()=>{ S.items=S.items.filter(x=>x.name!==M.name); IP.mzSel=null; markDirty(); toast(`« ${M.name} » retiré de l'inventaire`); renderItemPanel(); }; };
  const drawGrid=()=>{ const L=list(); if(!L.some(x=>x.name===IP.mzSel)) IP.mzSel=L.length?L[0].name:null;
    grid.innerHTML=L.length?L.map(x=>{ const r=rarOf(x.data,x.g,x.name), c=r!=null?RARS[r][1]:'rgba(255,255,255,.3)'; return `<button type="button" class="mz-p itm${x.name===IP.mzSel?' on':''}" data-izk="${esc(x.name)}" aria-label="${esc(x.name)}" style="--rc:${c}"><span class="bface">${faceHTML(x)}</span><span class="mz-n" style="color:${r!=null?c:'#fff'}">${esc(x.name)}</span></button>`; }).join(''):'<p class="mz-hint">Aucun objet ne correspond.</p>';
    body.querySelectorAll('.mz-c').forEach(b=>b.classList.toggle('dim',!!IP.mzQ));
    grid.querySelectorAll('.mz-p').forEach(b=>{ const M=ALL.find(x=>x.name===b.dataset.izk);
      mzPick(b,()=>{ IP.mzSel=M.name; grid.querySelectorAll('.mz-p').forEach(y=>y.classList.toggle('on',y===b)); drawSum(); }); });
    drawSum(); };
  body.querySelectorAll('[data-izc]').forEach(b=>b.onclick=()=>{ IP.mzCat=b.dataset.izc; IP.mzQ=''; $('lv-q').value=''; body.querySelectorAll('[data-izc]').forEach(y=>{ y.classList.toggle('on',y===b); y.setAttribute('aria-pressed',y===b); }); IP.mzSel=null; drawGrid(); });
  body.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{ IP.sort=b.dataset.sort; body.querySelectorAll('[data-sort]').forEach(x=>x.classList.toggle('on',x===b)); drawGrid(); });
  $('lv-q').oninput=()=>{ IP.mzQ=$('lv-q').value; drawGrid(); }; drawGrid(); }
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
function loadScene(i){ const wasPlay=S.scPlay!=null&&S.scPlay===S.scene; if(S.scEdit!==i) S.scEdit=null; 
  const livePl=S.tokens.filter(t=>t.type==='player');   /* les aventuriers restent tels qu'ils sont (PV, place) */
  closeCard(); const keep=S.tokens.filter(t=>!t.scene&&(t.type==='player'||t.kind==='vehicle'));   /* MOBs, PNJ et objets appartiennent à la scène qu'on quitte */ S.tokens=keep; S.order=S.order.filter(id=>keep.some(t=>t.id===id)); S.scene=i; { const sc0=S.scenes[i], last=(S.chrono||[]).slice(-1)[0]; if((sc0)&&!(last&&last.sep&&last.sc===i)) chronoAdd('MJ','',`SCÈNE N°${i+1}${sc0.title?' · '+sc0.title:''}`,1); }
  const sc=S.scenes[i]; S.dg=sc&&sc.dg?clone(sc.dg):null; S.combat=sc&&sc.combat?clone(sc.combat):null; S.fight=sc&&sc.fight?clone(sc.fight):null;  S.hour=sc&&sc.hour!=null?sc.hour:undefined;
  if(sc){ S.bg=sc.bg||''; S.bgKind=sc.bgKind||''; S.bgW=sc.bgW||0; S.bgH=sc.bgH||0; S.bgNW=sc.bgNW||0; S.bgNH=sc.bgNH||0; S.bgScale=sc.bgScale||1; S.geo=sc.geo?{...sc.geo}:null; S.light=sc.light!==false; S.weather=sc.weather||''; S.seen=clone(sc.seen||{}); S.blood=clone(sc.blood||[]); S.fogAuto=sc.fogAuto; S.ground=sc.ground?{...sc.ground}:null; S.drawings=clone(sc.drawings||[]); S.tokens.push(...clone(sc.tokens||[])); S.order.push(...(sc.order||[]).filter(id=>tok(id))); }
  livePl.forEach(p=>{ const k=S.tokens.findIndex(t=>t.id===p.id); if(k>=0){ const o=S.tokens[k]; S.tokens[k]=Object.assign(clone(p),{x:o.x,y:o.y,scene:true}); } else if(!S.tokens.some(t=>t.type==='player'&&p.owner&&t.owner===p.owner)){ const c=clone(p); c.scene=true; S.tokens.push(c); if(!S.order.includes(c.id)) S.order.push(c.id); } });
  S.scPlay=wasPlay?i:null;
  if(typeof PL!=='undefined') S.tokens.forEach(t=>{ const P=t.owner&&t.kind!=='vehicle'&&PL.get(t.owner); if(P&&P.sheet) Object.assign(t,tokenData(P.sheet)); });
  S.turn=-1; renderAllBoard();  markDirty(); sync(); if(typeof renderPtabs==='function') renderPtabs();
  if((sc)) send({t:'scene',title:sc.title||`Scène ${i+1}`,idx:i+1});
}







/* ---------- SCÉNARIO : on PRÉPARE une scène dans l'atelier (bac à sable, les joueurs ne voient rien), on la JOUE en conduite, étape par étape ---------- */


if(typeof IC==='object'&&IC){
  IC.play=IC.play||'<path d="M8 5.2v13.6L18.6 12z"/>';
  IC.chantier='<path d="M12.4 8.2 17.2 2.9a1.5 1.5 0 0 1 2.2 2l-4.9 5.4"/><path d="M16.1 4.1l2.2 2"/><path d="M8.9 12.6 7 14.6l-2.4 5.6 5.4-2.8 1.2-1.3"/><path d="M7 14.6l3 2.8"/><path d="M10.4 10.2c1.4-1.4 3.6-1.5 5-.1l2.3 2.3c1.4 1.4 1.4 3.6 0 5l-1.3 1.3"/><path d="M9.5 11.6c.5-.9 1.5-1.2 2.4-.8l2.6 1.1c.9.4 1.1 1.6.4 2.3"/><path d="M9.2 13.7c.9.9 2.3 1.1 3.4.4"/><path d="M11 16.3c1.2 1.1 3 1.1 4.1 0"/><path d="M15.2 18.8l2.9-2.9 2.3 2.3-2.9 2.9z"/>';
  IC.chrono='<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.6M10 2.6h4M12 2.6V6M18.2 6.8l1.6-1.6"/>';
  IC.cloudsun='<path d="M9 2.6v1.6M3.2 8.4h1.6M4.9 4.3 6 5.4M13.2 4.3l-1.1 1.1"/><path d="M5.9 11.7A3.7 3.7 0 1 1 12.5 8"/><path d="M8.8 20.4h8.7a3.6 3.6 0 0 0 .3-7.2 5 5 0 0 0-9.5 1.4 2.9 2.9 0 0 0 .5 5.8z"/>';
  IC.check=IC.check||'<path d="m5 12.5 4.2 4.2L19 7"/>'; }








function tminRefresh(){ if(typeof TMIN!=='undefined'&&TMIN.sig){ for(const k in TMIN.sig) TMIN.sig[k]=null; if(typeof tminRender==='function') tminRender(); } }

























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


/* première ouverture : sans scène, on crée la table */
function coverPaint(){ if(isPlayer||S.scenes.length||coverPaint.busy) return; coverPaint.busy=1; setTimeout(()=>{ coverPaint.busy=0; if(!S.scenes.length) hubScene(); },0); }
