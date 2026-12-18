let catFilter='all', catQ='', catSort='alpha';
function catTypeOf(x){ return x.col==='cyb'?(CYB_TYPES[x.data.type]||CYB_TYPES.particularity):(ITEM_TYPES[typeKey(x.data)]||ITEM_TYPES.misc); }
function catMeta(x){ const d=x.data, m=[];
  if(d.stat) m.push(`${d.stat}${+d.diceBonus?` +${d.diceBonus}D`:''}`);
  if(x.col==='inv'&&isWeapon(d)) m.push(`seuil ${d.successThreshold||8}+`);
  if(x.col==='cyb'&&d.loc) m.push(d.loc+(d.locN?` (${d.locN} ${d.loc==='Bras'?(d.locN>1?'bras':'bras'):'jambes'})`:''));
  if(x.col==='cyb'&&+d.weight) m.push(`${d.weight} PC hors implant`);
  if(x.col==='inv'){ if(d.itemType==='armor') m.push(`${+d.armorPoints||0} PP`); if(+d.weight) m.push(`${d.itemType==='backpack'?'+':'−'}${d.weight} PC`); if(d.bastosCost&&d.bastosCost!=='-') m.push(`${d.bastosCost} ₿`); }
  return m; }
function catDialog(){
  const all=catAll(), has=new Set(all.map(catGroup)), groups=[['all','Tout'],...CAT_G.filter(([k])=>has.has(k))];
  if(catFilter!=='all'&&!has.has(catFilter)) catFilter='all';
  openDialog(`<h3>Catalogue</h3><p class="meta" style="text-align:left;margin:0">Objets de base d'ALDEBARAN (fixes) et tous ceux créés dans vos fiches. Un clic en ajoute un exemplaire ${ADD_T==='hold'?'dans la soute':'à l\'inventaire'}.</p>
    <div class="cat-bar"><input class="line-in" type="search" id="cat-q" placeholder="Rechercher…" value="${esc(catQ)}"><span class="cat-sort" role="group" aria-label="Classer"><button type="button" data-cs="alpha" class="${catSort!=='rar'?'on':''}" title="Classer par ordre alphabétique">A→Z</button><button type="button" data-cs="rar" class="${catSort==='rar'?'on':''}" title="Classer par rareté (Unique en tête)">Rareté</button></span></div>
    <div class="cat-f">${groups.map(([k,l])=>`<button type="button" data-cf="${k}" class="${catFilter===k?'on':''}" title="${l}" aria-label="${l}" style="--fc:${CAT_GI[k][1]}">${svgI(CAT_GI[k][0])}</button>`).join('')}</div>
    <div class="cat-list" id="cat-list"></div>
    <div class="actions"><button class="btn ghost" type="button" data-close>Fermer</button></div>`);
  const ord=x=>{ const i=BASE_CAT.findIndex(b=>b.cid===x.cid); return i<0?1e6:i; };
  const row=x=>{ const T=catTypeOf(x), ds=x.data.specialAbility||x.data.ability||'';
    return `<div class="cat-it" data-cid="${x.cid}"><button type="button" class="cat-add" data-catadd="${x.cid}" title="Ajouter à l'inventaire">${objPh(x.data)?`<img class="cat-ph" src="${esc(objPh(x.data))}" alt="" draggable="false">`:svgI(T.ico,T.col)}<span class="t"><b${rarSty(x.data)}>${esc(x.data.name||'Sans nom')}</b><i>${T.label}${catMeta(x).map(m=>' · '+esc(m)).join('')}</i>${ds?`<em>${esc(ds)}</em>`:''}</span></button>${x.base?'':`<button type="button" class="cat-del" data-catdel="${x.cid}" title="Retirer du catalogue">×</button>`}</div>`; };
  const draw=()=>{ const q=catQ.trim().toLowerCase();
    const L=catAll().filter(x=>catFilter==='all'||catGroup(x)===catFilter)
      .filter(x=>!q||[x.data.name,x.data.specialAbility,x.data.ability].join(' ').toLowerCase().includes(q))
      .sort((a,b)=>{ const an=(a.data.name||''), bn=(b.data.name||''); if(catSort==='rar'){ const r=x=>{ const v=rarIt(x.data); return v==null?-1:v; }; return r(b)-r(a)||an.localeCompare(bn,'fr'); } return an.localeCompare(bn,'fr'); });
    let h='';
    CAT_G.forEach(([k,l])=>{ const G=L.filter(x=>catGroup(x)===k); if(!G.length) return;
      h+=`<div class="cat-h" style="--fc:${CAT_GI[k][1]}">${l}</div>`;
      G.forEach(x=>{ h+=row(x); }); });
    $('cat-list').innerHTML=h||`<p class="meta">Aucun objet ne correspond.</p>`; };
  draw();
  $('cat-q').oninput=e=>{ catQ=e.target.value; draw(); };
  document.querySelectorAll('[data-cs]').forEach(b=>b.onclick=()=>{ catSort=b.dataset.cs; document.querySelectorAll('[data-cs]').forEach(x=>x.classList.toggle('on',x===b)); draw(); });
  $('dlg-body').querySelectorAll('[data-cf]').forEach(b=>b.onclick=()=>{ catFilter=b.dataset.cf; $('dlg-body').querySelectorAll('[data-cf]').forEach(o=>o.classList.toggle('on',o===b)); draw(); });
  $('cat-list').onclick=e=>{
    const del=e.target.closest('[data-catdel]');
    if(del){ if(!del.classList.contains('sure')){ del.classList.add('sure'); del.textContent='Retirer ?'; setTimeout(()=>{ if(del.isConnected){ del.classList.remove('sure'); del.textContent='×'; } },2500); return; }
      const cid=del.dataset.catdel; if(BASE_BY[cid]) return; const x=CAT.find(y=>y.cid===cid);
      if(x){ x.del=true; x.at=Date.now(); x.data={name:x.data.name}; catDirty(); dirty=true; updateSaveState(); } draw(); return; }
    const add=e.target.closest('[data-catadd]'); if(!add) return; const x=catAll().find(y=>y.cid===add.dataset.catadd); if(!x) return;
    const it=Object.assign(JSON.parse(JSON.stringify(x.data)),{id:Date.now(),cid:x.cid});
    if(ADD_T==='hold'){ if(x.col==='cyb') it._col='cyb'; toHold(it); return; }
    if(it.cat==='book'||x.g==='book'){ if(bookNote(it)){ dlg.close(); markDirty(); toast(`${it.name||'Livre'} rangé dans vos notes`); } return; }
    if(x.col==='cyb'){ it.bodyPart=''; C.cybernetics.unshift(it); } else { it.zone=''; it.equipped=false; C.inventory.unshift(it); }
    dlg.close(); renderCards(); renderDerived(); markDirty(); toast(`${it.name||'Objet'} ajouté`);
    const r=document.querySelector(`.row[data-id="${it.id}"]`); if(r){ r.scrollIntoView({block:'nearest',behavior:'smooth'}); r.animate([{background:'rgba(201,166,70,.25)'},{background:'transparent'}],{duration:1400}); } };
  if(matchMedia('(hover:hover) and (pointer:fine)').matches) setTimeout(()=>$('cat-q').focus(),30);   // pas de clavier qui surgit sur mobile
}
$('b-bastos').onclick=()=>{
  openDialog(`<h3>Bastos</h3><p>Solde actuel : <b>${(+C.bastos||0).toLocaleString('fr-FR')} ₿</b></p>
    <input class="line-in name-in" type="number" min="0" id="bastos-amt" placeholder="Montant" style="font-size:24px">
    <div class="actions bst4"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn danger" type="button" id="bastos-drop">Drop</button><button class="btn" type="button" id="bastos-plus">Add</button><button class="btn gold" type="button" id="bastos-save">Bank</button></div>`);
  dlg.classList.add('dtop');
  const amt=()=>parseInt($('bastos-amt').value)||0;
  $('bastos-plus').onclick=()=>{ const v=amt(); if(!v){ dlg.close(); return; } C.bastos=(+C.bastos||0)+v; renderDerived(); markDirty(); dlg.close(); };
  $('bastos-drop').onclick=()=>{ const v=amt(); if(!v){ $('bastos-amt').focus(); return; } if(v>(+C.bastos||0)){ toast('Solde insuffisant.'); return; }
    if(typeof netDropBastos!=='function'||!netDropBastos(v)){ toast('Rejoins une table pour lâcher des Bastos.'); return; }
    C.bastos=(+C.bastos||0)-v; renderDerived(); markDirty(); dlg.close(); toast(`${v.toLocaleString('fr-FR')} ₿ posés sur la table`); };
  $('bastos-save').onclick=()=>{ const v=amt(); if(!v){ $('bastos-amt').focus(); return; } if(v>(+C.bastos||0)){ toast('Solde insuffisant.'); return; }
    C.bastos=(+C.bastos||0)-v; C.bankBastos=(+C.bankBastos||0)+v; renderDerived(); markDirty(); dlg.close(); toast(`${v.toLocaleString('fr-FR')} ₿ épargnés`); }; setTimeout(()=>$('bastos-amt').focus(),30);
};
/* Volets latéraux : un seul ouvert à la fois */
const DRAWERS=['invpanel','spelldrw','roller','journal','engin','bank','mapdrw','tabledrw','homedrw'];
/* écran de base : la table en ligne (si elle est ouverte) ou le Vitruve. Un outil s'ouvre par-dessus sans refermer la table ;
   le refermer ramène à l'écran de base. L'onglet Table, avec un outil ouvert, referme l'outil et laisse la table. */
