const NPC_BASE=[['PNJ',[
  {name:'Marley',role:'Trifide · cultivateur de Zion',img:'res/pnj/marley.webp',emo:'🌿',hp:8,st:[2,3,2,5,3,6],atk:[],inv:[['Bolt.45',1],['Zion séchée',6]],note:'Cultive la Zion, une sorte de cannabis de l\'espace. Pas un guerrier : plutôt un artisan, avec de la perception.'},
  {name:'SAN-01',role:'Droïde · rockeuse, netrunneuse reconnue',img:'res/pnj/san-01.webp',emo:'🎸',hp:7,pp:1,st:[2,2,6,4,6,4],atk:[],inv:[['ARK .47',1],['Gilet balistique',1],['Cicaspray 10cc',2],['Bandage',2],['₿',200],['Lecteur D-I-S-K',1],['Main P-L-U-G',1],['Mégapile',3],['VPN.exe',1],['WIFIHACK.exe',1],['VIGILENT.exe',1],['LAG.exe',1]],note:'Rockeuse. Netrunneuse reconnue. Matos de mercenaire, de quoi se soigner, des Bastos et des DISK.'},
  {name:'Sir Constance',role:'Droïde · chevalier errant',img:'res/pnj/sir-constance.webp',emo:'⚔️',hp:9,pp:1,st:[6,4,3,2,6,2],atk:[],inv:[['Glaive cranté',1],['Veste de maille',1]],note:'Chevalier errant en quête de gloire. Bon épéiste.'},
  {name:'Habib',role:'Humain · commerçant errant',img:'res/pnj/habib.webp',emo:'🐪',hp:12,st:[4,7,7,4,2,4],atk:[],inv:[['₿',1500],['Mégablade',1],['Mékatana Mk6',1],['Gyro-Lame Protonique',1],['Brawling M02',1],['ProtoFlingue',1],['SKRAPs',5],['Médibot',1],['Kit de crochetage',1],['Leurre Sismique',1],['Extincteur tous feux',1]],note:'Originaire de Ténoktiklhan, il traverse la planète à pied pour vendre sa camelote. Il a beaucoup d\'argent, et des armes rares et puissantes.'},
  {name:'Moulagofr',role:'Troll · chef des chauffards pillards',img:'res/pnj/moulagofr.webp',emo:'🪚',hp:10,st:[8,5,5,2,6,3],atk:[],inv:[['Gyro-Lame Plasmique',1]],note:'Chef troll charismatique des chauffards pillards. Combat au corps à corps.'},
  {name:'Billy',role:'Elfe · gamin des rues, indic',img:'res/pnj/billy.webp',emo:'📰',hp:6,st:[1,1,3,2,6,4],atk:[],inv:[],note:'Gamin des rues et indic : il traîne partout, voit tout, et sait ce qui se passe dans le quartier.'},
  {name:'Chouchou',role:'Trifide · tueuse à gages, sniper',img:'res/pnj/chouchou.webp',emo:'🎯',hp:8,st:[2,3,1,2,4,9],atk:[],inv:[['LaserBow',1],['Dékart Blaster',1],['Stabilisateur S-N-I-P',1],['Optique infra R-E-D',1]],note:'Tueuse à gages trifide. Sniper.'},
  {name:'Pédro Alvarez',role:'Trifide · chef des Banana Boy\'z',img:'res/pnj/pedro-alvarez.webp',emo:'🍌',hp:9,st:[6,4,9,2,3,6],atk:[],inv:[['Desert Beagle.50',1],['₿',150]],note:'Chef des Banana Boy\'z. Beaucoup de charisme.'},
  {name:'Zarr-Nésirr',role:'Démon · sorcier',img:'res/pnj/zarr-nesirr.webp',emo:'🔥',hp:8,st:[2,3,4,8,2,4],atk:[['Trait de feu',3,1],['Mur de flammes',3,1],['Embrasement',3,1]],inv:[],note:'Sorcier démon, affinité 🔥 Feu. Sortilèges : Trait de feu, Mur de flammes, Embrasement (SAV, +1 démon pour les sorts).'}]]];   /* 23 de POWER : FOR 2 · RES 3 · CHA 4 · SAV 8 · DEX 2 · PER 4 ; PV = RES + 5 */   /* 30 de POWER : FOR 6 · RES 4 · CHA 9 · SAV 2 · DEX 3 · PER 6 ; PV = RES + 5 */   /* 21 de POWER : FOR 2 · RES 3 · CHA 1 · SAV 2 · DEX 4 · PER 9 ; PV = RES + 5 */   /* 17 de POWER : FOR 1 · RES 1 · CHA 3 · SAV 2 · DEX 6 · PER 4 ; PV = RES + 5 */   /* 29 de POWER : FOR 8 · RES 5 · CHA 5 · SAV 2 · DEX 6 · PER 3 ; PV = RES + 5 */   /* 28 de POWER : FOR 4 · RES 7 · CHA 7 · SAV 4 · DEX 2 · PER 4 ; PV = RES + 5 */   /* 23 de POWER : FOR 6 · RES 4 · CHA 3 · SAV 2 · DEX 6 · PER 2 ; PV = RES + 5 ; droïde : +1 PP */   /* 24 de POWER : FOR 2 · RES 2 · CHA 6 · SAV 4 · DEX 6 · PER 4 ; PV = RES + 5 ; droïde : +1 PP */   /* 21 de POWER : FOR 2 · RES 3 · CHA 2 · SAV 5 · DEX 3 · PER 6 ; PV = RES + 5 */   /* PNJ de base codés en dur : [['Groupe',[{name,role,emo,hp,st:[FOR,RES,CHA,SAV,DEX,PER],atk:[[nom,iStat,bonus]],note}]]] — identités à venir */
