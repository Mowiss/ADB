/* Rareté des armes : classe donnée par la valeur, selon des seuils étalonnés par famille d'arme */
const RARS=[['Médiocre','#8b5a2b'],['Simple','#2f6fdb'],['Remarquable','#2e9b47'],['Iconique','#d9a400'],['Légendaire','#8e44ad'],['Divin','#d0312d']];
const RAR_TH={melee:[400,750,1100,2000,3000],fire:[300,800,1200,1800,2500],energy:[600,1000,1500,2800,3600],weapon:[250,400,600,1000,2000],
  armor:[400,800,1500,2500,4000],cyb:[500,900,1500,2500,4000],care:[60,150,300,1000,3000],book:[50,300,600,1200,3000],food:[10,30,75,150,500],misc:[100,300,1000,3000,8000]};   /* étalonnés sur les prix du catalogue de chaque famille */   /* valeur minimale de Remarquable, Rare, Convoitée, Légendaire, Unique */
function rarFam(d,g){ d=d||{}; if(['melee','fire','energy'].includes(g)) return g; if(['melee','fire','energy'].includes(d.cat)) return d.cat; if(g==='weapon'||d.cat==='explo'||(d.itemType==='weapon'&&g!=='cyb')) return 'weapon';
  if(g==='cyb') return 'cyb'; if(g==='armor'||d.itemType==='armor') return 'armor'; if(g==='book'||d.cat==='book') return 'book'; if(g==='food'||d.cat==='food') return 'food'; if(/^(care|drug)$/.test(g)||/^(care|drug)$/.test(d.cat||'')) return 'care'; return 'misc'; }   /* tous les objets ont désormais une rareté */
function rarOf(d,g,name){ const k=rarFam(d,g); if(!k) return null; const v=d&&d.value!=null?+d.value:priceOf(d,name||(d&&d.name)); const T=RAR_TH[k]; let i=0; while(i<T.length&&v>=T[i]) i++; return i; }
const rarCol=i=>i==null?'':RARS[i][1];
const rarSty=i=>i==null?'':` style="color:${RARS[i][1]}" title="${RARS[i][0]}"`;
/* =========================================================
   Forge : créer et étalonner des items (Table de création d'armes du livre de règles)
   ========================================================= */