const tableBase=()=>{ const L=$('tb-live'), T=$('tabledrw'); return !!(L&&!L.hidden&&L.firstChild&&T&&T.classList.contains('open')); };
function openDrawer(id){ const was=id&&$(id).classList.contains('open'), base=tableBase(), tool=DRAWERS.find(d=>d!=='tabledrw'&&$(d).classList.contains('open'));
  if(base&&id==='tabledrw'&&tool) DRAWERS.forEach(d=>{ if(d!=='tabledrw') $(d).classList.remove('open'); });   /* retour à la table */
  else if(base&&id!=='tabledrw') DRAWERS.forEach(d=>{ if(d!=='tabledrw') $(d).classList.toggle('open',d===id&&!was); });   /* outil par-dessus la table */
  else DRAWERS.forEach(d=>$(d).classList.toggle('open',d===id&&!was));
  const cur=DRAWERS.find(d=>d!=='tabledrw'&&$(d).classList.contains('open'))||($('tabledrw').classList.contains('open')?'tabledrw':undefined);
  if(cur==='mapdrw'){ const A=admMount($('mapwrap'),{gpsOn:()=>!!(typeof NETP!=='undefined'&&NETP.gps&&NETP.gps.on),getPins:()=>({grp:typeof NETP!=='undefined'&&NETP.gps&&NETP.gps.on?NETP.gps.pos:null,p:C.gpsPins||[]}),setPin:(k,pos)=>{ if(k==='grp') return; C.gpsPins=C.gpsPins||[]; C.gpsPins[+k]=pos; markDirty(); $('mapwrap')._adm&&$('mapwrap')._adm.pins(); }}); if(typeof NETP!=='undefined'&&NETP.gps&&NETP.gps.on) A.intro(); }   /* ADB MAP : neige tant que le MJ n'a pas activé le GPS ; mes 5 épingles restent dans ma fiche */
  if(cur==='bank') renderBank(); if(cur==='engin') renderEngin(); if(cur==='homedrw') renderFameP();
  const tb=tableBase(); document.querySelectorAll('.vtab').forEach(t=>{ const o=t.dataset.drawer===cur||(tb&&t.dataset.drawer==='tabledrw'); t.classList.toggle('on',o); t.setAttribute('aria-expanded',o); }); }
document.querySelectorAll('.vtab').forEach(t=>t.onclick=()=>openDrawer(t.dataset.drawer));
document.addEventListener('click',e=>{ if(e.target.closest('[data-closedrawer]')) openDrawer(null); });
/* clic en dehors du volet ouvert : il se rabat (sauf fenêtres, plein écran et messages par-dessus) */
document.addEventListener('pointerdown',e=>{ const cur=DRAWERS.find(d=>d!=='tabledrw'&&$(d)&&$(d).classList.contains('open'))||DRAWERS.find(d=>$(d)&&$(d).classList.contains('open')); if(!cur||!e.target||!e.target.closest) return; if(cur==='tabledrw') return;   /* la table reste ouverte : on joue avec la fiche à côté */
  if(e.target.closest('#'+cur+',.vtab,dialog,#dlg,#avov,#dcov,.bkov,.toast,#toast,.dfxv,.ctxm,[data-keepdrawer]')) return; openDrawer(null); },true);