const NPC_STK=['FOR','RES','CHA','SAV','DEX','PER'];
const npcRace=p=>{ const r=String(p.race||p.role||'').split(/[·,]/)[0].trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); return ['humain','elfe','demon','trifide','droide','troll'].find(k=>r.startsWith(k))||''; };   /* race : sang (vert, rouge, boulons) et le reste comme un aventurier */
const npcTok=p=>({type:'npc',name:p.name,race:npcRace(p)||undefined,role:p.role||undefined,ico:'emoji',emo:p.emo||'🙂',img:p.img||null,hp:p.hp,hpMax:p.hp,pp:p.pp||0,pa:1,pt:0,stats:Object.fromEntries(NPC_STK.map((k,i)=>[k,p.st[i]||0])),attacks:(p.atk||[]).map(a=>({name:a[0],stat:NPC_STK[a[1]],bonus:a[2]})),inv:npcInv(p),note:p.note||p.role||''});
/* son sac : objets du catalogue (nom, quantité) → utilisables depuis sa fiche (tirer, consommer, poser) */
function npcInv(p){ if(Array.isArray(p.bag)) return JSON.parse(JSON.stringify(p.bag)).map(x=>Object.assign(x,{k:nid()})); const B=typeof OBJ_BOOK!=='undefined'?OBJ_BOOK:[], o=[]; (p.inv||[]).forEach(([n,q])=>{ if(n==='₿'){ o.push({k:nid(),g:'misc',name:`${q} Bastos`,img:'',ico:'o_misc',data:{name:`${q} Bastos`,bastos:+q,weight:0}}); return; } const x=B.find(b=>b.data&&b.data.name===n); if(!x) return; const g=x.g==='drug'?'care':x.g; for(let i=0;i<(q||1);i++) o.push({k:nid(),g,name:x.data.name,img:'',ico:'o_'+g,data:objClean(x.data)}); }); return o; }
const npcMine=()=>Array.isArray(S.npcs)?S.npcs:(S.npcs=[]);
const NPC_OPEN=new Set();
function npcPlace(p,x,y){ const t=npcTok(p); if(x!=null){ t.x=Math.round(x); t.y=Math.round(y); } else { t.x=0; t.y=0; } const same=S.tokens.filter(z=>z.name===t.name||(z.name||'').startsWith(t.name+' ')).length; if(same) t.name+=' '+(same+1);
  addToken(t); if(typeof chronoAdd==='function') chronoAdd('MJ','',`🙂 ${t.name} rejoint la table`); toast(`${t.name} rejoint la table`); }
function renderNpcPanel(){ const box=$('lpnj-body'); if(!box) return; const q=normTxt(box.querySelector('#np-q')?box.querySelector('#np-q').value:'');
  if(!box.querySelector('#np-q')) box.innerHTML='<div class="bsearch"><input class="line-in" id="np-q" placeholder="Rechercher un PNJ…" autocomplete="off"></div><div class="blist" id="np-list"></div>';
  const fit=p=>!q||normTxt(p.name+' '+(p.role||'')).includes(q);
  const row=(p,k)=>{ const op=NPC_OPEN.has(k); return `<div class="nprow${op?' op':''}" data-k="${esc(k)}"><div class="brow"><span class="bface">${faceHTML({type:'npc',ico:'emoji',emo:p.emo,img:p.img},'sm')}</span><b>${esc(p.name)}<small>${esc(p.role||'')}</small></b><span class="bv">${p.hp}</span><span class="bss">${NPC_STK.map((s,i)=>`<i style="--sc:${STAT_INFO[s].col}">${p.st[i]||0}</i>`).join('')}</span></div>${op?`<div class="npv">${p.note?`<p>${esc(p.note)}</p>`:''}${(p.atk||[]).length?`<p class="npa">${p.atk.map(a=>`${esc(a[0])} · ${NPC_STK[a[1]]}${a[2]?' +'+a[2]:''}`).join(' — ')}</p>`:''}${(p.inv||[]).length?`<p class="npa">Sac : ${p.inv.map(([n,q])=>n==='₿'?`${q} ₿`:`${esc(n)}${q>1?' ×'+q:''}`).join(', ')}</p>`:''}<div class="npb"><button class="btn" type="button" data-np="put">${IB('plus',1.8)}Poser à la table</button>${k.startsWith('m:')?`<button class="btn ghost" type="button" data-np="del">${IB('bin',1.8)}Retirer du catalogue</button>`:''}</div></div>`:''}</div>`; };
  const M=npcMine().map((p,i)=>[p,'m:'+i]).filter(([p])=>fit(p));
  let h=M.length?bgrp('npc','mine','Mes PNJ',M.length,M.map(([p,k])=>row(p,k)).join(''),q):'';
  const ALL=NPC_BASE.flatMap(([g,L],gi)=>L.map((p,i)=>[p,'b:'+gi+':'+i])).filter(([p])=>fit(p)), RACES=[['humain','Humains'],['elfe','Elfes'],['demon','Démons'],['trifide','Trifides'],['droide','Droïdes'],['troll','Trolls'],['','Autres']];   /* classés par race */
  RACES.forEach(([r,l])=>{ const R=ALL.filter(([p])=>npcRace(p)===r).sort((a,b)=>a[0].name.localeCompare(b[0].name,'fr')); if(R.length) h+=bgrp('npc',r||'autre',l,R.length,R.map(([p,k])=>row(p,k)).join(''),q); });
  if(h) h=`<div class="bhead"><span></span><span></span><span class="bv">❤️</span><span class="bss">${NPC_STK.map(k=>`<i style="--sc:${STAT_INFO[k].col}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${STAT_INFO[k].ico}</svg></i>`).join('')}</span></div>`+h;
  $('np-list').innerHTML=h||`<p class="meta" style="text-align:left;padding:8px 4px">${q?'Aucun PNJ ne correspond.':'Aucun PNJ pour l\'instant.'}</p>`;
  $('np-q').oninput=renderNpcPanel;
  const get=k=>{ const a=k.split(':'); return a[0]==='m'?npcMine()[+a[1]]:NPC_BASE[+a[1]][1][+a[2]]; };
  $('np-list').querySelectorAll('.nprow').forEach(r=>{ const k=r.dataset.k, p=get(k); if(!p) return; const br=r.querySelector('.brow');
    dragOut(br,()=>faceHTML({type:'npc',ico:'emoji',emo:p.emo,img:p.img}),(wx,wy)=>npcPlace(p,wx,wy),()=>{ NPC_OPEN.has(k)?NPC_OPEN.delete(k):NPC_OPEN.add(k); renderNpcPanel(); });
    r.querySelectorAll('[data-np]').forEach(b=>b.onclick=()=>{ if(b.dataset.np==='put') npcPlace(p); else { npcMine().splice(+k.split(':')[1],1); NPC_OPEN.clear(); markDirty(); renderNpcPanel(); toast(`« ${p.name} » retiré du catalogue`); } }); }); }
/* garder un PNJ posé (et retouché) dans « Mes PNJ » */
function npcSave(t){ const p={name:String(t.name||'PNJ').replace(/\s+\d+$/,''),role:t.role||'',race:t.race||'',emo:t.emo||'🙂',img:t.img||null,hp:+t.hpMax||8,st:NPC_STK.map(k=>+(t.stats||{})[k]||0),atk:(t.attacks||[]).map(a=>[a.name,Math.max(0,NPC_STK.indexOf(a.stat)),+a.bonus||0]),bag:(t.inv||[]).map(x=>({g:x.g,name:x.name,img:x.img||'',ico:x.ico||'',data:x.data})),note:t.note||''};
  const L=npcMine(), i=L.findIndex(x=>x.name===p.name); if(i>=0) L[i]=p; else L.push(p); markDirty(); toast(`« ${p.name} » gardé dans Mes PNJ`); if($('lpnj')&&$('lpnj').classList.contains('open')) renderNpcPanel(); }