const FORGE_ICO='<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5h12.5c.4 2.2 2.3 3.6 5.5 3.6v1.4h-5.2c-1 0-1.8.7-2 1.6l-.3 1.4"/><path d="M3 7.5c.3 2.8 2.4 4.6 5.6 5l.6 2.5"/><path d="M8.6 15h5.9"/><path d="M7 15l-1 3.5h10.8l-1-3.5"/><path d="M5 18.5v2h12.8v-2"/></svg>';
const FG_FAM=[['fire','💥','Balistique','PER',1,'Consomme des Bastos à chaque tir'],['energy','⚡','Énergétique','PER',2,'Munitions illimitées'],['melee','⚔️','Corps à corps','FOR',.75,'Arrondi au supérieur'],['weapon','🎯','Jet / explosif','DEX',1,'Objet lancé à dégâts fixes : seuil, dégâts (50 ₿ l\'un) et effets (400 ₿ l\'un)'],['armor','🛡️','Armure / habit','RES',null,'Pas de barème de prix dans les règles : prix libre'],['misc','📦','Divers','',null,'Pas de barème de prix dans les règles : prix libre']];
const FG_RAR=[['Commune',0],['Répandue',50],['Occasionnelle',100],['Introuvable',500],['Rarissime',800],['Pièce unique',1100]];
const FG_RAR_OLD={Remarquable:'Répandue',Rare:'Occasionnelle','Convoitée':'Introuvable','Légendaire':'Rarissime',Unique:'Pièce unique'};   /* anciens noms de disponibilité */   /* disponibilité : supplément de prix (table de création d'armes) */
const FG_CAP={   /* [nom, effet] par catégorie ; prix de la table de création d'armes */
  leg:{l:'Capacités légendaires',p:500,L:[['Tue-Mouche','Exécute un arthropode sans lancer les dés'],['Re-Mort','Exécute un mort-vivant sans lancer les dés'],['Sac à Main','Exécute un reptile sans lancer les dés']]},
  atout:{l:'Atouts',p:400,L:[['Fragmentation','Chaque 10 compte pour 2 réussites'],['Discret','Camouflable lors d\'une fouille (test DEX)'],['Silencieux','Aucun bruit'],['Solide','Virtuellement indestructible'],['Perforant','Traverse à peu près toute matière'],['Traversant','Traverse plusieurs cibles'],['Respect','+1 🎲 FOR en intimidation'],['Démon-Run','Renvoie un sort (test FOR, 1 PA)'],['Home-Run','Renvoie un tir à énergie (test FOR, 1 PA)'],['Aller-Retour','Arme de jet qui revient'],['Vampirisme','Chaque 10 vole 1 PV'],['Chirurgien','Ampute sur une majorité de 10'],['Tir Critique','+1 dégât si au moins un 10'],['Assassin','+5 🎲 FOR en attaque discrète par derrière'],['Seconde Chance','Relance en payant un 2e tir'],['Cassssssé !','Plus de 3 🏆 : provoque 🦴'],['Tranchant','Provoque 🩸'],['Taser','Provoque 💫'],['Brûlant','Provoque 🔥'],['Laxatif','Provoque 💩'],['Scotché','Provoque 🔗'],['Anti-Char','Ignore armure et blindage']]},
  alt:{l:'Fonctionnements alternatifs',p:100,L:[['Plasmique','Transmute des Bastos en 🎲'],['Munitions Low-cost','Tire n\'importe quel objet (🎲 = PC de l\'objet)']]},
  eff:{l:'Effets',p:400,L:[['Brûlant','Provoque 🔥'],['Taser','Provoque 💫'],['Tranchant','Provoque 🩸'],['Laxatif','Provoque 💩'],['Scotché','Provoque 🔗'],['Cassssssé !','Provoque 🦴']]},
  def:{l:'Défauts notables',p:-300,L:[['Non létal','Aucun dégât'],['Usage Unique','Un seul coup'],['Et rien d\'autre','0 🎲 hors de son usage prévu'],['Pas pratique','−3 DEX tant qu\'elle est équipée'],['Encombrant','Sans 10, dégâts divisés par 2'],['Pisse pas loin','Portée ~10 m'],['Fragile','Se brise sur un échec avec un 1'],['Lent','Un tour d\'attente entre deux tirs'],['Recul','Tire avec la FOR'],['Instable','Les 10 touchent tout le monde autour'],['Technique','Tire avec le SAV']]},
  aat:{l:'Atouts d\'armure',p:0,lv:1,L:[['Poches','+1/2/3 PC 📦'],['Antibalistique','1/2/3 PP contre le balistique'],['Antilaser','1/2/3 PP contre l\'énergie'],['Antitranchant','1/2/3 PP contre le tranchant'],['Antichoc','1/2/3 PP contre le contondant'],['Injecteur','Injecte un consommable sans action'],['Thaumaturge','Absorbe 1/2/3 PT 🌀'],['Force','+1/2/3 🎲 FOR'],['Résistance','+1/2/3 🎲 RES'],['Charisme','+1/2/3 🎲 CHA'],['Savoir','+1/2/3 🎲 SAV'],['Dextérité','+1/2/3 🎲 DEX'],['Perception','+1/2/3 🎲 PER']]},
  adf:{l:'Défauts d\'armure',p:0,lv:1,L:[['Faiblesse','−1/2/3 🎲 FOR'],['Fragile','−1/2/3 🎲 RES'],['Effacement','−1/2/3 🎲 CHA'],['Ignorance','−1/2/3 🎲 SAV'],['Maladresse','−1/2/3 🎲 DEX'],['Aveuglé','−1/2/3 🎲 PER']]} };