/* Engin : LE véhicule du personnage (règles « Pilotage » : armement, moteur, places, intégrité, facteur) ; les autres attendent au garage de la banque */
const VEH_CAT=[{"cid": "v-poneybot", "name": "Poneybot", "kind": "Monture", "factor": 1, "arm": null, "mot": 2, "seats": 1, "soute": 5, "integMax": 3, "desc": ""}, {"cid": "v-canapied", "name": "Canapied", "kind": "Monture", "factor": 1, "arm": null, "mot": 3, "seats": 2, "soute": 10, "integMax": 3, "desc": ""}, {"cid": "v-licorne-bicylindre", "name": "Licorne Bicylindre", "kind": "Monture", "factor": 1, "arm": null, "mot": 4, "seats": 2, "soute": 10, "integMax": 7, "desc": ""}, {"cid": "v-balais-stratus-2000", "name": "Balais Stratus 2000", "kind": "Aéronef", "factor": 1, "arm": null, "mot": 2, "seats": 1, "soute": 5, "integMax": 1, "desc": "Engin magique de déplacement personnel"}, {"cid": "v-airboat", "name": "AirBoat", "kind": "Navire", "factor": 1, "arm": 1, "mot": 5, "seats": 2, "soute": 10, "integMax": 2, "desc": "Navire des marais et lacs"}, {"cid": "v-zonda-250cc", "name": "Zonda 250cc", "kind": "Moto", "factor": 1, "arm": null, "mot": 3, "seats": 2, "soute": 10, "integMax": 3, "desc": "Moto cross tout-terrain"}, {"cid": "v-b-m-v-v-zezetta", "name": "B.M.V.V Zezetta", "kind": "Voiture", "factor": 1, "arm": 0, "mot": 4, "seats": 3, "soute": 15, "integMax": 5, "desc": "Voiture biplaces citadine"}, {"cid": "v-biggy-bobber-600cc", "name": "Biggy Bobber 600cc", "kind": "Moto", "factor": 1, "arm": 2, "mot": 3, "seats": 2, "soute": 10, "integMax": 4, "desc": "Moto cross avec tourelle d'artilleur"}, {"cid": "v-turbocorne", "name": "Turbocorne", "kind": "Monture", "factor": 1, "arm": 0, "mot": 3, "seats": 4, "soute": 20, "integMax": 10, "desc": "Forteresse ambulante"}, {"cid": "v-mange-tiques", "name": "Mange-Tiques", "kind": "Monture", "factor": 1, "arm": null, "mot": 5, "seats": 4, "soute": 20, "integMax": 5, "desc": "Monture volante"}, {"cid": "v-renow-tingo-plasma", "name": "Renow Tingo Plasma", "kind": "Voiture", "factor": 2, "arm": 0, "mot": 4, "seats": 4, "soute": 20, "integMax": 6, "desc": "Voiture bon marché citadine"}, {"cid": "v-necromobyle", "name": "Nécromobyle", "kind": "Monture", "factor": 2, "arm": 0, "mot": 4, "seats": 4, "soute": 20, "integMax": 5, "desc": "Pseudo-voiture"}, {"cid": "v-dixtroen-22cv", "name": "Dixtroën 22CV", "kind": "Voiture", "factor": 2, "arm": 0, "mot": 5, "seats": 4, "soute": 20, "integMax": 6, "desc": "Voiture iconique citadine"}, {"cid": "v-pijo-2005", "name": "Pijo 2005", "kind": "Voiture", "factor": 2, "arm": 0, "mot": 5, "seats": 4, "soute": 20, "integMax": 6, "desc": "Voiture bon marché tout terrain"}, {"cid": "v-dixtroen-emhari", "name": "Dixtroën Emhari", "kind": "Voiture", "factor": 2, "arm": 0, "mot": 5, "seats": 5, "soute": 25, "integMax": 7, "desc": "Voiture iconique tout terrain"}, {"cid": "v-fiord-2955", "name": "FIORD 2955", "kind": "Voiture", "factor": 2, "arm": 0, "mot": 5, "seats": 6, "soute": 30, "integMax": 7, "desc": "Voiture spacieuse tout terrain"}, {"cid": "v-biggy-buggy", "name": "Biggy Buggy", "kind": "Voiture", "factor": 2, "arm": 2, "mot": 5, "seats": 2, "soute": 10, "integMax": 5, "desc": "Voiture tout terrain armée"}, {"cid": "v-dnc-delores", "name": "DNC Delores", "kind": "Voiture", "factor": 2, "arm": 0, "mot": 6, "seats": 2, "soute": 10, "integMax": 8, "desc": "Voiture iconique rapide"}, {"cid": "v-fiord-falcon", "name": "FIORD Falcon", "kind": "Voiture", "factor": 2, "arm": 1, "mot": 6, "seats": 3, "soute": 15, "integMax": 10, "desc": "Voiture iconique du Wastland"}, {"cid": "v-volowagoon-combi", "name": "VoloWagoon Combi", "kind": "Voiture", "factor": 2, "arm": null, "mot": 4, "seats": 8, "soute": 40, "integMax": 9, "desc": "Van antigravité avec couchette et frigo"}, {"cid": "v-massacruzer", "name": "Massacruzer", "kind": "Voiture", "factor": 2, "arm": 6, "mot": 2, "seats": 3, "soute": 15, "integMax": 15, "desc": "Voiture d'assaut troll"}, {"cid": "v-autogire", "name": "Autogire", "kind": "Astronef", "factor": 3, "arm": null, "mot": 3, "seats": 1, "soute": 5, "integMax": 3, "desc": "Scooter volant"}, {"cid": "v-solar-sailboat", "name": "Solar Sailboat", "kind": "Navire", "factor": 3, "arm": 0, "mot": 3, "seats": 8, "soute": 40, "integMax": 10, "desc": "Navire à voile solaire"}, {"cid": "v-chrisl-air", "name": "Chrisl'Air", "kind": "Aéronef", "factor": 3, "arm": 0, "mot": 3, "seats": 4, "soute": 20, "integMax": 4, "desc": "Aéronef de plaisance"}, {"cid": "v-z-pplin-house", "name": "Z-pplin House", "kind": "Aéronef", "factor": 3, "arm": 0, "mot": 0, "seats": 10, "soute": 50, "integMax": 5, "desc": "Véritable appartement volant"}, {"cid": "v-ornithoptere", "name": "Ornithoptère", "kind": "Aéronef", "factor": 3, "arm": 0, "mot": 6, "seats": 2, "soute": 10, "integMax": 10, "desc": "Biplace volant basse altitude"}, {"cid": "v-space-fire", "name": "Space Fire", "kind": "Astronef", "factor": 4, "arm": 1, "mot": 5, "seats": 1, "soute": 5, "integMax": 5, "desc": "Stockable dans un plus gros vaisseau (−5 PC)"}, {"cid": "v-soucoupe-ma-96", "name": "Soucoupe MA-96", "kind": "Astronef", "factor": 4, "arm": 1, "mot": 3, "seats": 3, "soute": 15, "integMax": 8, "desc": "Vaisseau de plaisance spatiale"}, {"cid": "v-corvus-atlas", "name": "Corvus Atlas", "kind": "Astronef", "factor": 4, "arm": 2, "mot": 4, "seats": 5, "soute": 25, "integMax": 12, "desc": "Vaisseau polyvalent"}, {"cid": "v-convoyeur-ventryxien", "name": "Convoyeur Ventryxien", "kind": "Astronef", "factor": 4, "arm": 0, "mot": 2, "seats": 10, "soute": 50, "integMax": 10, "desc": "Vaisseau de fret"}, {"cid": "v-persecuteur-pirate", "name": "Persécuteur Pirate", "kind": "Astronef", "factor": 4, "arm": 3, "mot": 5, "seats": 5, "soute": 25, "integMax": 15, "desc": "Vaisseau de combat"}, {"cid": "v-xplorator-venturi", "name": "Xplorator Venturi", "kind": "Astronef", "factor": 4, "arm": 2, "mot": 6, "seats": 9, "soute": 45, "integMax": 20, "desc": "Vaisseau scientifique d'exploration polyvalent"}, {"cid": "v-croiseur-odysseus", "name": "Croiseur Odysseus", "kind": "Astronef", "factor": 4, "arm": 7, "mot": 7, "seats": 20, "soute": 100, "integMax": 30, "desc": "Vaisseau de la taille d'une petite ville"}];
const LS_VEH='aldebaran.vehicules';
const ENG_FACT=[[1,'1 · À pied, vélo, monture'],[2,'2 · Véhicule terrestre'],[3,'3 · Aéronef'],[4,'4 · Vaisseau spatial']];
const ENG_ST={
  arm:{lbl:'Armement',col:'var(--c-sav)',ico:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',min:0,max:30},
  mot:{lbl:'Moteur',col:'#e0761f',ico:'<path d="M5 19h14"/><path d="M7 19l1.5-9h7L17 19"/><path d="M9.5 10V6.5L12 4l2.5 2.5V10"/><path d="M10 14h4"/>',min:0,max:30},
  seats:{lbl:'Places',col:'var(--c-res)',ico:'<path d="M7 4v9c0 1 .8 2 2 2h7"/><path d="M7 13h8.5c.8 0 1.5.7 1.5 1.5V20"/><path d="M9 15v5"/>',min:0,max:60},
  integ:{lbl:'Intégrité',col:'var(--ok)',ico:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M9 11h6M12 8v6"/>',min:0,max:99}};
const CAR_ICO='<path d="M3 15.5v-3.2l2.2-4.6c.3-.6.9-1 1.6-1h10.4c.7 0 1.3.4 1.6 1l2.2 4.6v3.2c0 .6-.4 1-1 1H4c-.6 0-1-.4-1-1z"/><path d="M3.4 12h17.2"/><circle cx="7" cy="16.5" r="2"/><circle cx="17" cy="16.5" r="2"/>'; IC.carv=CAR_ICO;
const vehFrom=x=>({id:Date.now(),cid:x.cid||'',name:x.name||'',kind:x.kind||'',factor:+x.factor||2,arm:x.arm==null?null:+x.arm||0,mot:+x.mot||0,seats:+x.seats||1,soute:x.soute!=null?+x.soute:(+x.seats||1)*5,pp:+x.pp||0,integ:+(x.integ??x.integMax)||1,integMax:+x.integMax||1,desc:x.desc||'',hold:[],mods:[]});
const vehFix=v=>{ if(!v) return v; if(v.soute==null) v.soute=(+v.seats||1)*5; if(!Array.isArray(v.mods)) v.mods=[]; if(v.pp==null) v.pp=0; if(v.arm===undefined) v.arm=0; return v; };
const vehCatMine0=()=>{ try{ const L=JSON.parse(ls.get(LS_VEH)||'[]'); return Array.isArray(L)?L.filter(x=>!VEH_CAT.some(b=>b.name===x.name)):[]; }catch(e){ return []; } };
const vehCatMine=()=>vehCatMine0().map(x=>({...x}));
function vehCatSave(v){ if(!v||!(v.name||'').trim()||VEH_CAT.some(b=>b.name===v.name&&b.factor===v.factor&&b.arm===v.arm&&b.mot===v.mot&&b.seats===v.seats&&b.integMax===v.integMax)) return;
  const L=vehCatMine().filter(x=>x.cid!=='u-'+v.id); L.unshift({cid:'u-'+v.id,name:v.name,kind:v.kind,factor:v.factor,arm:v.arm,mot:v.mot,seats:v.seats,soute:v.soute,integMax:v.integMax,desc:v.desc||''}); ls.set(LS_VEH,JSON.stringify(L.slice(0,60))); }
let engOpp=0, engSpend=0, ADD_T=null, vcT=0;
const holdPC=v=>v.hold.reduce((a,h)=>a+(+h.weight||0),0), modPC=v=>(v.mods||[]).reduce((a,m)=>a+(+m.slot||0),0), souteCap=v=>Math.max(0,(+v.soute||0)-modPC(v));
const facLbl=f=>(ENG_FACT.find(x=>x[0]===+f)||[0,''])[1].replace(/^\d · /,'');
function vehMeta(x){ return `Facteur ${x.factor} · ${x.kind||facLbl(x.factor)} · moteur ${x.mot} · ${x.arm==null?'sans arme':'armement '+x.arm} · ${x.seats} place${x.seats>1?'s':''} · soute ${x.soute!=null?x.soute:(x.seats||1)*5} PC · intégrité ${x.integMax}`; }
/* sans véhicule : comme l'inventaire, « + » ouvre Catalogue ou Créer */
function engPick(){ const B=$('eng-body');
  B.innerHTML=`<div class="eg-empty">Aucun véhicule en service.${C.bankVehicles.length?`<br>${C.bankVehicles.length} au garage (Bank).`:''}<br><br><button class="btn" type="button" id="eng-add">Ajouter un véhicule</button></div>`;
  $('eng-add').onclick=engAddDialog; }
function engAddDialog(){ const n=VEH_CAT.length+vehCatMine().length;
  openDialog(`<h3>Ajouter un véhicule</h3><div class="addgrid"><button type="button" class="cat-tile" id="veh-cat">${svgI('book','#fff')}<b>Catalogue</b><span>${n} véhicules prêts à l'emploi</span></button><button type="button" id="veh-new">${svgI('pen')}<b>Créer un véhicule</b><span>Monture, voiture, aéronef, astronef…</span></button></div><div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button></div>`);
  $('veh-new').onclick=()=>{ dlg.close(); C.vehicle=vehFrom({name:'',factor:2,mot:2,seats:2,soute:10,integMax:10}); markDirty(); renderEngin(); setTimeout(()=>{ const n=$('eg-name'); if(n) n.focus(); },30); };
  $('veh-cat').onclick=engCatDialog; }
const normTxt=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let vehQ='', vehF=0;
function engCatDialog(){
  openDialog(`<h3>Catalogue des véhicules</h3><p class="meta" style="text-align:left;margin:0">Un clic met le véhicule en service dans Engin.</p>
    <input class="line-in" type="search" id="vc-q" placeholder="Rechercher…" value="${esc(vehQ)}">
    <div class="cat-f">${[[0,'Tous'],[1,'Facteur 1'],[2,'Facteur 2'],[3,'Facteur 3'],[4,'Facteur 4']].map(([k,l])=>`<button type="button" data-vf="${k}" class="${vehF===k?'on':''}" title="${l}" style="--fc:#e0761f;width:auto;min-width:40px;border-radius:16px;padding:0 10px;font-weight:800;font-size:12px">${k?'F'+k:'Tous'}</button>`).join('')}</div>
    <div class="cat-list" id="vc-list"></div><div class="actions"><button class="btn ghost" type="button" data-close>Fermer</button></div>`);
  const row=(x,u)=>`<div class="cat-it"><button type="button" class="cat-add" data-vc="${esc(x.cid)}">${svgI('carv','#e0761f')}<span class="t"><b>${esc(x.name)}</b><i>${esc(vehMeta(x))}</i>${x.desc?`<em>${esc(x.desc)}</em>`:''}</span></button>${u?`<button type="button" class="cat-del" data-vdel="${esc(x.cid)}" title="Retirer du catalogue">×</button>`:''}</div>`;
  const draw=()=>{ const q=normTxt(vehQ), f=x=>(!vehF||+x.factor===vehF)&&(!q||normTxt(x.name+' '+(x.kind||'')+' '+(x.desc||'')).includes(q)), mine=vehCatMine().filter(f), base=VEH_CAT.filter(f);
    $('vc-list').innerHTML=(mine.length?`<div class="cat-h" style="--fc:#e0761f">Mes véhicules</div>${mine.map(x=>row(x,1)).join('')}<div class="cat-h" style="--fc:#e0761f">Aldebaran</div>`:'')+base.map(x=>row(x,0)).join('')||'<p class="meta">Aucun véhicule.</p>';
    $('vc-list').querySelectorAll('[data-vc]').forEach(b=>b.onclick=()=>{ const x=[...VEH_CAT,...vehCatMine()].find(y=>y.cid===b.dataset.vc); if(!x) return; C.vehicle=vehFrom(x); dlg.close(); markDirty(); renderEngin(); toast(`${x.name} : en route !`); });
    $('vc-list').querySelectorAll('[data-vdel]').forEach(b=>b.onclick=()=>{ ls.set(LS_VEH,JSON.stringify(vehCatMine0().filter(x=>x.cid!==b.dataset.vdel))); draw(); }); };
  $('vc-q').oninput=e=>{ vehQ=e.target.value; draw(); };
  $('dlg-body').querySelectorAll('[data-vf]').forEach(b=>b.onclick=()=>{ vehF=+b.dataset.vf; $('dlg-body').querySelectorAll('[data-vf]').forEach(x=>x.classList.toggle('on',x===b)); draw(); });
  draw(); }
function renderEngin(){
  if(!Array.isArray(C.bankVehicles)) C.bankVehicles=[]; if(C.vehicle===undefined) C.vehicle=null;
  const B=$('eng-body'), v=C.vehicle;
  if(!v){ engPick(); return; }
  const D=derive(C), dex=D.r.DEX||0, per=D.r.PER||0, diff=engOpp?Math.max(0,v.factor-engOpp):0, fb=Math.min(10,diff*5), boom=diff>=3, astro=v.factor>=4;
  vehFix(v); const cap=souteCap(v), used=holdPC(v);
  const st=k=>{ const S=ENG_ST[k]; const val=k==='integ'?`<b>${v.integ}</b><small>/ ${v.integMax}</small>`:k==='arm'&&v.arm==null?`<b>—</b>`:`<b>${v[k]}</b>`;
    return `<div class="eg-st ${k}" style="--sc:${S.col}"><svg class="ic" viewBox="0 0 24 24">${S.ico}</svg><span class="cap">${S.lbl}</span><div class="val"><button type="button" data-st="${k}" data-d="-1" aria-label="Moins">−</button>${val}<button type="button" data-st="${k}" data-d="1" aria-label="Plus">+</button></div>${k==='integ'?`<div class="eg-bar"><i style="width:${v.integMax?Math.round(100*v.integ/v.integMax):0}%"></i></div><button type="button" data-imax style="width:auto;height:auto;border:0;font-size:10.5px;color:var(--ink-soft)" title="Régler l'intégrité maximale">max ${v.integMax}</button>`:k==='seats'?`<span class="sub">passagers</span>`:k==='arm'&&v.arm==null?'<span class="sub">sans arme</span>':'<span class="sub">dés</span>'}</div>`; };
  B.innerHTML=`<div class="eg-id"><div class="field full"><span class="cap">Nom du véhicule</span><input class="line-in eg-name" id="eg-name" value="${esc(v.name)}" placeholder="Sans nom" autocomplete="off"></div>
      <div class="field"><span class="cap">Type</span><input class="line-in" id="eg-kind" value="${esc(v.kind)}" placeholder="Moto, jeep, astronef…" autocomplete="off"></div>
      <div class="field"><span class="cap">Facteur</span><select class="line-in" id="eg-fact">${ENG_FACT.map(([n,l])=>`<option value="${n}" ${+v.factor===n?'selected':''}>${l}</option>`).join('')}</select></div></div>
    <div class="eg-stats">${['arm','mot','seats','integ'].map(st).join('')}</div>
    <div class="eg-opt">${v.pp?`<span class="cap" style="color:var(--c-res)">Blindage ${v.pp} PP</span>`:''}<label>Face à un facteur <select class="line-in" id="eg-opp"><option value="0">—</option>${ENG_FACT.map(([n])=>`<option value="${n}" ${engOpp===n?'selected':''}>${n}</option>`).join('')}</select></label>${diff?`<span class="cap" style="color:#e0761f">${boom?'Cible détruite d’office':`+${fb} dés de facteur`}</span>`:''}
      ${astro?`<label title="Chaque point d'intégrité dépensé baisse le seuil de réussite de 1">Dépenser l'intégrité <select class="line-in" id="eg-spend">${Array.from({length:Math.min(7,v.integ)+1},(_,i)=>`<option value="${i}" ${engSpend===i?'selected':''}>${i}</option>`).join('')}</select></label>`:''}</div>
    <div class="eg-act"><button class="btn" type="button" id="eg-pilot">Piloter<small>DEX ${dex} + moteur ${v.mot}${fb?` + ${fb}`:''}</small></button><button class="btn" type="button" id="eg-fire" ${v.arm==null?'disabled':''}>Tirer<small>${v.arm==null?'aucune arme':`PER ${per} + armement ${v.arm}${fb?` + ${fb}`:''}`}</small></button></div>
    ${v.mods.length?`<div class="eg-hold-h"><div class="subttl">Modules</div><span class="eg-cap">${modPC(v)} PC de soute</span></div><div class="eg-hold">${v.mods.map(m=>`<div class="eg-row" style="grid-template-columns:minmax(0,1fr) auto"><div style="min-width:0"><b style="font-size:13px;color:var(--ink-strong)">${esc(m.name)}</b><div style="font-size:11.5px;color:var(--ink-soft)">${esc(m.desc||'')}</div></div><button class="btn ghost" type="button" data-unmod="${m.id}" style="padding:5px 10px">Retirer</button></div>`).join('')}</div>`:''}
    <div class="eg-hold-h"><div class="subttl">Soute</div><span class="eg-cap ${used>cap?'over':''}">${used} / ${cap} PC<button type="button" class="eg-sb" data-sc="-5" title="Soute −5 PC">−</button><button type="button" class="eg-sb" data-sc="5" title="Soute +5 PC">+</button></span></div>
    <div class="eg-hold">${v.hold.map(h=>`<div class="eg-row" data-h="${h.id}"><input data-f="name" value="${esc(h.name||'')}" placeholder="Objet"><input class="pc" data-f="weight" inputmode="numeric" value="${esc(String(h.weight??''))}" placeholder="PC" title="Points de charge"><input data-f="specialAbility" value="${esc(h.specialAbility||h.ability||'')}" placeholder="Effet, description"><button class="del" type="button" data-hdel title="Retirer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13"/></svg></button></div>`).join('')}
      <button class="btn ghost" type="button" id="eg-hadd">Ajouter à la soute</button></div>
    <div class="eg-foot"><button class="btn ghost" type="button" id="eg-park">Garer à la banque</button><button class="btn ghost" type="button" id="eg-del" style="color:var(--danger)">Supprimer</button></div>`;
  const up=()=>{ markDirty(); clearTimeout(vcT); vcT=setTimeout(()=>vehCatSave(C.vehicle),800); };
  $('eg-name').oninput=e=>{ v.name=e.target.value; up(); };
  $('eg-kind').oninput=e=>{ v.kind=e.target.value; up(); };
  $('eg-fact').onchange=e=>{ v.factor=+e.target.value; engSpend=0; up(); renderEngin(); };
  $('eg-opp').onchange=e=>{ engOpp=+e.target.value; renderEngin(); };
  if($('eg-spend')) $('eg-spend').onchange=e=>{ engSpend=+e.target.value; };
  B.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{ const k=b.dataset.st, S=ENG_ST[k], d=+b.dataset.d;
    if(k==='integ'&&v.integ+d<=0){ openDialog(`<h3>Intégrité à zéro</h3><p>« ${esc(v.name||'Le véhicule')} » explose : il disparaît de la fiche, et tout ce qu'il y a dans sa soute est détruit.</p><div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn danger" type="button" id="vb-ok">Exploser</button></div>`);
      $('vb-ok').onclick=()=>{ C.lastBoom=v.id; C.vehicle=null; dlg.close(); markDirty(); renderEngin(); toast(`💥 ${v.name||'Le véhicule'} a explosé`); }; return; }
    if(k==='integ') v.integ=Math.max(0,Math.min(v.integMax,v.integ+d)); else if(k==='arm'){ v.arm=v.arm==null?(d>0?0:null):(v.arm+d<0?null:Math.min(S.max,v.arm+d)); } else v[k]=Math.max(S.min,Math.min(S.max,(+v[k]||0)+d)); up(); renderEngin(); });
  B.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{ v.soute=Math.max(0,Math.min(500,(+v.soute||0)+(+b.dataset.sc))); up(); renderEngin(); });
  B.querySelectorAll('[data-unmod]').forEach(b=>b.onclick=()=>vmodRemove(v,+b.dataset.unmod));
  B.querySelector('[data-imax]').onclick=()=>{ openDialog(`<h3>Intégrité maximale</h3><div class="stepper" style="max-width:160px;margin:0 auto"><button type="button" id="im-m">−</button><input id="im-v" inputmode="numeric" value="${v.integMax}" aria-label="Intégrité maximale"><button type="button" id="im-p">+</button></div><div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn" type="button" id="im-ok">Valider</button></div>`);
    $('im-m').onclick=()=>$('im-v').value=Math.max(1,(+$('im-v').value||1)-1); $('im-p').onclick=()=>$('im-v').value=Math.min(99,(+$('im-v').value||0)+1);
    $('im-ok').onclick=()=>{ const m=Math.max(1,Math.min(99,parseInt($('im-v').value)||1)); const full=v.integ>=v.integMax; v.integMax=m; v.integ=full?m:Math.min(v.integ,m); dlg.close(); up(); renderEngin(); }; };
  const roll=(lbl,stat,base,extra)=>{ if(boom){ toast('Trois facteurs d’écart : la cible est détruite d’office.'); return; }
    const n=(D.r[stat]||0)+base+fb; if(n<=0){ toast('Pas assez de dés pour ce jet.'); return; }
    let th=8-(astro?engSpend:0); if(hasFx(C,'pasTop')) th+=1; th=Math.max(2,th);
    if(astro&&engSpend){ v.integ=Math.max(0,v.integ-engSpend); up(); }
    showRoll(`${v.name||'Véhicule'} · ${lbl}`,Array.from({length:n},()=>1+Math.floor(Math.random()*10)),th,`${stat} ${D.r[stat]||0} + ${extra} ${base}${fb?` + facteur ${fb}`:''}${astro&&engSpend?` · ${engSpend} intégrité dépensée`:''} = ${n} dés`);
    engSpend=0; renderEngin(); };
  $('eg-pilot').onclick=()=>roll('Pilotage','DEX',+v.mot||0,'moteur');
  $('eg-fire').onclick=()=>roll('Tir','PER',+v.arm||0,'armement');
  B.querySelectorAll('.eg-row').forEach(r=>{ const h=v.hold.find(x=>String(x.id)===r.dataset.h);
    r.querySelectorAll('input').forEach(i=>i.oninput=()=>{ const f=i.dataset.f; if(f==='weight'){ i.value=i.value.replace(/[^\d]/g,''); h.weight=i.value===''?0:+i.value; } else { h[f]=i.value; if(f==='specialAbility'&&h.ability!==undefined) h.ability=i.value; } markDirty();
      if(f==='weight'){ const u=holdPC(v), c=[...$('eng-body').querySelectorAll('.eg-cap')].pop(); c.firstChild.textContent=`${u} / ${cap} PC`; c.classList.toggle('over',u>cap); } });
    r.querySelector('[data-hdel]').onclick=()=>{ v.hold.splice(v.hold.indexOf(h),1); markDirty(); renderEngin(); }; });
  $('eg-hadd').onclick=()=>addDialog('hold');
  $('eg-park').onclick=()=>{ C.bankVehicles.unshift(v); C.vehicle=null; markDirty(); renderEngin(); toast(`${v.name||'Véhicule'} garé à la banque`); };
  $('eg-del').onclick=()=>{ openDialog(`<h3>Supprimer le véhicule</h3><p>« ${esc(v.name||'Sans nom')} » et le contenu de sa soute seront retirés de la fiche.</p><div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn danger" type="button" id="vd-ok">Supprimer</button></div>`);
    $('vd-ok').onclick=()=>{ C.vehicle=null; dlg.close(); markDirty(); renderEngin(); }; };
}
/* modules de véhicule (donnés par le MJ) : « Installer » sur le véhicule en service */
function vmodCheck(v,m){ const k=(v.kind||'').toLowerCase(), astro=v.factor>=4||/astronef|vaisseau/.test(k);
  if(m.req==='astro'&&!astro) return 'astronef uniquement'; if(m.req==='f3'&&v.factor<3) return 'facteur 3 et plus uniquement'; if(m.req==='f4'&&v.factor<4) return 'facteur 4 uniquement';
  if(m.req==='roues'&&!/voiture|moto|buggy|roue|camion|jeep/.test(k)) return 'véhicules à roues uniquement';
  if(m.eff==='up_arm'&&v.arm==null) return 'il faut d\'abord une arme installée'; return ''; }