(()=>{ const st=document.createElement('style'); st.textContent=`#np-list{--bh:30px}#lpnj .bhead{grid-template-columns:30px minmax(0,1fr) 22px auto;gap:6px;position:sticky;top:0;background:var(--paper);z-index:2}#lpnj .bhead .bss svg{width:13px;height:13px}#lpnj .bhead .bss i{width:16px}#lpnj .bface{width:30px;height:30px;--c:var(--c-cha);border-color:var(--c-cha)}#lpnj .brow{grid-template-columns:30px minmax(0,1fr) 22px auto;gap:6px;cursor:grab;touch-action:pan-y;user-select:none}#lpnj .brow b{display:flex;flex-direction:column;min-width:0}#lpnj .brow b small{font-weight:500;color:var(--ink-soft);font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#lpnj .bss i{width:16px;font-size:11.5px}
#lpnj .nprow.op>.brow{background:var(--wash)}#lpnj .npv{padding:6px 8px 12px 42px;font:500 13px/1.45 var(--f-body)}#lpnj .npv p{margin:0 0 6px;white-space:pre-line}#lpnj .npa{color:var(--ink-soft);font-weight:700}#lpnj .npb{display:flex;gap:8px;flex-wrap:wrap}#lpnj .npb .btn{display:inline-flex;align-items:center;gap:6px}#lpnj .npb svg{width:16px;height:16px}`; document.head.appendChild(st); })();

HB.fp=true;   /* joueur : la vue à sa place est la seule vue (plus de vue qui tourne) */
try{ HB.ortho=localStorage.getItem(isPlayer?'adb-hbortho-j':'adb-hbortho')==='1'; }catch(e){}

/* mobile (joueur) : fiche d'identité en haut de la table au clic sur un personnage ; monstres et PNJ : le nom seul, le reste en ??????? */
const RACE_G={humain:['Humain','Humaine'],elfe:['Elfe','Elfe'],demon:['Démon','Démone'],trifide:['Trifide','Trifide'],droide:['Droïde','Droïde'],troll:['Troll','Trolle']};
function hubCard(id,keep){ const box=document.querySelector('.hubt'); if(!box) return; let w=box.querySelector('.hcard'); const t=tok(id);
  if(!t||(!keep&&w&&w.dataset.id===id)){ if(w) w.remove(); HB.card=null; return; } HB.card=id;
  if(!w){ w=document.createElement('div'); w.className='hcard'; box.appendChild(w); w.addEventListener('click',e=>{ e.stopPropagation(); if(e.target.closest('.hc-x')){ w.remove(); HB.card=null; } }); w.addEventListener('pointerdown',e=>e.stopPropagation()); }
  w.dataset.id=id; { const o=box.querySelector('.hb-pop'); if(o) o.remove(); } const pl=t.type==='player', Q='???????';
  const rc=RACE_G[t.race]||[t.race||'',t.race||''], race=pl?rc[t.sexe==='f'?1:0]:Q, pw=pl?String(powerOf(t)):Q;
  const p=t.hpMax?Math.max(0,Math.min(1,(t.hp??t.hpMax)/t.hpMax)):1;
  const sts=pl?[...(ALIVE(t)&&Array.isArray(t.cfx)?t.cfx.map(c=>[c.n,CFX_COL[c.k]||CFX_COL.etat]):[]),...effSt(t).map(k=>{ const S=STATUS.find(x=>x[0]===k); return S?[S[1],S[2]]:null; }).filter(Boolean)]:[];
  w.classList.toggle('foe',!pl);
  const html=`<button type="button" class="hc-x" aria-label="Fermer">X</button><div class="hc-id"><b>${esc(t.name||'')}</b><span>${esc(race||'')}</span><span><em class="hc-pw">${'POWER'.split('').map(c=>`<i>${c}</i>`).join('')}</em> ${esc(pw)}</span></div><div class="hc-st">${sts.map(([n,c],i)=>`<i style="--c:${c};--o:${(i*31)%40}px">${esc(n)}</i>`).join('')}</div><div class="hc-hp"><i style="width:${pl?(p*100).toFixed(0):100}%"></i></div>`; if(w.innerHTML!==html) w.innerHTML=html; }
setInterval(()=>{ if(HB.card) hubCard(HB.card,1); },400);   /* reste à jour (PV, états) et survit aux reconstructions de la table */
(()=>{ const st=document.createElement('style'); st.textContent=`.hubt .hcard{position:absolute;left:12px;right:12px;top:12px;z-index:1700;background:#2b2e37;border-radius:8px;padding:16px 16px 14px;color:#f4f1ea;font-family:Quicksand,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45);min-height:120px;display:grid;grid-template-columns:auto 1fr;grid-template-rows:1fr auto;gap:10px 12px}
.hubt .hcard .hc-x{position:absolute;right:10px;top:6px;background:none;border:0;color:#fff;font:400 20px Quicksand,sans-serif;cursor:pointer;padding:4px}
.hubt .hcard .hc-id{display:flex;flex-direction:column;gap:3px;letter-spacing:.22em;font-size:14px}
.hubt .hcard .hc-id b{font-weight:500;text-transform:uppercase;font-size:15px}
.hubt .hcard .hc-pw i{font-style:normal}.hubt .hcard .hc-pw i:nth-child(1){color:#ff2a4a}.hubt .hcard .hc-pw i:nth-child(2){color:#ff8a1a}.hubt .hcard .hc-pw i:nth-child(3){color:#2ee06a}.hubt .hcard .hc-pw i:nth-child(4){color:#2ab8ff}.hubt .hcard .hc-pw i:nth-child(5){color:#c04aff}
.hubt .hcard .hc-st{display:flex;flex-direction:column;align-items:flex-end;gap:6px;padding:16px 18px 0 0}
.hubt .hcard .hc-st i{font-style:normal;background:var(--c);color:#fff;font-size:10px;letter-spacing:.04em;text-transform:uppercase;padding:3px 14px;border-radius:4px;margin-right:var(--o);min-width:76px;text-align:center}
.hubt .hcard .hc-hp{grid-column:1/-1;height:9px;border-radius:5px;background:#1d1f26;overflow:hidden}
.hubt .hcard .hc-hp i{display:block;height:100%;border-radius:5px;background:#2fb81e;transition:width .3s}
.hubt .hcard.foe .hc-hp i{background:#6b6e76}`; document.head.appendChild(st); })();
document.addEventListener('click',e=>{ const x=e.target.closest&&e.target.closest('.hb-pop .hbclose,.hb-pop .hbleave'); if(x){ e.stopPropagation(); x.closest('.hb-pop').remove(); } },true);
/* mobile (joueur) : toucher la caisse ouvre la fiche du haut (nom de la boutique, Acheter) ; la boutique elle-même ne change pas */
function hubShopPop(id){ const el=board.querySelector('.hubt'), t=tok(id); if(!el||!t) return; const old=el.querySelector('.hb-pop'); if(old) old.remove(); { const c=el.querySelector('.hcard'); if(c) c.remove(); HB.card=null; }
  const pop=document.createElement('div'); pop.className='hb-pop'; pop.dataset.id=id; pop.innerHTML=`<b>${esc(t.name||'Commerçant')}</b><button type="button" data-hb="shop">${IB('shop',1.8)}Acheter</button><button type="button" class="hbleave">X Laisser</button>`; el.appendChild(pop); }