const FG_NOLV=['Injecteur'];
const FG=window.FG={f:null,q:'',open:new Set()};
function fgNew(){ return {name:'',fam:'fire',stat:'PER',hands:1,dice:0,thr:8,pc:1,pp:0,caps:{},rar:'Commune',desc:'',price:0,shot:'',opt:{}}; }
const FG_OPT=[['rep','Enchantement d\'autoréparation',1000],['ass','Assurance décès',1000]];   /* potions appliquées à l'objet : s'ajoutent au prix de vente, pas à la valeur */
const fgOptSum=f=>FG_OPT.reduce((a,[k,,p])=>a+(f.opt&&f.opt[k]?p:0),0);
const fgFam=k=>FG_FAM.find(x=>x[0]===k)||FG_FAM[0];
const fgWeapon=f=>['fire','energy','melee','weapon'].includes(f.fam);
/* étalonnage : lignes de calcul, valeur brute et prix final */
function fgCalc(f){ const R=[], add=(l,v)=>R.push([l,v]);
  if(!fgWeapon(f)) return {R,raw:null,final:Math.max(0,Math.round(+f.price||0)),free:true};
  if(f.fam==='weapon'){   /* objet lancé à dégâts fixes (calculateur d'origine des objets à lancer) */
    add(`Précision : seuil ${f.thr}+ 🏆`,(8-f.thr)*150); add(`Dégâts fixes : ${f.dice}`,f.dice*50);
    Object.entries(f.caps).forEach(([n,c])=>{ if(c.k==='eff') add(`Effet : ${n}`,400); });
    const rr=FG_RAR.find(x=>x[0]===f.rar)||FG_RAR[0]; if(rr[1]) add(`Disponibilité : ${rr[0]}`,rr[1]);
    const raw=R.reduce((a,x)=>a+x[1],0); return {R,raw,mult:1,final:Math.max(0,raw),neg:raw<0,radius:f.dice*2}; }
  add(`Puissance de feu : ${f.dice>0?'+':''}${f.dice} 🎲`,f.dice*100);
  add(`Précision : seuil ${f.thr}+ 🏆`,(8-f.thr)*150);
  Object.entries(f.caps).forEach(([n,c])=>{ const C=FG_CAP[c.k]; if(C&&C.p) add(`${C.l.replace(/s$/,'').replace(/s (\w)/,' $1')} : ${n}`,C.p); });
  if(f.pc>1) add(`Encombrement : ${f.pc} PC 📦`,-(f.pc-1)*50);
  const rr=FG_RAR.find(x=>x[0]===f.rar)||FG_RAR[0]; if(rr[1]) add(`Disponibilité : ${rr[0]}`,rr[1]);
  const raw=R.reduce((a,x)=>a+x[1],0), m=fgFam(f.fam)[4]; let fin=f.fam==='melee'?Math.ceil(raw*.75):Math.round(raw*m);
  const typo={fire:Math.max(0,raw),energy:Math.max(0,raw*2),melee:Math.max(0,Math.ceil(raw*.75))};   /* les trois typologies côte à côte */
  return {R,raw,mult:m,final:Math.max(0,fin),neg:fin<0,typo}; }
