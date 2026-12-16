let tipZone=null;
document.addEventListener('mouseover',e=>{
  if(document.body.classList.contains('dragmode')) return;
  const tp=e.target.closest('.tagp');
  const card=tp?document.querySelector(`.row[data-id="${tp.dataset.id}"][data-col="${tp.dataset.col}"]`):e.target.closest('.row:not(.head)');
  document.querySelectorAll('#zones .zone.hl,.bone.hl').forEach(z=>z.classList.remove('hl'));
  if(card){ const {it}=findCard(card); if(it) (card.dataset.col==='inv'&&it.zone==='Combi'?ZONES:linkedZones(it,card.dataset.col).map(armOf)).forEach(z=>{ const el=document.querySelector(`#zones .zone[data-zone="${z}"]`); if(el) el.classList.add('hl'); document.querySelectorAll(`.bone[data-zone="${z}"]`).forEach(b=>b.classList.add('hl')); }); }
  const zone=e.target.closest('#zones .zone');
  document.querySelectorAll('.row.hi').forEach(c=>c.classList.remove('hi'));
  const tip=$('zone-tip');
  if(zone){ const z=zone.dataset.zone; document.querySelectorAll(`.bone[data-zone="${z}"]`).forEach(b=>b.classList.add('hl'));
    document.querySelectorAll('.row').forEach(c=>{ const it=listOf(c.dataset.col).find(x=>x.id===+c.dataset.id); if(it&&(linkedZones(it,c.dataset.col).map(armOf).includes(z)||(c.dataset.col==='inv'&&it.zone==='Combi'))) c.classList.add('hi'); });
    const g=ZONE_GEO[z], fig=$('figure'), sc=fig.clientWidth/910;
    tip.textContent=`${z} · ${C.fractures.includes(z)?'clic : soigner':'clic : fracturer'} (${FRACTURE_STAT[z]})`;
    tip.style.left=(g.a[0]*sc)+'px'; tip.style.top=(g.a[1]*sc)+'px'; tip.classList.add('show');
  } else tip.classList.remove('show');
});

/* sexe du personnage : change l'apparence vue par les autres joueurs en 3D */
function sexPaint(){ const b=$('f-sexe'); if(!b) return; const f=C.sexe==='f'; b.textContent=f?'♀':'♂'; b.classList.toggle('f',f); b.title=(f?'Femme':'Homme')+' (toucher pour changer)'; }
document.addEventListener('click',e=>{ if(!e.target.closest('#f-sexe')) return; C.sexe=C.sexe==='f'?'h':'f'; sexPaint(); markDirty(); });
document.addEventListener('click',e=>{ const ef=e.target.closest('.stat .eff'); if(!ef) return; const st=ef.closest('.stat'); st.classList.add('editing'); const i=st.querySelector('.statin'); i.focus(); i.select(); });
document.addEventListener('focusout',e=>{ if(e.target.classList&&e.target.classList.contains('statin')) e.target.closest('.stat').classList.remove('editing'); });
/* Glisser-déposer : une ligne de l'inventaire sur une zone du corps ou une main */
let drag=null;
const isMisc=it=>!isWeapon(it)&&it.itemType!=='armor'&&it.itemType!=='backpack'&&!it.vmod;
const bankable=d=>d.col==='inv'||(d.col==='cyb'&&d.it.type==='cybernetic');
function dropTarget(x,y){ const el=document.elementFromPoint(x,y); if(!el) return null;
  if(drag&&drag.col==='bank'){ const ib=el.closest('#bank-invdrop,.vtab[data-drawer="invpanel"]'); return ib?{toinv:true,el:$('bank-invdrop')}:null; }
  const ib=el.closest('#inv-bankdrop'); if(ib&&drag&&bankable(drag)) return {bank:true,el:ib};
  const fl=el.closest('#inv-floordrop'); if(fl&&drag&&drag.col==='inv') return {floor:true,el:fl};
  const tr=el.closest('#b-additem'); if(tr) return {trash:true,el:tr};
  const bk=el.closest('.vtab[data-drawer="bank"]'); if(bk&&drag&&bankable(drag)) return {bank:true,el:bk};
  if(drag&&drag.col==='inv'&&isMisc(drag.it)){ const F=$('figure').getBoundingClientRect(), k=F.width/910, sx=(x-F.left)/k-IORB.cx, sy=IORB.cy-(y-F.top)/k, r=Math.hypot(sx,sy); let a=Math.atan2(sy,sx)*180/Math.PI; if(a<0) a+=360;
    return r>IORB.r-90&&r<IORB.r+90&&a>=IORB.L[0]-12&&a<=IORB.L[1]+12?{equip:true,el:$('ireq')}:null; }
  const h=el.closest('.hand-t'); if(h) return {hand:h.dataset.hand,el:h};
  const z=el.closest('#zones .zone'); if(z){ const F=$('figure').getBoundingClientRect(); return {zone:z.dataset.zone,el:z,y:(y-F.top)/(F.width/910)}; } return null; }