/* sur mobile, le joueur n'a que la vue à sa place */
const HB_MOB=matchMedia('(max-width:820px)'); const hbMobFp=()=>{ if(!isPlayer||!HB_MOB.matches||HB.fp) return; HB.fp=true; const el=document.querySelector('.hubt'); if(el){ HB.yaw=hubRot(); HB.vel=0; hubLayout(el); } }; hbMobFp(); try{ HB_MOB.addEventListener('change',hbMobFp); }catch(e){}
(()=>{ const st=document.createElement('style'); st.textContent=`.hubt .hfpb{position:absolute;left:12px;bottom:64px;z-index:1600;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(14,12,18,.78);color:#e8e2d6;display:grid;place-items:center;cursor:pointer;padding:0}.hubt .hfpb svg{width:24px;height:24px}
.hubt .hdec{position:absolute;pointer-events:none;display:block}.hubt .hdec img{display:block;width:100%;height:auto;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))}
.hubt.hbwide::after{content:'';position:absolute;left:0;right:0;bottom:0;height:38%;z-index:40;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.75) 55%,#000)}
.hubt .hfpb{left:auto;right:78px;bottom:20px}
.hubt:has(.hfpb) .hslb{left:auto;right:130px;bottom:20px}.hubt .hfpb.on{background:#e8e2d6;color:#1d1b22}
.hubt .hb-hands{position:absolute;left:50%;bottom:-2px;transform:translateX(-50%);width:min(140%,120vh);max-width:none;z-index:1500;pointer-events:none;image-rendering:pixelated;filter:drop-shadow(0 -4px 10px rgba(0,0,0,.35))}`; document.head.appendChild(st); })();

/* vue à sa place : la caméra se tourne seule vers l'action (qui parle, un objet lâché, le tour d'initiative), puis revient devant soi */
function hubLook(u,v){ if(!isPlayer||!HB.fp) return; HB.look={u,v,at:performance.now()}; HB.fpHand=0; hubLayout(); }
function hubLookTok(id){ const t=tok(id); if(!t) return; if(hubIsItem(t)){ const [u,v]=hubItemPos(t); return hubLook(u,v); } const a=hubSeatA(id); if(a!=null){ const me=hubMe(); if(me&&me.id===id) return; hubLook(Math.cos(a)*HB_SEAT,Math.sin(a)*HB_SEAT); } }
function hubLookRun(){ const step=()=>{ const d=(HB.fpT||0)-(HB.fpx||0); if(Math.abs(d)<1){ HB.fpx=HB.fpT||0; HB.lraf=0; hubLayout(); return; } HB.fpx=(HB.fpx||0)+d*.08; hubLayout(); HB.lraf=requestAnimationFrame(step); }; HB.lraf=requestAnimationFrame(step); }
setInterval(()=>{ if(!HB.fp||!isPlayer) return; const cur=S.turn>=0&&typeof orderToks==='function'?(orderToks()[S.turn]||{}).id:null; if(cur&&cur!==HB.lookTurn){ HB.lookTurn=cur; hubLookTok(cur); } else if(!cur) HB.lookTurn=null;
  if(HB.look&&performance.now()-HB.look.at>9000){ HB.look=null; hubLayout(); } },600);

/* ---------- MAP : une maquette de ville sur la table ; on y plonge pour voir la carte du dessus (trame).
   Le MJ y dessine le donjon (sol, gomme) et place les pions ; chaque joueur bouge le sien. ---------- */
const MQ_CELL=36;
const MQ={open:false,V:{x:0,y:0,z:1},tool:'pan',drag:null,dirtyT:0};
const MQ_OFF=true; document.documentElement.classList.add('mqoff');   /* maquette mise de côté pour l'instant : bouton masqué, rien ne s'affiche */
function mqOf(){ return !MQ_OFF&&S.dg&&S.dg.maq&&S.dg.maq.on?S.dg.maq:null; }
function mqBtn(){ const b=document.getElementById('b-map'); if(b) b.setAttribute('aria-pressed',mqOf()?'true':'false'); }
function mqToggle(){ if(isPlayer||MQ_OFF) return; if(typeof hubNow==='function'&&!hubNow()) return; if(!S.dg) S.dg=hubDg(); const M=S.dg.maq=S.dg.maq||{g:{},p:{}};
  M.on=!M.on; if(M.on) M.k=Date.now(); mqBtn(); markDirty(); sync(); const el=board.querySelector('.hubt'); if(el) mqSync(el); }
setTimeout(()=>{ const b=document.getElementById('b-map'); if(b) b.onclick=mqToggle; },0);
function mqDust(el,x,y,w,n){ for(let i=0;i<(n||30);i++){ const p=document.createElement('i'); p.className='hb-dust'; const a=Math.PI+Math.random()*Math.PI, r=w*(.3+Math.random()*.7), sz=20+Math.random()*46;
    p.style.cssText=`left:${x+(Math.random()-.5)*w*.8}px;top:${y}px;width:${sz}px;height:${sz}px;z-index:900`; el.appendChild(p);
    p.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:.9},{transform:`translate(calc(-50% + ${Math.cos(a)*r*.6}px),calc(-50% + ${Math.sin(a)*r*.5-10}px)) scale(1.8)`,opacity:0}],{duration:1100+Math.random()*900,delay:Math.random()*900,easing:'cubic-bezier(.2,.7,.3,1)',fill:'backwards'}).onfinish=()=>p.remove(); } }