function fgShot(f){ return f.fam==='fire'?(f.shot!==''&&f.shot!=null?String(f.shot):String(5*Math.max(1,f.dice))):'-'; }
function fgData(f){ const c=fgCalc(f), caps=Object.entries(f.caps).map(([n,c])=>FG_CAP[c.k].lv&&!FG_NOLV.includes(n)?`${n} ${c.lv||1}`:n);
  const d={name:f.name.trim(),itemType:fgWeapon(f)?'weapon':f.fam==='armor'?'armor':'misc',hands:fgWeapon(f)?f.hands:null,stat:f.stat,diceBonus:f.dice,successThreshold:f.thr,weight:f.pc,armorPoints:f.fam==='armor'?f.pp:0,bastosCost:fgShot(f),specialAbility:[caps.join(', '),f.desc.trim(),...FG_OPT.filter(([k])=>f.opt&&f.opt[k]).map(([,l])=>l)].filter(Boolean).join(' — '),price:c.final+fgOptSum(f),value:c.final,rar:rarOf({value:c.final,cat:f.fam==='weapon'?'explo':f.fam},f.fam),dispo:f.rar,opts:FG_OPT.filter(([k])=>f.opt&&f.opt[k]).map(([k])=>k),forge:(()=>{ const o=JSON.parse(JSON.stringify(f)); delete o.cur; delete o.img; return o; })()}; if(f.img) d.photo=f.img;
  if(['fire','energy','melee'].includes(f.fam)) d.cat=f.fam; if(f.fam==='weapon') d.cat='explo'; if(f.fam==='armor') d.cat='armor';
  return d; }
/* un objet existant → formulaire (pour l'étalonner) */
function fgFrom(M){ const d=M.data||itemData(M); if(d.forge){ const o=JSON.parse(JSON.stringify(d.forge)); o.opt=o.opt||{}; if(FG_RAR_OLD[o.rar]) o.rar=FG_RAR_OLD[o.rar]; if(d.photo) o.img=d.photo; return o; }
  const f=fgNew(), g=M.g||objGroup(d); f.fam=FG_FAM.some(x=>x[0]===g)?g:d.itemType==='weapon'?'weapon':d.itemType==='armor'?'armor':'misc';
  Object.assign(f,{name:d.name||M.name||'',stat:d.stat||fgFam(f.fam)[3],hands:+d.hands||1,dice:+d.diceBonus||0,thr:+d.successThreshold||8,pc:d.weight!=null?+d.weight:1,pp:+d.armorPoints||0,price:priceOf(d,d.name)});
  let rest=String(d.specialAbility||d.ability||'');   /* reconnaît les capacités de la table dans le texte */
  Object.entries(FG_CAP).forEach(([k,C])=>{ if(fgWeapon(f)===!!C.lv) return; C.L.forEach(([n])=>{ const re=new RegExp('(^|[^\\wÀ-ÿ])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:\\s*([123]))?(?=$|[^\\wÀ-ÿ])','i'), m=rest.match(re); if(m){ f.caps[n]={k,lv:+m[2]||1}; rest=rest.replace(m[0],m[1]); } }); });
  f.desc=rest.replace(/^[\s,;—–-]+|[\s,;—–-]+$/g,'').replace(/\s*,\s*,\s*/g,', '); f.cur=priceOf(d,d.name); return f; }