/* implantation verrouillée : un mod du catalogue ne va que sur ses zones (loc) */
const LOC_Z={'Tête':['Tête'],'Corps':['Corps'],'Bras':['Bras G','Bras D'],'Jambes':['Jambe G','Jambe D'],'Disk':[]};
const cybZones=c=>(c&&c.loc&&LOC_Z[c.loc])||ZONES;
function assign(col,it,t){
  if(col==='cyb'){ const z=t.zone||armOf(t.hand), ok=cybZones(it);
    if(!ok.includes(z)){ toast(ok.length?`${it.name||'Ce mod'} s'implante seulement : ${ok.join(' / ')}.`:`${it.name||'Ce disque'} ne s'implante pas : il se lit avec un lecteur D-I-S-K.`); return; }
    it.bodyPart=z; toast(`${it.name||'Élément'} → ${it.bodyPart}`); return; }
  if(isWeapon(it)){
    let h=t.hand||(t.zone==='Bras G'?'Main G':t.zone==='Bras D'?'Main D':null);
    if(!h){ toast('Une arme se tient en main : déposez-la sur une main ou un bras.'); return; }
    let want=(it.hands||1)===2||t.both?'Mains':h;
    const cur=handsOf(it); if(!t.both&&(it.hands||1)!==2&&cur.length===1&&cur[0]!==h&&!t.fromSel) want='Mains';   // déjà dans l'autre main : à deux mains
    const need=want==='Mains'?HANDS:[want];
    const busy=C.inventory.find(o=>o!==it&&isWeapon(o)&&handsOf(o).some(x=>need.includes(x)));
    if(busy){ toast(`Main occupée par ${busy.name||'une arme'} : déséquipez-la d'abord.`); return; }
    it.zone=want; it.equipped=true; return;
  }
  if(it.itemType==='armor'){ it.zone=armZoneOf(t.zone||armOf(t.hand),t.y||0); toast(`${it.name||'Armure'} → ${it.zone}`); return; }
  if(it.itemType==='backpack') return;
  if(t.equip){ it.zone='Équip'; toast(`${it.name||'Objet'} accroché à l'équipement`); }
}
document.addEventListener('pointerdown',e=>{
  const g=e.target.closest('[data-drag]'); if(!g||e.button>0) return;
  const {card,it}=findCard(g); if(!it) return; e.preventDefault();
  const ic=card.querySelector('.tico').innerHTML;
  const gh=document.createElement('div'); gh.className='ghost-drag'; gh.innerHTML=`${ic}<span>${esc(it.name||'Élément')}</span><small>${card.dataset.col==='bank'?'vers l\'inventaire':card.dataset.col==='inv'&&isMisc(it)?'sur l\'équipement':'sur le corps'}</small>`; document.body.appendChild(gh);
  drag={card,it,col:card.dataset.col,gh,target:null,x:e.clientX,y:e.clientY,moved:false};
  card.classList.add('dragging'); document.body.classList.add('dragmode','drag-'+card.dataset.col); if(card.dataset.col==='inv'&&isMisc(it)) document.body.classList.add('drag-misc'); if(bankable({col:card.dataset.col,it})) document.body.classList.add('drag-bankable'); if(card.dataset.col!=='bank') $('b-additem').classList.add('trash'); $('b-additem').title='Lâcher ici pour retirer de l\'inventaire';
  gh.style.left=e.clientX+'px'; gh.style.top=e.clientY+'px';
  const loop=()=>{ if(!drag) return; if(drag.y<70) window.scrollBy(0,-14); else if(drag.y>innerHeight-50) window.scrollBy(0,14); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
});
document.addEventListener('pointermove',e=>{
  if(!drag) return; drag.x=e.clientX; drag.y=e.clientY; drag.moved=true;
  drag.gh.style.left=e.clientX+'px'; drag.gh.style.top=e.clientY+'px';
  const t=dropTarget(e.clientX,e.clientY);
  document.querySelectorAll('.drop').forEach(x=>x.classList.remove('drop'));
  if(t&&t.trash){ t.el.classList.add('drop'); drag.gh.classList.add('bin'); } else drag.gh.classList.remove('bin');
  if(t&&(t.bank||t.toinv||t.floor)){ t.el.classList.add('drop'); }
  else if(t&&!t.trash){ let el=t.el; if(isWeapon(drag.it)&&drag.col==='inv'&&t.zone&&/Bras/.test(t.zone)) el=document.querySelector(`.hand-t[data-hand="${t.zone.replace('Bras','Main')}"]`); el.classList.add('drop'); }
  drag.target=t;
});
function endDrag(ok){
  if(!drag) return; const d=drag; drag=null;
  d.gh.remove(); d.card.classList.remove('dragging'); document.body.classList.remove('dragmode','drag-inv','drag-cyb','drag-bank','drag-bankable','drag-misc'); $('b-additem').classList.remove('trash'); $('b-additem').title='Ajouter à l\'inventaire';
  document.querySelectorAll('.drop').forEach(x=>x.classList.remove('drop'));
  if(ok&&d.target&&d.target.bank){ bankDeposit(d.it,d.col); return; }
  if(ok&&d.target&&d.target.toinv){ bankWithdraw(d.it); return; }
  if(ok&&d.target&&d.target.floor){ if(typeof netDropItem!=='function'||!netDropItem(d.it)){ toast('Lâcher au sol : il faut être à une table de jeu.'); return; } const L=listOf(d.col); L.splice(L.indexOf(d.it),1); renderCards(); renderDerived(); markDirty(); toast(`${d.it.name||'Objet'} ${window.__adbHub?'posé sur la table':'lâché au sol'}`); return; }
  if(ok&&d.target&&d.target.trash){ const it=d.it, col=d.col;   /* poubelle : on demande confirmation, les cibles sont proches */
    openDialog(`<h3>Êtes-vous sûr ?!</h3><p>Jeter <b>${esc(it.name||'cet objet')}</b> ? Il sera retiré de votre ${col==='cyb'?'corps':'inventaire'}.</p><div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn danger" type="button" id="trash-ok">Jeter</button></div>`);
    $('trash-ok').onclick=()=>{ syncCat(); const L=listOf(col), i=L.indexOf(it); if(i>=0) L.splice(i,1); renderCards(); renderDerived(); markDirty(); dlg.close(); toast(`${it.name||'Objet'} jeté (toujours au catalogue)`); }; return; }
  if(ok&&d.target){ assign(d.col,d.it,d.target); renderCards(); renderDerived(); markDirty(); }
}
document.addEventListener('pointerup',()=>endDrag(true));
document.addEventListener('pointercancel',()=>endDrag(false));
document.addEventListener('keydown',e=>{ if(e.key==='Escape') endDrag(false); });

/* Dés : pool de D10, seuil 8 par défaut, « Pas top top » = seuil +1 */
function rollItem(label,stat,bonus,threshold){
  const D=derive(C); const n=(D.r[stat]||0)+(+bonus||0);
  if(n<=0){ toast('Pas assez de dés pour ce jet.'); return; }
  let th=+threshold||8; if(hasFx(C,'pasTop')) th+=1;
  showRoll(label,Array.from({length:n},()=>1+Math.floor(Math.random()*10)),th,stat?`${stat} ${D.r[stat]}${bonus?` + ${bonus}`:''} dés`:'');
}
const SHELL='<svg viewBox="0 0 10 24"><path d="M2 9.5C2 5 3.4 1.5 5 1.5S8 5 8 9.5z" fill="#c9883a"/><rect x="2" y="9.5" width="6" height="11" fill="#e6b450"/><rect x="1.3" y="20" width="7.4" height="2.6" rx=".6" fill="#b7862e"/><rect x="3.2" y="10.5" width="1.2" height="9" fill="#f6d98a"/></svg>';
function shellBurst(cost){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
  const src=$('bastos-val'); if(!src) return 0; const r=src.getBoundingClientRect(); if(!r.width||r.bottom<0||r.top>innerHeight) return 0; const lay=document.body;
  const n=Math.max(3,Math.min(cost,8)), x0=r.left+r.width/2, y0=r.top+r.height/2;
  for(let i=0;i<n;i++){
    const el=document.createElement('div'); el.className='shell'; el.innerHTML=SHELL; el.style.opacity='0'; lay.appendChild(el);
    el.style.left=x0+'px'; el.style.top=y0+'px';
    const dx=(Math.random()*2-1)*90, up=-(70+Math.random()*60), rot=(Math.random()<.5?-1:1)*(360+Math.random()*540);
    // invisible pendant son petit décalage de départ : aucune douille ne reste plantée sur le total
    el.animate([{transform:'translate(-50%,-50%) rotate(0deg) scale(.6)',opacity:0},
                {transform:`translate(calc(-50% + ${dx*.15}px), calc(-50% + ${up*.25}px)) rotate(${rot*.15}deg)`,opacity:1,offset:.08},
                {transform:`translate(calc(-50% + ${dx*.7}px), calc(-50% + ${up}px)) rotate(${rot*.6}deg)`,opacity:1,offset:.45},
                {transform:`translate(calc(-50% + ${dx}px), calc(-50% + ${up+140}px)) rotate(${rot}deg)`,opacity:0}],
               {duration:1400+Math.random()*300,delay:i*110,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'}).onfinish=()=>el.remove();
  }
  src.animate([{transform:'scale(1)'},{transform:'scale(.86)',color:'var(--danger)'},{transform:'scale(1)'}],{duration:520});
  return 1450+n*110;
}
/* soins et drogues : on les consomme (l'objet disparaît, la table est prévenue) */
const isEat=it=>it&&(it.cat==='care'||it.cat==='drug'||it.cat==='food');
function consumeItem(it,list){ openDialog(`<h3>Consommer ?</h3><p><b>${esc(it.name||'Objet')}</b></p>${it.specialAbility?`<p class="hint">${esc(it.specialAbility)}</p>`:''}<div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn" type="button" id="eat-ok">Consommer</button></div>`);
  $('eat-ok').onclick=()=>{ const i=list.indexOf(it); if(i>=0) list.splice(i,1); const fx=eatFx(it); renderCards(); renderDerived(); markDirty(); dlg.close(); toast(`${it.name||'Objet'} consommé${fx?' · '+fx:''}`); if(typeof netUse==='function') netUse(it.name||'Objet',(it.specialAbility||'')+(fx?' → '+fx:'')); }; }
/* effets appliqués seuls quand le texte est sans ambiguïté (PV, saignement, maladie, PE) ; le reste se gère à la main */
function eatFx(it){ const t=String(it.specialAbility||''), out=[], d10=n=>{ let s=0; for(let k=0;k<n;k++) s+=1+Math.floor(Math.random()*10); return s; }, heal=n=>{ const o=C.pv; changePv(n); if(C.pv!==o) out.push(`${C.pv-o>0?'+':''}${C.pv-o} PV`); };
  let m;
  if((m=/R[ée]g[ée]n[èe]re\s*(\d+)\s*🎲\s*(?:\+\s*(\d+))?\s*PV/i.exec(t))) heal(d10(+m[1])+(+m[2]||0));
  else if((m=/(\d+)\s*%\s*de vos PV max/i.exec(t))) heal(Math.ceil(derive(C).pvMax*(+m[1])/100));
  if((m=/inflige\s*(\d+)\s*PV/i.exec(t))) heal(-(+m[1]));
  if(/Stoppe le 🩸/.test(t)&&hasFx(C,'bleed')){ delFx('bleed'); out.push('saignement stoppé'); }
  if(/toutes les maladies/i.test(t)&&hasFx(C,'sick')){ delFx('sick'); out.push('maladie soignée'); }
  if((m=/Donne\s*(\d+)\s*PE/i.exec(t))){ C.pe=(+C.pe||0)+(+m[1]); out.push(`+${m[1]} PE`); }
  return out.join(', '); }
function useItem(it,fire){
  if(/grenad|explos|mine|dynamit|c4|bombe|roquet|missile|détonat|molotov/i.test(it.name||'')||it.cat==='explo'){   /* explosif : usage unique, boum à la table */
    openDialog(`<h3>Faire exploser ?</h3><p><b>${esc(it.name||'Explosif')}</b> est à usage unique.</p><div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn danger" type="button" id="boom-ok">BOUM</button></div>`);
    $('boom-ok').onclick=()=>{ dlg.close(); const L=listOf('inv'), i=L.indexOf(it); if(i>=0) L.splice(i,1); renderCards(); renderDerived(); markDirty(); if(typeof netBoom==='function') netBoom(); if(typeof netUse==='function') netUse(it.name||'Explosif','💥 explosion'); rollItem(it.name||'Explosif',it.stat,it.diceBonus,it.successThreshold); }; return; }
  if(it.bastosCost!==''&&it.bastosCost!=='-'&&!isNaN(it.bastosCost)){ const cost=parseInt(it.bastosCost); if((+C.bastos||0)<cost){ toast('Pas assez de Bastos pour utiliser cet objet.'); return; } C.bastos-=cost; renderDerived(); markDirty(); if(cost>0&&isWeapon(it)&&typeof netShot==='function') netShot(cost);   /* douilles à la table */
  if(cost>0&&fire&&isWeapon(it)&&handsOf(it).length){ const w=shellBurst(cost); if(w){ setTimeout(()=>rollItem(it.name||'Objet',it.stat,it.diceBonus,it.successThreshold),w); return; } } }
  rollItem(it.name||'Objet',it.stat,it.diceBonus,it.successThreshold);
}
/* résultat d'un jet, mêmes règles que les bulles :
   🏆 seules des réussites sur 10 (on compte les 10) · 👍 réussites classiques (on compte toutes les réussites)
   👎 aucune réussite, aucun 1 (on compte les échecs) · ♟️ aucune réussite mais des 1 (on compte les 1) */
const drunkLvl=()=>hasFx(C,'pompette3')?3:hasFx(C,'pompette2')?2:hasFx(C,'pompette1')?1:0;
function rollRes(rolls,th,crit2){ const ok=rolls.filter(r=>r>=th), cls=ok.filter(r=>r<10).length, s=(n,a,b)=>n+' '+(n>1?b:a); let ones=rolls.filter(r=>r===1||(crit2&&r===2)).length; if(!ok.length&&!ones&&typeof C!=='undefined'&&hasFx(C,'piteux')) ones=rolls.length;   /* piteux : sans réussite, c'est un échec critique */
  if(ok.length&&!cls) return {e:'🏆',n:ok.length,win:1,t:s(ok.length,'réussite critique','réussites critiques')};
  if(cls) return {e:'👍',n:ok.length,win:1,t:s(ok.length,'succès','succès')};
  if(!ones) return {e:'👎',n:rolls.length,win:0,t:s(rolls.length,'échec','échecs')};
  return {e:'♟️',n:ones,win:0,crit:1,t:s(ones,'échec critique','échecs critiques')}; }
const verdictHTML=R=>`<div class="verdict ${R.win?'win':'lose'}${R.crit?' critf':''}">${R.e} ${R.t}</div>`;
function showRoll(label,rolls,th,detail,_re,_note){
  rolls=rolls.slice(); let note=_note||'', fx=-1;
  /* Pompette II (Pinté) : un dé réussi doit être relancé */
  if(!_re&&hasFx(C,'pompette2')){ const i=rolls.findIndex(r=>r>=th); if(i>=0){ const o=rolls[i]; rolls[i]=1+Math.floor(Math.random()*10); fx=i; note=`🍷 Pinté : un ${o} réussi relancé → ${rolls[i]}`; } }
  const crit2=hasFx(C,'pompette3'), RR=rollRes(rolls,th,crit2);
  if(!_re) logRoll(label,rolls,th,RR);
  const succ=rolls.filter(r=>r>=th).length, tens=rolls.filter(r=>r===10).length, fails=rolls.filter(r=>r===1||(crit2&&r===2)).length;
  openDialog(`<h3>${esc(label)}</h3>
    <p class="meta">${detail?esc(detail)+' · ':''}seuil ${th}+${hasFx(C,'pasTop')?' (Pas top top)':''}</p>
    <div class="dice">${rolls.map((r,i)=>dieHTML(r,r===10?'crit':r>=th?'ok':(r===1||(crit2&&r===2))?'fail':'',i*60)).join('')}</div>
    ${verdictHTML(RR)}${note?`<p class="meta drunkn">${note}</p>`:''}
    <p class="meta">${tens?`${tens} × 10 (critique) · `:''}${fails?(succ?`${fails} × ${crit2?'1 ou 2':'1'} · `:`${fails} échec${fails>1?'s':''} critique${fails>1?'s':''} · `):''}${rolls.length} dé${rolls.length>1?'s':''}</p>
    <div class="actions"><button class="btn ghost" type="button" data-close>Fermer</button>${hasFx(C,'pompette1')&&_re!=='p1'&&rolls.some(r=>r<th)?`<button class="btn ghost" type="button" id="re-p1">🍷 Relancer un échec</button>`:''}<button class="btn" type="button" id="reroll">Relancer</button></div>`);
  $('reroll').onclick=()=>showRoll(label,rolls.map(()=>1+Math.floor(Math.random()*10)),th,detail);
  /* Pompette I : on peut relancer un dé en échec (le plus bas), une fois */
  if($('re-p1')) $('re-p1').onclick=()=>{ const lo=rolls.reduce((m,r,i)=>r<th&&(m<0||r<rolls[m])?i:m,-1); if(lo<0) return; const o=rolls[lo], R2=rolls.slice(); R2[lo]=1+Math.floor(Math.random()*10); showRoll(label,R2,th,detail,'p1',`🍷 Pompette : un ${o} relancé → ${R2[lo]}`); };
}
const dlg=$('dlg');
function openDialog(html){ dlg.classList.remove('dtop'); $('dlg-body').innerHTML=html; if(!dlg.open) dlg.showModal(); dlg.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>dlg.close()); }
dlg.addEventListener('click',e=>{ if(e.target===dlg) dlg.close(); });
let toastT=null;
function toast(msg){ const t=$('toast'); if(typeof msg==='string') msg=msg.replace(/^\s*(?:\p{Extended_Pictographic}\uFE0F?\s*)+|(?:\s*\p{Extended_Pictographic}\uFE0F?)+\s*$/gu,'').trim()||msg; t.textContent=msg; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),2600); }