function mqSync(el){ const M=mqOf(), cur=el.querySelector('.hmaq:not(.gone)');
  if(M&&!cur){ const fresh=HB.mqK!==M.k; HB.mqK=M.k; const d=document.createElement('div'); d.className='hmaq'+(fresh?' rise':''); d.title='Entrer dans la carte';
    const IM='<img class="mq-t" src="res/hub/maq/tour.webp" alt="" draggable="false"><img class="mq-v" src="res/hub/maq/ville.webp" alt="" draggable="false"><img class="mq-p" src="res/hub/maq/pont.webp" alt="" draggable="false">';
    d.innerHTML=`<div class="hmq-in hmq-sh" aria-hidden="true">${IM}</div><div class="hmq-in hmq-c"><div class="hmq-r">${IM}</div></div>`;   /* son ombre portée sur la table, puis la maquette */ el.appendChild(d); hubLayout(el);
    if(fresh&&HB.mqXY){ const [x,y,w]=HB.mqXY; mqDust(el,x,y,w,34); } }
  else if(!M&&cur){ HB.mqK=null; cur.classList.add('gone'); cur.classList.remove('rise'); if(HB.mqXY){ const [x,y,w]=HB.mqXY; mqDust(el,x,y,w,30); } setTimeout(()=>cur.remove(),1900); }
  if(MQ.open){ if(!M) mqLeave(); else mqDraw(); } }
/* plonger dans la maquette : la vue fonce dessus, fondu au noir, puis la carte du dessus */
function mqBlack(on,ms){ let b=document.getElementById('mq-black'); if(!b){ b=document.createElement('div'); b.id='mq-black'; board.appendChild(b); }
  return b.animate([{opacity:on?0:1},{opacity:on?1:0}],{duration:ms,easing:'ease-in-out',fill:'forwards'}).finished.then(()=>{ if(!on) b.remove(); }); }
function mqEnter(el){ if(MQ.open||!mqOf()) return; const m=el.querySelector('.hmaq'); MQ.open=true;
  const r=m.getBoundingClientRect(), R0=el.getBoundingClientRect(), ox=r.left+r.width/2-R0.left, oy=r.top+r.height*.7-R0.top;
  el.style.transformOrigin=`${ox}px ${oy}px`; el.animate([{transform:'scale(1)'},{transform:'scale(6)'}],{duration:900,easing:'cubic-bezier(.55,0,.85,.35)'});
  setTimeout(()=>mqBlack(true,450).then(()=>{ mqOpen(); return mqBlack(false,600); }),380); }
function mqLeave(){ if(!MQ.open) return; MQ.open=false; mqBlack(true,350).then(()=>{ const v=document.getElementById('mqv'); if(v) v.remove(); const el=board.querySelector('.hubt'); if(el) hubLayout(el); return mqBlack(false,500); }); }
const MQ_ICO={pan:'<path d="M8 11V5.5a1.5 1.5 0 0 1 3 0V10M11 9.5V4a1.5 1.5 0 0 1 3 0v6M14 9.5V5.5a1.5 1.5 0 0 1 3 0V13c0 4-2.5 7-6.5 7-2.8 0-4.3-1.3-5.8-3.6L3.2 13a1.5 1.5 0 0 1 2.5-1.6L8 14"/>',sol:'<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 12h16M12 4v16"/>',gom:'<path d="M15.5 4.5l4 4L10 18H6l-2-2 11.5-11.5z"/><path d="M9 11l4 4M6 18h14"/>',ctr:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',out:'<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>'};
function mqOpen(){ let v=document.getElementById('mqv'); if(v) v.remove(); v=document.createElement('div'); v.id='mqv';
  const b=(k,t)=>`<button type="button" data-mq="${k}" title="${t}" aria-label="${t}"${MQ.tool===k?' aria-pressed="true"':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${MQ_ICO[k]}</svg></button>`;
  v.innerHTML=`<canvas></canvas><div class="mqps"></div><div class="mqbar">${isPlayer?'':b('pan','Déplacer la vue et les pions')+b('sol','Dessiner le sol')+b('gom','Gomme')+'<i></i>'}${b('ctr','Recentrer')}${b('out','Retour à la table')}</div><div class="mqempty" hidden>Le maître du destin trace la carte…</div>`;
  board.appendChild(v); if(isPlayer) MQ.tool='pan'; mqCenter(); mqWire(v); mqDraw(); }
function mqCells(){ const M=mqOf(); return M?(M.g=M.g||{}):{}; }
function mqCenter(){ const v=document.getElementById('mqv'); if(!v) return; const G=Object.keys(mqCells()).map(k=>k.split(',').map(Number)); let cx=0, cy=0;
  if(G.length){ let a=1e9,b=-1e9,c=1e9,d=-1e9; G.forEach(([i,j])=>{ a=Math.min(a,i); b=Math.max(b,i); c=Math.min(c,j); d=Math.max(d,j); }); cx=(a+b+1)/2; cy=(c+d+1)/2;
    MQ.V.z=Math.max(.35,Math.min(2,Math.min(v.clientWidth/((b-a+3)*MQ_CELL),v.clientHeight/((d-c+3)*MQ_CELL)))); } else MQ.V.z=1;
  MQ.V.x=cx; MQ.V.y=cy; }
const mqS=(x,y,v)=>[v.clientWidth/2+(x-MQ.V.x)*MQ_CELL*MQ.V.z, v.clientHeight/2+(y-MQ.V.y)*MQ_CELL*MQ.V.z];
const mqW=(sx,sy,v)=>[(sx-v.clientWidth/2)/(MQ_CELL*MQ.V.z)+MQ.V.x, (sy-v.clientHeight/2)/(MQ_CELL*MQ.V.z)+MQ.V.y];
function mqPawns(){ const M=mqOf(); if(!M) return []; M.p=M.p||{}; return S.tokens.filter(t=>t.type==='player'&&!(isPlayer&&t.hidden)).map((t,i)=>({t,pos:M.p[t.id]||[.5+i,.5]})); }
function mqDraw(){ const v=document.getElementById('mqv'); if(!v) return; const cv=v.querySelector('canvas'), W=v.clientWidth, H=v.clientHeight, dpr=Math.min(2,devicePixelRatio||1);
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){ cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); }
  const x=cv.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0); x.fillStyle='#16151b'; x.fillRect(0,0,W,H);
  const c=MQ_CELL*MQ.V.z, [w0,h0]=mqW(0,0,v), [w1,h1]=mqW(W,H,v);
  x.strokeStyle='rgba(255,255,255,.06)'; x.lineWidth=1; x.beginPath();
  for(let i=Math.floor(w0);i<=Math.ceil(w1);i++){ const [sx]=mqS(i,0,v); x.moveTo(Math.round(sx)+.5,0); x.lineTo(Math.round(sx)+.5,H); }
  for(let j=Math.floor(h0);j<=Math.ceil(h1);j++){ const [,sy]=mqS(0,j,v); x.moveTo(0,Math.round(sy)+.5); x.lineTo(W,Math.round(sy)+.5); } x.stroke();   /* la trame */
  const G=mqCells(), has=(i,j)=>!!G[i+','+j]; const keys=Object.keys(G);
  x.fillStyle='#cfc4ad'; keys.forEach(k=>{ const [i,j]=k.split(',').map(Number), [sx,sy]=mqS(i,j,v); x.fillRect(sx,sy,c+.6,c+.6); });
  x.strokeStyle='rgba(90,75,55,.28)'; x.beginPath(); keys.forEach(k=>{ const [i,j]=k.split(',').map(Number), [sx,sy]=mqS(i,j,v); x.rect(sx+.5,sy+.5,c-1,c-1); }); x.stroke();
  x.strokeStyle='#2b2620'; x.lineWidth=Math.max(2,c*.12); x.lineCap='square'; x.beginPath();
  keys.forEach(k=>{ const [i,j]=k.split(',').map(Number), [sx,sy]=mqS(i,j,v);
    if(!has(i,j-1)){ x.moveTo(sx,sy); x.lineTo(sx+c,sy); } if(!has(i,j+1)){ x.moveTo(sx,sy+c); x.lineTo(sx+c,sy+c); }
    if(!has(i-1,j)){ x.moveTo(sx,sy); x.lineTo(sx,sy+c); } if(!has(i+1,j)){ x.moveTo(sx+c,sy); x.lineTo(sx+c,sy+c); } }); x.stroke();   /* les murs : là où le sol s'arrête */
  const em=v.querySelector('.mqempty'); if(em) em.hidden=!isPlayer||keys.length>0;
  const box=v.querySelector('.mqps'), L=mqPawns(), me=isPlayer&&typeof hubMe==='function'?hubMe():null;
  L.forEach(({t,pos})=>{ let p=box.querySelector(`[data-id="${CSS.escape(t.id)}"]`); if(!p){ p=document.createElement('div'); p.className='mqp'; p.dataset.id=t.id; p.innerHTML=(typeof faceHTML==='function'?faceHTML(t,'sm'):'')+`<b>${esc(t.name||'')}</b>`; box.appendChild(p); }
    p.classList.toggle('me',!!(me&&me.id===t.id)); const dp=MQ.drag&&MQ.drag.id===t.id?MQ.drag.pos:pos, [sx,sy]=mqS(dp[0],dp[1],v); p.style.transform=`translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px)`; p.style.setProperty('--ms',Math.max(22,c*.8).toFixed(0)+'px'); });
  box.querySelectorAll('.mqp').forEach(p=>{ if(!L.some(o=>o.t.id===p.dataset.id)) p.remove(); }); }
