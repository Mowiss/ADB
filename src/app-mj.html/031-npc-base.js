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

/* =========================================================
   Scène de combat « théâtre » : les aventuriers entrent sur une scène plongée dans le noir,
   chacun sous sa douche de lumière ; en face, les ennemis (choisis ou équilibrés au POWER)
   apparaissent quand le MJ allume la scène. Les tours suivent l'initiative.
   ========================================================= */
const powerOf=o=>Object.values((o&&o.stats)||{}).reduce((a,v)=>a+(+v||0),0);
function mobFromBest(b){ const t=clone(b); delete t.id; delete t.cat; delete t.scene; t.type=t.type==='npc'?'npc':'mob'; t.hp=t.hpMax; return t; }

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