function fxDialog(edit){
  const e=edit||{name:'',kind:'buff',stat:'',mod:0,turns:'',desc:''};
  const presets=edit?'':`<div class="subttl">États du jeu</div><div class="fxgrid">${Object.entries(STATUS).map(([k,S])=>`<button type="button" data-preset="${k}" ${hasFx(C,k)?'disabled style="opacity:.45"':''}><b><svg class="pi" viewBox="0 0 24 24" style="stroke:${S.col}">${FX_ICO[k]||FX_ICO.etat}</svg>${S.name}</b><span>${S.desc}</span></button>`).join('')}</div><div class="subttl">Effet personnalisé</div>`;
  openDialog(`<h3>${edit?'Modifier l\'effet':'Ajouter un effet'}</h3>${presets}
    <div class="fxform">
      <label class="full">Nom<input id="fx-name" value="${esc(e.name)}" placeholder="Ex. Stimpack, Bénédiction, Gueule de bois"></label>
      <label>Type<select id="fx-kind">${Object.entries(KIND).map(([k,l])=>`<option value="${k}" ${e.kind===k?'selected':''}>${l}</option>`).join('')}</select></label>
      <label>Durée (tours)<input id="fx-turns" inputmode="numeric" value="${e.turns??''}" placeholder="Permanent"></label>
      <label>Statistique<select id="fx-stat"><option value="">Aucune</option>${STATS.map(x=>`<option ${e.stat===x?'selected':''}>${x}</option>`).join('')}</select></label>
      <label>Modificateur<input id="fx-mod" inputmode="numeric" value="${+e.mod||''}" placeholder="+1, −2…"></label>
      <label class="full">Description<textarea id="fx-desc">${esc(e.desc)}</textarea></label>
    </div>
    <div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn" type="button" id="fx-ok">${edit?'Enregistrer':'Ajouter'}</button></div>`);
  $('dlg-body').querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{ if(window.__ADB_SHEET_VIEW){ parent.postMessage({__adbFx:{key:b.dataset.preset,on:true}},'*'); dlg.close(); return; } addFx(b.dataset.preset); dlg.close(); clampPv(); renderDerived(); renderCards(); markDirty(); });
  $('fx-ok').onclick=()=>{
    const name=$('fx-name').value.trim(); if(!name){ $('fx-name').focus(); toast('Donnez un nom à l\'effet.'); return; }
    const t=$('fx-turns').value.replace(/\D/g,''), m=parseInt($('fx-mod').value.replace('−','-').replace(/[^\d-]/g,''))||0;
    const o=edit||{id:Date.now(),key:'custom'};
    Object.assign(o,{name,kind:$('fx-kind').value,turns:t===''?null:+t,stat:$('fx-stat').value,mod:m,desc:$('fx-desc').value.trim()});
    if(window.__ADB_SHEET_VIEW){ parent.postMessage({__adbFx:edit?{edit:o}:{add:o}},'*'); dlg.close(); return; }   /* fiche vue par le MJ : l'effet part sur la fiche du joueur */
    if(!edit) C.effects.push(o);
    dlg.close(); clampPv(); renderDerived(); renderCards(); markDirty();
  };
}
document.addEventListener('click',e=>{ if(e.target.closest('#b-addfx')) fxDialog(); });
/* Catalogue d'objets : fermé par défaut. Hors table, il s'ouvre dans les Paramètres ; à une table, c'est le MJ qui l'ouvre. La dotation de départ reste toujours possible. */
let CATOK=false;
const catPref=()=>{ try{ return localStorage.getItem('aldebaran.joueur.cat')==='1'; }catch(e){ return false; } };
const atTable=()=>!!(typeof NETP!=='undefined'&&NETP.conn&&NETP.conn.open);
const canAdd=()=>atTable()?CATOK:catPref();
function addLocked(){ openDialog(`<h3>Ajouter</h3><p class="meta" style="text-align:left;margin:0">${atTable()?'Le catalogue d\'objets est fermé : les objets viennent du maître du destin (achats, butin, dons). Il peut vous l\'ouvrir.':'Le catalogue d\'objets est fermé : les objets viennent du maître du destin (achats, butin, dons). Hors table, il s\'ouvre dans les Paramètres, rubrique Fiche.'}</p><div class="actions"><button class="btn ghost" type="button" data-close>Fermer</button></div>`); }
/* Ajouter : deux choix seulement — le catalogue, ou créer un objet (puis choix du type) */
function addDialog(target){ ADD_T=target||null;
  if(!(C.dotation&&ADD_T!=='hold')&&!canAdd()) return addLocked();
  const nCat=catAll().length;
  const dot=C.dotation&&ADD_T!=='hold';   /* nouvelle fiche : la dotation de départ du livre de règles remplace le catalogue */
  openDialog(`<h3>${ADD_T==='hold'?'Ajouter à la soute':'Ajouter'}</h3><div class="addgrid"><button type="button" class="cat-tile" id="open-cat">${svgI('book','#fff')}${dot?`<b>Dotation de départ</b><span>${(+C.bastos||0).toLocaleString('fr-FR')} ₿ à dépenser · objets du livre de règles</span>`:`<b>Catalogue</b><span>${nCat} objet${nCat>1?'s':''} prêts à l'emploi</span>`}</button>${dot&&!canAdd()?'':`<button type="button" id="open-new">${svgI('pen')}<b>Créer un objet</b><span>Arme, armure, soin, cybernétique…</span></button>`}</div><div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button></div>`);
  $('open-cat').onclick=()=>dot?dotDialog():catDialog();
  if($('open-new')) $('open-new').onclick=()=>newItemDialog();
  if($('open-spell')) $('open-spell').onclick=()=>{ dlg.close(); spellNew(); };
}
$('b-additem').onclick=()=>addDialog(null);
/* ---------- Dotation de départ (livre de règles, Création de personnage) : une seule fois, à la création ---------- */
const DOTATION=[
  ['Armes',[["Cutter Laser",350,'b-cutter-laser'],["Vieille Batte",200,'b-vieille-batte'],["Couteau",600,'b-couteau-de-chasse',{name:'Couteau'}],["Revolver .38",150,'b-revolver-38'],["Bolt Python",550,'b-bolt-python'],["Fusil à Pompe",1000,'b-fusil-a-pompe'],["Pist'o'Laser",200,'b-pist-o-laser'],["Pist'o'Plasma",400,'b-pist-o-plasma'],
    ["Banana Gun",70,'b-revolver-38',{name:'Banana Gun',diceBonus:2,bastosCost:'-',specialAbility:'Usage unique'}],["Grenade FRAG",300,'b-grenade-frag']]],
  ['Armures',[["Gilet Balistique",1000,'b-gilet-balistique'],["Blouson Cooltek",1000,'b-blouson-cooltek'],["Veste de Maille",1000,'b-veste-de-maille'],["Sac à Dos",100,null,{name:'Sac à dos',itemType:'backpack',hands:null,stat:'',diceBonus:0,successThreshold:8,armorPoints:0,bastosCost:'-',specialAbility:'+1 📦 par PC acheté, jamais plus que la FOR du porteur ; figé',fixed:1},'pc']]],
  ['Consommables',[["Bandage",10,'b-bandage'],["Attelle",20,'b-attelle-basique',{name:'Attelle'}],["Cicaspray 10cc",150,'b-cicaspray-10cc'],["Cicaspray 20cc",300,'b-cicaspray-20cc'],["Smile 1000mg",150,'b-smile-1000mg'],["Mychoheal",400,'b-mychoheal'],["Tatie-Biotic",100,'b-tatie-biotic'],["JustDOeat",100,'b-justdoeat'],
    ["Get Funky",20,'b-bandage',{name:'Get Funky',specialAbility:'Soda quantique'}],["Mégapile",50,'b-mgapile'],["Repromasonde",300,'b-repromasonde']]]];
function dotItem(e){ const [nm,,cid,o]=e; if(cid==='sp') return {spell:Object.assign({id:Date.now()+Math.floor(Math.random()*1000),name:nm,book:0,malus:0,stars:0,learned:false},o)};
  const b=cid&&BASE_CAT.find(x=>x.cid===cid), d=Object.assign(JSON.parse(JSON.stringify(b?b.data:{name:nm,weight:1})),o||{},{id:Date.now()+Math.floor(Math.random()*1000)});
  if(b) d.cid=b.cid; return {item:d}; }
/* sac à dos : capacité choisie (1 à FOR), payée au PC, puis figée */
function bpAsk(unit,cb){ const mx=Math.max(1,derive(C).r.FOR||0), B=+C.bastos||0; let n=Math.min(mx,Math.max(1,Math.floor(B/Math.max(1,unit))||1));
  openDialog(`<h3>Sac à dos</h3><p class="meta" style="text-align:left;margin:0">Chaque PC 📦 de capacité coûte ${unit.toLocaleString('fr-FR')} ₿, jamais plus que votre FOR (${mx}). Une fois acheté, il est figé.</p>
    <div class="bp-n"><button type="button" class="btn ghost" id="bp-m">−</button><b id="bp-v"></b><button type="button" class="btn ghost" id="bp-p">+</button></div><p class="bp-t" id="bp-t"></p>
    <div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn" type="button" id="bp-ok">Acheter</button></div>`);
  const up_=()=>{ $('bp-v').textContent=`${n} PC`; $('bp-t').textContent=`${(n*unit).toLocaleString('fr-FR')} ₿`; $('bp-ok').disabled=n*unit>B; $('bp-m').disabled=n<=1; $('bp-p').disabled=n>=mx; };
  up_(); $('bp-m').onclick=()=>{ n=Math.max(1,n-1); up_(); }; $('bp-p').onclick=()=>{ n=Math.min(mx,n+1); up_(); }; $('bp-ok').onclick=()=>{ if(n*unit>B){ toast('Pas assez de Bastos.'); return; } dlg.close(); cb(n,n*unit); }; }
function dotDialog(){ const B=()=>+C.bastos||0;
  const draw=()=>{ $('dot-b').textContent=B().toLocaleString('fr-FR')+' ₿'; $('dot-l').innerHTML=DOTATION.map(([g,L])=>`<div class="cat-h">${g}</div>`+L.map((e,i)=>`<div class="dot-it"><span class="t"><b>${esc(e[0])}</b>${e[2]==='sp'?`<i>${esc(e[3].effect)}</i>`:''}</span><span class="pr">${e[1].toLocaleString('fr-FR')} ₿${e[4]==='pc'?' / PC':''}</span><button type="button" class="btn mini" data-dot="${g}|${i}"${B()<e[1]?' disabled':''}>Prendre</button></div>`).join('')).join(''); };
  openDialog(`<h3>Dotation de départ</h3><p class="meta" style="text-align:left;margin:0">Vous commencez avec un pécule pour vous équiper : ce qui n'est pas dépensé reste en Bastos. Cette liste n'est disponible qu'une fois, à la création du personnage.</p>
    <div class="dot-sold">Reste <b id="dot-b"></b></div><div class="cat-list" id="dot-l"></div>
    <div class="actions"><button class="btn" type="button" id="dot-end">Terminer la dotation</button></div>`);
  draw();
  $('dot-l').onclick=e=>{ const b=e.target.closest('[data-dot]'); if(!b) return; const [g,i]=b.dataset.dot.split('|'), E=DOTATION.find(x=>x[0]===g)[1][+i]; if(B()<E[1]) return;
    if(E[4]==='pc'){ bpAsk(E[1],(n,tot)=>{ const r=dotItem(E); Object.assign(r.item,{weight:n,name:`Sac à dos (${n} PC)`}); C.bastos=B()-tot; r.item.zone=''; r.item.equipped=false; C.inventory.unshift(r.item); renderCards(); renderDerived(); markDirty(); toast(`Sac à dos ${n} PC : ${tot.toLocaleString('fr-FR')} ₿`); dotDialog(); }); return; }
    const r=dotItem(E); C.bastos=B()-E[1]; if(r.spell){ C.spells=C.spells||[]; C.spells.unshift(r.spell); } else { const it=r.item; it.zone=''; it.equipped=false; C.inventory.unshift(it); }
    renderCards(); renderDerived(); markDirty(); toast(`${E[0]} : ${E[1].toLocaleString('fr-FR')} ₿`); draw(); };
  $('dot-end').onclick=()=>{ openDialog(`<h3>Terminer la dotation ?</h3><p>La dotation de départ ne sera plus accessible ensuite. Il vous reste <b>${B().toLocaleString('fr-FR')} ₿</b>, gardés en Bastos.</p>
    <div class="actions"><button class="btn ghost" type="button" id="dot-back">Revenir à la dotation</button><button class="btn" type="button" id="dot-ok">Terminer</button></div>`);
  $('dot-back').onclick=dotDialog; $('dot-ok').onclick=()=>{ C.dotation=false; markDirty(); dlg.close(); addBtnSync(); toast('Dotation terminée : le catalogue habituel reprend sa place'); }; } }

function newItemDialog(){
  const grid=(T)=>Object.entries(T).map(([k,t])=>`<button type="button" data-newtype="${k}">${svgI(t.ico,t.col)}<b>${t.label}</b><span>${t.hint}</span></button>`).join('');
  openDialog(`<h3>Créer un objet</h3><div class="subttl">Équipement</div><div class="typegrid">${grid(ITEM_TYPES)}</div><div class="subttl">Cybernétique &amp; mutations</div><div class="typegrid">${grid(CYB_TYPES)}</div><div class="actions"><button class="btn ghost" type="button" id="new-back">Retour</button><button class="btn ghost" type="button" data-close>Annuler</button></div>`);
  $('new-back').onclick=()=>addDialog(ADD_T);
  $('dlg-body').querySelectorAll('[data-newtype]').forEach(b=>b.onclick=()=>{ const k=b.dataset.newtype; let id=Date.now();
    if(ADD_T==='hold'){ const T=ITEM_TYPES[k]||null, w=T&&!!T.w; if(CYB_TYPES[k]) toHold({id,name:CYB_TYPES[k].label,_col:'cyb',bodyPart:'',type:k,ability:'',stat:'',diceBonus:0,successThreshold:8,weight:0}); else toHold({id,name:w?'Nouvelle arme':k==='backpack'?'Sac à dos':k==='armor'?'Nouvelle armure':k==='care'?'Nouveau soin':k==='drug'?'Nouvelle drogue':'Nouvel objet',itemType:w?'weapon':T.cat?'misc':k,hands:w?T.h:null,...(w?{cat:T.w}:T.cat?{cat:T.cat}:{}),equipped:false,zone:'',stat:w?(T.w==='melee'?'FOR':'PER'):'',diceBonus:0,successThreshold:8,weight:1,armorPoints:0,bastosCost:'-',specialAbility:''}); setTimeout(()=>{ const L=$('eng-body').querySelectorAll('.eg-row input[data-f="name"]'); const n=L[L.length-1]; if(n){ n.focus(); n.select(); } },60); return; }
    if(CYB_TYPES[k]) C.cybernetics.unshift({id,name:CYB_TYPES[k].label,bodyPart:'',type:k,ability:'',stat:'',diceBonus:0,successThreshold:8});
    else { const T=ITEM_TYPES[k], w=!!T.w; C.inventory.unshift({id,name:w?'Nouvelle arme':k==='backpack'?'Sac à dos':k==='armor'?'Nouvelle armure':k==='care'?'Nouveau soin':k==='drug'?'Nouvelle drogue':'Nouvel objet',itemType:w?'weapon':T.cat?'misc':k,hands:w?T.h:null,...(w?{cat:T.w}:T.cat?{cat:T.cat}:{}),equipped:false,zone:'',stat:w?(T.w==='melee'?'FOR':'PER'):'',diceBonus:0,successThreshold:8,weight:0,armorPoints:0,bastosCost:'-',specialAbility:''}); }
    dlg.close(); renderCards(); renderDerived(); markDirty(); const n=document.querySelector(`.row[data-id="${id}"] .nm`); if(n){ n.focus(); n.select(); } });
}