function vmodInstall(it){ const v=C.vehicle; if(!v){ toast('Aucun véhicule en service (onglet Engin).'); return; } vehFix(v); const m=it.vmod;
  const why=vmodCheck(v,m); if(why){ toast(`${it.name} : ${why}.`); return; }
  const free=souteCap(v)-holdPC(v); if(free<m.slot){ toast(`${it.name} demande ${m.slot} PC de soute libres (${Math.max(0,free)} disponibles).`); return; }
  const rec={id:Date.now(),name:it.name,slot:m.slot,eff:m.eff,desc:(it.specialAbility||'').replace(/ · occupe \d+ PC de soute$/,''),wasNull:v.arm==null,item:JSON.parse(JSON.stringify(it))};
  if(m.eff==='arm1') v.arm=(v.arm??0)+1; else if(m.eff==='up_arm') v.arm++; else if(m.eff==='up_mot') v.mot++; else if(m.eff==='up_pp') v.pp=(+v.pp||0)+1;
  v.mods.push(rec); C.inventory.splice(C.inventory.indexOf(it),1); renderCards(); renderDerived(); markDirty(); if($('engin').classList.contains('open')) renderEngin(); toast(`${it.name} installé sur ${v.name||'le véhicule'}`); }
function vmodRemove(v,id){ const m=v.mods.find(x=>x.id===id); if(!m) return;
  if(m.eff==='arm1'){ v.arm=Math.max(0,(v.arm||0)-1); if(m.wasNull&&!v.mods.some(x=>x!==m&&x.eff==='arm1')) v.arm=null; } else if(m.eff==='up_arm') v.arm=Math.max(0,(v.arm||0)-1); else if(m.eff==='up_mot') v.mot=Math.max(0,v.mot-1); else if(m.eff==='up_pp') v.pp=Math.max(0,(+v.pp||0)-1);
  v.mods.splice(v.mods.indexOf(m),1); const it=Object.assign(m.item||{name:m.name,itemType:'misc',weight:1},{id:Date.now(),zone:'',equipped:false}); C.inventory.unshift(it); markDirty(); renderCards(); renderDerived(); renderEngin(); toast(`${m.name} démonté : retour dans Stuff`); }