function mqPaint(v,e,on){ const [wx,wy]=mqW(e.clientX-v.getBoundingClientRect().left,e.clientY-v.getBoundingClientRect().top,v), k=Math.floor(wx)+','+Math.floor(wy), G=mqCells();
  if(on===!!G[k]) return; if(on) G[k]=1; else delete G[k]; mqDraw(); markDirty(); clearTimeout(MQ.dirtyT); MQ.dirtyT=setTimeout(sync,200); }
function mqWire(v){ const PT=new Map(); let pin=null;
  v.addEventListener('click',e=>{ const b=e.target.closest('[data-mq]'); if(!b) return; const k=b.dataset.mq;
    if(k==='out') mqLeave(); else if(k==='ctr'){ mqCenter(); mqDraw(); } else { MQ.tool=k; v.querySelectorAll('[data-mq]').forEach(x=>x.toggleAttribute('aria-pressed',x.dataset.mq===k)); v.querySelectorAll('[data-mq][aria-pressed]').forEach(x=>x.setAttribute('aria-pressed','true')); } });
  v.addEventListener('wheel',e=>{ e.preventDefault(); e.stopPropagation(); const r=v.getBoundingClientRect(), sx=e.clientX-r.left, sy=e.clientY-r.top, [a,b]=mqW(sx,sy,v); MQ.V.z=Math.max(.25,Math.min(4,MQ.V.z*Math.exp(-e.deltaY*.0015))); const [a2,b2]=mqW(sx,sy,v); MQ.V.x+=a-a2; MQ.V.y+=b-b2; mqDraw(); },{passive:false});
  v.addEventListener('pointerdown',e=>{ if(e.target.closest('.mqbar')) return; e.stopPropagation(); PT.set(e.pointerId,{x:e.clientX,y:e.clientY}); try{ v.setPointerCapture(e.pointerId); }catch(er){}
    if(PT.size===2){ const [a,b]=[...PT.values()]; pin={d:Math.hypot(a.x-b.x,a.y-b.y),z:MQ.V.z}; MQ.drag=null; return; }
    const pw=e.target.closest('.mqp'), me=isPlayer&&typeof hubMe==='function'?hubMe():null;
    if(pw&&(!isPlayer||(me&&me.id===pw.dataset.id))){ const o=mqPawns().find(o=>o.t.id===pw.dataset.id); MQ.drag={id:pw.dataset.id,pos:o.pos.slice(),sx:e.clientX,sy:e.clientY,p0:o.pos.slice()}; return; }
    if(!isPlayer&&(MQ.tool==='sol'||MQ.tool==='gom')){ MQ.drag={paint:MQ.tool==='sol'}; mqPaint(v,e,MQ.drag.paint); return; }
    MQ.drag={pan:true,x:e.clientX,y:e.clientY}; });
  v.addEventListener('pointermove',e=>{ if(!PT.has(e.pointerId)) return; PT.set(e.pointerId,{x:e.clientX,y:e.clientY}); const D=MQ.drag;
    if(pin&&PT.size>=2){ const [a,b]=[...PT.values()]; MQ.V.z=Math.max(.25,Math.min(4,pin.z*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(20,pin.d))); mqDraw(); return; }
    if(!D) return; if(D.pan){ MQ.V.x-=(e.clientX-D.x)/(MQ_CELL*MQ.V.z); MQ.V.y-=(e.clientY-D.y)/(MQ_CELL*MQ.V.z); D.x=e.clientX; D.y=e.clientY; mqDraw(); }
    else if(D.paint!=null) mqPaint(v,e,D.paint); else if(D.id){ const z=MQ_CELL*MQ.V.z; D.pos=[D.p0[0]+(e.clientX-D.sx)/z,D.p0[1]+(e.clientY-D.sy)/z]; mqDraw(); } });
  const end=e=>{ PT.delete(e.pointerId); if(PT.size<2) pin=null; const D=MQ.drag; MQ.drag=null; if(!D||!D.id) return; const pos=[Math.round(D.pos[0]*2)/2,Math.round(D.pos[1]*2)/2], M=mqOf(); if(!M) return; M.p=M.p||{}; M.p[D.id]=pos;
    if(isPlayer){ if(typeof up==='function') up({t:'mqmv',id:D.id,x:pos[0],y:pos[1]}); } else { markDirty(); sync(); } mqDraw(); };
  v.addEventListener('pointerup',end); v.addEventListener('pointercancel',end);
  addEventListener('resize',()=>mqDraw()); }
