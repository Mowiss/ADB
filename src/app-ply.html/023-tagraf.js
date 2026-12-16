let tagRaf=0; function renderTagsLive(){ if(tagRaf) return; tagRaf=requestAnimationFrame(()=>{ tagRaf=0; renderTags(); if(tagDrag){ const n=$('tags').querySelector(`.tagp[data-i="${tagDrag.tg.dataset.i}"]`); if(n){ n.classList.add('moving'); tagDrag.tg=n; } } }); }
window.addEventListener('resize',()=>renderTags());
function linkedZones(card,col){ if(col==='inv'){ if(isWeapon(card)) return handsOf(card); if(card.zone==='Combi') return []; if(card.itemType==='armor') return ARM_PARTS[card.zone]||[]; return []; } return card.bodyPart?[card.bodyPart]:[]; }

function statOpts(v){ return `<option value="">–</option>`+STATS.map(s=>`<option value="${s}" ${v===s?'selected':''}>${s}</option>`).join(''); }
const GRIP=`<svg viewBox="0 0 12 18" fill="currentColor"><circle cx="3" cy="3" r="1.5"/><circle cx="9" cy="3" r="1.5"/><circle cx="3" cy="9" r="1.5"/><circle cx="9" cy="9" r="1.5"/><circle cx="3" cy="15" r="1.5"/><circle cx="9" cy="15" r="1.5"/></svg>`;
const cell=(f,v)=>`<input class="c n" data-f="${f}" inputmode="numeric" value="${esc(v)}">`;
const NA='';
const openDesc=new Set();   // descriptions dépliées (affichage seulement, non sauvegardé)
const NAF=(lbl,tip)=>`<span class="fl off" title="${tip} : sans objet"><i>${lbl}</i><span class="c na">—</span></span>`;
const fld=(lbl,tip,inner)=>`<label class="fl" title="${tip}"><i>${lbl}</i>${inner}</label>`;
const L_STAT=()=>`${svgI('dice','var(--danger)')}Stat`, L_TH=()=>`${svgI('trophy','var(--c-for)')}Seuil`, L_PC=s=>`${svgI('box','#a0642b')}PC${s}`, L_PP=()=>`${svgI('shield','var(--c-res)')}PP`, L_B=()=>`${svgI('burst','#c9a646')}₿`;
function rowInv(it){
  const tk=typeKey(it), T=ITEM_TYPES[tk]||ITEM_TYPES.misc, w=isWeapon(it), t=it.itemType;
  let zoneCell='';
  if(w){ const hs=handsOf(it), v=hs.length===2?'Mains':hs[0]||''; zoneCell=`<select class="zc" data-f="hand" aria-label="Main">${[['','Rangée'],...((it.hands||1)===2?[['Mains','Deux mains']]:[['Main G','Main G'],['Main D','Main D'],['Mains','Deux mains']])].map(([k,l])=>`<option value="${k}" ${v===k?'selected':''}>${l}</option>`).join('')}</select>`; }
  else if(it.vmod) zoneCell=`<button type="button" class="inst" data-a="install" ${C.vehicle?'':'disabled'} title="${C.vehicle?`Installer sur ${esc(C.vehicle.name||'le véhicule')} (${it.vmod.slot} PC de soute)`:'Il faut un véhicule en service (Engin)'}">Installer</button>`;
  else if(t==='armor') zoneCell=`<select class="zc" data-f="zone" aria-label="Zone">${[['','Non portée'],...(t==='armor'?ARM_Z.map(z=>[z,z==='Combi'?'Combinaison':z]):ZONES.map(z=>[z,z]))].map(([k,l])=>`<option value="${k}" ${it.zone===k?'selected':''}>${l}</option>`).join('')}</select>`;
  const bp=t==='backpack';
  const f=[
    w?fld(L_STAT(),'Statistique utilisée',`<select class="c" data-f="stat" aria-label="Statistique">${statOpts(it.stat)}</select>`):t==='armor'?fld(L_STAT(),'Statistique modifiée quand l\'armure est portée',`<select class="c" data-f="stat" aria-label="Statistique">${statOpts(it.stat)}</select>`):NAF(L_STAT(),'Statistique'),
    w?fld('+ D','Dés ajoutés à la statistique',cell('diceBonus',it.diceBonus||0)):t==='armor'?fld('± D','Dés en plus ou en moins sur la statistique (ex. −1)',`<input class="c n" data-f="diceBonus" inputmode="text" value="${esc(it.diceBonus||0)}">`):NAF('+ D','Dés ajoutés'),
    w?fld(L_TH(),'Seuil de réussite',cell('successThreshold',it.successThreshold||8)):NAF(L_TH(),'Seuil'),
    !bp?fld(L_PC('−'),'Charge occupée',cell('weight',it.weight||0)):NAF(L_PC('−'),'Charge occupée'),
    bp?fld(L_PC('+'),'Charge ajoutée (sac)',cell('weight',it.weight||0)):NAF(L_PC('+'),'Charge ajoutée'),
    t==='armor'?fld(L_PP(),"Points d'armure",cell('armorPoints',it.armorPoints||0)):NAF(L_PP(),"Points d'armure"),
    w?fld(L_B(),'Consommation en Bastos à chaque tir',`<input class="c n" data-f="bastosCost" value="${esc(it.bastosCost??'-')}">`):NAF(L_B(),'Consommation en Bastos')];
  return `<div class="row ${handsOf(it).length||it.zone==='Équip'?'equipped':''}" data-id="${it.id}" data-col="inv">
    <div class="r1"><button type="button" class="grip" data-drag title="Glisser sur le corps" aria-label="Glisser sur le corps">${GRIP}</button>
      <span class="tico${objPh(it)?' tph':''}" data-drag title="${T.label}">${objPh(it)?`<img src="${esc(objPh(it))}" alt="" draggable="false">`:svgI(T.ico,T.col)}</span>
      <input class="nm" data-f="name" value="${esc(it.name)}" aria-label="Nom" title="${T.label}${rarIt(it)!=null?' · '+RARS[rarIt(it)][0]:''}"${rarSty(it).replace(/ title="[^"]*"/,'')}>
      ${zoneCell}${isEat(it)?`<button type="button" class="ib eat" data-a="eat" title="Consommer" aria-label="Consommer">${svgI('pill','#c0392b',1.8)}</button>`:''}<button type="button" class="ib info ${it.specialAbility||it.cat==='book'?'has':''} ${openDesc.has('inv'+it.id)?'on':''}" data-a="${it.cat==='book'?'read':'info'}" title="${it.cat==='book'?'Lire le livre':'Afficher ou masquer la description'}" aria-expanded="${openDesc.has('inv'+it.id)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01" stroke-width="2.4"/></svg></button></div>
    <div class="r2">${f.join('')}</div>
    <input class="ds" data-f="specialAbility" value="${esc(it.specialAbility)}" placeholder="Effets & description" aria-label="Effets et description" ${openDesc.has('inv'+it.id)?'':'hidden'}>
  </div>`;
}
function rowCyb(c){
  const T=CYB_TYPES[c.type]||CYB_TYPES.particularity;
  return `<div class="row cyb" data-id="${c.id}" data-col="cyb">
    <div class="r1"><button type="button" class="grip" data-drag title="Glisser sur le corps" aria-label="Glisser sur le corps">${GRIP}</button>
      <span class="tico${objPh(c)?' tph':''}" data-drag title="${T.label}">${objPh(c)?`<img src="${esc(objPh(c))}" alt="" draggable="false">`:svgI(T.ico,T.col)}</span>
      <input class="nm" data-f="name" value="${esc(c.name)}" aria-label="Nom">
      <select class="zc" data-f="bodyPart" aria-label="Zone">${[['',cybZones(c).length?'Non placée':'Non implantable'],...cybZones(c).map(z=>[z,z])].map(([k,l])=>`<option value="${k}" ${c.bodyPart===k?'selected':''}>${l}</option>`).join('')}</select>
      <button type="button" class="ib info ${c.ability?'has':''} ${openDesc.has('cyb'+c.id)?'on':''}" data-a="info" title="Afficher ou masquer la description" aria-expanded="${openDesc.has('cyb'+c.id)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01" stroke-width="2.4"/></svg></button></div>
    <div class="r2">${fld(L_STAT(),'Statistique utilisée',`<select class="c" data-f="stat" aria-label="Statistique">${statOpts(c.stat)}</select>`)}${fld('+ D','Dés ajoutés à la statistique',cell('diceBonus',c.diceBonus||0))}${fld(L_TH(),'Seuil de réussite',cell('successThreshold',c.successThreshold||8))}${c.type==='cybernetic'?fld(L_PC('−'),'Charge quand elle n\'est pas implantée',cell('weight',c.weight||0)):NAF(L_PC('−'),'Charge occupée')}${NAF(L_PC('+'),'Charge ajoutée')}${NAF(L_PP(),"Points d'armure")}${NAF(L_B(),'Consommation en Bastos')}</div>
    <input class="ds" data-f="ability" value="${esc(c.ability)}" placeholder="Effets & description" aria-label="Effets et description" ${openDesc.has('cyb'+c.id)?'':'hidden'}>
  </div>`;
}
/* fiche complète d'un objet : photo, rareté, caractéristiques, effets, description */
function itemSheet(it,col,onEdit){ const ph=objPh(it), r=rarIt(it), cyb=col==='cyb', T=cyb?(CYB_TYPES[it.type]||CYB_TYPES.particularity):(ITEM_TYPES[typeKey(it)]||ITEM_TYPES.misc);
  const row=(k,v)=>v===''||v==null?'':`<div class="isr"><span>${k}</span><b>${v}</b></div>`, W=!cyb&&(it.itemType==='weapon'||+it.hands>0);
  const rows=[row('Type',esc(T.label||''))+(it.sub?` `:''),it.sub?row('Rubrique',esc(it.sub)):'',W?row('Mains',+it.hands===2?'2 mains':'1 main'):'',it.stat?row('Statistique',esc(it.stat)):'',+it.diceBonus?row('Bonus de dés',`${+it.diceBonus>0?'+':''}${it.diceBonus} 🎲`):'',W?row('Seuil',`${it.successThreshold||8}+ 🏆`):'',
    it.weight!=null&&it.weight!==''?row('Encombrement',`${it.weight} 📦`):'',+it.armorPoints?row('Protection',`${it.armorPoints} 💙`):'',it.bastosCost&&it.bastosCost!=='-'?row('Coût par tir',`${esc(it.bastosCost)} ₿`):'',
    cyb&&it.loc?row('Emplacement',esc(it.loc)+(it.locN?` (${it.locN})`:'')):'',it.zone?row('Porté',esc(it.zone)):'',cyb&&it.bodyPart?row('Implanté',esc(it.bodyPart)):'',it.biotope?row('Biotope',esc(it.biotope)):'',r!=null?row('Rareté',`<span style="color:${RARS[r][1]}">${RARS[r][0]}</span>`):''].join('');
  const eff=cyb?(it.ability||''):(it.specialAbility||''), ds=it.description||'';
  openDialog(`<div class="isheet">${ph?`<img class="isph" src="${esc(ph)}" alt="" draggable="false">`:''}<h3${r!=null?` style="color:${RARS[r][1]}"`:''}>${esc(it.name||'Objet')}</h3><div class="isrows">${rows}</div>
    ${eff?`<div class="isb"><span class="cap">Effets & capacités</span><p>${esc(eff).replace(/\n/g,'<br>')}</p></div>`:''}${ds?`<div class="isb"><span class="cap">Description</span><p>${esc(ds).replace(/\n/g,'<br>')}</p></div>`:''}
    <div class="actions"><button class="btn ghost" type="button" id="is-edit">Modifier les effets</button><button class="btn" type="button" data-close>Fermer</button></div></div>`);
  $('is-edit').onclick=()=>{ dlg.close(); if(onEdit) onEdit(); }; }