document.addEventListener('click',e=>{ const b=e.target.closest('[data-a="install"]'); if(!b) return; const {it}=findCard(b); if(it&&it.vmod) vmodInstall(it); });
/* ce qu'on ajoute « à la soute » passe par la même fenêtre que l'inventaire */
function toHold(it){ const v=C.vehicle; if(!v) return false; it.zone=''; it.equipped=false; v.hold.push(it); dlg.close(); markDirty(); renderEngin(); toast(`${it.name||'Objet'} chargé dans la soute`);
  setTimeout(()=>{ const L=$('eng-body').querySelectorAll('.eg-row'); const r=L[L.length-1]; if(r){ r.scrollIntoView({block:'nearest',behavior:'smooth'}); r.animate([{background:'rgba(224,118,31,.22)'},{background:'transparent'}],{duration:1400}); } },30); return true; }
function renderGarage(){ const L=C.bankVehicles||[]; if(!$('bank-veh')) return;
  $('bank-veh').innerHTML=L.length?L.map((v,i)=>`<div class="bk-it bk-row" style="grid-template-columns:30px minmax(0,1fr) auto"><span class="tico">${svgI('carv','#e0761f')}</span><div class="t"><b>${esc(v.name||'Sans nom')}</b><i>${esc(vehMeta(v))}</i></div><button class="btn ghost" type="button" data-vout="${i}" style="padding:6px 10px">${C.vehicle?'Échanger':'Sortir'}</button></div>`).join(''):`<div class="bk-empty">Aucun véhicule au garage.</div>`;
  $('bank-veh').querySelectorAll('[data-vout]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.vout, v=C.bankVehicles[i]; C.bankVehicles.splice(i,1); if(C.vehicle) C.bankVehicles.unshift(C.vehicle); C.vehicle=v; markDirty(); renderGarage(); toast(`${v.name||'Véhicule'} sorti du garage`); }); }
/* Quantum Bank : Bastos et objets mis au coffre (hors charge) */
function bankMeta(it){ const m=[]; if(isWeapon(it)&&it.stat) m.push(`${it.stat}${+it.diceBonus?' +'+it.diceBonus+'D':''}`); if(it.itemType==='armor') m.push(`${+it.armorPoints||0} PP`); if(+it.weight) m.push(`${it.itemType==='backpack'?'+':'−'}${it.weight} PC`); if(it.specialAbility) m.push(it.specialAbility); return m.join(' · '); }
const BK_OPEN=new Set();   /* intercalaires du coffre ouverts (affichage seulement) */
document.addEventListener('toggle',e=>{ const d=e.target; if(d.classList&&d.classList.contains('bk-grp')){ d.open?BK_OPEN.add(d.dataset.g):BK_OPEN.delete(d.dataset.g); } },true);
function renderBank(){
  if(!Array.isArray(C.bankInventory)) C.bankInventory=[];
  $('bank-val').textContent=(+C.bankBastos||0).toLocaleString('fr-FR'); renderGarage();
  $('bank-wallet').textContent=(+C.bastos||0).toLocaleString('fr-FR');
  const G=new Map(); C.bankInventory.forEach(it=>{ const T=it._col==='cyb'?(CYB_TYPES[it.type]||CYB_TYPES.cybernetic):(ITEM_TYPES[typeKey(it)]||ITEM_TYPES.misc); if(!G.has(T.label)) G.set(T.label,{T,L:[]}); G.get(T.label).L.push(it); });
  $('bank-list').innerHTML=C.bankInventory.length?[...G.values()].sort((a,b)=>a.T.label.localeCompare(b.T.label,'fr')).map(({T,L})=>`<details class="bk-grp" data-g="${esc(T.label)}"${BK_OPEN.has(T.label)?' open':''}><summary>${svgI(T.ico,T.col)}<b>${esc(T.label)}</b><em>${L.length}</em></summary><div class="bk-gl">${L.sort((a,b)=>(a.name||'').localeCompare(b.name||'','fr')).map(it=>
    `<div class="bk-it row bk-row" data-id="${it.id}" data-col="bank"><button type="button" class="grip" data-drag title="Glisser vers l'inventaire" aria-label="Glisser vers l'inventaire">${GRIP}</button><span class="tico" data-drag>${svgI(T.ico,T.col)}</span><div class="t"><b>${esc(it.name||'Sans nom')}</b>${bankMeta(it)?`<i>${esc(bankMeta(it))}</i>`:''}</div></div>`).join('')}</div></details>`).join('')
    :`<div class="bk-empty">Le coffre est vide.</div>`;
}
function bankDeposit(it,col='inv'){ const L=listOf(col); L.splice(L.indexOf(it),1); if(col==='cyb'){ it.bodyPart=''; it._col='cyb'; } else { it.zone=''; it.equipped=false; delete it._col; } if(C.tagPos) delete C.tagPos[col+it.id];
  C.bankInventory.unshift(it); renderCards(); renderDerived(); renderBank(); markDirty(); toast(`${it.name||'Objet'} mis au coffre`);
  const tb=document.querySelector('.vtab[data-drawer="bank"]'); if(tb&&tb.animate) tb.animate([{background:'rgba(201,166,70,.35)'},{background:'transparent'}],{duration:900}); }
function bankWithdraw(it){ C.bankInventory.splice(C.bankInventory.indexOf(it),1); if(it._col==='cyb'){ delete it._col; C.cybernetics.unshift(it); } else C.inventory.unshift(it); renderCards(); renderDerived(); renderBank(); markDirty(); toast(`${it.name||'Objet'} sorti du coffre`); }
function bankMove(dir){ const v=parseInt($('bank-amt').value)||0; if(v<=0){ $('bank-amt').focus(); return; }
  if(dir>0&&v>(+C.bastos||0)){ toast('Pas assez de Bastos dans le portefeuille.'); return; }
  if(dir<0&&v>(+C.bankBastos||0)){ toast('Pas assez de Bastos en banque.'); return; }
  C.bastos=(+C.bastos||0)-dir*v; C.bankBastos=(+C.bankBastos||0)+dir*v; $('bank-amt').value=''; renderDerived(); renderBank(); markDirty(); }
$('bank-wd').onclick=()=>bankMove(-1);
$('bank-amt').addEventListener('keydown',e=>{ if(e.key==='Enter') bankMove(-1); });
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{ const i=$(b.dataset.step), lim=b.dataset.step==='fr-n'?[1,30]:[2,10]; i.value=Math.min(lim[1],Math.max(lim[0],(parseInt(i.value)||0)+(+b.dataset.d))); });
['fr-n','fr-t'].forEach(id=>$(id).addEventListener('input',e=>{ e.target.value=e.target.value.replace(/\D/g,''); }));
let rollHist=[];
function logRoll(label,rolls,th,R){ rollHist.unshift({label,rolls,th,R,t:new Date()}); rollHist=rollHist.slice(0,12);
  $('fr-hist').innerHTML=rollHist.map(h=>`<div class="h"><b>${esc(h.label)}</b><span class="s ${h.R.win?'win':'lose'}">${h.R.e} ${h.R.t}</span><span class="r">${h.t.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})} · seuil ${h.th}+ · ${h.rolls.join(' ')}</span></div>`).join(''); }
/* états du personnage qui jouent sur les jets : appliqués d'office, ou « selon la situation » (à ajuster à la main) */
function frNote(){ const el=$('fr-note'); if(!el) return; const L=(C.effects||[]).map(e=>STATUS[e.key]?[e.key,STATUS[e.key]]:null).filter(Boolean), A=[], S2=[];
  L.forEach(([k,X])=>{ if(k==='soaked'){ A.push('Trempé : DEX −1 déjà compté'); S2.push('Trempé : '+X.sit); } else if(k==='encumbered') A.push('Encombré : DEX réduite déjà comptée'); else if(k==='piteux') A.push('Piteux : sans réussite = échec critique'); else if(k==='pasTop') A.push('Pas top top : seuil +1'); else if(X.sit) S2.push(X.name+' : '+X.sit); });
  el.hidden=!(A.length||S2.length); el.innerHTML=(A.length?`<b>Appliqué</b><ul>${A.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'')+(S2.length?`<b>Selon la situation — ajustez dés et seuil</b><ul>${S2.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''); }
setInterval(frNote,1500); setTimeout(frNote,500);
$('fr-go').onclick=()=>{ frNote(); const n=Math.min(30,Math.max(1,parseInt($('fr-n').value)||1)), th=Math.min(10,Math.max(2,parseInt($('fr-t').value)||8));
  const rolls=Array.from({length:n},()=>1+Math.floor(Math.random()*10)), succ=rolls.filter(r=>r>=th).length, tens=rolls.filter(r=>r===10).length, ones=rolls.filter(r=>r===1).length, RR=rollRes(rolls,th);
  $('fr-out').innerHTML=`<div class="dice">${rolls.map((r,i)=>dieHTML(r,r===10?'crit':r>=th?'ok':r===1?'fail':'',i*50)).join('')}</div>
    ${verdictHTML(RR)}<p class="meta">${tens?`${tens} × 10 · `:''}${ones?`${ones} × 1 · `:''}seuil ${th}+</p>`;
  logRoll('Jet libre',rolls,th,RR); };
function newDialog(){
  openDialog(`<h3>Nouvelle fiche</h3><p>La fiche actuelle sera remplacée par une fiche vierge${dirHandle?`, enregistrée ensuite comme un nouveau fichier du dossier « ${esc(dirHandle.name)} »`:''}.${dirty?' <b>Elle contient des modifications non enregistrées.</b>':''}</p>
    <div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn danger" type="button" id="new-go">Créer une fiche vierge</button></div>`);
  $('new-go').onclick=()=>{ dlg.close(); newSheet(); };
};

document.addEventListener('keydown',e=>{ if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){ e.preventDefault(); e.shiftKey?saveAs():save(); } if(e.key==='Escape') openDrawer(null); });
$('portrait').onclick=()=>$('file-photo').click();
$('file-photo').onchange=e=>{ const f=e.target.files[0]; if(!f) return; const gif=/gif$/i.test(f.type)||/\.gif$/i.test(f.name);
  if(gif&&f.size>3e6){ toast('GIF trop lourd (3 Mo maximum) : il ne tiendrait pas dans la sauvegarde.'); e.target.value=''; return; }
  const rd=new FileReader(); rd.onload=()=>{ const im=new Image(); im.onload=()=>cropDialog(im,gif); im.onerror=()=>toast("Cette image n'est pas lisible."); im.src=rd.result; }; rd.readAsDataURL(f); e.target.value=''; };
/* Recadrage de la photo : on glisse pour cadrer, molette / curseur / pincement pour zoomer */
function cropDialog(im,gif){
  const V=300;   // taille de la fenêtre de recadrage (px) et de l'image finale
  openDialog(`<h3>Recadrer</h3><p class="meta" style="text-align:left;margin:0">Glissez pour placer le visage dans le cercle, zoomez à la molette ou avec le curseur.</p>
    <div class="crop" id="crop"><img id="crop-im" src="${im.src}" alt="" draggable="false"><div class="crop-ring"></div></div>
    <div class="crop-z"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="M8 11h6M20 20l-4.5-4.5"/></svg><input type="range" id="crop-z" min="0" max="1" step="0.001" value="0" aria-label="Zoom"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="M8 11h6M11 8v6M20 20l-4.5-4.5"/></svg></div>
    <div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn" type="button" id="crop-ok">Valider</button></div>`);
  const ci=$('crop-im'), box=$('crop'), zi=$('crop-z');
  const min=V/Math.min(im.width,im.height), max=min*6;
  let sc=min, cx=im.width/2, cy=im.height/2;          // centre de l'image affiché au centre du cadre
  const zFromS=s=>Math.log(s/min)/Math.log(max/min), sFromZ=z=>min*Math.pow(max/min,z);
  const clamp=()=>{ const h=V/2/sc; cx=Math.min(im.width-h,Math.max(h,cx)); cy=Math.min(im.height-h,Math.max(h,cy)); };
  // cadrage exprimé en fractions du carré : sert à l'aperçu et, pour un GIF, à l'affichage animé du portrait
  const frame=()=>{ const side=V/sc, l=cx-side/2, t=cy-side/2; return {l:l/side,t:t/side,w:im.width/side,h:im.height/side}; };
  const draw=()=>{ clamp(); const f=frame(); Object.assign(ci.style,{left:-f.l*100+'%',top:-f.t*100+'%',width:f.w*100+'%',height:f.h*100+'%'}); };
  const zoomTo=(ns,px=V/2,py=V/2)=>{ ns=Math.min(max,Math.max(min,ns)); const ix=cx+(px-V/2)/sc, iy=cy+(py-V/2)/sc; sc=ns; cx=ix-(px-V/2)/sc; cy=iy-(py-V/2)/sc; zi.value=zFromS(sc); draw(); };
  const local=e=>{ const r=box.getBoundingClientRect(); return [(e.clientX-r.left)*V/r.width,(e.clientY-r.top)*V/r.height]; };
  const pts=new Map(); let pinch=null;
  box.onpointerdown=e=>{ box.setPointerCapture(e.pointerId); pts.set(e.pointerId,local(e));
    if(pts.size===2){ const [a,b]=[...pts.values()]; pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),s:sc}; } };
  box.onpointermove=e=>{ if(!pts.has(e.pointerId)) return; const p=local(e), q=pts.get(e.pointerId); pts.set(e.pointerId,p);
    if(pts.size===2&&pinch){ const [a,b]=[...pts.values()]; zoomTo(pinch.s*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d,(a[0]+b[0])/2,(a[1]+b[1])/2); return; }
    const r=box.getBoundingClientRect(); cx-=(p[0]-q[0])/sc; cy-=(p[1]-q[1])/sc; draw(); };
  const up=e=>{ pts.delete(e.pointerId); if(pts.size<2) pinch=null; };
  box.onpointerup=up; box.onpointercancel=up;
  box.onwheel=e=>{ e.preventDefault(); const [px,py]=local(e); zoomTo(sc*Math.exp(-e.deltaY*0.0015),px,py); };
  zi.oninput=()=>zoomTo(sFromZ(+zi.value));
  $('crop-ok').onclick=()=>{
    if(gif){ C.photo=im.src; C.photoCrop=frame(); renderIdentity(); markDirty(); dlg.close(); return; }   // GIF gardé tel quel : il reste animé
    const o=document.createElement('canvas'); o.width=o.height=V; const ox=o.getContext('2d'); ox.imageSmoothingQuality='high';
    ox.fillStyle='#fff'; ox.fillRect(0,0,V,V); ox.drawImage(im,cx-V/2/sc,cy-V/2/sc,V/sc,V/sc,0,0,V,V);
    C.photo=o.toDataURL('image/jpeg',.85); delete C.photoCrop; renderIdentity(); markDirty(); dlg.close(); };
  draw();
}
$('b-addnote').onclick=()=>{ C.notes.unshift({id:Date.now(),title:'Nouvelle entrée',content:''}); renderNotes(); markDirty(); const i=$('notes').querySelector('input'); if(i){i.focus();i.select();} };