(()=>{ const st=document.createElement('style'); st.textContent=`
.hubt .hmaq{position:absolute;transform:translate(-50%,-92%);cursor:pointer;filter:drop-shadow(0 10px 8px rgba(0,0,0,.45))}
.hubt .hmq-in{position:relative;transform-origin:50% 100%}
.hubt .hmq-in img{display:block;height:auto;pointer-events:none;image-rendering:pixelated}
.hubt .hmq-in .mq-v{position:relative;z-index:1;width:60%;margin:0 auto 11%;transform:translateX(calc(var(--px,0) * 4%))}
.hubt .hmq-in .mq-t{position:absolute;z-index:0;width:26%;left:-4%;bottom:30%;filter:brightness(.62) saturate(.8);transform:translateX(calc(var(--px,0) * -14%))}
.hubt .hmq-in .mq-p{position:absolute;z-index:2;width:52%;right:-14%;bottom:0;filter:drop-shadow(0 4px 3px rgba(0,0,0,.5));transform:translateX(calc(var(--px,0) * 18%))}
.hubt .hmq-c{filter:sepia(.28) saturate(.72) brightness(.88) contrast(1.05) hue-rotate(-8deg)}
.hubt .hmaq:hover .hmq-c{filter:sepia(.2) saturate(.85) brightness(1.02) contrast(1.05) hue-rotate(-8deg)}
.hubt .hmq-sh{position:absolute!important;left:0;right:0;bottom:0;transform:translateY(1px) scaleY(-.32) skewX(38deg)!important;transform-origin:50% 100%;filter:brightness(0) blur(1.5px);opacity:.5;pointer-events:none}
.hubt .hmq-sh .mq-p{filter:none}
.hubt .hmq-c{clip-path:inset(-200% -60% 0 -60%)}.hubt .hmq-r{position:relative}
.hubt .hmaq.rise .hmq-r{animation:mqRise 2.8s cubic-bezier(.25,.1,.3,1) both}.hubt .hmaq.rise .hmq-sh{animation:mqShIn 2.6s ease-in both}@keyframes mqShIn{0%{opacity:0}100%{opacity:.5}}
.hubt .hmaq.gone{pointer-events:none}.hubt .hmaq.gone .hmq-r{animation:mqSink 2s cubic-bezier(.55,0,.75,.4) forwards}.hubt .hmaq.gone .hmq-sh{animation:mqShIn 1.6s ease-in reverse forwards}
@keyframes mqRise{0%{transform:translateY(102%)}8%{transform:translate(-1.5px,92%)}16%{transform:translate(1.5px,82%)}24%{transform:translate(-1.5px,71%)}32%{transform:translate(1.5px,60%)}40%{transform:translate(-1px,49%)}48%{transform:translate(1.5px,39%)}56%{transform:translate(-1.5px,29%)}64%{transform:translate(1px,20%)}72%{transform:translate(-1px,12%)}80%{transform:translate(1px,6%)}90%{transform:translate(-.5px,2%)}100%{transform:none}}
@keyframes mqSink{0%{transform:none}10%{transform:translate(1.5px,4%)}25%{transform:translate(-1.5px,14%)}40%{transform:translate(1.5px,30%)}55%{transform:translate(-1.5px,48%)}70%{transform:translate(1px,66%)}85%{transform:translate(-1px,84%)}100%{transform:translateY(102%)}}
#mq-black{position:absolute;inset:0;z-index:2600;background:#000;pointer-events:none}
#mqv{position:absolute;inset:0;z-index:2500;overflow:hidden;background:#16151b;touch-action:none;user-select:none}
#mqv canvas{position:absolute;inset:0;width:100%;height:100%}
#mqv .mqps{position:absolute;inset:0;pointer-events:none}
#mqv .mqp{position:absolute;left:0;top:0;width:var(--ms);height:var(--ms);margin:calc(var(--ms)/-2) 0 0 calc(var(--ms)/-2);pointer-events:auto;cursor:grab;display:grid;place-items:center}
#mqv .mqp>:first-child{width:100%;height:100%;border-radius:50%;box-shadow:0 0 0 2px #fff,0 3px 8px rgba(0,0,0,.6);overflow:hidden}
#mqv .mqp b{position:absolute;top:100%;margin-top:4px;white-space:nowrap;font:700 11px Bastos,Quicksand,sans-serif;color:#fff;background:rgba(0,0,0,.6);padding:1px 6px;border-radius:8px}
#mqv .mqp.me>:first-child{box-shadow:0 0 0 2px #ffd24a,0 3px 8px rgba(0,0,0,.6)}
#mqv .mqbar{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:4px;align-items:center;background:rgba(255,255,255,.97);border-radius:14px;padding:5px;box-shadow:0 6px 20px rgba(0,0,0,.4)}
#mqv .mqbar i{width:1px;align-self:stretch;background:rgba(0,0,0,.15);margin:4px 3px}
#mqv .mqbar button{width:40px;height:40px;border-radius:10px;border:0;background:transparent;color:#2a2833;display:grid;place-items:center;cursor:pointer;padding:0}
#mqv .mqbar button svg{width:22px;height:22px}#mqv .mqbar button[aria-pressed=true]{background:#2a2833;color:#fff}
#mqv .mqempty{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);color:rgba(255,255,255,.7);font:600 14px Bastos,Quicksand,sans-serif;letter-spacing:.06em}
#mqv .mqempty[hidden]{display:none}
#b-map{display:none}html.inhub:not(.mqoff) #b-map{display:grid;place-items:center;margin-left:10px}#b-map[aria-pressed=true]{background:var(--ink-strong,#222);border-color:var(--ink-strong,#222);color:#fff}
`; document.head.appendChild(st); })();

/* =========================================================
   Scène de combat « théâtre » : les aventuriers entrent sur une scène plongée dans le noir,
   chacun sous sa douche de lumière ; en face, les ennemis (choisis ou équilibrés au POWER)
   apparaissent quand le MJ allume la scène. Les tours suivent l'initiative.
   ========================================================= */
const powerOf=o=>Object.values((o&&o.stats)||{}).reduce((a,v)=>a+(+v||0),0);
function mobFromBest(b){ const t=clone(b); delete t.id; delete t.cat; delete t.scene; t.type=t.type==='npc'?'npc':'mob'; t.hp=t.hpMax; return t; }
const DECOS={noir:'Scène nue'};