/* bouton + : seulement pendant la dotation de départ, ou si le catalogue est ouvert (mode triche, ou le MJ à une table) */
function addBtnSync(){ const b=document.getElementById('b-additem'); if(!b) return; let ok=true; try{ ok=!!C.dotation||canAdd(); }catch(e){} b.classList.toggle('locked',!ok); }
function renderCards(){ setTimeout(addBtnSync,0);
  const rows=[...C.inventory.map(rowInv),...C.cybernetics.map(rowCyb)], SP=C.spells||[];
  $('inv').innerHTML=(rows.length?rows.join(''):`<div class="empty-frame">L'inventaire est vide. Le « + » ajoute un équipement, une cybernétique ou une mutation.</div>`);
  renderSpells();
}
/* ---------- SPELL : sortilèges rangés à part, avec l'affinité du mage (rosace des règles) ---------- */
const AFF=['Feu','Lumière','Vie','Air','Eau','Ombre','Mort','Terre'], AFF_E={Feu:'🔥',Lumière:'💡',Vie:'❤️',Air:'🌪️',Eau:'💧',Ombre:'🌑',Mort:'💀',Terre:'⛰️'}, AFF_C={Feu:'#f49a92',Lumière:'#f6d65a',Vie:'#9fd59a',Air:'#b5a1e1',Eau:'#8ec3ec',Ombre:'#a9abb8',Mort:'#8fd3c0',Terre:'#f2b483'};
const affOpts=v=>`<option value=""${v?'':' selected'}>✦ —</option>`+AFF.map(a=>`<option value="${a}"${v===a?' selected':''}>${AFF_E[a]} ${a}</option>`).join('');
const affMal=x=>{ const a=AFF.indexOf(C.affinity), b=AFF.indexOf(x.aff); if(a<0||b<0) return 0; const d=Math.min(Math.abs(a-b),8-Math.abs(a-b)); return [0,0,1,2,4][d]; };   /* affinité / voisine 0, 2 crans +1, 3 crans +2, opposée +4 */
function renderSpells(){ const SP=C.spells||[];
  if($('sp-aff')){ $('sp-aff').innerHTML=affOpts(C.affinity||''); $('sp-aff').style.setProperty('--ac',AFF_C[C.affinity]||'#c9cbd3'); }
  if($('spells')) $('spells').innerHTML=SP.length?SP.map(spellHTML).join(''):`<div class="empty-frame">Aucun sortilège. Le « + » invente un sort : son effet est libre, le MJ fixe sa difficulté.</div>`; }