function renderForge(){ const box=$('forge-body'); if(!box) return; if(!FG.f) FG.f=fgNew(); const f=FG.f, W=fgWeapon(f), c=fgCalc(f), fam=fgFam(f.fam);
  const step=(id,v,lab,hint)=>`<div class="fg-st"><span class="cap">${lab}</span><button type="button" class="pmb" data-st="${id}" data-d="-1">−</button><b>${v}</b><button type="button" class="pmb" data-st="${id}" data-d="1">+</button>${hint?`<small>${hint}</small>`:''}</div>`;
  const capGrp=k=>{ const C=FG_CAP[k]; return `<details class="fg-cg" data-cg="${k}"${FG.open.has(k)||Object.values(f.caps).some(x=>x.k===k)?' open':''}><summary>${C.l}${C.p?` <em>${C.p>0?'+':''}${C.p} ₿</em>`:''}</summary><div class="fg-chips">${C.L.map(([n,e])=>{ const on=f.caps[n]&&f.caps[n].k===k; return `<button type="button" class="fg-chip${on?' on':''}${k==='def'||k==='adf'?' bad':''}" data-cap="${esc(n)}" data-ck="${k}" title="${esc(e)}">${esc(n)}${on&&C.lv&&!FG_NOLV.includes(n)?` <i data-lv="${esc(n)}">${f.caps[n].lv||1}</i>`:''}</button>`; }).join('')}</div></details>`; };
  const mine=(S.items||[]).filter(x=>x.kind==='item'&&x.data&&x.data.forge);
  box.innerHTML=`<div class="fg">
    ${(()=>{ const r=W?rarOf({value:c.final,cat:f.fam==='weapon'?'explo':f.fam},f.fam):null, rc=r==null?'#8b5a2b':RARS[r][1], rr=FG_RAR.find(x=>x[0]===f.rar)||FG_RAR[0];
      const sp=(id,v)=>`<span class="fgc-sp"><button type="button" data-st="${id}" data-d="-1" aria-label="Moins"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h14"/></svg></button><b>${v}</b><button type="button" data-st="${id}" data-d="1" aria-label="Plus">${IB('plus',2.2)}</button></span>`;
      const hand=on=>`<svg viewBox="0 0 24 24" class="fgc-hd${on?' on':''}" aria-hidden="true"><path d="M8 13V6.4a1.3 1.3 0 0 1 2.6 0V11.5M10.6 11V4.8a1.3 1.3 0 0 1 2.6 0V11M13.2 11V5.6a1.3 1.3 0 0 1 2.6 0V12M15.8 12V8.4a1.3 1.3 0 0 1 2.6 0v5.2c0 3.8-2.6 6.8-6 6.8-2.3 0-3.8-1.1-5-3L4.8 13.6a1.3 1.3 0 0 1 2.1-1.5L8 13.4"/></svg>`;
      const caps=Object.entries(f.caps);
      return `<div class="fgc" style="--rc:${rc}">
      <div class="fgc-top"><div class="fg-vig"><button type="button" class="fg-pic${f.img?' has':''}" id="fg-pic" aria-label="${f.img?'Changer la photo':'Importer une photo'}">${f.img?`<img src="${f.img}" alt="">`:`<span class="fg-pe">${IB('o_'+f.fam,1.3)}</span><small>Importer une photo</small>`}</button>${f.img?`<button type="button" class="fg-picx" id="fg-picx" aria-label="Retirer la photo">${IB('x',2)}</button>`:''}<input type="file" id="fg-file" accept="image/*" hidden>${W?`<button type="button" class="fgc-hands" data-hands="${f.hands===2?1:2}" aria-label="${f.hands===2?'Deux mains':'Une main'}">${hand(true)}${hand(f.hands===2)}<small>${f.hands===2?'2 mains':'1 main'}</small></button>`:''}</div>
        <div class="fgc-m"><div class="fgc-ban"><input id="fg-n" placeholder="${W?'Nom de l\'arme':'Nom de l\'objet'}" value="${esc(f.name)}" autocomplete="off"><b>${r==null?esc(fam[2]):RARS[r][0]}</b></div>
          <div class="fgc-g">
            ${f.fam==='weapon'?`<div class="fgc-l"><span>Dégâts fixes</span>${sp('dice',f.dice)}</div>`:f.fam==='armor'?`<div class="fgc-l"><span>Protection</span>${sp('pp',f.pp)}</div>`:`<div class="fgc-l"><span>${W?'Puissance de feu':'Bonus de dés'}</span>${sp('dice',(f.dice>0?'+':'')+f.dice)}</div>`}
            <div class="fgc-l"><span>Type${W?' d\'arme':''} :</span><em>${esc(fam[2])}</em><select id="fg-stat" class="fgc-sel" aria-label="Statistique">${['FOR','DEX','PER','CHA','SAV','RES'].map(x=>`<option${f.stat===x?' selected':''}>${x}</option>`).join('')}<option value=""${!f.stat?' selected':''}>—</option></select></div>
            ${W||f.fam==='armor'?`<div class="fgc-l"><span>${f.fam==='armor'?'Bonus de dés':'Précision : seuil'}</span>${f.fam==='armor'?sp('dice',(f.dice>0?'+':'')+f.dice):sp('thr',f.thr+'+')}</div>`:'<div></div>'}
            <div class="fgc-l"><span>Encombrement :</span>${sp('pc',f.pc)}</div>
          </div>
          ${f.fam==='fire'?`<div class="fgc-l fgc-w"><span>Coût en Bastos par tir</span><input id="fg-shot" class="fgc-in" inputmode="numeric" value="${esc(fgShot(f))}"> ₿</div>`:''}
          ${f.fam==='weapon'?`<div class="fgc-l fgc-w"><span>Rayon d'explosion</span><b>${c.radius} m</b></div>`:''}
          ${W?`<div class="fgc-l fgc-w"><span>Valeur brute</span><b>${(c.raw||0).toLocaleString('fr-FR')} ₿</b></div>
          <div class="fgc-l fgc-w"><span>Disponibilité</span><select id="fg-rar" class="fgc-sel">${FG_RAR.map(([x])=>`<option${f.rar===x?' selected':''}>${x}</option>`).join('')}</select><b>${rr[1].toLocaleString('fr-FR')} ₿</b></div>`
          :`<div class="fgc-l fgc-w"><span>Prix</span><input id="fg-p" class="fgc-in" inputmode="numeric" value="${f.price||0}"> ₿</div>`}
        </div></div>
      <div class="fgc-cap"><span class="fgc-h">Capacités :</span><div class="fgc-chips">${caps.length?caps.map(([n,x])=>`<button type="button" class="fgc-chip${x.k==='def'||x.k==='adf'?' bad':''}" data-cap="${esc(n)}" data-ck="${x.k}" aria-label="Retirer ${esc(n)}">${esc(n)}${FG_CAP[x.k].lv&&!FG_NOLV.includes(n)?' '+(x.lv||1):''}</button>`).join(''):'<i>Aucune</i>'}</div></div>
      <div class="fgc-d"><span class="fgc-h">Descriptif :</span> ${f.desc.trim()?esc(f.desc):'<i>—</i>'}</div>
      <div class="fgc-px"><span>Prix de vente</span><b>${(c.final+fgOptSum(f)).toLocaleString('fr-FR')} ₿</b></div></div>`; })()}
    <div class="fg-fam">${FG_FAM.map(([k,e,l])=>`<button type="button" class="fg-ft${f.fam===k?' on':''}" data-fam="${k}" aria-pressed="${f.fam===k}">${IB('o_'+k,1.6)}<span>${l}</span></button>`).join('')}</div>
    <p class="meta fg-hint">${esc(fam[5])}</p>
    <div class="subttl">Capacités</div>
    ${(f.fam==='weapon'?['eff']:W?['leg','atout','alt','def']:f.fam==='armor'?['aat','adf']:[]).map(capGrp).join('')||'<p class="meta" style="text-align:left">Pas de capacités de table pour ce type : décrivez-les ci-dessous.</p>'}
    <textarea class="line-in" id="fg-d" rows="3" placeholder="Description, effets particuliers…">${esc(f.desc)}</textarea>
    <details class="fg-cal"><summary class="subttl">Détail du calcul</summary>
      ${W?`${c.R.map(([l,v])=>`<div class="fg-l"><span>${esc(l)}</span><b class="${v<0?'neg':v>0?'pos':''}">${v>0?'+':v<0?'−':''}${Math.abs(v).toLocaleString('fr-FR')} ₿</b></div>`).join('')}
        <div class="fg-l tot"><span>Valeur brute</span><b>${c.raw.toLocaleString('fr-FR')} ₿</b></div>
        ${f.fam==='weapon'?`<div class="fg-l"><span>Rayon d'explosion</span><b>${c.radius} m</b></div>`:`<div class="fg-l"><span>${fam[2]}</span><b>${f.fam==='melee'?'× 0,75 (arrondi sup.)':'× '+String(c.mult).replace('.',',')}</b></div>`}
        <div class="fg-l fin"><span>Valeur de l'objet</span><b>${c.final.toLocaleString('fr-FR')} ₿</b></div>
        ${(()=>{ const r=rarOf({value:c.final,cat:f.fam==='weapon'?'explo':f.fam},f.fam); return r==null?'':`<div class="fg-rar" style="--rc:${RARS[r][1]}"><span>Rareté</span><b>${RARS[r][0]}</b></div>`; })()}
        ${c.typo?`<div class="fg-typo">${[['fire','Balistique'],['energy','Énergétique'],['melee','Corps à corps']].map(([k,l])=>`<span class="${f.fam===k?'on':''}" title="${l}">${IB('o_'+k,1.7)}<b>${c.typo[k].toLocaleString('fr-FR')} ₿</b></span>`).join('')}</div>`:''}
        ${c.neg?'<p class="meta" style="text-align:left;color:var(--danger)">Valeur négative : le prix est ramené à 0 ₿.</p>':''}
        ${f.fam==='fire'?`<div class="fg-row"><label class="cap" for="fg-shot">Coût par tir</label><input class="line-in" id="fg-shot" inputmode="numeric" value="${esc(fgShot(f))}" style="width:80px"><small>5 ₿ par 🎲</small></div>`:''}`
      :`<div class="fg-row"><label class="cap" for="fg-p">Prix</label><input class="line-in" id="fg-p" inputmode="numeric" value="${f.price||0}" style="width:100px"> ₿</div>`}

      ${f.cur!=null&&f.cur!==c.final&&W?`<p class="meta fg-cur">Prix actuel de l'objet : ${(+f.cur).toLocaleString('fr-FR')} ₿ · écart ${c.final-f.cur>0?'+':''}${(c.final-f.cur).toLocaleString('fr-FR')} ₿</p>`:''}
    </details>
    ${mine.length?`<div class="subttl">Mes créations</div><div class="jlist">${mine.map(x=>`<div class="jrow brow" data-mine="${esc(x.name)}" style="--c:var(--brown)"><span class="bface">${faceHTML(x,'sm')}</span><b${rarSty(rarOf(x.data,x.g,x.name))}>${esc(x.name)}</b><span class="jhp px">${priceOf(x.data,x.name).toLocaleString('fr-FR')} ₿</span><span></span><button class="ib del" type="button" data-del title="Supprimer">${IB('bin')}</button></div>`).join('')}</div>`:''}
<div class="fg-opt"><div class="subttl">Options (potions)</div>${FG_OPT.map(([k,l,p])=>`<label class="switch"><input type="checkbox" data-opt="${k}"${f.opt&&f.opt[k]?' checked':''}>${l} <em>+${p.toLocaleString('fr-FR')} ₿</em></label>`).join('')}
        <p class="meta" style="text-align:left;margin:2px 0 0">Elles s'ajoutent au prix de vente sans changer la valeur de l'objet.</p>
        <div class="fg-l fin"><span>Prix de vente</span><b>${(c.final+fgOptSum(f)).toLocaleString('fr-FR')} ₿</b></div></div>
    <div class="fg-act"><button class="btn ghost" type="button" id="fg-new">Effacer</button><button class="btn ghost" type="button" id="fg-put">Poser sur la table</button><button class="btn" type="button" id="fg-save">Enregistrer</button></div>
  </div>`;
  const re=()=>renderForge(), keep=(id,fn)=>{ const e=$(id); if(e) e.oninput=ev=>{ fn(ev.target.value); const p=ev.target.selectionStart; re(); const n=$(id); if(n){ n.focus(); try{ n.setSelectionRange(p,p); }catch(e){} } }; };
  keep('fg-n',v=>f.name=v); keep('fg-d',v=>f.desc=v); keep('fg-p',v=>f.price=Math.max(0,parseInt(v.replace(/\D/g,''))||0)); keep('fg-shot',v=>f.shot=v.replace(/\D/g,''));
  box.querySelectorAll('[data-fam]').forEach(b=>b.onclick=()=>{ const grp=k=>k==='weapon'?'jet':fgWeapon({fam:k})?'arme':k, g0=grp(f.fam); f.fam=b.dataset.fam; f.stat=fgFam(f.fam)[3]; if(grp(f.fam)!==g0) f.caps={}; re(); });
  $('fg-stat').onchange=e=>{ f.stat=e.target.value; re(); }; if($('fg-rar')) $('fg-rar').onchange=e=>{ f.rar=e.target.value; re(); };
  box.querySelectorAll('[data-opt]').forEach(i=>i.onchange=()=>{ f.opt=f.opt||{}; f.opt[i.dataset.opt]=i.checked; re(); });
  box.querySelectorAll('[data-hands]').forEach(b=>b.onclick=()=>{ f.hands=+b.dataset.hands; re(); });
  const LIM={dice:[-5,10],thr:[2,10],pc:[0,10],pp:[0,10]};
  box.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{ const k=b.dataset.st; f[k]=clamp(f[k]+(+b.dataset.d),...LIM[k]); re(); });
  box.querySelectorAll('[data-cap]').forEach(b=>b.onclick=e=>{ const n=b.dataset.cap, k=b.dataset.ck;
    if(e.target.closest('[data-lv]')){ f.caps[n].lv=(f.caps[n].lv||1)%3+1; re(); return; }
    if(f.caps[n]&&f.caps[n].k===k) delete f.caps[n]; else f.caps[n]={k,lv:1}; re(); });
  box.querySelectorAll('details.fg-cg').forEach(d=>d.ontoggle=()=>{ FG.open[d.open?'add':'delete'](d.dataset.cg); });
  $('fg-new').onclick=()=>{ FG.f=fgNew(); re(); };
  const item=()=>{ if(!f.name.trim()){ toast('Donnez un nom à l\'objet',true); $('fg-n').focus(); return null; } const d=fgData(f), g=f.fam; return Object.assign(itemProfile(objItem(d,g,'mj')),{data:d}); };
  $('fg-save').onclick=()=>{ const t=item(); if(!t) return; if(!Array.isArray(S.items)) S.items=[]; const i=S.items.findIndex(x=>normTxt(x.name)===normTxt(t.name)); if(i>=0) S.items[i]=t; else S.items.push(t); delete f.cur; markDirty(); toast(`« ${t.name} » forgé : valeur ${t.data.value.toLocaleString('fr-FR')} ₿, vendu ${t.data.price.toLocaleString('fr-FR')} ₿, rangé dans Items › Inventaire`); re(); };
  $('fg-put').onclick=()=>{ const t=item(); if(!t) return; t.hx=+((Math.random()-.5)*.5).toFixed(3); t.hy=+((Math.random()-.5)*.4).toFixed(3); addToken(t); markDirty(); sync(); if(typeof hubRender==='function') hubRender(true); toast(`${t.name} posé sur la table`); };
  box.querySelectorAll('[data-mine]').forEach(r=>{ const M=mine.find(x=>x.name===r.dataset.mine); r.onclick=e=>{ if(e.target.closest('[data-del]')){ S.items=S.items.filter(x=>x!==M); markDirty(); toast(`« ${M.name} » supprimé`); re(); return; } FG.f=fgFrom(M); re(); }; });
  /* vignette : on y importe la photo de l'objet (réduite, gardée avec lui) */
  $('fg-pic').onclick=()=>$('fg-file').click(); if($('fg-picx')) $('fg-picx').onclick=()=>{ delete f.img; re(); };
  $('fg-file').onchange=e=>{ const fl=e.target.files&&e.target.files[0]; if(!fl) return; const im=new Image(), u=URL.createObjectURL(fl); im.onload=()=>{ const k=Math.min(1,512/Math.max(im.width,im.height)), cv=document.createElement('canvas'); cv.width=Math.round(im.width*k); cv.height=Math.round(im.height*k); cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height); URL.revokeObjectURL(u); f.img=cv.toDataURL('image/webp',.85); re(); }; im.onerror=()=>{ URL.revokeObjectURL(u); toast('Image illisible',true); }; im.src=u; }; }