/* ---------- création (MJ) ---------- */
function combatDialog(){ const B=S.bestiary||[], pick={}, pool=new Set(); let mode='pick', deco='noir';
  const row=(b,i)=>`<div class="cbr" data-i="${i}">${b.img?`<img src="${esc(b.img)}" alt="" loading="lazy">`:`<i class="cbi">${IB(b.ico&&IC[b.ico]?b.ico:'skull')}</i>`}<b>${esc(b.name)}</b><small>POWER ${powerOf(b)}</small>
      <span class="cbq"><button type="button" data-d="-1" aria-label="Moins">−</button><output>0</output><button type="button" data-d="1" aria-label="Plus">+</button></span><input type="checkbox" class="cbp" aria-label="Dans le pool"></div>`;
  openDialog(`<h3>Combat</h3>
    <div class="cbmode wxrow" style="--tc:var(--danger)"><button type="button" class="wxb on" data-m="pick"><span>Ennemis choisis</span></button><button type="button" class="wxb" data-m="match"><span>Matchmaking POWER</span></button></div>
    <div class="field" style="margin:6px 0 10px"><label class="cap" for="cb-deco">Décor</label><select id="cb-deco" class="line-in">${Object.entries(DECOS).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></div>
    <input class="line-in" id="cb-q" placeholder="Chercher dans le bestiaire" autocomplete="off">
    <div class="cblist" id="cb-list">${B.map(row).join('')||'<p class="muted">Le bestiaire est vide.</p>'}</div>
    <p class="cbsum" id="cb-sum"></p>
    <div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn" type="button" id="cb-go">Entrer en scène</button></div>`,'var(--danger)');
  const box=$('cb-list'), sum=()=>{ const pw=S.tokens.filter(t=>t.type==='player').reduce((a,t)=>a+powerOf(t),0);
    if(mode==='pick'){ let n=0,p=0; for(const i in pick){ n+=pick[i]; p+=pick[i]*powerOf(B[i]); } $('cb-sum').textContent=`${n} ennemi${n>1?'s':''} · POWER ${p}${pw?` (aventuriers : ${pw})`:''}`; }
    else $('cb-sum').textContent=`${pool.size} profil${pool.size>1?'s':''} dans le pool · les ennemis seront tirés pour égaler le POWER des aventuriers au lever de rideau`; };
  const setMode=m=>{ mode=m; document.querySelectorAll('.cbmode [data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===m)); box.classList.toggle('pool',m==='match'); sum(); };
  document.querySelectorAll('.cbmode [data-m]').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
  box.addEventListener('click',e=>{ const r=e.target.closest('.cbr'); if(!r) return; const i=+r.dataset.i, d=e.target.closest('[data-d]');
    if(mode==='pick'){ if(e.target.closest('.cbp')) return; pick[i]=Math.max(0,(pick[i]||0)+(d?+d.dataset.d:1)); if(!pick[i]) delete pick[i]; r.querySelector('output').textContent=pick[i]||0; r.classList.toggle('on',!!pick[i]); }
    else { if(pool.has(i)) pool.delete(i); else pool.add(i); r.classList.toggle('on',pool.has(i)); r.querySelector('.cbp').checked=pool.has(i); }
    sum(); });
  $('cb-q').oninput=e=>{ const q=normTxt(e.target.value); box.querySelectorAll('.cbr').forEach(r=>{ r.hidden=!!q&&!normTxt(B[+r.dataset.i].name).includes(q); }); };
  $('cb-deco').onchange=e=>deco=e.target.value;
  $('cb-go').onclick=()=>{ if(mode==='pick'&&!Object.keys(pick).length){ toast('Choisissez au moins un ennemi',true); return; } if(mode==='match'&&!pool.size){ toast('Mettez au moins un profil dans le pool',true); return; }
    dlg.close(); combatScene({mode,deco,pick:Object.entries(pick).map(([i,n])=>({b:clone(B[+i]),n})),pool:[...pool].map(i=>clone(B[i]))}); };
  sum(); }

function combatScene(cfg){ snapshot(); const pl=S.tokens.filter(t=>t.type==='player'&&!t.inveh).map(t=>clone(t)); const n=S.scenes.filter(x=>x.combat).length;
  S.scenes.push({id:nid(),title:n?`Combat ${n+1}`:'Combat',content:'',bg:'',bgW:0,bgH:0,geo:null,light:true,ground:GROUND0(),drawings:[],tokens:[],order:[],dg:null,combat:{phase:'intro',...cfg}}); loadScene(S.scenes.length-1);
  pl.forEach(t=>{ if(tok(t.id)) return; t.scene=true; delete t.inveh; S.tokens.push(t); if(!S.order.includes(t.id)) S.order.push(t.id); });
  S.turn=-1; closeLeft(); renderAllBoard(); renderTracker(); renderScenes(); markDirty(); sync(); }

/* lever de rideau : les ennemis entrent, la scène s'allume, l'initiative démarre */
function combatLight(){ const C=S.combat; if(!C||C.phase!=='intro') return; const add=b=>{ const t=mobFromBest(b); const same=S.tokens.filter(x=>x.name===t.name||(x.name||'').startsWith(t.name+' ')).length; if(same) t.name=t.name+' '+(same+1); t.x=0; t.y=0; addToken(t); };
  if(C.mode==='pick') (C.pick||[]).forEach(p=>{ for(let k=0;k<p.n;k++) add(p.b); });
  else { const P=(C.pool||[]).filter(b=>powerOf(b)>0), goal=S.tokens.filter(t=>t.type==='player').reduce((a,t)=>a+powerOf(t),0); let tot=0, guard=0;
    if(P.length){ const minP=Math.min(...P.map(powerOf));
      while(guard++<60){ const left=goal-tot; if(tot&&left<minP*.5) break; const fit=P.filter(b=>powerOf(b)<=Math.max(left,minP)*1.15); const b=(fit.length?fit:[P.reduce((a,c)=>powerOf(c)<powerOf(a)?c:a)])[Math.random()*(fit.length||1)|0]; add(b); tot+=powerOf(b); if(!goal) break; }
      toast(`Matchmaking : POWER ${tot} contre ${goal}`); } }
  C.phase='lit';
  /* initiative : DEX décroissante */
  const L=S.tokens.filter(t=>ALIVE(t)); L.sort((a,b)=>((b.stats&&b.stats.DEX)||0)-((a.stats&&a.stats.DEX)||0)||Math.random()-.5);
  S.order=L.map(t=>t.id).concat(S.order.filter(id=>!L.some(t=>t.id===id))); S.turn=0; renderTracker(); markTurn(); combatPing(); renderAllBoard(); markDirty(); sync(); }
function combatDark(){ const C=S.combat; if(!C) return; C.phase='intro'; markDirty(); sync(); thRender(true); }
/* à qui le tour : le joueur concerné reçoit un message et son téléphone vibre */