/* ---------- sortilèges : inventés par le joueur, difficulté fixée par le MJ ; 3 réussites = sort appris ---------- */
const SPELL_I='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20 15 9"/><path d="m15 9 2-2"/><path d="M18 2v3M21 5h-3M20 9v2M22 10h-2M14 2v2M15 3h-2"/></svg>';
const spellNeed=x=>Math.max(1,(+x.base||1)+(x.learned?0:affMal(x)+(+x.malus||0))-(+x.book||0));   /* un sort demande toujours au moins 1 🏆 */
function spellHTML(x){ const st=[0,1,2].map(i=>i<(x.stars||0)?'★':'☆').join(''), am=affMal(x), bk=+x.book||0, n=spellNeed(x);
  const mods=[am?`+${am} affinité`:'',+x.malus>0?`+${x.malus} malus`:+x.malus<0?`−${-x.malus} maîtrise`:'',bk?`−${bk} livre`:''].filter(Boolean), det=mods.length?`${+x.base||1} ${mods.join(' ')}`:'';
  const dm=C.race==='demon'?' · démon : +1 🎲':'';
  return `<div class="spell${x.learned?' done':''}" data-spid="${x.id}" style="--ac:${AFF_C[x.aff]||'#d8c9f0'}">
    <div class="sp-top"><select class="sp-af" data-sp="aff" title="Affinité du sort"${x.learned?' disabled':''}>${affOpts(x.aff||'')}</select><input class="sp-nm" data-sp="name" value="${esc(x.name||'')}" placeholder="Nom du sort" aria-label="Nom du sort"><button class="sp-x" type="button" data-spa="del" title="Oublier ce sort">${svgI('x')}</button></div>
    <textarea class="sp-fx" data-sp="effect" rows="1" placeholder="Effet et/ou dégâts…" aria-label="Effet">${esc(x.effect||'')}</textarea>
    <div class="sp-bot">
      <span class="sp-st" title="${x.learned?'Sortilège appris':'Réussites : 3 pour pouvoir l\'apprendre'}">${st}</span>
      <span class="sp-r"><span class="sp-need">${x.learned?`<span>Nécessite <input type="number" min="1" max="30" data-sp="cost" value="${+x.base||1}" title="Coût verrouillé à l'apprentissage (modifiable au besoin)"> 🏆.</span>`:`<button class="sp-edn" type="button" data-spa="edit" title="Modifier le sort (difficulté du MJ, livre…)">Nécessite <b>${n}</b> 🏆.</button>${det?`<small>${esc(det)}</small>`:''}`}</span>
      <span class="sp-btns">${!x.learned&&(x.stars||0)>=3?`<button class="sp-ok" type="button" data-spa="learn" title="Verrouiller le coût du sort à ${n} 🏆">Apprendre ?</button>`:''}<button class="sp-go" type="button" data-spa="cast" title="Lancer avec les dés de SAVOIR${dm}">🎲 Lancer</button></span></span></div></div>`; }
function spellNew(){ spellEdit(null); }
function spellEdit(x){   /* éditeur de sortilège : le joueur l'invente, le MJ fixe la difficulté (et une réduction éventuelle : livre, maître) */
  const v=x||{name:'',effect:'',aff:C.affinity||'',base:2,book:0};
  openDialog(`<h3>${x?'Modifier le sortilège':'Nouveau sortilège'}</h3>
    <div class="sp-ed"><label>Nom<input class="line-in" id="spn-name" value="${esc(v.name||'')}" placeholder="Lame de givre"></label>
    <label>Effet et/ou dégâts<textarea class="line-in" id="spn-fx" rows="3" placeholder="La lame de mon arme se couvre de glace et inflige Entrave 🔗">${esc(v.effect||'')}</textarea></label>
    ${x&&x.learned?'':`<div class="sp-ed2"><label>Affinité<select class="line-in" id="spn-aff">${affOpts(v.aff||'')}</select></label><label>Difficulté (MJ) 🏆<input class="line-in" type="number" min="1" max="20" id="spn-base" value="${+v.base||1}"></label></div>`}
    <p class="meta" id="spn-need"></p></div>
    <div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn" type="button" id="spn-ok">${x?'Enregistrer':'Créer le sort'}</button></div>`); dlg.classList.add('dtop');
  const upd=()=>{ if(!$('spn-base')) return; const t={aff:$('spn-aff').value,base:+$('spn-base').value||1,malus:x?+x.malus||0:0,book:0}; const am=affMal(t); $('spn-need').textContent=`Nécessite ${spellNeed(t)} 🏆${am?` (dont +${am} d'affinité)`:''}.`; };
  ['spn-aff','spn-base'].forEach(k=>{ if($(k)) $(k).oninput=$(k).onchange=upd; }); upd(); setTimeout(()=>$('spn-name').focus(),50);
  $('spn-ok').onclick=()=>{ const o=x||{id:Date.now(),malus:0,stars:0,learned:false}; o.name=$('spn-name').value.trim()||'Nouveau sort'; o.effect=$('spn-fx').value.trim();
    if($('spn-base')){ o.aff=$('spn-aff').value; o.base=Math.max(1,Math.min(20,+$('spn-base').value||1)); o.book=0; }
    if(!x){ C.spells=C.spells||[]; C.spells.unshift(o); }
    dlg.close(); renderCards(); markDirty(); if(!$('spelldrw').classList.contains('open')) openDrawer('spelldrw'); }; }
function spellCast(x){ const D=derive(C), n=(D.r.SAV||0)+(C.race==='demon'?1:0);   /* Savoir arcanique : +1 🎲 pour les démons */ if(n<=0){ toast('Pas de dés de SAVOIR pour lancer ce sort.'); return; }
  let th=8; if(hasFx(C,'pasTop')) th+=1; const need=spellNeed(x), rolls=Array.from({length:n},()=>1+Math.floor(Math.random()*10)), ok=rolls.filter(r=>r>=th).length, win=ok>=need;
  let msg;
  if(x.learned) msg=win?'✨ Sort réussi.':'💨 Le sort échoue.';
  else if(win&&(x.stars||0)<3){ x.stars=(x.stars||0)+1; x.malus=Math.max(-1,(+x.malus||0)-1); msg=x.stars>=3?`✨ Sort réussi : ⭐⭐⭐ vous pouvez <b>valider l'apprentissage</b> à 🏆 ${spellNeed(x)}, ou continuer le bras de fer.`:`✨ Sort réussi : ${'⭐'.repeat(x.stars)}${'☆'.repeat(3-x.stars)} · difficulté 🏆 ${spellNeed(x)}.`; }
  else if(win){ x.malus=Math.max(-1,(+x.malus||0)-1); msg=`✨ Sort réussi : difficulté ramenée à 🏆 ${spellNeed(x)}.`; }
  else { x.malus=(+x.malus||0)+1; msg=`💨 Le sort échoue : difficulté portée à 🏆 ${spellNeed(x)}.`; }
  const crit=ok?0:rolls.filter(r=>r===1).length; if(crit){ C.pt=(+C.pt||0)+crit; msg+=` <b>Échec critique : +${crit} PT 🌀</b> (le rayonnement Oslow ronge votre esprit).`; renderDerived(); }   /* prix de la magie : chaque 1 d'un jet sans réussite = 1 PT */
  showRoll(`${x.name||'Sortilège'} · ${ok}/${need} 🏆`,rolls,th,`SAV ${n} dés${C.race==='demon'?' (dont +1 démon)':''}`);
  const v=document.querySelector('#dlg-body .verdict'); if(v) v.insertAdjacentHTML('afterend',`<p class="sp-res ${win?'win':'lose'}">${msg}</p>`);
  const rr=$('reroll'); if(rr){ rr.textContent='Relancer le sort'; rr.onclick=()=>spellCast(x); }
  renderCards(); markDirty(); }
$('spells').addEventListener('input',e=>{ const f=e.target.closest('[data-sp]'); if(!f) return; const x=(C.spells||[]).find(s=>s.id==f.closest('.spell').dataset.spid); if(!x) return;
  const k=f.dataset.sp; if(k==='cost'){ x.base=Math.max(1,Math.min(30,parseInt(f.value)||1)); x.book=0; markDirty(); return; }   /* coût verrouillé, retouchable à la main */
  x[k]=k==='base'?Math.max(1,Math.min(20,parseInt(f.value)||1)):k==='book'?Math.max(0,Math.min(20,parseInt(f.value)||0)):f.value; markDirty();
  if(k==='aff'){ const el=f.closest('.spell'); el.style.setProperty('--ac',AFF_C[x.aff]||'#d8c9f0'); }
  if(k!=='name'&&k!=='effect'){ const el=f.closest('.spell'), y=document.createElement('div'); y.innerHTML=spellHTML(x); el.querySelector('.sp-need').replaceWith(y.querySelector('.sp-need')); } });
$('sp-aff').addEventListener('change',e=>{ C.affinity=e.target.value; renderSpells(); markDirty(); });
$('sp-add').addEventListener('click',()=>spellNew());
$('spells').addEventListener('click',e=>{ const b=e.target.closest('[data-spa]'); if(!b) return; const L=C.spells||[], x=L.find(s=>s.id==b.closest('.spell').dataset.spid); if(!x) return;
  if(b.dataset.spa==='cast') spellCast(x); else if(b.dataset.spa==='edit') spellEdit(x);
  else if(b.dataset.spa==='learn'){ if(!confirm(`Apprendre « ${x.name} » ? Son coût sera verrouillé : nécessite ${spellNeed(x)} 🏆.`)) return; x.base=spellNeed(x); x.malus=0; x.book=0; x.learned=true; renderCards(); markDirty(); toast(`${x.name} : sortilège appris.`); } else if(b.dataset.spa==='del'){ if(!confirm(`Oublier « ${x.name} » ?`)) return; L.splice(L.indexOf(x),1); renderCards(); markDirty(); } });
/* pièces jointes des notes */
const MN_CLIP='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5l-7.8 7.8a5 5 0 0 1-7.1-7.1l8.3-8.3a3.3 3.3 0 0 1 4.7 4.7l-8.3 8.3a1.7 1.7 0 0 1-2.4-2.4l7.6-7.6"/></svg>';
/* pièce jointe : image réduite (1600 px max) ou fichier jusqu'à 3 Mo, gardée dans la note */
function attRead(f){ return new Promise((ok,ko)=>{ if(!f) return ko(); const rd=new FileReader(); rd.onerror=ko;
  if(/^image\//.test(f.type)&&!/svg|gif/.test(f.type)){ rd.onload=()=>{ const im=new Image(); im.onload=()=>{ const k=Math.min(1,1600/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k); c.getContext('2d').drawImage(im,0,0,c.width,c.height); ok({name:f.name,type:'image/webp',data:c.toDataURL('image/webp',.85)}); }; im.onerror=ko; im.src=rd.result; }; rd.readAsDataURL(f); return; }
  if(f.size>3e6){ toast('Pièce jointe trop lourde (3 Mo max)',true); return ko(); } rd.onload=()=>ok({name:f.name,type:f.type||'application/octet-stream',data:rd.result}); rd.readAsDataURL(f); }); }
const attHTML=a=>!a?'':`<div class="att">${/^image\//.test(a.type)?`<a href="${a.data}" target="_blank" class="att-img" data-a="attview"><img src="${a.data}" alt=""></a>`:''}<a class="att-f" href="${a.data}" download="${esc(a.name||'piece-jointe')}"${/pdf/.test(a.type||'')?' data-a="attview"':''}>${MN_CLIP}<span>${esc(a.name||'Pièce jointe')}</span></a><button class="ib" type="button" data-a="attdel" title="Retirer la pièce jointe">${svgI('x')}</button></div>`;
/*pdf*/
/* PDF lu dans l'appli (pdf.js hébergé dans res/lib/pdfjs), page par page, au lieu d'être téléchargé */
function pdfLib(){ if(window.pdfjsLib) return Promise.resolve(window.pdfjsLib); return new Promise((ok,ko)=>{ const s=document.createElement('script'); s.src='res/lib/pdfjs/pdf.min.js'; s.onload=()=>{ try{ pdfjsLib.GlobalWorkerOptions.workerSrc='res/lib/pdfjs/pdf.worker.min.js'; }catch(e){} ok(window.pdfjsLib); }; s.onerror=ko; document.head.appendChild(s); }); }
async function pdfInto(box,dataUrl){ box.innerHTML='<p class="pdfw" style="opacity:.6;text-align:center;margin:18px 0">Ouverture du PDF…</p>';
  try{ const L=await pdfLib(), b64=String(dataUrl).split(',')[1]||'', bin=atob(b64), u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i);
    const doc=await L.getDocument({data:u8}).promise; box.innerHTML=''; const W=Math.max(240,box.clientWidth||560), dpr=Math.min(2,window.devicePixelRatio||1);
    for(let i=1;i<=Math.min(doc.numPages,40);i++){ const pg=await doc.getPage(i), v0=pg.getViewport({scale:1}), sc=W/v0.width, v=pg.getViewport({scale:sc*dpr}), c=document.createElement('canvas'); c.width=v.width; c.height=v.height; c.style.cssText='display:block;width:100%;height:auto;margin:0 0 10px;box-shadow:0 2px 8px rgba(0,0,0,.25);background:#fff';
      box.appendChild(c); await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise; if(!box.isConnected) return; }
    if(doc.numPages>40) box.insertAdjacentHTML('beforeend',`<p style="opacity:.6;text-align:center">… ${doc.numPages-40} page(s) de plus : téléchargez le fichier.</p>`); }
  catch(e){ box.innerHTML='<p style="opacity:.7;text-align:center">Impossible d\'afficher ce PDF ici : téléchargez-le.</p>'; } }

function attView(a){ if(!a) return; if(/pdf/.test(a.type||'')||/^data:application\/pdf/.test(a.data||'')){ openDialog(`<h3>${esc(a.name||'Document')}</h3><div class="pdfv" style="max-height:70vh;overflow:auto"></div><div class="actions"><a class="btn ghost" href="${a.data}" download="${esc(a.name||'document.pdf')}">Télécharger</a><span style="flex:1"></span><button class="btn" type="button" data-close>OK</button></div>`); pdfInto(document.querySelector('#dlg-body .pdfv'),a.data); return; }
  openDialog(`<h3>${esc(a.name||'Pièce jointe')}</h3><img src="${a.data}" alt="" style="display:block;max-width:100%;max-height:70vh;margin:0 auto;border-radius:8px"><div class="actions"><a class="btn ghost" href="${a.data}" download="${esc(a.name||'image')}">Télécharger</a><span style="flex:1"></span><button class="btn" type="button" data-close>OK</button></div>`); }
/* FAME : un mur (agglo intérieur cyber) qui défile ; chaque succès est un tableau encadré, posé de biais — en haut le plus récent */
function fameFrame(f){ const k=Math.abs(Math.imul(f.id%2147483647|0,2654435761)>>>7), F=FAME_FR[f.fr]||FAME_FR['crth'[(k>>9)&3]], H=['#2b3a55','#3d2b4f','#1f4a44','#4a2f22','#23324a','#3b4220'];
  return {k,n:F[0],st:`--ar:${F[1]};--l:${F[2]};--r:${F[3]};--t:${F[4]};--b:${F[5]};--cl:${FAME_CL[F[0]]};--toile:${H[k%H.length]}${F[6]?`;--pt:${F[6]}`:''}`,
    in:`<div class="fame-toile${f.img?' photo':''}"${f.img?` style="background-image:url('${f.img}')"`:''}>${f.img?'':`<span class="fame-ico">${FAME_CUP_SVG}</span>`}</div>`}; }
const FAME_CUP_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5v1.5A3.5 3.5 0 0 0 8 11M17 6h2.5v1.5A3.5 3.5 0 0 1 16 11"/><path d="M12 14v3.5M8.5 20.5h7l-1-3h-5z"/></svg>';
const FAME_CL={cadre:'inset(0)',rond:'ellipse(50% 50%)',tri:'polygon(50% 0,100% 100%,0 100%)',hexa:'polygon(50% 0,100% 24%,100% 76%,50% 100%,0 76%,0 24%)'};
const FAME_FR={c:['cadre','365/363','15.9%','14.2%','16.0%','14.9%'],r:['rond','411/408','15.8%','16.8%','15.9%','16.9%'],t:['tri','437/387','17.4%','16.7%','19.9%','16.8%','35%'],h:['hexa','365/415','16.2%','14.8%','15.7%','14.9%']};
function renderFameP(){ const B=$('home-body'); if(!B) return; const L=(C.fame||[]).slice().sort((a,b)=>b.at-a.at), CUP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5v1.5A3.5 3.5 0 0 0 8 11M17 6h2.5v1.5A3.5 3.5 0 0 1 16 11"/><path d="M12 14v3.5M8.5 20.5h7l-1-3h-5z"/></svg>';
  const H=['#2b3a55','#3d2b4f','#1f4a44','#4a2f22','#23324a','#3b4220'], d=t=>new Date(t).toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric'});
  B.innerHTML=`<div class="fame-wall">${L.length?L.map(f=>{ const k=Math.abs(Math.imul(f.id%2147483647|0,2654435761)>>>7), rot=f.rot!=null?f.rot:((k%101)/10-5), dx=((k>>4)%5-2)*4, F=FAME_FR[f.fr]||FAME_FR['crth'[(k>>9)&3]];
    return `<div class="fame-row"><i class="fame-dot"></i><div class="fame-txt"><div class="fame-l">${d(f.at)} - ${esc(f.title)}</div>${f.desc?`<p>${esc(f.desc)}</p>`:''}</div>
      <figure class="fame-tab" style="--rot:${rot}deg;--dx:${dx}px;--toile:${H[k%H.length]}"><div class="fame-cadre" style="--ar:${F[1]};--l:${F[2]};--r:${F[3]};--t:${F[4]};--b:${F[5]};--cl:${FAME_CL[F[0]]}${F[6]?`;--pt:${F[6]}`:''}"><div class="fame-toile${f.img?' photo':''}"${f.img?` style="background-image:url('${f.img}')"`:''}>${f.img?'':`<span class="fame-ico">${CUP}</span>`}</div><img src="res/fame/${F[0]}.png" alt=""></div>${f.pe?`<span class="fame-pe"><i></i><b>PE🧠 ${f.pe}</b></span>`:''}</figure></div>`; }).join('')
    :'<p class="fame-empty">Aucun succès pour l\'instant. Le maître du destin vous en attribuera au fil de vos exploits.</p>'}</div>`; fameSwingWire(B); }
/* étiquettes PE : pendule amorti, poussé par la vitesse de défilement */
function fameSwingWire(B){ if(B._sw) return; B._sw=1; let ly=B.scrollTop, lt=performance.now(), raf=0; const st=new Map();
  const tick=()=>{ raf=0; let live=false; B.querySelectorAll('.fame-pe').forEach((e,i)=>{ const o=st.get(e)||{a:0,v:0}; const k=.018+(i%3)*.004; o.v+=-k*o.a-.06*o.v; o.a+=o.v; o.a=Math.max(-38,Math.min(38,o.a)); st.set(e,o); e.style.setProperty('--sw',o.a.toFixed(2)+'deg'); if(Math.abs(o.a)>.05||Math.abs(o.v)>.05) live=true; }); if(live) raf=requestAnimationFrame(tick); };
  B.addEventListener('scroll',()=>{ const now=performance.now(), dy=B.scrollTop-ly, dt=Math.max(8,now-lt); ly=B.scrollTop; lt=now; const imp=Math.max(-3,Math.min(3,dy/dt*.7));
    B.querySelectorAll('.fame-pe').forEach((e,i)=>{ const o=st.get(e)||{a:0,v:0}; o.v+=imp*(.8+(i%4)*.12); st.set(e,o); }); if(!raf) raf=requestAnimationFrame(tick); },{passive:true}); }
const bkKey=b=>String((b&&b.name)||'').trim().toLowerCase();
function bookHas(it){ const k=bkKey(it); return !!k&&(C.notes||[]).some(n=>n.book&&bkKey(n.book)===k); }
function bookNote(it){ C.notes=Array.isArray(C.notes)?C.notes:[]; if(bookHas(it)){ toast(`${it.name||'Ce livre'} est déjà dans votre bibliothèque`); return false; } C.notes.unshift({id:Date.now()+Math.floor(Math.random()*1e5),title:it.name||'Livre',content:'',book:it}); renderNotes(); return true; }
let NT_TAB='notes', NT_DOC=true;   /* journal : onglet Notes / Livres ; documents du MJ sous un séparateur repliable */
function renderNotes(){
  const L=C.notes||[], books=L.filter(n=>n.book), docs=L.filter(n=>!n.book&&n.mjId), own=L.filter(n=>!n.book&&!n.mjId); if((NT_TAB==='books'&&!books.length)||(NT_TAB==='docs'&&!docs.length)) NT_TAB='notes';
  const bkCov=b=>(b&&(b.img||b.cover||(b.data&&b.data.cover)))||'';
  const bookH=n=>{ const b=n.book||{}, c=bkCov(b), h=[...String(n.title||'')].reduce((a,ch)=>Math.imul(a^ch.charCodeAt(0),16777619)>>>0,2166136261)%360;
    return `<div class="note bkc" data-id="${n.id}"><button class="bkc-cv" type="button" data-a="noteread" aria-label="Lire ${esc(n.title||'Livre')}" style="--bh:${h}">${c?`<img src="${esc(c)}" alt="" loading="lazy">`:`<span class="bkc-gen"><b>${esc(n.title||'Livre')}</b></span>`}</button><span class="bkc-t">${esc(n.title||'Livre')}</span><button class="bkc-x" type="button" data-a="delnote" aria-label="Retirer le livre">${svgI('x')}</button></div>`; };
  const docH=n=>`<div class="note mj" data-id="${n.id}"><div class="top"><span class="mjt">${esc(n.title||'')}<small>Maître du destin</small></span></div><div class="mjc">${esc(n.content||'')}</div>${attHTML(n.att).replace(/<button[^>]*data-a="attdel"[\s\S]*?<\/button>/,'')}</div>`;
  const ownH=n=>`<div class="note" data-id="${n.id}"><div class="top"><input class="line-in" data-nf="title" value="${esc(n.title)}" aria-label="Titre"><button class="ib" type="button" data-a="noteatt" title="Joindre un fichier">${MN_CLIP}</button><button class="ib" type="button" data-a="delnote" title="Supprimer l'entrée">${svgI('x')}</button></div><textarea data-nf="content" aria-label="Contenu">${esc(n.content)}</textarea>${attHTML(n.att)}</div>`;
  const tb=(k,l,n)=>`<button type="button" role="tab" data-nt="${k}" class="${NT_TAB===k?'on':''}">${l}${n?`<em>${n}</em>`:''}</button>`;
  const tabs=(books.length||docs.length)?`<div class="ntabs" role="tablist">${tb('notes','Notes',own.length)}${books.length?tb('books','Livres',books.length):''}${docs.length?tb('docs','Documents',docs.length):''}</div>`:'';
  const body=NT_TAB==='books'?`<div class="bkc-grid">${books.map(bookH).join('')}</div>`:NT_TAB==='docs'?docs.map(docH).join('')
    :(own.length?own.map(ownH).join(''):`<p class="empty-note">Le journal est vide. Ajoutez une entrée pour noter un indice, un contact ou une dette.</p>`);
  $('notes').innerHTML=tabs+body;
  $('b-addnote').style.visibility=NT_TAB==='notes'?'':'hidden';
}
$('notes').addEventListener('click',e=>{ const b=e.target.closest('[data-nt]'); if(!b) return; NT_TAB=b.dataset.nt; renderNotes(); });
function renderAll(){ renderFameP(); renderIdentity(); renderCards(); renderDerived(); renderNotes(); }

/* =========================================================
   INTERACTIONS
   ========================================================= */
function changePv(delta){
  const D=derive(C), old=C.pv, nv=Math.min(D.pvMax,Math.max(-1,old+delta));
  if(nv!==old){
    if(nv<=4&&nv>0&&old>4) addFx('pasTop');
    else if(nv<=0&&old>0){ delFx('pasTop'); addFx('stun'); }
    else if(nv>0&&nv<=4&&old<=0){ delFx('stun'); addFx('pasTop'); }
    else if(nv>=5&&old<5){ delFx('pasTop'); delFx('stun'); }
  }
  C.pv=nv;
}
function clampPv(){ const D=derive(C); if(C.pv>D.pvMax) C.pv=D.pvMax; }
function toggleFracture(z){ const i=C.fractures.indexOf(z); if(i>=0){ C.fractures.splice(i,1); toast(`${z} soigné`);} else { C.fractures.push(z); toast(`Fracture : ${z} (${FRACTURE_STAT[z]} / 2)`);} clampPv(); renderDerived(); renderCards(); markDirty(); const tp=$('zone-tip'); if(tp&&tp.classList.contains('show')) tp.textContent=`${z} · ${C.fractures.includes(z)?'clic : soigner':'clic : fracturer'} (${FRACTURE_STAT[z]})`; }
function takeHand(it,target){
  const want=target==='Mains'?['Main G','Main D']:[target];
  const cur=handsOf(it);
  if(cur.length&&(target==='Mains'||cur.includes(target))){ it.zone=''; it.equipped=false; return; }
  const busy=C.inventory.filter(o=>o!==it&&handsOf(o).some(h=>want.includes(h)));
  if(busy.length){ toast(`${want.length>1?'Les mains sont':want[0]+' est'} déjà prise${want.length>1?'s':''} : rangez d'abord ${busy.map(b=>b.name||'l\'arme').join(', ')}.`); return; }
  it.zone=target; it.equipped=true;
}
const listOf=col=>col==='inv'?C.inventory:col==='bank'?C.bankInventory:C.cybernetics;
const findCard=el=>{ const card=el.closest('.row:not(.head)'); if(!card) return {}; const list=listOf(card.dataset.col); return {card,list,it:list.find(x=>x.id===+card.dataset.id)}; };

document.addEventListener('click',e=>{
  const pm=e.target.closest('[data-pm]');
  if(pm&&window.__ADB_SHEET_VIEW){ if(pm.dataset.pm==='pv') parent.postMessage({__adbPv:+pm.dataset.d},'*'); return; }
  if(pm){ const k=pm.dataset.pm,d=+pm.dataset.d; const dl=drunkLvl(); if(!dl) C.ptAbs=0; if(k==='pt'&&d>0&&dl&&(+C.ptAbs||0)<dl){ C.ptAbs=(+C.ptAbs||0)+1; toast(`🍷 Point de Tourment absorbé par l'ivresse (${C.ptAbs}/${dl})`); markDirty(); return; }   /* Pompette I/II/III absorbe 1/2/3 PT */
    if(k==='pv') changePv(d); else C[k]=Math.max(0,(+C[k]||0)+d); if(k==='pt') clampPv(); renderDerived(); renderCards(); markDirty(); return; }
  const rl=e.target.closest('[data-roll]'); if(rl){ rollItem(STAT_INFO[rl.dataset.roll].name,rl.dataset.roll,0,8); return; }
  const z=e.target.closest('#zones .zone'); if(z){ toggleFracture(z.dataset.zone); return; }
  const fd=e.target.closest('[data-fxdel]'); if(fd&&window.__ADB_SHEET_VIEW){ parent.postMessage({__adbFx:{del:+fd.dataset.fxdel}},'*'); return; }
  if(fd){ C.effects=C.effects.filter(x=>x.id!==+fd.dataset.fxdel); clampPv(); renderDerived(); renderCards(); markDirty(); return; }
  const fe=e.target.closest('[data-fxedit]'); if(fe){ fxDialog(C.effects.find(x=>x.id===+fe.dataset.fxedit)); return; }
  const hl=e.target.closest('[data-heal]'); if(hl){ toggleFracture(hl.dataset.heal); return; }
  const tg=e.target.closest('.tagp,.iic,#itip');
  if(tg&&(e.target.closest('[data-tagread]')||e.target.closest('[data-tageat]'))){ closeItemTips(); const list=listOf(tg.dataset.col), it=list.find(x=>x.id===+tg.dataset.id); if(!it) return;
    if(e.target.closest('[data-tagread]')) bookRead(it); else consumeItem(it,list); return; }
  if(tg&&(e.target.closest('[data-tagx]')||e.target.closest('[data-tagroll]'))){ closeItemTips(); const list=listOf(tg.dataset.col), it=list.find(x=>x.id===+tg.dataset.id); if(!it) return;
    if(e.target.closest('[data-tagroll]')){ tg.dataset.col==='inv'?useItem(it,true):rollItem(it.name||'Capacité',it.stat,it.diceBonus,it.successThreshold); return; }
    if(C.tagPos) delete C.tagPos[tg.dataset.col+it.id];
    if(tg.dataset.col==='cyb') it.bodyPart=''; else { it.zone=''; it.equipped=false; }
    renderCards(); renderDerived(); markDirty(); return; }
  const a=e.target.closest('.row [data-a]');
  if(a){ const {list,it,card}=findCard(a); if(!it) return;
    if(a.dataset.a==='del'){ openDialog(`<h3>Êtes-vous sûr ?!</h3><p>Supprimer <b>${esc(it.name||'cet élément')}</b> ?</p><div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn danger" type="button" id="del-ok">Supprimer</button></div>`);
      $('del-ok').onclick=()=>{ const i=list.indexOf(it); if(i>=0) list.splice(i,1); renderCards(); renderDerived(); markDirty(); dlg.close(); }; return; }
    else if(a.dataset.a==='eat'){ consumeItem(it,list); return; }
    else if(a.dataset.a==='read'){ bookRead(it,()=>{ const i=list.indexOf(it); if(i>=0) list.splice(i,1); renderCards(); renderDerived(); markDirty(); toast(`${it.name} s'est désintégré entre vos doigts.`); }); }
    else if(a.dataset.a==='info'){ itemSheet(it,card.dataset.col,()=>{ const k=card.dataset.col+it.id; openDesc.add(k); const ds=card.querySelector('.ds'); if(ds){ ds.hidden=false; a.classList.add('on'); a.setAttribute('aria-expanded','true'); ds.focus(); } }); return; }   /* i : la fiche complète de l'objet */
    else if(a.dataset.a==='unassign'){ if(card.dataset.col==='cyb') it.bodyPart=''; else { it.zone=''; it.equipped=false; } }
    else if(a.dataset.a==='combi'){ it.zone=it.zone==='Combi'?'':'Combi'; }
    else if(a.dataset.a==='use'){ card.dataset.col==='inv'?useItem(it):rollItem(it.name||'Capacité',it.stat,it.diceBonus,it.successThreshold); return; }
    renderCards(); renderDerived(); markDirty(); return; }
  { const nt=e.target.closest('.note'), n=nt&&C.notes.find(x=>x.id===+nt.dataset.id);
    if(n&&e.target.closest('[data-a="noteatt"]')){ const inp=document.createElement('input'); inp.type='file'; inp.onchange=async()=>{ try{ n.att=await attRead(inp.files[0]); renderNotes(); markDirty(); }catch(x){} }; inp.click(); return; }
    if(n&&e.target.closest('[data-a="attdel"]')){ delete n.att; renderNotes(); markDirty(); return; }
    if(n&&e.target.closest('[data-a="attview"]')){ e.preventDefault(); attView(n.att); return; } }
  const rd=e.target.closest('[data-a="noteread"]'); if(rd){ const n=C.notes.find(x=>x.id===+rd.closest('.note').dataset.id); if(n&&n.book) bookRead({name:n.book.name,data:n.book,img:n.book.img}); return; }
  const dn=e.target.closest('[data-a="delnote"]'); if(dn){ const id=+dn.closest('.note').dataset.id; C.notes=C.notes.filter(n=>n.id!==id); renderNotes(); markDirty(); return; }
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='f-name'){ C.name=t.value; markDirty(); nmNk(); return; }
  if(t.id&&t.id.startsWith('sc-')){ const v=t.value.replace(/\D/g,''); if(v!==t.value) t.value=v; C.stats[t.id.slice(3)]=Math.min(99,parseInt(v)||0); clampPv(); renderDerived(); markDirty(); return; }
  if(t.tagName!=='SELECT'&&t.dataset.f){ const {it}=findCard(t); if(!it) return; const f=t.dataset.f;
    it[f]=['diceBonus','successThreshold','weight','armorPoints'].includes(f)?(parseInt(String(t.value).replace(/[−–]/,'-'))||0):t.value;
    if(['weight','armorPoints','name'].includes(f)) renderDerived();
    markDirty(); return; }
  const nt=t.closest('.note'); if(nt){ const n=C.notes.find(x=>x.id===+nt.dataset.id); if(n){ n[t.dataset.nf]=t.value; markDirty(); } }
});
// numéros modifiés dans une vignette : rafraîchir le résumé et le bouton d'attaque en sortie de champ
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='f-race'){ C.race=t.value; clampPv(); renderDerived(); renderCards(); markDirty(); return; }
  if(t.closest('.row')&&t.dataset.f){ const {it,card}=findCard(t); if(!it) return;
    if(t.tagName==='SELECT'&&t.dataset.f==='type'&&card.dataset.col==='inv'){ const v=t.value; if(v.startsWith('weapon')){ const was=isWeapon(it); it.itemType='weapon'; it.hands=v==='weapon2'?2:1; if(!was) it.zone=''; if(it.hands===2&&handsOf(it).length) it.zone='Mains'; } else { if(isWeapon(it)) it.zone=''; it.itemType=v; it.hands=null; if(v!=='armor'&&!ZONES.includes(it.zone)) it.zone=''; if(v==='armor'&&it.zone&&!ARM_Z.includes(it.zone)) it.zone=armZoneOf(it.zone); } it.equipped=handsOf(it).length>0; }
    else if(t.dataset.f==='hand'){ const v=t.value; if(!v){ it.zone=''; it.equipped=false; } else assign('inv',it,v==='Mains'?{hand:'Main G',both:true}:{hand:v}); }
    else if(t.tagName==='SELECT') it[t.dataset.f]=t.value;
    if(t.tagName==='SELECT'||['diceBonus','successThreshold','stat'].includes(t.dataset.f)){ renderCards(); renderDerived(); markDirty(); } }
});
// survol : vignette ↔ zone du corps
