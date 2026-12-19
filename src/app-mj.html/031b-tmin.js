/* =========================================================
   TABLE MINIMALE (joueur, PC et mobile) — vue par défaut, réglable dans Paramètres › Accessibilité
   L'ambiance reste en fond (décor + météo + heure). Par-dessus : des volets repliables,
   avec un flou gaussien seulement là où il y a une case :
   État de l'équipe · Tour de jeu · Sur la table · Commerce · Messagerie
   ========================================================= */
const TMIN={on:false,v:null,open:{},log:[],unread:0,turnId:null,sig:{}};
try{ TMIN.open=JSON.parse(localStorage.getItem('adb-tmin-open')||'{}')||{}; }catch(e){}
const TM_I={
  team:'<circle cx="9" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M3.5 19c0-3 2.5-5.3 5.5-5.3s5.5 2.3 5.5 5.3M14.5 14.2c3 0 6 1.8 6 4.8"/>',
  turn:'<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3.5V8h4.5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20.5V16h-4.5"/><circle cx="12" cy="10" r="2"/><path d="M9 15.5c.4-1.6 1.6-2.5 3-2.5s2.6.9 3 2.5"/>',
  table:'<ellipse cx="12" cy="10" rx="9" ry="4"/><path d="M5 12.5V19M19 12.5V19M12 14v6"/>',
  shop:'<path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5c0 1.5 1.2 2.5 2.7 2.5s2.6-1 2.6-2.5c0 1.5 1.2 2.5 2.7 2.5s2.7-1 2.7-2.5c0 1.5 1.1 2.5 2.6 2.5S20 11 20 9.5"/><path d="M5.5 12v8h13v-8"/><path d="M10 20v-4.5h4V20"/>',
  wx:'<path d="M7 18h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 9.5 4.25 4.25 0 0 0 7 18z"/><path d="M15 4.5a3.5 3.5 0 0 1 4.6 4.6"/>',
  sab:'<path d="M7 3h10M7 21h10M8 3c0 4.5 3 6 3 9s-3 4.5-3 9M16 3c0 4.5-3 6-3 9s3 4.5 3 9"/>',
  chr:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
  msg:'<path d="M4 5.5h16v10H9.5L5 19.5v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  chev:'<path d="m6 9 6 6 6-6"/>', send:'<path d="M4 12 20 4l-4 16-4-7z"/><path d="m12 13 8-9"/>', at:'<circle cx="12" cy="12" r="3.6"/><path d="M15.6 12v1.4a2.6 2.6 0 0 0 5.2 0V12a8.8 8.8 0 1 0-3.4 6.9"/>' };
TM_I.wx='<path d="M9 2.6v1.6M3.2 8.4h1.6M4.9 4.3 6 5.4M13.2 4.3l-1.1 1.1"/><path d="M5.9 11.7A3.7 3.7 0 1 1 12.5 8"/><path d="M8.8 20.4h8.7a3.6 3.6 0 0 0 .3-7.2 5 5 0 0 0-9.5 1.4 2.9 2.9 0 0 0 .5 5.8z"/>';
TM_I.dec='<rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="16" cy="9" r="1.8"/><path d="m3 17 5.5-6 4.5 5 2.5-2.5L21 18"/>';
Object.assign(TM_I,{mob:IC.skull,item:IC.box,pnj:'<circle cx="9.5" cy="8.5" r="3.5"/><path d="M3 20.5c0-3.6 2.9-6.2 6.5-6.2s6.5 2.6 6.5 6.2"/><path d="M14.5 3.5h6a1 1 0 0 1 1 1v3.6a1 1 0 0 1-1 1h-3.3L15.5 11V9.1h-1a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z"/>'});
const tmIco=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TM_I[k]}</svg>`;
const TM_SEC=isPlayer?[['msg','Messagerie'],['wx','Météo']]   /* joueurs : pas de tour de jeu (une notification), commerces en tête de « Sur la table » */
  :[['dec','Décors'],['wx','Météo et heure'],['mob','MOBs'],['item','Items'],['turn','Tour de jeu · Combat'],['msg','Messagerie'],['shop','Commerce'],['sab','Sabliers'],['chr','Chronologie']];   /* groupes : grands volets (un seul ouvert à la fois) · volets de jeu · ménage */
const TM_BIG=['dec','wx','mob','item'];

   /* minimale pour tous (MJ et joueurs) ; les vues 3D / dessus restent dans le code */
function tminSet(v){ v=('min'); const was=TMIN.v; TMIN.v=v; TMIN.on=v==='min';
  { const o=v==='ortho'; if(!!HB.ortho!==o&&typeof hubOrtho==='function') hubOrtho(o); }   /* minimale : l'ambiance, pas le fond noir de la vue de dessus */
  if(was!==v&&typeof hubRender==='function') hubRender(true);
  tminRender(); }

function tminBuild(){ let w=document.getElementById('tmin'); if(w) return w;
  w=document.createElement('div'); w.id='tmin'; { const ael=w.addEventListener.bind(w); w._L=[]; w.addEventListener=(t,f,o)=>{ w._L.push([t,f,o]); ael(t,f,o); if(w._P) w._P.addEventListener(t,f,o); }; }   /* écouteurs gardés : la palette déportée les rebranche sur sa copie */ w.setAttribute('aria-label','Table');
  w.innerHTML=`<div class="tm-scene"></div><div class="tm-hr" aria-live="off"></div>${`<div class="tm-bar" role="toolbar" aria-label="Volets">${TM_SEC.map(([k,l])=>`${!isPlayer&&k==='turn'?'<i class="tm-sep" aria-hidden="true"></i>':''}<button type="button" class="tm-bb" data-bb="${k}" title="${l}" aria-label="${l}" aria-pressed="false">${tmIco(k)}</button>`).join('')}</div>`}<div class="tm-col">${TM_SEC.map(([k,l])=>`<section class="tm-s" data-k="${k}"><button type="button" class="tm-h" aria-expanded="false"><span class="tm-ic">${tmIco(k)}</span><b>${l}</b><em class="tm-n"></em><span class="tm-ch">${tmIco('chev')}</span></button><div class="tm-b"><div class="tm-in"><div class="tm-c"></div>${k==='msg'?`<div class="tm-ac" hidden></div><form class="tm-f" autocomplete="off"><input type="text" class="tm-t" maxlength="1000" placeholder="Message à tous… ou @nom pour un message privé" aria-label="Message"><button type="submit" class="tm-go" aria-label="Envoyer">${tmIco('send')}</button></form>`:''}</div></div></section>`).join('')}</div>`;
  (document.getElementById('stage')||document.body).appendChild(w);
  w.addEventListener('pointerdown',e=>{ if(!e.target.closest('.tmh')) e.stopPropagation(); });   /* volets de création : leurs gestes restent ceux du volet */
  if(!isPlayer){ const tr=document.createElement('div'); tr.className='tm-trash hbtrash'; tr.title='Glisser ici pour retirer de la scène'; tr.setAttribute('aria-label','Corbeille : glisser ici pour retirer de la scène'); tr.innerHTML=`<svg viewBox="0 0 200 200" aria-hidden="true"><path class="tzf" d="M28 200A172 172 0 0 1 200 28V200Z"/><path class="tzl" d="M28 200A172 172 0 0 1 200 28"/><path id="tzp2" fill="none" d="M52 200A148 148 0 0 1 200 52"/><text class="tzt"><textPath href="#tzp2" startOffset="50%" text-anchor="middle">TRASH ZONE</textPath></text><g class="tzb" transform="translate(150 150) scale(1.5)"><path d="M-8-6h16M-5-6v-2.5h10V-6M-6.5-6l1 13h11l1-13M-2-3v7M2-3v7" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;   /* la même TRASH ZONE que sur la table : quart de cercle en pointillé jaune */ w.appendChild(tr);   /* MJ : la corbeille, toujours là */
    w.addEventListener('pointerdown',e=>{ const src=e.target.closest('.tp-f[data-pt],.tm-it[data-it]'); if(!src||e.button>0) return; const id=src.dataset.pt||src.dataset.it, x0=e.clientX, y0=e.clientY; let g=null;
      const over=ev=>{ const b=tr.getBoundingClientRect(); return Math.hypot(b.right-ev.clientX,b.bottom-ev.clientY)<=b.width*.9; };
      const mv=ev=>{ if(!g){ if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<6) return; g=(src.querySelector('.tp-fa')||src).cloneNode(true); g.className+=' tm-ghost'; document.body.appendChild(g); tr.classList.add('live','on'); }
        g.style.left=ev.clientX+'px'; g.style.top=ev.clientY+'px'; tr.classList.toggle('over',over(ev)); };
      const upf=ev=>{ removeEventListener('pointermove',mv); removeEventListener('pointerup',upf); if(!g) return; g.remove(); tr.classList.remove('live','over','on'); TMIN.noClick=Date.now();
        if(over(ev)&&tok(id)){ removeToken(id); markDirty(); sync(); if(typeof hubRender==='function') hubRender(true); TMIN.sig={}; tminRender(); return; }
        const pt=src.dataset.it&&document.elementFromPoint(ev.clientX,ev.clientY), to=pt&&pt.closest&&pt.closest('[data-pt]');   /* un objet lâché sur une pastille : il entre dans son inventaire */
        if(to&&to.dataset.pt!==id&&tok(id)){ hubGiveReq(id,to.dataset.pt); if(typeof hubRender==='function') hubRender(true); TMIN.sig={}; tminRender(); } };
      addEventListener('pointermove',mv); addEventListener('pointerup',upf); }); } w.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
  w.addEventListener('click',e=>{ if(e.target.closest('.tmh')) return; e.stopPropagation(); if(TMIN.noClick&&Date.now()-TMIN.noClick<300) return;
    const dk=e.target.closest('[data-dmk],[data-dmp],[data-dmimp]'); if(dk){ decPick(dk,e); return; }
    const ct=e.target.closest('[data-chrtool]'); if(ct){ if(ct.dataset.chrtool==='pdf'){ CHR_TAB='chr'; if(typeof chronoPdf==='function') chronoPdf(); } else if($('chr-purge')){ CHR_TAB='chr'; $('chr-purge').click(); } return; }   /* chronologie : impression PDF, remise à zéro (confirmée) */
    const bb=e.target.closest('[data-bb]'); if(bb){ const k=bb.dataset.bb; tminOpen(k,!TMIN.open[k]); return; }
    const pf=e.target.closest('[data-pt]'); if(pf){ if(!isPlayer) toggleCard(pf.dataset.pt); return; }
    const h=e.target.closest('.tm-h'); if(h){ const k=h.closest('.tm-s').dataset.k; tminOpen(k,!TMIN.open[k]); return; }
    const it=e.target.closest('[data-it]'); if(it){ const t=tok(it.dataset.it); if(!t) return; if(t.doc) docOpen(t.id); else tmPop(t.id); return; }
    const pb=e.target.closest('.hb-pop button'); if(pb){ const pop=pb.closest('.hb-pop'), id=pop.dataset.id, k=pb.dataset.hb; pop.remove(); const t=tok(id); if(!t) return;   /* fiche d'examen : mêmes actions que sur la table */
      if(k==='take'){ const me=hubMe(); if(me) hubGiveReq(id,me.id); } else if(k==='read') bookRead(t,()=>{ if(window.DGTEST){ S.tokens=S.tokens.filter(x=>x.id!==id); hubRender(true); tminRender(); } else up({t:'tburn',id}); }); else if(k==='exam') tmPop(id); else if(k==='card') toggleCard(id); return; }
    if(!e.target.closest('.hb-pop')){ const o=w.querySelector('.hb-pop'); if(o) o.remove(); }
    const sh=e.target.closest('[data-shop]'); if(sh){ if(isPlayer) shopDlg(sh.dataset.shop); else toggleCard(sh.dataset.shop); return; }
    if(e.target.closest('[data-next]')){ $('b-next').click(); setTimeout(tminRender,50); return; }
    if(e.target.closest('[data-fight]')){ hubFightToggle(); setTimeout(()=>{ TMIN.sig.turn=null; tminRender(); },80); return; }   /* le bouton Combat du bandeau vit ici : relancer = fin du combat */
    { const st=e.target.closest('[data-tms]'); if(st){ const i=w.querySelector('#tms-m'); i.value=TMIN.sab.m=Math.max(1,(parseInt(i.value)||0)+(+st.dataset.tms)); w.querySelectorAll('[data-tmpre]').forEach(b=>b.classList.toggle('on',+b.dataset.tmpre===TMIN.sab.m)); return; }
      const pr=e.target.closest('[data-tmpre]'); if(pr){ TMIN.sab.m=+pr.dataset.tmpre; w.querySelector('#tms-m').value=TMIN.sab.m; w.querySelectorAll('[data-tmpre]').forEach(b=>b.classList.toggle('on',b===pr)); return; }
      const sp=e.target.closest('[data-tmst]'); if(sp){ const id=sp.dataset.tmst; TMIN.sab.tid=TMIN.sab.tid===id?null:id; TMIN.sabPk=false; TMIN.sig.sab=null; tminRender(); return; }
    if(e.target.closest('[data-tmpk]')){ TMIN.sabPk=!TMIN.sabPk; TMIN.sig.sab=null; tminRender(); return; }   /* sablier : un bouton Personnage déplie la liste */
      const tp=e.target.closest('[data-tmp]'); if(tp){ const t=timers.find(x=>x.id===tp.dataset.tmp); if(t){ t.paused=!t.paused; renderTimers(); tmSabRun(); } return; }
      const tx=e.target.closest('[data-tmx]'); if(tx){ timers=timers.filter(x=>x.id!==tx.dataset.tmx); renderTimers(); tmSabRun(); TMIN.sig.sab=null; tminRender(); return; }
      if(e.target.closest('[data-tmsgo]')){ tmSabGo(w); return; } }
    if(e.target.closest('[data-clear]')){ const I=S.tokens.filter(hubIsItem); confirmDialog('Débarrasser la table',`Les ${I.length} objet${I.length>1?'s':''} posé${I.length>1?'s':''} sur la table disparaissent.`,'Débarrasser',()=>{ I.forEach(t=>removeToken(t.id)); markDirty(); sync(); hubRender(true); TMIN.sig={}; tminRender(); }); return; }
    if(e.target.closest('[data-shopx]')){ const L=S.tokens.filter(hubIsShop); confirmDialog('Fermer les boutiques',`Les ${L.length} boutique${L.length>1?'s':''} quitte${L.length>1?'nt':''} la table, avec leur stock.`,'Fermer',()=>{ L.forEach(t=>removeToken(t.id)); markDirty(); sync(); hubRender(true); TMIN.sig={}; tminRender(); toast('Boutiques fermées'); }); return; }
    if(e.target.closest('[data-shuf]')){ $('b-shuffle').click(); setTimeout(tminRender,50); return; }
    const wb=e.target.closest('[data-twx]'); if(wb){ setWeather(wb.dataset.twx); TMIN.sig.wx=null; tminRender(); return; }
    const ed=e.target.closest('[data-shed]'); if(ed){ const k=ed.dataset.shed; let t=S.tokens.find(x=>hubIsShop(x)&&x.brand===k); if(!t){ tmBrand(k,true); t=S.tokens.find(x=>hubIsShop(x)&&x.brand===k); } if(t) toggleCard(t.id); return; }   /* paramètres de la boutique (stock, prix) */
    const br=e.target.closest('[data-brand]'); if(br){ tmBrand(br.dataset.brand); return; }
    const pk=e.target.closest('[data-at]'); if(pk){ const i=w.querySelector('.tm-t'); i.value='@'+pk.dataset.at+' '+i.value.replace(/^@\S*\s?/,''); w.querySelector('.tm-ac').hidden=true; i.focus(); return; } });
  const f=w.querySelector('.tm-f'), inp=w.querySelector('.tm-t'), ac=w.querySelector('.tm-ac');
  w.addEventListener('submit',e=>{ const fz=e.target.closest('[data-bzf]'); if(!fz) return; e.preventDefault(); e.stopPropagation(); const i=fz.querySelector('#tm-bzn'), n=Math.min(1e9,Math.round(+String(i.value).replace(/\s/g,''))||0); if(n<1){ i.focus(); return; }
    const t=objItem({name:`${n.toLocaleString('fr-FR')} ₿`,bastos:n,weight:0,itemType:'misc'},'misc','mj','MJ'); delete t.src; delete t.who; t.note=''; addToken(t); markDirty(); sync(); if(typeof hubRender==='function') hubRender(true); toast(`${t.name} posés sur la table`); TMIN.sig.table=null; tminRender(); },true);
  f.addEventListener('submit',e=>{ e.preventDefault(); const t=inp.value.trim(); if(!t) return; inp.value=''; ac.hidden=true;
    if(window.DGTEST){ const m=t.match(/^@(\S+)\s+([\s\S]+)$/); tminPush({who:'Vous',text:m?m[2]:t,priv:!!m,to:m?m[1].replace(/_/g,' '):'',mine:1}); return; }   /* démo : rien ne part, on l'affiche juste */
    if(!isPlayer){ const i=$('mb-in'); if(!i) return; i.value=t; sysSend(); const m=t.match(/^@(\S+)\s+([\s\S]+)$/); tminPush({who:'MJ',text:m?m[2]:t,priv:!!m,to:m?m[1].replace(/_/g,' '):'',mine:1}); return; }   /* MJ : message système (à tous, ou @nom) */
    up({t:'say',text:t}); });
  inp.addEventListener('input',()=>{ const m=inp.value.match(/^@(\S*)$/); if(!m){ ac.hidden=true; return; } const k=normTxt(m[1].replace(/_/g,' '));
    const me=hubMe(), names=[...(isPlayer?['MJ']:[]),...new Set(S.tokens.filter(t=>t.type==='player'&&t.name&&(!me||t.id!==me.id)).map(t=>t.name))].filter(n=>!k||normTxt(n).startsWith(k)||normTxt(n).split(/\s+/).some(x=>x.startsWith(k)));
    ac.innerHTML=names.map(n=>`<button type="button" data-at="${esc(n==='MJ'?'MJ':n.replace(/\s+/g,'_'))}">${tmIco('at')}${n==='MJ'?'Maître du destin':esc(n)}</button>`).join(''); ac.hidden=!names.length; });
  inp.addEventListener('focus',()=>{ TMIN.unread=0; tminRender(); });
  return w; }

function tmPop(id){ const w=tminBuild(); w.querySelectorAll('.hb-pop').forEach(x=>x.remove()); { const o=board.querySelector('.hubt .hb-pop'); if(o) o.remove(); } hubPop(id,1); const p=board.querySelector('.hubt .hb-pop'); if(p){ let pw=w.querySelector('.tm-pw'); if(!pw){ pw=document.createElement('div'); pw.className='hubt tm-pw'; w.appendChild(pw); } p.classList.add('tm-pop'); pw.appendChild(p); } }   /* la fiche passe au-dessus des volets (même habillage que sur la table) */
function tminOpen(k,on){ document.querySelectorAll('#tmin .hb-pop').forEach(x=>x.remove());
  if(on&&!isPlayer){ const big=TM_BIG.includes(k); Object.keys(TMIN.open).forEach(x=>{ if(x!==k&&TMIN.open[x]&&(big||TM_BIG.includes(x))){ TMIN.open[x]=false; if(TM_HOSTK[x]) tmHostSet(x,false); } }); }   /* un grand volet (décors, météo, MOBs, items) s'ouvre seul */
  TMIN.open[k]=!!on; if(TM_HOSTK[k]) tmHostSet(k,!!on); try{ localStorage.setItem('adb-tmin-open',JSON.stringify(TMIN.open)); }catch(e){} if(k==='msg'&&on) TMIN.unread=0; tminRender();
  if(k==='msg'&&on){ const c=document.querySelector('#tmin [data-k="msg"] .tm-c'); if(c) setTimeout(()=>c.scrollTop=c.scrollHeight,30); } }


/* outils de création (MOBs, PNJ, Items) : leurs volets vivent dans la barre du haut, contenu et classement inchangés */
const TM_HOST={ljet:'mob',litem:'item'}, TM_HOSTK={mob:'ljet',item:'litem'};
function tmHostC(){ return ['',null]; }
function tmHostSet(k,on){ const id=TM_HOSTK[k], a=$(id), w=document.getElementById('tmin'); if(!a||!w) return; const c=w.querySelector(`.tm-s[data-k="${k}"] .tm-c`);
  if(c&&a.parentNode!==c){ a.classList.add('tmh'); c.appendChild(a); }
  a.classList.toggle('open',on); document.querySelectorAll(`[data-left="${id}"]`).forEach(b=>b.setAttribute('aria-pressed',String(on)));
  if(!on){ if(id==='ljet'&&typeof jetStamp==='function') jetStamp(false); return; }
  if(id==='ljet') renderJetPanel(); else renderItemPanel(); }
function tmHostOpen(id,force){ if(id==='lpnj'){ if(typeof JP!=='undefined'){ JP.mzCat='heros'; JP.mzQ=''; JP.view='home'; JP.cfg=null; JP.secCreate=false; JP.secBest=true; } id='ljet'; force=true; }   /* les PNJ vivent dans le bouton Héros des MOBs */ const k=TM_HOST[id]; if(!k||isPlayer||!TMIN.on||!document.getElementById('tmin')) return false;
  if(TMIN.open[k]){ if(force){ tmHostSet(k,true); return true; } tminOpen(k,false); return true; }
  tminOpen(k,true); const s=document.querySelector(`#tmin .tm-s[data-k="${k}"]`); if(s) setTimeout(()=>s.scrollIntoView({block:'nearest'}),30); return true; }
/* --- contenus --- */
function tmFace(t){ return `<span class="tm-av${t.type==='player'?'':' foe'}">${hubCharFace(t)}</span>`; }
function tmTeam(){ const me=hubMe(), L=S.tokens.filter(t=>t.type==='player'&&!t.inveh&&(!me||t.id!==me.id));
  if(!L.length) return ['','<p class="tm-e">Aucun autre aventurier à la table.</p>'];
  return [String(L.length),L.map(t=>{ const p=t.hpMax?Math.max(0,Math.min(1,(t.hp??t.hpMax)/t.hpMax)):1, rc=RACE_G[t.race]||[t.race||'',t.race||''];
    const sts=[...(ALIVE(t)&&Array.isArray(t.cfx)?t.cfx.map(c=>[c.n,CFX_COL[c.k]||CFX_COL.etat]):[]),...effSt(t).map(k=>{ const s=STATUS.find(x=>x[0]===k); return s?[s[1],s[2]]:null; }).filter(Boolean)];
    return `<div class="tm-pl${(t.hp??1)<=0?' ko':''}">${tmFace(t)}<div class="tm-pi"><div class="tm-pn"><b>${esc(t.name||'')}</b><span>${esc(rc[t.sexe==='f'?1:0]||'')}</span></div>
      <div class="tm-hp"><i style="width:${(p*100).toFixed(0)}%;--c:${p>.5?'#3fb56a':p>.25?'#e0a526':'#d6453d'}"></i><em>${t.hp??t.hpMax??'?'} / ${t.hpMax??'?'} PV</em></div>
      ${sts.length?`<div class="tm-st">${sts.map(([n,c])=>`<i style="--c:${c}">${esc(n)}</i>`).join('')}</div>`:''}</div></div>`; }).join('')]; }
function tmTurn(){ const L=typeof orderToks==='function'?orderToks():[], i=S.turn;
  if(!(i>=0&&L.length)){ if(isPlayer) return ['','<p class="tm-e">Pas de tour de jeu en cours.</p>'];   /* hors combat : aperçu de l'ordre d'initiative (DEX) */
    const C=[...new Set([...(typeof hubChars==='function'?hubChars():[]),...S.tokens.filter(t=>t.type==='player'&&!t.inveh&&(window.DGTEST||!(typeof hubAway==='function'&&hubAway(t))))])].filter(t=>!t.hidden&&ALIVE(t)).sort((a,b)=>dexOf(b)-dexOf(a)||String(a.name).localeCompare(String(b.name),'fr'));
    return ['Hors combat',`${C.length?`<p class="tm-e">Aperçu de l'ordre d'initiative (selon la DEX) :</p><div class="tm-fr prev">${C.map((t,j)=>`<div class="tm-fi">${tmFace(t)}<b>${esc(t.name||'?')}</b><em class="tm-dx">${j+1}</em></div>`).join('<i class="tm-fl"></i>')}</div>`:'<p class="tm-e">Personne dans la scène.</p>'}${TM_TCTL()}`]; }
  const me=hubMe(), cur=L[i], mine=!!(me&&cur&&cur.id===me.id);
  const n=L.length, K=4, R=[]; for(let d=-K;d<=K;d++) R.push([d,L[((i+d)%n+n)%n]]);   /* la frise continue des deux côtés (elle boucle) */
  return [mine?'À vous':esc(cur&&cur.name||''),`<div class="tm-fr">${R.map(([d,t])=>`<div class="tm-fi${d<0?' past':''}${d===0?' cur':''}${me&&t.id===me.id?' me':''}" style="--d:${Math.abs(d)}">${tmFace(t)}<b>${esc(me&&t.id===me.id?'Vous':t.name||'?')}</b>${d===0?'<em>joue</em>':''}</div>`).join('<i class="tm-fl"></i>')}</div>${mine?'<p class="tm-you">C\'est à vous de jouer.</p>':''}${isPlayer?'':TM_TCTL()}`]; }
const TM_TCTL=()=>`<div class="tm-tc"><button type="button" class="tm-nx fight${S.fight?' on':''}" data-fight aria-pressed="${!!S.fight}">${S.fight?'Fin du combat':'Combat !'}</button><button type="button" class="tm-nx ghost" data-shuf>Mélanger l\'ordre</button><button type="button" class="tm-nx" data-next>Tour suivant</button></div>`;
/* MJ : poser des bastos sur la table */
const TM_BZF=`<form class="tm-bzf" data-bzf autocomplete="off"><img src="res/objets/bastos.webp" alt=""><div class="tm-stp"><input id="tm-bzn" inputmode="numeric" placeholder="Montant" aria-label="Montant en bastos"><span>₿</span></div><button type="submit" class="tm-nx">Poser sur la table</button></form>`;

function tmTable(){ const L=S.tokens.filter(t=>hubIsItem(t)&&!(isPlayer&&t.hidden)), SH=isPlayer?S.tokens.filter(t=>hubIsShop(t)&&!t.hidden):[]; if(!L.length&&!SH.length) return ['',`<p class="tm-e">Rien sur la table.</p>${isPlayer?'':TM_BZF}`];
  return [String(L.length+SH.length),`${SH.length?`<div class="tm-shops tm-shrow">${SH.map(tmShTile).join('')}</div>`:''}<div class="tm-mz">${L.map(t=>{
    const de=document.querySelector(`.hubt .hi[data-id="${CSS.escape(t.id)}"] .dcw img:not(.th)`), ph=t.doc?(de&&de.src||''):(t.img||(t.data&&(t.data.photo||t.data.cover))||objImg(t.name||'')), r=t.doc||!t.data?null:rarOf(t.data,t.g,t.name);
    const bz=t.data&&+t.data.bastos>0, rc=r==null?'rgba(255,255,255,.25)':rarCol(r);
    return `<button type="button" class="tm-it${t.hidden?' inv':''}" data-it="${esc(t.id)}" aria-label="${esc(t.name||'Objet')}" style="--rc:${rc}">${bz?`<img src="${BASTOS_IMG}" alt="" draggable="false"><span class="tm-bz">${(+t.data.bastos).toLocaleString('fr-FR')}</span>`:ph?`<img src="${esc(ph)}" alt="" draggable="false">`:`<i style="background-image:url(${hubSnow()})"></i>`}</button>`; }).join('')}</div>${isPlayer?'':TM_BZF+(L.some(t=>hubIsItem(t))?'<button type="button" class="tm-nx ghost tm-clr" data-clear>Débarrasser la table</button>':'')}`]; }
const tmBrut=src=>String(src||'').replace('res/marques/','res/marques/brut/').replace(/\.png$/,'.webp');
const tmShTile=t=>`<button type="button" class="tm-sh" data-shop="${esc(t.id)}">${t.img?`<img src="${esc(tmBrut(t.img))}" alt="" draggable="false">`:tmIco('shop')}<b>${esc(t.name||'Boutique')}</b></button>`;
/* MJ : toutes les marques ; un clic ouvre / ferme la boutique aux joueurs */
function tmShop(){ const on=BRANDS.filter(B=>S.tokens.some(t=>hubIsShop(t)&&t.brand===B.k&&!t.hidden)).length;
  return [`${on} ouverte${on>1?'s':''}`,`<div class="tm-shops">${BRANDS.map(B=>{ const t=S.tokens.find(x=>hubIsShop(x)&&x.brand===B.k), o=!!(t&&!t.hidden);
    return `<div class="tm-shw"><button type="button" class="tm-sh${o?' on':' off'}" data-brand="${B.k}" aria-pressed="${o}"><img src="${esc(tmBrut(B.logo))}" alt="" draggable="false"><b>${esc(B.lbl)}</b><em>${o?'Ouverte':'Fermée'}</em></button><button type="button" class="tm-shed" data-shed="${B.k}" title="Modifier la boutique" aria-label="Modifier ${esc(B.name)}">${IB('edit',1.6)}</button></div>`; }).join('')}</div>${S.tokens.some(t=>hubIsShop(t)&&!t.brand)?`<div class="tm-shops" style="margin-top:10px">${S.tokens.filter(t=>hubIsShop(t)&&!t.brand).map(tmShTile).join('')}</div>`:''}${S.tokens.some(hubIsShop)?'<button type="button" class="tm-nx ghost tm-clr" data-shopx>Fermer les boutiques</button>':''}`]; }
function tmBrand(k,closed){ const B=BRANDS.find(x=>x.k===k); if(!B) return; let t=S.tokens.find(x=>hubIsShop(x)&&x.brand===k);
  if(t){ t.hidden=!t.hidden; toast(`${B.name} : ${t.hidden?'fermée aux joueurs':'ouverte aux joueurs'}`); }
  else { t=shopToken(); t.x=2.5*CELL; t.y=2.5*CELL; t.name=B.name; t.brand=B.k; t.img=B.logo; const ns=S.tokens.filter(hubIsShop).length, a=-Math.PI/2+ns*2.4, rr=ns?.5:0; t.hx=+(Math.cos(a)*rr).toFixed(3); t.hy=+(Math.sin(a)*rr).toFixed(3);
    brandStock(B).forEach(x=>{ const d=objClean(itemData(x)); t.shop.stock.push({k:nid(),data:d,g:x.g,veh:null,bp:priceOf(d,d.name),qty:3}); }); brandExtra(B).forEach(x=>t.shop.stock.push(x)); if(closed) t.hidden=true; addToken(t); if(!closed) toast(`${B.name} : ouverte aux joueurs`); }
  markDirty(); sync(); if(typeof hubRender==='function') hubRender(true); TMIN.sig.shop=null; tminRender(); }
/* MJ : l'éditeur de sablier a son volet ; la bande du bas ne montre que les sabliers en cours */
const TM_HG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h10M7 21h10M8 3c0 4.5 3 6 3 9s-3 4.5-3 9M16 3c0 4.5-3 6-3 9s3 4.5 3 9"/></svg>';
TMIN.sab={m:5,tid:null};
/* formulaire (stable : on ne le redessine pas pendant qu'on tape) */
function tmSab(){ const C=S.tokens.filter(t=>(t.type==='player'||t.type==='mob'||t.type==='npc')&&!t.inveh), F=TMIN.sab;
  return [timers.length?`${timers.length} en cours`:'',`<div class="tm-sab">
    <div class="tm-sabf"><input class="tm-t" id="tms-l" maxlength="40" placeholder="Libellé : renforts, effondrement…" aria-label="Libellé du sablier">
      <div class="tm-stp" role="group" aria-label="Durée"><button type="button" data-tms="-1" aria-label="Une minute de moins">−</button><input id="tms-m" inputmode="numeric" value="${F.m}" aria-label="Minutes"><span>min</span><button type="button" data-tms="1" aria-label="Une minute de plus">+</button></div>
      <div class="tm-pre">${[1,3,5,10,15].map(m=>`<button type="button" data-tmpre="${m}"${F.m===m?' class="on"':''}>${m}′</button>`).join('')}</div></div>
    ${C.length?(()=>{ const sel=F.tid?tok(F.tid):null; return `<button type="button" class="tm-pk${sel?' on':''}" data-tmpk aria-expanded="${!!TMIN.sabPk}">${sel?`<span class="tm-av">${hubCharFace(sel)}</span><b>${esc(sel.name||'?')}</b>`:`${tmIco('team')}<b>Personnage</b>`}${tmIco('chev')}</button>`; })():''}
    ${C.length&&TMIN.sabPk?`<div class="tm-sabp" role="group" aria-label="Attribuer à">${C.map(t=>`<button type="button" class="tm-sp${t.type==='player'?'':' foe'}" data-tmst="${esc(t.id)}" aria-pressed="${F.tid===t.id}"><span class="tm-av">${hubCharFace(t)}</span><b>${esc(t.name||'?')}</b></button>`).join('')}</div>`:''}
    <button type="button" class="tm-nx tm-go2" data-tmsgo>${TM_HG}Démarrer</button>
    <div class="tm-run"></div></div>`]; }
/* sabliers en cours dans le volet : barre, temps, pause, suppression */
function tmSabRun(){ const box=document.querySelector('#tmin [data-k="sab"] .tm-run'); if(!box) return; const html=timers.map(t=>{ const o=t.tid?tok(t.tid):null, p=t.total?t.rem/t.total:0;
    return `<div class="tm-ti${t.rem<=0?' done':''}${t.paused?' paused':''}"><span class="tm-tic">${o?`<span class="tm-av">${hubCharFace(o)}</span>`:TM_HG}</span><div class="tm-tim"><div><b>${esc(t.label)}</b>${o&&o.name!==t.label?`<small>${esc(o.name||'')}</small>`:''}<time>${fmt(t.rem)}</time></div><i class="tm-tbar"><i style="width:${(p*100).toFixed(1)}%"></i></i></div><button type="button" class="tm-tb" data-tmp="${t.id}" aria-label="${t.paused?'Reprendre':'Pause'}">${IB(t.paused?'play':'pause',2)}</button><button type="button" class="tm-tb" data-tmx="${t.id}" aria-label="Supprimer">${IB('x',2)}</button></div>`; }).join('');
  if(box.dataset.h!==html){ box.dataset.h=html; box.innerHTML=html; } }
function tmSabGo(w){ const m=Math.max(.1,parseFloat(w.querySelector('#tms-m').value)||5), o=TMIN.sab.tid?tok(TMIN.sab.tid):null, lb=w.querySelector('#tms-l').value.trim()||(o?o.name:'Sablier'), pids=o&&o.type==='player'&&o.owner?[o.owner]:[];   /* un joueur ciblé est prévenu à la fin */
  timers.push({id:nid(),label:lb,total:m*60000,rem:m*60000,paused:false,pids,tid:o?o.id:null}); chronoAdd('MJ','',`⏳ sablier « ${lb} » lancé · ${m} min${o?' → '+o.name:''}`); renderTimers(); w.querySelector('#tms-l').value=''; TMIN.sab.tid=null; TMIN.sig.sab=null; tminRender(); toast(`Sablier « ${lb} » lancé`); }
/* MJ : la chronologie devient un volet */
const tmNoEmo=s=>String(s||'').replace(/\p{Extended_Pictographic}\uFE0F?/gu,'').replace(/[ \u00a0]{2,}/g,' ').trim();
function tmChr(){ const L=(S.chrono||[]).slice(-150); if(!L.length) return ['','<p class="tm-e">Rien pour l\'instant.</p>'];
  return [String((S.chrono||[]).length),`<div class="tm-ctl"><button type="button" class="tm-nx ghost" data-chrtool="pdf" title="Imprimer ou enregistrer la chronologie en PDF">Imprimer en PDF</button><button type="button" class="tm-nx ghost danger" data-chrtool="reset" title="Effacer toute la chronologie (confirmation demandée)">Remise à zéro</button></div><div class="tm-chr">${L.map(c=>{ const d=new Date(c.t); return c.sep?`<div class="tm-cs">${esc(tmNoEmo(c.text))}</div>`:`<div class="tm-ce"><time>${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</time><b style="color:${chrCol(c.pid)}">${esc(c.who)}</b><span>${esc(tmNoEmo(c.text))}</span></div>`; }).join('')}</div>`]; }
const TM_WXR={acid:'Pluie radio-acide',demo:'Démorage',comet:'Comète millénaire',align:'Alignement boréal',hot:'Dérèglement climatique',cold:'Dérèglement climatique'};
function tmWx(){ const w=(typeof WXS!=='undefined'&&WXS.find(x=>x[0]===(S.weather||'')))||['','fine','Beau temps'], h=typeof dgHour==='function'?dgHour():(S.hour??14), hh=Math.floor(h), mm=Math.round((h-hh)*60);
  let rule=''; const nm=TM_WXR[w[0]]; if(nm&&typeof REGLES_BASE!=='undefined'){ const e=REGLES_BASE.find(x=>x.t==='Météorologie'); if(e){ const a=e.h.indexOf(`<h2>${nm}</h2>`); if(a>=0){ const b=e.h.indexOf('<h2>',a+4); rule=e.h.slice(a+nm.length+9,b<0?undefined:b).replace(/\p{Extended_Pictographic}\uFE0F?/gu,'').replace(/[ \u00a0]{2,}/g,' ').replace(/\s+([.,])/g,'$1'); } } }   /* l'effet de jeu, tiré des règles */
  const hd=`${esc(w[2])} · ${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;
  if(!isPlayer) return [hd,`<div class="tm-wxl"><div class="wxrow wxgrid tm-wxg">${WXS.map(([k,ic,l])=>`<button type="button" class="wxb${(S.weather||'')===k?' on':''}" data-twx="${k}" aria-pressed="${(S.weather||'')===k}">${IB(ic)}<span>${l}</span></button>`).join('')}</div><div class="tm-clk"></div></div>${rule?`<div class="tm-wxr">${rule}</div>`:''}`];   /* MJ : choisir la météo et l'heure ici */
  return [hd,`<div class="tm-wx"><span class="tm-wxi">${IB(IC[w[1]]?w[1]:'fine',2.4)}</span><div><b>${esc(w[2])}</b><span>${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}</span></div></div>${rule?`<div class="tm-wxr">${rule}</div>`:'<p class="tm-e">Pas d\'effet particulier sur le jeu.</p>'}`]; }
function tmMsg(){ if(!TMIN.log.length) return [TMIN.unread?String(TMIN.unread):'','<p class="tm-e">Aucun message. Écrivez à tous, ou commencez par @nom pour un message privé.</p>'];
  return [TMIN.unread?String(TMIN.unread):'',TMIN.log.map(m=>`<div class="tm-m${m.sys?' sys':''}${m.priv?' priv':''}${m.mine?' mine':''}">${m.sys?'':`<b>${esc(m.who||'?')}</b>`}${m.priv?`<small>${m.mine||!isPlayer?'→ '+esc(m.to||''):'message privé'}</small>`:''}<span>${esc(m.text||'')}</span></div>`).join('')]; }

function tminPush(m){ TMIN.log.push(m); if(TMIN.log.length>120) TMIN.log.shift(); const i=document.querySelector('#tmin .tm-t'); if(!TMIN.open.msg||document.activeElement!==i) TMIN.unread++; tminRender(); const c=document.querySelector('#tmin [data-k="msg"] .tm-c'); if(c) c.scrollTop=c.scrollHeight; }

function tminRender(){ if(document.documentElement.classList.contains('tmboot')&&TMIN.on&&board.querySelector('.hubt:not(.tm-pw)')&&!tminRender.rv){ tminRender.rv=1; setTimeout(()=>{ const go=()=>{ if(document.documentElement.classList.contains('hbwait')) return setTimeout(go,120); document.documentElement.classList.remove('tmboot'); }; go(); },250); }   /* rien n'apparaît tant que la table n'est pas prête */
  const hub=!!board.querySelector('.hubt:not(.tm-pw)'), on=TMIN.on&&hub; document.documentElement.classList.toggle('tmin',on);   /* seulement quand la table est affichée (pas sur la carte / le donjon) */
  const w=on?tminBuild():document.getElementById('tmin'); if(!w) return; w.hidden=!on; if(!on){ w.querySelectorAll('.hb-pop').forEach(x=>x.remove()); return; }
  tmScene(w); tmHrPaint();
  w.querySelectorAll('[data-bb]').forEach(b=>{ const k=b.dataset.bb, o=!!TMIN.open[k]; b.classList.toggle('on',o); b.setAttribute('aria-pressed',o); b.classList.toggle('alert',k==='msg'&&!!TMIN.unread); });
  const F={mob:tmHostC,pnj:tmHostC,item:tmHostC,dec:tmDec,sab:tmSab,wx:tmWx,team:tmTeam,turn:tmTurn,table:tmTable,shop:tmShop,msg:tmMsg,chr:tmChr};
  w.querySelectorAll('.tm-s').forEach(s=>{ const k=s.dataset.k, on=!!TMIN.open[k]; s.classList.toggle('open',on); s.querySelector('.tm-h').setAttribute('aria-expanded',on);
    const [n,html]=F[k](); const ne=s.querySelector('.tm-n'); if(ne.textContent!==n) ne.textContent=n; s.classList.toggle('alert',k==='msg'&&!!TMIN.unread);
    const c=s.querySelector('.tm-c'); if(k==='sab') setTimeout(tmSabRun,0); if(html!==null&&TMIN.sig[k]!==html){ TMIN.sig[k]=html; c.innerHTML=html; if(k==='chr') c.scrollTop=c.scrollHeight; if(k==='wx'&&!isPlayer){ const ck=c.querySelector('.tm-clk'); if(ck&&typeof clockHTML==='function'){ const o=document.getElementById('dg-clk'); if(o&&!ck.contains(o)) o.closest('.dgclock').remove(); ck.innerHTML=clockHTML()+tspdHTML(); clockWire(); tspdWire(); } }  } }); }

/* la scène : l'équipe vue de dos en bas (silhouette selon race et sexe), les adversaires en pastilles face à elle */
const TM_RACES=['humain','elfe','demon','droide','trifide','troll'];
TMIN.pan=.5;
function tmPanApply(){ const w=document.getElementById('tmin'); if(!w) return; const p=TMIN.pan;
  document.documentElement.style.setProperty('--pan',(p*100).toFixed(2)+'%');
  [['.tp-party','--tpx'],['.tp-foes','--tfx']].forEach(([q,v])=>{ const e=w.querySelector(q); if(!e) return; const ov=Math.max(0,e.scrollWidth-w.clientWidth); e.style.setProperty(v,(-p*ov).toFixed(1)+'px'); }); }
function tmPanWire(box){ if(box.dataset.pw) return; box.dataset.pw=1; let x0=null,p0=.5,moved=false;
  box.addEventListener('pointerdown',e=>{ if(e.target.closest('[data-pt]')&&!isPlayer) return; x0=e.clientX; p0=TMIN.pan; moved=false; box.setPointerCapture(e.pointerId); box.classList.add('pan'); });
  box.addEventListener('pointermove',e=>{ if(x0==null) return; const dx=e.clientX-x0; if(Math.abs(dx)>4) moved=true; const W=Math.max(1,box.clientWidth); TMIN.pan=clamp(p0-dx/(W*1.2),0,1); tmPanApply(); });
  const end=()=>{ x0=null; box.classList.remove('pan'); if(moved) TMIN.noClick=Date.now(); }; box.addEventListener('pointerup',end); box.addEventListener('pointercancel',end); }
function tmScene(w){ const box=w.querySelector('.tm-scene'); if(!box) return; const C=typeof hubChars==='function'?hubChars():S.tokens.filter(t=>t.type&&t.kind!=='item');
  const P=S.tokens.filter(t=>t.type==='player'&&!t.inveh&&!(isPlayer&&t.hidden)&&(window.DGTEST||!(typeof hubAway==='function'&&hubAway(t)))),   /* un joueur parti, ou une table fermée : pas de silhouette fantôme */ M=C.filter(t=>t.type!=='player'&&!(isPlayer&&t.hidden)), me=hubMe();
  const sts=t=>[...(ALIVE(t)&&Array.isArray(t.cfx)?t.cfx.map(c=>[c.n,CFX_COL[c.k]||CFX_COL.etat]):[]),...effSt(t).map(k=>{ const x=STATUS.find(y=>y[0]===k); return x?[x[1],x[2]]:null; }).filter(Boolean)];
  const OT=typeof orderToks==='function'?orderToks():[], cur=S.turn>=0&&OT[S.turn]?OT[S.turn].id:null, ARR='<i class="tp-arr" aria-label="À son tour"></i>';   /* une flèche sur celui dont c'est le tour */
  const tim=t=>{ const T=(typeof timers!=='undefined'?timers:[]).filter(x=>x.tid===t.id&&x.rem>0); return T.length&&!isPlayer?`<span class="tp-tim${T[0].paused?' paused':''}">${TM_HG}${fmt(T[0].rem)}</span>`:''; };
  const FX=t=>{ const h=typeof fxHTML==='function'?fxHTML(t):''; return h?`<div class="tp-fx" aria-hidden="true">${h}</div>`:''; }, FC=t=>typeof fxFaceCls==='function'?fxFaceCls(t):'';   /* effets dessinés (sans emoji) */   /* les effets se voient sur la pastille / la silhouette */
  const hp=t=>t.hpMax?Math.max(0,Math.min(1,(t.hp??t.hpMax)/t.hpMax)):1, col=p=>p>.5?'#3fb56a':p>.25?'#e0a526':'#d6453d';
  const FZ=TMIN.fz||(TMIN.fz={n:0,t:0,last:''}), now=performance.now(); if(!!M.length!==!!FZ.n){ FZ.t=now; } FZ.n=M.length; const fzMode=now-FZ.t<700?(M.length?' in':' off'):'';   /* la zone des personnages sort du bord ou s'y replie en douceur */
  const html=`<div class="tp-foes${fzMode}">${!M.length&&fzMode?FZ.last:''}${M.map(t=>{ const r=typeof mobRank==='function'?mobRank(t):0, sc=(typeof RANK_SZ!=='undefined'&&RANK_SZ[r])||1, p=hp(t), st=sts(t);
      const MO=TMIN.mo||(TMIN.mo={a:new Set(),t:{}});   /* il vient de mourir : la pastille se fond en dépouille */
      if(typeof goreDead==='function'&&goreDead(t)){ if(MO.a.has(t.id)){ MO.a.delete(t.id); MO.t[t.id]=performance.now(); } const el=MO.t[t.id]!=null?performance.now()-MO.t[t.id]:1e9, mf=el<1400;
        return `<div class="tp-f dead${mf?' morph':''}${t.hidden?' inv':''}${t.type==='npc'?' npc':''}" data-pt="${esc(t.id)}" style="--s:${sc};--md:${mf?-Math.round(el):0}ms">${mf?`<span class="tp-fa tp-mo">${hubCharFace(t)}</span>`:''}<span class="tp-gw"><img class="tp-gore" src="${GORE_IMG[goreKind(t)]}" alt="Dépouille : ${esc(t.name||'?')}" draggable="false"><i class="tp-hit"></i></span></div>`;   /* mort : sa dépouille reste sur le terrain */ }
      MO.a.add(t.id);
      const RV=TMIN.rv||(TMIN.rv={h:new Set(),seen:new Set(),t:{},boot:performance.now()}); let rv=false;   /* masqué -> visible : la pastille apparaît en fondu */
      if(t.hidden) RV.h.add(t.id); else { if(RV.h.has(t.id)||(isPlayer&&!RV.seen.has(t.id)&&performance.now()-RV.boot>2500)){ RV.t[t.id]=performance.now(); } RV.h.delete(t.id); }
      RV.seen.add(t.id); { const el=RV.t[t.id]!=null?performance.now()-RV.t[t.id]:1e9; if(el<1600) rv=-Math.round(el); }
      return `<div class="tp-f${ALIVE(t)?'':' ko'}${t.hidden?' inv':''}${rv!==false?' rvl':''}${t.type==='npc'?' npc':''}${t.id===cur?' cur':''}${FC(t)}" data-pt="${esc(t.id)}" style="--s:${sc}${rv!==false?`;--rd:${rv}ms${isPlayer?'':';--r0:.38'}`:''}"><span class="tp-top">${t.id===cur?ARR:''}${tim(t)}</span><span class="tp-fa">${hubCharFace(t)}</span>${FX(t)}<span class="tp-lb"><b>${esc(t.name||'?')}</b>${!isPlayer&&t.hpMax?`<i class="tp-hp"><i style="width:${(p*100).toFixed(0)}%;--c:${col(p)}"></i></i>`:''}${st.length?`<span class="tp-st">${st.map(([n,c])=>`<i style="--c:${c}">${esc(n)}</i>`).join('')}</span>`:''}</span></div>`; }).join('')}</div>
    <div class="tp-party">${P.map(t=>{ const rk=normTxt(t.race||''), race=TM_RACES.find(x=>rk.startsWith(x))||'humain', p=hp(t), st=sts(t);
      return `<div class="tp-p${(t.hp??1)<=0?' ko':''}${(t.hp??1)>0&&typeof CAM!=='undefined'&&CAM.has(t.id)?' cam':''}${hubAway(t)&&!window.DGTEST?' away':''}${me&&t.id===me.id?' me':''}${(t.hp??1)>0?FC(t):''}" data-pt="${esc(t.id)}" style="--sil:url(res/persos/dos/${race}-${t.sexe==='f'?'f':'h'}.webp)">${t.id===cur?ARR:''}${(t.hp??1)>0&&typeof fxHTMLP==='function'?fxHTMLP(t):''}<img src="res/persos/dos/${race}-${t.sexe==='f'?'f':'h'}.webp" alt="" draggable="false">${(t.hp??1)>0&&typeof CAM!=='undefined'&&CAM.has(t.id)?`<span class="tp-holo" aria-hidden="true"><img class="tp-cam" data-cam="${esc(t.id)}" alt="" draggable="false"></span>`:''}${(t.hp??1)<=0&&typeof goreKind==='function'?`<img class="tp-gore" src="${GORE_IMG[goreKind(t)]}" alt="" draggable="false">`:''}<div class="tp-lab">${tim(t)}${st.length?`<span class="tp-st">${st.map(([n,c])=>`<i style="--c:${c}">${esc(n)}</i>`).join('')}</span>`:''}<b>${esc(me&&t.id===me.id?(t.name||'Vous'):t.name||'')}</b><i class="tp-hp"><i style="width:${(p*100).toFixed(0)}%;--c:${col(p)}"></i></i></div></div>`; }).join('')}</div>`;
  if(M.length){ const m=html.match(/^<div class="tp-foes[^"]*">([\s\S]*?)<\/div>\s*<div class="tp-party">/); if(m) FZ.last=m[1]; }
  if(TMIN.sig.scene!==html){ TMIN.sig.scene=html; box.innerHTML=html; }
  if(typeof CAM!=='undefined') box.querySelectorAll('img.tp-cam').forEach(i=>camPaint(i.dataset.cam));   /* mode caméra : la dernière image de chacun */
  tmLoot(w);
  box.querySelectorAll('.tp-fx').forEach(f=>{ const host=f.parentElement, a=host.querySelector('.tp-fa'), w=a?a.offsetWidth:host.offsetWidth*.42; if(w) f.style.setProperty('--fk',(w/72).toFixed(3)); });   /* les effets suivent la taille de chaque pastille (rang, écran) */
  const empty=!!board.querySelector('.hubt.intro:not(.tm-pw)'); if(w.classList.contains('empty')!==empty){ w.classList.toggle('empty',empty); w.querySelectorAll('.tm-logo:not(.out)').forEach(o=>{ o.classList.add('out'); setTimeout(()=>o.remove(),1300); });
    if(empty&&typeof LIVRET_LOGO!=='undefined'){ const l=document.createElement('div'); l.className='tm-logo'; l.innerHTML=`<img src="${LIVRET_LOGO}" alt="Aldebaran" draggable="false">`; w.insertBefore(l,w.querySelector('.tm-bar')); } }   /* personne en scène : le décor s'assombrit, le logo descend et flotte */
  tmPanWire(box); tmPanApply(); }

/* sur la table, sous la barre : BUTINS puis COMMERCES, chacun avec son intitulé ; une zone vide se replie dans le bord du haut */
function tmLoot(w){ let z=Element.prototype.querySelector.call(w,':scope>.tm-loot'); if(!z){ z=document.createElement('div'); z.className='tm-loot'; z.innerHTML='<div class="tm-zone off" data-z="loot"><div class="tm-zl"><span>Butins</span></div><div class="tm-zr"></div></div><div class="tm-zone off" data-z="shop"><div class="tm-zl"><span>Commerces</span></div><div class="tm-zr"></div></div>'; const sc=Element.prototype.querySelector.call(w,':scope>.tm-scene'); w.insertBefore(z,sc?sc.nextSibling:w.firstChild); }
  const L=S.tokens.filter(t=>hubIsItem(t)&&!(isPlayer&&t.hidden)), SH=S.tokens.filter(t=>hubIsShop(t)&&!t.hidden);   /* un commerce fermé (caché) n'est pas sur la table */
  const put=(k,h,on)=>{ const zz=z.querySelector(`[data-z="${k}"]`), r=zz.querySelector('.tm-zr'); if(on&&r.dataset.h!==h){ r.dataset.h=h; r.innerHTML=h; } if(zz.classList.contains('off')===on) zz.classList.toggle('off',!on); };
  put('loot',L.map(t=>{ const de=document.querySelector(`.hubt .hi[data-id="${CSS.escape(t.id)}"] .dcw img:not(.th)`), ph=t.doc?(de&&de.src||''):(t.img||(t.data&&(t.data.photo||t.data.cover))||objImg(t.name||'')), r=t.doc||!t.data?null:rarOf(t.data,t.g,t.name);
      const bz=t.data&&+t.data.bastos>0, rc=r==null?'rgba(255,255,255,.25)':rarCol(r);
      return `<button type="button" class="tm-it${t.hidden?' inv':''}" data-it="${esc(t.id)}" aria-label="${esc(t.name||'Objet')}" style="--rc:${rc}">${bz?`<img src="${BASTOS_IMG}" alt="" draggable="false"><span class="tm-bz">${(+t.data.bastos).toLocaleString('fr-FR')}</span>`:ph?`<img src="${esc(ph)}" alt="" draggable="false">`:`<i style="background-image:url(${hubSnow()})"></i>`}</button>`; }).join(''),!!L.length);
  put('shop',SH.map(tmShTile).join(''),!!SH.length);
  const cb=w.querySelector('.tm-clrt'); if(cb&&cb.disabled===!!L.length) cb.disabled=!L.length;   tmFit(w,z); }
/* la zone des personnages ne monte jamais sur les butins : si elle manque de place, elle rétrécit (ancrée en bas, au-dessus des joueurs) */
/* cylindre : les catégories (butins, commerces, personnages) tournent cran par cran ; celle du premier plan en grand, les voisines plus petites et floues */
function tmFit(w,z){ let lab=Element.prototype.querySelector.call(w,':scope>.tm-fzl'); if(!lab){ lab=document.createElement('div'); lab.className='tm-fzl tm-zl off'; lab.innerHTML='<span>Personnages</span>'; w.insertBefore(lab,z.nextSibling); }
  tmDrumWire(w);
  const F=w.querySelector('.tm-scene .tp-foes'), hasF=!!(F&&F.querySelector('.tp-f')&&!F.classList.contains('off')), zl=z.querySelector('[data-z="loot"]'), zs=z.querySelector('[data-z="shop"]');
  lab.classList.toggle('off',!hasF);
  const fight=S.turn>=0&&typeof orderToks==='function'&&orderToks().length>0; w.classList.toggle('tmfight',fight&&hasF);   /* combat : seuls les personnages restent, au centre, jusqu'à la fin du combat */
  const U=[]; if(!(fight&&hasF)){ if(!zl.classList.contains('off')) U.push({k:'loot',el:zl}); if(!zs.classList.contains('off')) U.push({k:'shop',el:zs}); } if(hasF) U.push({k:'chars',el:F});
  const D=TMIN.drum||(TMIN.drum={k:null,seen:null}), keys=U.map(u=>u.k);
  if(D.seen){ const nw=keys.find(k=>!D.seen.includes(k)); if(nw) D.k=nw; }   /* une catégorie qui apparaît passe au premier plan */
  D.seen=keys; D.U=keys; if(!keys.includes(D.k)) D.k=keys[0]||null;
  if(F&&!hasF){ ['top','bottom','scale','filter','opacity'].forEach(p=>F.style[p]=''); F.classList.remove('back'); }
  if(!U.length) return;
  const Wr=w.getBoundingClientRect(), P=w.querySelector('.tm-scene .tp-party'), A=innerWidth<=640?62:72, B=Math.max(A+120,(P&&P.offsetHeight?P.getBoundingClientRect().top-Wr.top:Wr.height*.64)-10), n=U.length, i0=keys.indexOf(D.k);
  const hOf=u=>u.k==='chars'?lab.offsetHeight+6+u.el.offsetHeight:u.el.scrollHeight;
  const fresh=el=>{ if(el.dataset.dr) return; el.dataset.dr='1'; el.style.transition='none'; requestAnimationFrame(()=>requestAnimationFrame(()=>{ el.style.transition=''; })); };
  const put=(u,y,s,front)=>{ const bl=front?'':'blur(1.2px)', op=front?'':'.75';
    if(u.k==='chars'){ fresh(u.el); fresh(lab); lab.style.top=Math.round(y)+'px'; lab.style.scale=s===1?'':s; lab.style.filter=bl; lab.style.opacity=op; lab.classList.toggle('back',!front);
      u.el.style.bottom='auto'; u.el.style.top=Math.round(y+(lab.offsetHeight+6)*s)+'px'; u.el.style.scale=s===1?'':s; u.el.style.filter=bl; u.el.style.opacity=op; u.el.classList.toggle('back',!front); }
    else { u.el.style.top=Math.round(y)+'px'; u.el.style.scale=s===1?'':s; u.el.style.filter=bl; u.el.style.opacity=op; u.el.classList.toggle('back',!front); u.el.style.zIndex=front?'3':'2'; } };
  /* la catégorie choisie est en grand ; les autres, réduites et floues, s'empilent en haut sous la barre */
  const bs=.5; let yb=A; U.forEach((u,i)=>{ if(i===i0) return; put(u,yb,bs,false); yb+=hOf(u)*bs+4; });
  const f=U[i0], top=n>1?yb+10:A, h0=hOf(f), fs=Math.min(1,(B-top)/Math.max(1,h0)), y0=f.k==='chars'?Math.max(top,B-h0*fs):top;
  put(f,y0,fs,true); }
function tmDrumStep(w,dir){ const D=TMIN.drum; if(!D||!D.U||D.U.length<2) return; const i=D.U.indexOf(D.k); D.k=D.U[(i+dir+D.U.length)%D.U.length]; const z=Element.prototype.querySelector.call(w,':scope>.tm-loot'); if(z) tmFit(w,z); }
function tmDrumWire(w){ if(w._drum) return; w._drum=1; const skip=e=>e.target.closest('.tm-col,.tm-bar,.tm-hr,.hb-pop,.tm-pw'); let last=0, p0=null;
  w.addEventListener('wheel',e=>{ if(skip(e)||!TMIN.drum||!TMIN.drum.U||TMIN.drum.U.length<2) return; e.preventDefault(); const t=performance.now(); if(t-last<420||Math.abs(e.deltaY)<4) return; last=t; tmDrumStep(w,e.deltaY>0?1:-1); },{passive:false});   /* molette : un cran à la fois */
  const pickBack=e=>{ const b=e.target.closest('.tm-zone.back,.tp-foes.back,.tm-fzl.back'); if(!b) return false; const k=b.classList.contains('tm-zone')?b.dataset.z:'chars', D=TMIN.drum; if(D&&D.U&&D.U.includes(k)){ D.k=k; const z=Element.prototype.querySelector.call(w,':scope>.tm-loot'); if(z) tmFit(w,z); } return true; };
  w.addEventListener('pointerdown',e=>{ if(e.button>0) return; if(pickBack(e)){ e.preventDefault(); e.stopPropagation(); p0=null; w._bk=performance.now(); return; } },true);   /* catégorie floue : elle passe devant dès l'appui (le défilement du décor ne vole plus le clic) */
  w.addEventListener('pointerdown',e=>{ p0=skip(e)||e.target.closest('.tm-it,.tp-f[data-pt]:not(.back *)')?null:{x:e.clientX,y:e.clientY}; },true);
  w.addEventListener('pointerup',e=>{ if(!p0) return; const dx=e.clientX-p0.x, dy=e.clientY-p0.y; p0=null; if(Math.abs(dy)>40&&Math.abs(dy)>Math.abs(dx)*1.3) tmDrumStep(w,dy<0?1:-1); },true);   /* glisser vers le haut / le bas : cran suivant / précédent */
  w.addEventListener('click',e=>{ if(w._bk&&performance.now()-w._bk<700){ w._bk=0; e.preventDefault(); e.stopPropagation(); return; } const b=e.target.closest('.tm-zone.back,.tp-foes.back,.tm-fzl.back'); if(!b) return; e.preventDefault(); e.stopPropagation(); const k=b.classList.contains('tm-zone')?b.dataset.z:'chars', D=TMIN.drum; if(D&&D.U&&D.U.includes(k)){ D.k=k; const z=Element.prototype.querySelector.call(w,':scope>.tm-loot'); if(z) tmFit(w,z); } },true); }   /* clic sur une catégorie floue : elle passe devant */
/* tour de jeu : quand ça passe à vous, le téléphone vibre et le volet s'ouvre (toutes vues) */
function tminTurnCheck(){ if(!isPlayer) return; const L=typeof orderToks==='function'?orderToks():[], c=S.turn>=0?L[S.turn]:null, id=c?c.id:null; if(id===TMIN.turnId) return; TMIN.turnId=id;
  const me=hubMe(); if(c&&me&&c.id===me.id){ try{ const nv=(window.parent&&window.parent!==window&&window.parent.navigator&&window.parent.navigator.vibrate)?window.parent.navigator:navigator; nv.vibrate&&nv.vibrate([260,110,260,110,420]); }catch(e){}
    if(typeof sysMsg==='function') sysMsg('À vous de jouer !',true); tmBanner('À vous de jouer'); } }
function tmBanner(txt){ const w=document.getElementById('tmin'); if(!w||w.hidden) return; const b=document.createElement('div'); b.className='tm-ban'; b.textContent=txt; w.appendChild(b); setTimeout(()=>b.classList.add('out'),3200); setTimeout(()=>b.remove(),3800); }

/* messagerie : on garde le fil (public, privé, système) */
if(isPlayer){ const _rcv=receive; receive=function(m){ const n0=lastSeq, r=_rcv(m);
    try{ if(m&&(m.t==='say'||m.t==='sys')&&(m.priv||(m.from==='mj'&&m.n>n0))){ if(m.t==='sys') tminPush({who:'Maître du destin',text:m.text,priv:!!m.priv}); else tminPush({who:m.pid===ME?'Vous':m.who,text:m.text,priv:!!m.priv,to:m.to,mine:m.pid===ME}); }
      if(m&&m.t==='state'){ tminTurnCheck(); tminRender(); } }catch(e){}
    return r; };
}
setInterval(()=>{ tminTurnCheck(); if(TMIN.on) tminRender(); },700);
if((isPlayer)) setTimeout(()=>{ if(typeof NETVIEW!=='undefined'&&NETVIEW) tminSet('min'); },0);   /* aventurier (fiche) : minimale d'emblée */
if(!isPlayer) setTimeout(()=>{ tminSet(('min')); },0);   /* MJ : vue choisie dans Paramètres › Table et appareil */

(()=>{ const st=document.createElement('style'); st.textContent=`
#tmin{position:absolute;inset:0;z-index:1650;pointer-events:none;overflow:hidden}
#tmin[hidden]{display:none}
#tmin .tm-trash{position:absolute;right:0;bottom:0;width:190px;height:190px;z-index:3;pointer-events:auto;opacity:1;padding:0;border:0;border-radius:0;background:none;display:block;transform-origin:100% 100%;transform:scale(0);opacity:0;pointer-events:none;transition:transform .25s ease,opacity .2s}
#tmin .tm-trash svg{width:100%;height:100%;overflow:visible}
#tmin .tm-trash.on{transform:none;opacity:1}#tmin .tm-trash.over{background:none;transform:scale(1.08)}
.tm-ghost{position:fixed!important;z-index:99999;pointer-events:none;transform:translate(-50%,-50%) scale(1.05);opacity:.85;width:56px!important;height:56px!important;border-radius:50%;overflow:hidden}
.tm-ghost img{width:100%;height:100%;object-fit:cover}
#tmin .tp-f[data-pt],#tmin .tm-it{touch-action:none}
#tmin .tm-scene{position:absolute;inset:0;pointer-events:auto;touch-action:pan-y;cursor:grab}#tmin .tm-scene.pan{cursor:grabbing}
html .hubt>.hb-fx,html .hubt>.hb-focus,html.tmin .hubt>.hb-deco.blur,html .hubt>.hb-deco.blur{display:none!important}   /* effet focus (flou de profondeur) : retiré */
html.tmin .hubt>.hb-deco{background-position:var(--pan,50%) center!important}
#tmin .tp-f.inv>*{opacity:.38}#tmin .tp-f.rvl>*{animation:tpRvl 1.5s ease var(--rd,0ms) both}@keyframes tpRvl{0%{opacity:var(--r0,0);filter:blur(6px)}100%{opacity:1;filter:none}}
#tmin .tm-hr{position:absolute;top:14px;right:16px;z-index:5;pointer-events:none;display:flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;background:rgba(12,12,18,.55);backdrop-filter:blur(6px);color:#fff;font:700 15px Bastos,Quicksand,sans-serif;letter-spacing:.06em;box-shadow:0 2px 10px rgba(0,0,0,.3)}#tmin .tm-hr svg{width:17px;height:17px}#tmin .tm-hr i{font-style:normal;font-size:11px;color:#e0b545;letter-spacing:.02em}#tmin .tm-hr:empty{display:none}#tmin .tp-f.inv .tp-fa{filter:grayscale(.5)}   /* invisible : seul le MJ le voit, en transparence */
.hubt>.hb-deco.hb-nuit{transition:opacity .6s linear!important;pointer-events:none}
#tmin .tp-party{position:absolute;left:0;min-width:100%;width:max-content;box-sizing:border-box;transform:translateX(var(--tpx,0px));bottom:0;height:min(32%,320px);display:flex;justify-content:center;align-items:flex-end;gap:clamp(4px,2.5vw,40px);overflow:hidden;padding:0 12px}
#tmin .tp-p{position:relative;flex:0 0 240px;min-width:0;max-height:100%;aspect-ratio:400/340;overflow:hidden;pointer-events:auto;cursor:default}   /* coupés à la taille */
html:not(.player) #tmin .tp-p{cursor:pointer}
#tmin .tp-p img{width:100%;height:auto;display:block;filter:brightness(.3) contrast(1.9) blur(1.6px);-webkit-user-drag:none}
#tmin .tp-p.away .tp-lab b{opacity:.7}
#tmin .tp-holo{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden;-webkit-mask:var(--sil) 50% 0/100% auto no-repeat;mask:var(--sil) 50% 0/100% auto no-repeat}
#tmin .tp-holo .tp-cam{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0%;opacity:.9;mix-blend-mode:screen;filter:grayscale(.35) sepia(1) hue-rotate(148deg) saturate(2.4) brightness(1.2) contrast(1.15) blur(.4px);animation:tpHoloFl 3.7s steps(1) infinite}
#tmin .tp-holo::before{content:'';position:absolute;inset:0;z-index:1;background:repeating-linear-gradient(0deg,rgba(130,240,255,.16) 0 1px,transparent 1px 3px);mix-blend-mode:screen}
#tmin .tp-holo::after{content:'';position:absolute;left:0;right:0;top:0;height:16%;z-index:2;background:linear-gradient(180deg,transparent,rgba(150,245,255,.28) 55%,rgba(220,255,255,.45) 62%,transparent);mix-blend-mode:screen;animation:tpHoloSc 2.6s linear infinite}
@keyframes tpHoloSc{from{transform:translateY(-100%)}to{transform:translateY(625%)}}
@keyframes tpHoloFl{0%,100%{opacity:.88}46%{opacity:.62}47%{opacity:.9}81%{opacity:.75}82%{opacity:.88}}
@media (prefers-reduced-motion:reduce){#tmin .tp-holo .tp-cam,#tmin .tp-holo::after{animation:none}}
/* mode caméra : plus de silhouette, le joueur détouré apparaît seul en hologramme (lignes de trame dans l'image, fondu vers le bas) */
#tmin .tp-p.cam>img:not(.tp-gore){visibility:hidden}
#tmin .tp-p.cam .tp-holo{-webkit-mask:none;mask:none}
#tmin .tp-p.cam .tp-holo::before,#tmin .tp-p.cam .tp-holo::after{display:none}
#tmin .tp-p.cam .tp-holo .tp-cam{left:0;top:0;transform:none;object-position:50% 50%;-webkit-mask:repeating-linear-gradient(0deg,#000 0 2px,rgba(0,0,0,.5) 2px 3px),linear-gradient(180deg,#000 70%,transparent 98%);-webkit-mask-composite:source-in;mask:repeating-linear-gradient(0deg,#000 0 2px,rgba(0,0,0,.5) 2px 3px),linear-gradient(180deg,#000 70%,transparent 98%);mask-composite:intersect}
#tmin .tp-p.ko img{filter:brightness(.2) contrast(1.6) blur(2.4px) grayscale(1);opacity:.6}
#tmin .tp-lab{position:absolute;left:4px;right:4px;bottom:12px;display:flex;flex-direction:column;align-items:center;gap:6px;color:#fff;text-align:center}
#tmin .tp-lab b{font:600 clamp(11px,1.2vw,15px)/1.1 Quicksand,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-shadow:0 1px 4px #000,0 0 10px rgba(0,0,0,.7);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tmin .tp-p.me .tp-lab b{color:#9fd8ff}
#tmin .tp-hp{display:block;width:min(70px,80%);height:7px;border-radius:999px;background:rgba(255,255,255,.18);overflow:hidden}
#tmin .tp-hp>i{display:block;height:100%;background:var(--c);border-radius:999px;transition:width .4s}
#tmin .tp-st{display:flex;flex-wrap:wrap;justify-content:center;gap:3px}#tmin .tp-st i{font:700 9px Quicksand,sans-serif;font-style:normal;letter-spacing:.06em;text-transform:uppercase;background:var(--c);color:#fff;padding:2px 7px;border-radius:4px}
#tmin .tp-foes{position:absolute;left:0;min-width:100%;width:max-content;box-sizing:border-box;padding:0 12px;transform:translateX(var(--tfx,0px));bottom:calc(min(32%,320px) + 4%);display:flex;justify-content:center;align-items:flex-end;flex-wrap:nowrap;gap:clamp(10px,2.4vw,36px)}
#tmin .tp-f{pointer-events:auto;display:flex;flex-direction:column;align-items:center;gap:5px;color:#fff;max-width:120px}
html:not(.player) #tmin .tp-f{cursor:pointer}
#tmin .tp-fa{width:calc(clamp(46px,5vw,68px)*var(--s,1));height:calc(clamp(46px,5vw,68px)*var(--s,1));border-radius:50%;overflow:hidden;border:2px solid rgba(255,120,110,.85);box-shadow:0 6px 18px rgba(0,0,0,.5);background:#222;display:grid;place-items:center}
#tmin .tp-f.npc .tp-fa{border-color:rgba(255,255,255,.7)}
#tmin .tp-fa .aci,#tmin .tp-fa .aci>*{width:100%;height:100%;display:block}#tmin .tp-fa img{width:100%;height:100%;object-fit:cover;display:block}
#tmin .tp-f b{font:600 11px/1.15 Quicksand,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-shadow:0 1px 4px #000;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tmin .tp-arr{display:block;width:0;height:0;border-left:13px solid transparent;border-right:13px solid transparent;border-top:18px solid #fff;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6));animation:tpArr 1s ease-in-out infinite;margin-bottom:4px}
#tmin .tp-p .tp-arr{position:absolute;left:50%;top:4px;margin-left:-13px;z-index:2}
#tmin .tp-p.cur{overflow:visible}#tmin .tp-p.cur .tp-arr{top:-26px}
@keyframes tpArr{50%{transform:translateY(6px)}}
#tmin .tp-f{position:relative}
#tmin .tp-fx{position:absolute!important;left:50%;top:0;width:72px!important;height:72px!important;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;transform:translateX(-50%) scale(var(--fk,1));transform-origin:0 0;pointer-events:none;z-index:2}
#tmin .tp-p .tp-fx{top:4%}
#tmin .tp-f.ko{opacity:.4;filter:grayscale(1)}
/* MJ : boutons des volets à l'horizontale, centrés sous le bandeau ; un volet ouvert se déplie dessous */
#tmin .ldrawer.tmh{position:static!important;inset:auto!important;transform:none!important;visibility:visible!important;opacity:1!important;width:auto!important;max-width:none!important;height:auto!important;max-height:calc(100vh - 190px);display:flex!important;flex-direction:column;box-shadow:none!important;border-radius:12px;overflow:hidden;margin:0;z-index:auto;pointer-events:auto}
#tmin .ldrawer.tmh>header{display:none}
#tmin .ldrawer.tmh{--paper:transparent;--ink:#f4f1ea;--ink-strong:#fff;--ink-soft:rgba(244,241,234,.66);--faint:rgba(255,255,255,.14);--rule:rgba(255,255,255,.22);background:transparent!important;color:#f4f1ea;border:0!important;border-radius:0}
#tmin .ldrawer.tmh>.dscroll{background:transparent!important;padding:0 2px 6px}
#tmin .ldrawer.tmh input:not([type=range]):not([type=checkbox]):not([type=radio]),#tmin .ldrawer.tmh textarea,#tmin .ldrawer.tmh select{background:rgba(0,0,0,.22);color:#fff;border-color:rgba(255,255,255,.25)}
#tmin .ldrawer.tmh input.line-in,#tmin .ldrawer.tmh input[type=search],#tmin .ldrawer.tmh .dscroll>div>input:first-child{border-radius:10px;padding-left:12px;padding-right:12px}
#tmin .ldrawer.tmh{--wash:rgba(255,255,255,.1)}
#tmin .ldrawer.tmh .brow .del{background:rgba(20,18,28,.7)}
#tmin .ldrawer.tmh .isph{background:rgba(0,0,0,.2);border-color:rgba(255,255,255,.18)}
#tmin .ldrawer.tmh .btn:not(.ghost){background:#f4f1ea;color:#1d1b22;border-color:#f4f1ea}
#tmin .ldrawer.tmh ::placeholder{color:rgba(244,241,234,.5)}
#tmin .ldrawer.tmh>.dscroll{flex:1 1 auto;min-height:0;overflow:auto}
#tmin .tm-bar{position:absolute;top:12px;left:50%;transform:translateX(-50%);display:flex;gap:8px;pointer-events:auto;z-index:2}
#tmin .tm-bb{all:unset;box-sizing:border-box;position:relative;width:46px;height:46px;border-radius:14px;display:grid;place-items:center;cursor:pointer;color:#f4f1ea;border:1px solid rgba(255,255,255,.2);background:rgba(18,16,26,.3);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);transition:background .2s,color .2s}
#tmin .tm-bb svg{width:20px;height:20px}
#tmin .tm-bb:hover{background:rgba(18,16,26,.5)}#tmin .tm-bb:focus-visible{outline:2px solid #fff;outline-offset:2px}
#tmin .tm-bb.on{background:#f4f1ea;color:#1d1b22}
#tmin .tm-bb.alert::after{content:'';position:absolute;right:5px;top:5px;width:9px;height:9px;border-radius:50%;background:#e8433a;box-shadow:0 0 0 2px rgba(0,0,0,.35)}
#tmin .tm-col{top:70px!important;align-items:stretch!important}#tmin .tm-s.open{width:100%!important;box-sizing:border-box}   /* lignes pleine largeur */
#tmin .tm-s{width:auto!important}
#tmin .tm-s:not(.open){display:none}
/* fiche d'examen : la même fiche sombre que sur mobile, partout */
#tmin .tm-pw.hubt .hb-pop{position:absolute;left:12px!important;right:12px;top:12px!important;transform:none;z-index:1700;background:#2b2e37;color:#f4f1ea;border-radius:8px;padding:16px 16px 14px;min-width:0;box-shadow:0 8px 24px rgba(0,0,0,.45);font:500 14px Quicksand,sans-serif;flex-direction:row;flex-wrap:wrap;align-items:center;gap:8px}
#tmin .tm-pw.hubt .hb-pop>b{flex:1 0 100%;padding:0 30px 6px 0;font-weight:500;font-size:15px;letter-spacing:.22em;text-transform:uppercase}
#tmin .tm-pw.hubt .hb-pop .hbx{flex:1 0 100%;margin:0 0 6px;max-width:none;color:#cfd2da;font:400 13px/1.5 Quicksand,sans-serif}
#tmin .tm-pw.hubt .hb-pop small{color:#9aa0ab}
#tmin .tm-pw.hubt .hb-pop button{background:#3b3f4b;color:#fff;border-radius:6px;padding:8px 14px;letter-spacing:.08em;text-transform:uppercase;font:500 12px Quicksand,sans-serif}
#tmin .tm-pw.hubt .hb-pop button:hover{background:#4a4f5d}
#tmin .tm-pw.hubt .hb-pop button svg{width:16px;height:16px}
#tmin .tm-pw.hubt .hb-pop.loot{max-height:55%}#tmin .tm-pw.hubt .hb-pop.loot li{border-color:#3b3f4b;color:#f4f1ea}
#tmin .tm-pw.hubt .hb-pop>button{flex:1 1 0;justify-content:center}
#tmin .tm-pw{position:absolute;inset:0;z-index:5;background:none;pointer-events:none;cursor:auto;overflow:visible}
#tmin .tm-pw .hb-pop.tm-pop{position:absolute;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;pointer-events:auto;width:min(360px,calc(100% - 24px))!important;max-width:none!important;box-sizing:border-box}
#tmin .tm-col{position:absolute;top:16px;bottom:16px;left:16px;right:16px;display:flex;flex-direction:column;align-items:flex-start;gap:10px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;pointer-events:none;padding-bottom:8px}
#tmin .tm-col::-webkit-scrollbar{display:none}
#tmin .tm-s{pointer-events:auto;flex:none;width:48px;overflow:hidden;border-radius:16px;border:1px solid rgba(255,255,255,.2);background:rgba(18,16,26,.22);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);color:#f4f1ea;font-family:Quicksand,sans-serif;transition:width .3s ease,background .3s,backdrop-filter .3s,-webkit-backdrop-filter .3s}
#tmin .tm-s.open{width:100%;background:rgba(16,14,24,.46);-webkit-backdrop-filter:blur(18px) saturate(1.1);backdrop-filter:blur(18px) saturate(1.1)}
#tmin .tm-h{all:unset;box-sizing:border-box;width:100%;min-height:46px;display:flex;align-items:center;gap:10px;padding:12px 13px;cursor:pointer;border-radius:16px;position:relative;white-space:nowrap}
#tmin .tm-s:not(.open) .tm-h>:not(.tm-ic){display:none}
#tmin .tm-s.alert:not(.open) .tm-h::after{content:'';position:absolute;right:6px;top:6px;width:9px;height:9px;border-radius:50%;background:#e8433a;box-shadow:0 0 0 2px rgba(0,0,0,.35)}
#tmin .tm-h:focus-visible{outline:2px solid #fff;outline-offset:-2px}
#tmin .tm-ic svg,#tmin .tm-ch svg{width:20px;height:20px;display:block}
#tmin .tm-h b{flex:1;font-weight:600;font-size:13px;letter-spacing:.2em;text-transform:uppercase}
#tmin .tm-n{font-style:normal;font-size:12px;font-weight:700;letter-spacing:.06em;opacity:.85;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tmin .tm-s.alert .tm-n{background:#e8433a;color:#fff;border-radius:999px;padding:2px 10px;opacity:1}
#tmin .tm-ch{transition:transform .3s}#tmin .tm-s.open .tm-ch{transform:rotate(180deg)}
#tmin .tm-b{display:grid;grid-template-rows:0fr;transition:grid-template-rows .32s ease}
#tmin .tm-s.open .tm-b{grid-template-rows:1fr;transition-delay:.18s}
#tmin .tm-in{min-height:0;overflow:hidden}
#tmin .tm-c{padding:2px 14px 14px}
#tmin [data-k="msg"] .tm-c{max-height:34vh;overflow-y:auto;scrollbar-width:none}#tmin [data-k="msg"] .tm-c::-webkit-scrollbar{display:none}
#tmin [data-k="team"] .tm-c{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));column-gap:20px}
#tmin .tm-e{margin:2px 2px 0;font-size:13px;opacity:.75}
#tmin .tm-av{flex:none;width:46px;height:46px;border-radius:50%;overflow:hidden;border:2px solid rgba(255,255,255,.55);background:#222;display:grid;place-items:center}
#tmin .tm-av.foe{border-color:rgba(255,120,110,.7)}
#tmin .tm-av .aci,#tmin .tm-av .aci>*{width:100%;height:100%;display:block}#tmin .tm-av img{width:100%;height:100%;object-fit:cover;display:block}
#tmin .tm-pl{display:flex;gap:12px;align-items:flex-start;padding:10px 0}
#tmin .tm-pl.ko{opacity:.55}
#tmin .tm-pi{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
#tmin .tm-pn{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}#tmin .tm-pn b{font-size:14px;letter-spacing:.12em;text-transform:uppercase}#tmin .tm-pn span{font-size:12px;opacity:.75}
#tmin .tm-hp{position:relative;height:14px;border-radius:999px;background:rgba(255,255,255,.14);overflow:hidden}
#tmin .tm-hp i{position:absolute;inset:0 auto 0 0;background:var(--c);border-radius:999px;transition:width .4s}
#tmin .tm-hp em{position:absolute;inset:0;font-style:normal;font-size:10px;font-weight:700;display:grid;place-items:center;text-shadow:0 1px 2px rgba(0,0,0,.6)}
#tmin .tm-st{display:flex;flex-wrap:wrap;gap:4px}#tmin .tm-st i{font-style:normal;background:var(--c);color:#fff;font-size:10px;letter-spacing:.04em;text-transform:uppercase;padding:2px 9px;border-radius:4px}
#tmin .tm-fr{display:flex;align-items:flex-start;justify-content:center;gap:4px;overflow:hidden;padding:10px 0 12px;-webkit-mask:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)}
#tmin .tm-fi{flex:none;width:66px;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;padding-top:13px;opacity:calc(1 - var(--d,0)*.16);transform:scale(calc(1 - var(--d,0)*.06))}
#tmin .tm-fi b{font-size:10px;font-weight:600;line-height:1.2;max-width:66px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tmin .tm-fi em{font-style:normal;font-size:9px;letter-spacing:.18em;text-transform:uppercase;color:#ffd34d;font-weight:700}
#tmin .tm-fr.prev{-webkit-mask:none;mask:none;flex-wrap:wrap;row-gap:10px}#tmin .tm-fr.prev .tm-fi{opacity:1;transform:none}#tmin .tm-fr.prev .tm-dx{color:#f4f1ea;opacity:.6}
#tmin .tm-fi.cur{width:96px;opacity:1;transform:none;padding-top:0}
#tmin .tm-fi.cur .tm-av{width:72px;height:72px;border:3px solid #ffd34d;animation:tmPulse 1.4s ease-in-out infinite}
#tmin .tm-fi.cur b{font-size:12px;max-width:96px}
@keyframes tmPulse{0%,100%{box-shadow:0 0 0 0 rgba(255,211,77,.7),0 0 18px rgba(255,211,77,.4);transform:scale(1)}50%{box-shadow:0 0 0 10px rgba(255,211,77,0),0 0 30px rgba(255,211,77,.6);transform:scale(1.07)}}
#tmin .tm-fi.me b{color:#9fd8ff}
#tmin .tm-fl{flex:none;width:12px;height:2px;margin-top:36px;background:rgba(255,255,255,.3)}
#tmin .tm-tc{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}#tmin .tm-ctl{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}#tmin .tm-ctl .tm-nx{margin:0}#tmin .tm-nx.danger{color:#ff8a80;box-shadow:inset 0 0 0 1.5px rgba(255,138,128,.6)}#tmin .tm-nx.fight{background:#d0312d;color:#fff;letter-spacing:.16em}#tmin .tm-nx.fight.on{background:transparent;color:#ff8a80;box-shadow:inset 0 0 0 2px #d0312d}
#tmin .tm-nx.ghost{background:rgba(255,255,255,.14);color:#f4f1ea}
#tmin .tm-sh.off{opacity:.5;filter:grayscale(.7)}#tmin .tm-sh.on{box-shadow:0 0 0 2px #3fb56a}#tmin .tm-sh em{font-style:normal;font-size:10px;letter-spacing:.14em;text-transform:uppercase;padding:0 6px 8px;opacity:.8}
#tmin .tm-sab{display:flex;flex-wrap:wrap;gap:10px;align-items:center}   /* tout le sablier sur une ligne ; les sabliers en cours dessous */
#tmin .tm-sabf{display:contents}#tmin .tm-sabf .tm-t{flex:0 1 240px;min-width:130px}
#tmin .tm-sab .tm-go2{margin:0;flex:none}#tmin .tm-sab .tm-run{flex:1 0 100%}#tmin .tm-sab .tm-run:empty{display:none}
#tmin .tm-sabl{font-size:11px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;opacity:.75}
#tmin .tm-stp{display:flex;align-items:center;border-radius:999px;background:rgba(0,0,0,.25);border:1px solid rgba(255,255,255,.3);height:42px}#tmin .tm-stp button{all:unset;cursor:pointer;width:38px;height:40px;display:grid;place-items:center;font-size:18px}#tmin .tm-stp input{width:36px;text-align:right;background:none;border:0;color:#fff;font:700 16px Quicksand,sans-serif;outline:none}#tmin .tm-stp span{font-size:12px;opacity:.7;margin:0 4px 0 3px}
#tmin .tm-pre{display:flex;gap:4px}#tmin .tm-pre button{all:unset;cursor:pointer;min-width:38px;height:34px;padding:0 8px;box-sizing:border-box;display:grid;place-items:center;border-radius:999px;font:700 12px Quicksand,sans-serif;background:rgba(255,255,255,.12)}#tmin .tm-pre button.on{background:#f4f1ea;color:#1d1b22}
#tmin .tm-sabp{display:flex;flex-wrap:wrap;align-items:center;gap:6px;flex:1 0 100%;order:9}
#tmin .tm-pk{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:8px;height:40px;padding:0 12px 0 10px;border-radius:999px;border:1px solid rgba(255,255,255,.25);cursor:pointer;color:inherit;font:600 12.5px Quicksand,sans-serif;flex:none}#tmin .tm-pk svg{width:16px;height:16px}#tmin .tm-pk>svg:last-child{width:12px;height:12px;opacity:.7;transition:transform .2s}#tmin .tm-pk[aria-expanded=true]>svg:last-child{transform:rotate(180deg)}#tmin .tm-pk.on{background:rgba(255,255,255,.14)}#tmin .tm-pk .tm-av{width:26px;height:26px}#tmin .tm-pk:focus-visible{outline:2px solid #fff;outline-offset:2px}
#tmin .tm-sab .tm-go2{margin-left:auto}#tmin .tm-sabp::-webkit-scrollbar{display:none}#tmin .tm-sabp .tm-sp{flex:none}
#tmin .tm-sp{all:unset;cursor:pointer;display:flex;align-items:center;gap:8px;padding:4px 12px 4px 4px;border-radius:999px;background:rgba(255,255,255,.1);font-size:12px;font-weight:600}
#tmin .tm-sp .tm-av{width:30px;height:30px;border-width:2px}#tmin .tm-sp[aria-pressed="true"]{background:#f4f1ea;color:#1d1b22}#tmin .tm-sp[aria-pressed="true"] .tm-av{border-color:#ffd34d}
#tmin .tm-nx.tm-go2{display:inline-flex!important;align-items:center;gap:8px;align-self:flex-start!important;width:auto!important;margin-top:0}#tmin .tm-go2 svg{width:16px;height:16px;flex:none}
#tmin .tm-run{display:flex;flex-direction:column;gap:8px}#tmin .tm-run:empty{display:none}
#tmin .tm-ti{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.08)}
#tmin .tm-tic{flex:none;width:34px;height:34px;display:grid;place-items:center;color:#ffd34d}#tmin .tm-tic svg{width:22px;height:22px}#tmin .tm-tic .tm-av{width:34px;height:34px;border-width:2px}
#tmin .tm-tim{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}#tmin .tm-tim>div{display:flex;align-items:baseline;gap:8px}#tmin .tm-tim b{font-size:13px;letter-spacing:.06em;text-transform:uppercase;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#tmin .tm-tim small{font-size:11px;opacity:.7}#tmin .tm-tim time{margin-left:auto;font:700 15px Quicksand,sans-serif;font-variant-numeric:tabular-nums;color:#ffd34d}
#tmin .tm-tbar{display:block;height:6px;border-radius:999px;background:rgba(255,255,255,.15);overflow:hidden}#tmin .tm-tbar>i{display:block;height:100%;background:#ffd34d;border-radius:999px;transition:width 1s linear}
#tmin .tm-ti.paused{opacity:.6}#tmin .tm-ti.done time,#tmin .tm-ti.done .tm-tbar>i{color:#ff6b5e;background:#ff6b5e}
#tmin .tm-tb{all:unset;cursor:pointer;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.12)}#tmin .tm-tb svg{width:14px;height:14px}#tmin .tm-tb:hover{background:rgba(255,255,255,.25)}
#tmin .tp-tim{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:#ffd34d;color:#1d1b22;font:700 11px Quicksand,sans-serif;font-variant-numeric:tabular-nums;box-shadow:0 2px 8px rgba(0,0,0,.4)}#tmin .tp-tim svg{width:12px;height:12px}#tmin .tp-tim.paused{opacity:.6}
#tmin .tp-f .tp-tim{margin-bottom:4px}
#tmin .tm-shw{position:relative;display:flex}#tmin .tm-shw .tm-sh{flex:1}
#tmin .tm-shed{all:unset;position:absolute;top:6px;right:6px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;cursor:pointer;background:rgba(18,16,26,.7);color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.4)}#tmin .tm-shed:hover,#tmin .tm-shed:focus-visible{background:#f4f1ea;color:#1d1b22}#tmin .tm-shed svg{width:15px;height:15px}
#tmin .tm-clr{margin-top:12px}
#tmin .tm-shrow{margin-bottom:12px}
#tmin [data-k="chr"] .tm-c{max-height:40vh;overflow-y:auto}#tmin .tm-ce{display:grid;grid-template-columns:auto auto 1fr;gap:4px 10px;align-items:baseline;padding:4px 0;font-size:13px}#tmin .tm-ce time{font-size:11px;opacity:.6}#tmin .tm-ce b{font-size:12px;letter-spacing:.06em;white-space:nowrap}#tmin .tm-cs{margin:10px 0 4px;font-size:11px;letter-spacing:.16em;text-transform:uppercase;opacity:.7}
#tmin .tm-wxg{margin-bottom:12px}#tmin .tm-clk{display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin-bottom:10px}#tmin .tm-clk .dgclock{position:static!important;margin:0}
#tmin .tm-ban{position:absolute;left:50%;top:18px;transform:translateX(-50%);z-index:6;background:#ffd34d;color:#1d1b22;font:700 14px Quicksand,sans-serif;letter-spacing:.18em;text-transform:uppercase;padding:12px 22px;border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.4);pointer-events:none;transition:opacity .5s}#tmin .tm-ban.out{opacity:0}
#tmin .tm-nx{all:unset;cursor:pointer;margin-top:8px;display:inline-block;background:#f4f1ea;color:#1d1b22;font-weight:700;font-size:12px;letter-spacing:.12em;text-transform:uppercase;padding:8px 16px;border-radius:999px}
#tmin .tm-you{margin:4px 0 0;font-weight:700;color:#ffd34d;letter-spacing:.06em}
#tmin .tm-wx{display:flex;align-items:center;gap:14px;padding:4px 0 8px}#tmin .tm-wxi svg{width:48px;height:48px;display:block}
#tmin .tm-wx b{display:block;font-size:18px;letter-spacing:.08em}#tmin .tm-wx span{font-size:13px;opacity:.8}
#tmin .tm-wxr{font-size:14px;line-height:1.45}#tmin .tm-wxr p{margin:0 0 8px}#tmin .tm-wxr ul{margin:0;padding-left:18px}#tmin .tm-wxr li{margin:2px 0}
#tmin .tm-g+.tm-g{margin-top:10px}
#tmin .tm-g h4{margin:4px 0 6px;font-size:11px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;opacity:.7;display:flex;gap:8px}#tmin .tm-g h4 span{opacity:.7}
#tmin .tm-mz{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px}
#tmin .tm-it{all:unset;box-sizing:border-box;cursor:pointer;aspect-ratio:1;border-radius:10px;overflow:hidden;background:rgba(255,255,255,.08);border:2px solid var(--rc);display:grid;place-items:center;transition:transform .15s}
#tmin .tm-it:hover,#tmin .tm-it:focus-visible{transform:scale(1.05);box-shadow:0 0 0 2px #fff}
#tmin .tm-it img,#tmin .tm-it>i{width:100%;height:100%;object-fit:cover;display:block;background-size:cover}
#tmin .tm-it{position:relative}#tmin .tm-bz{position:absolute;right:3px;bottom:3px;padding:1px 6px;border-radius:999px;background:#e6b800;color:#1d1b22;font:700 10px Quicksand,sans-serif;font-variant-numeric:tabular-nums;box-shadow:0 1px 4px rgba(0,0,0,.5);max-width:calc(100% - 6px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#tmin .tm-bzf{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px}#tmin .tm-bzf img{width:42px;height:42px;border-radius:8px;object-fit:cover}#tmin .tm-bzf .tm-stp{padding:0 12px}#tmin .tm-bzf .tm-stp input{width:90px;text-align:right}#tmin .tm-bzf .tm-nx{margin:0}
#tmin .tm-it .tm-coin{width:60%;height:60%;color:#e6b800}
#tmin .tm-shops{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px}
#tmin .tm-sh{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;border-radius:12px;overflow:hidden;background:rgba(255,255,255,.1);color:#f4f1ea;text-align:center}
#tmin .tm-sh:hover,#tmin .tm-sh:focus-visible{box-shadow:0 0 0 2px #fff}
#tmin .tm-sh img{width:100%;aspect-ratio:1;object-fit:cover;display:block}#tmin .tm-sh svg{width:48px;height:48px}
#tmin .tm-sh b{font-size:11px;font-weight:600;letter-spacing:.06em;line-height:1.2;padding:7px 6px 8px}
#tmin .tm-m{padding:6px 2px;font-size:14px;line-height:1.35;display:flex;flex-wrap:wrap;gap:2px 8px;align-items:baseline}#tmin .tm-m:first-child{border-top:0}
#tmin .tm-m b{font-size:12px;letter-spacing:.08em;color:#9fd8ff}#tmin .tm-m.mine b{color:#ffd34d}
#tmin .tm-m small{font-size:11px;color:#d6a6ff}#tmin .tm-m span{flex-basis:100%}
#tmin .tm-m.priv{background:rgba(160,90,220,.16);border-radius:8px;padding:6px 8px;border-top-color:transparent}
#tmin .tm-m.sys span{font-style:italic;opacity:.8}
#tmin .tm-f{display:flex;gap:8px;padding:0 14px 14px}
#tmin .tm-t{flex:1;min-width:0;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.25);color:#fff;border-radius:999px;padding:10px 14px;font:500 14px Quicksand,sans-serif;outline:none}
#tmin .tm-t:focus{border-color:#fff}
#tmin .tm-go{flex:none;width:42px;height:42px;border-radius:50%;border:0;background:#f4f1ea;color:#1d1b22;display:grid;place-items:center;cursor:pointer}#tmin .tm-go svg{width:20px;height:20px}
#tmin .tm-ac{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 8px}#tmin .tm-ac[hidden]{display:none}
#tmin .tm-ac button{all:unset;cursor:pointer;display:flex;align-items:center;gap:5px;font-size:12px;font-weight:600;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.16)}#tmin .tm-ac svg{width:14px;height:14px}
/* la table elle-même disparaît : il reste l'ambiance, la météo, l'heure */
html.tmin .hubt>.hb-deco{top:0!important;bottom:0!important;left:0!important;right:0!important;width:auto!important;height:auto!important;background-size:cover!important;transform:none!important;background-position:var(--pan,50%) center!important;transition:none!important}
html.tmin .hubt>*:not(.hb-deco):not(.hb-fx):not(.hb-orinfo):not(.hb-pop){visibility:hidden!important;pointer-events:none!important}
html.tmin .hubt .hb-orinfo{display:none!important}
html.tmin .hubt .hb-pop{position:absolute;left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;z-index:1800}
html.tmin #chatbtn,html.tmin #chatpop,html.tmin .chatac{display:none!important}
html.tmin #mapwx{display:none!important}
html.tmin:not(.player) #b-fightx,html.tmin:not(.player) #msgbar,html.tmin:not(.player) #bottom .bsec.ini,html.tmin:not(.player) #clk-tab,html.tmin:not(.player) #clkp,html.tmin:not(.player) #chr-tab,html.tmin:not(.player) #chrono{display:none!important}
html.tmin:not(.player) #bottom{display:none!important}html.tmin:not(.player){--bot:0px;--tim:30px}html.tmin:not(.player) #b-timer{display:none!important}   /* bande du bas : seulement les sabliers en cours */
#tmin .wxb{background:rgba(255,255,255,.1)!important;color:#f4f1ea!important;border:1px solid rgba(255,255,255,.18)!important}#tmin .wxb.on{background:#f4f1ea!important;color:#1d1b22!important}#tmin .wxb:hover{background:rgba(255,255,255,.2)!important}#tmin .wxb.on:hover{background:#fff!important}
html:not(.player) #tmin .tm-col{right:16px;left:16px}   /* même marge des deux côtés */
#b-ortho,#p-tview,.kv:has(#p-tview){display:none!important}
@media (max-width:820px){#tmin .tp-party{gap:0;padding:0}#tmin .tp-p{flex:0 0 150px;margin:0 -10px}#tmin .tp-p:first-child{margin-left:0}#tmin .tp-p:last-child{margin-right:0}#tmin .tp-lab b{font-size:11px}#tmin .tm-col{top:12px;left:12px;right:12px}#tmin .tm-mz{grid-template-columns:repeat(auto-fill,minmax(56px,1fr))}}
#tmin .tm-sep{flex:none;align-self:center;width:1px;height:26px;margin:0 4px;background:rgba(255,255,255,.35);transform:translateZ(0)}
#tmin.empty .tm-loot,#tmin.empty .tp-foes{opacity:0!important;visibility:hidden;transition:opacity .8s ease,visibility 0s .8s}
#tmin *{scrollbar-width:none}#tmin *::-webkit-scrollbar{display:none}
#tmin .tm-loot{position:absolute;inset:0;z-index:1;pointer-events:none}
#tmin .tm-zone{position:absolute;left:16px;right:16px;top:72px;pointer-events:auto;max-height:320px;overflow:hidden;transform-origin:0 0;transition:max-height .6s cubic-bezier(.3,.7,.2,1),opacity .55s ease,transform .6s cubic-bezier(.3,.7,.2,1),top .55s cubic-bezier(.3,.7,.2,1),scale .55s cubic-bezier(.3,.7,.2,1),filter .55s ease}
#tmin .tm-zone.off{max-height:0;opacity:0;transform:translateY(-40px);pointer-events:none}
#tmin .tm-zl{flex:0 0 100%;width:100%;box-sizing:border-box;text-align:left;pointer-events:none}
#tmin .tm-zl span{display:block;width:min(50%,520px);padding:0 0 4px 2px;border-bottom:1.5px solid rgba(255,255,255,.75);color:#fff;font:600 13px Quicksand,sans-serif;letter-spacing:.34em;text-transform:uppercase;text-shadow:0 1px 4px rgba(0,0,0,.6)}
#tmin .tm-zr{display:flex;flex-wrap:wrap;gap:10px;padding:8px 2px 6px}
#tmin .tm-zr .tm-it,#tmin .tm-zr .tm-sh{flex:none;width:64px;height:64px}#tmin .tm-zr .tm-it img{width:100%;height:100%;object-fit:cover}
#tmin .tm-zr .tm-sh{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;width:64px;height:64px;border-radius:12px;overflow:hidden;background:rgba(12,12,18,.35);border:2px solid rgba(255,255,255,.3)}#tmin .tm-zr .tm-sh b{display:none}#tmin .tm-zr .tm-sh img{width:100%;height:100%;object-fit:contain}#tmin .tm-zr .tm-sh.inv{opacity:.45}
#tmin .tp-foes{left:0!important;right:0;min-width:0!important;width:auto!important;transform:none!important;flex-wrap:wrap!important;row-gap:14px;padding:0 16px!important}
#tmin .tm-fzl{position:absolute;left:16px;right:16px;z-index:1;width:auto;transform-origin:0 0;transition:opacity .55s ease,top .55s cubic-bezier(.3,.7,.2,1),scale .55s cubic-bezier(.3,.7,.2,1),filter .55s ease}
#tmin .tp-foes{transform-origin:0 0;transition:top .55s cubic-bezier(.3,.7,.2,1),scale .55s cubic-bezier(.3,.7,.2,1),filter .55s ease,opacity .55s ease}
#tmin .tm-zone.back,#tmin .tp-foes.back,#tmin .tm-fzl.back{cursor:pointer}
#tmin.tmfight .tm-zone{opacity:0!important;pointer-events:none!important;filter:blur(4px)!important}#tmin.tmfight .tm-fzl{opacity:0!important}#tmin.tmfight .tp-foes{justify-content:center!important;transform-origin:50% 0}#tmin .tm-zone.back *,#tmin .tp-foes.back *{pointer-events:none}#tmin .tm-fzl.back{pointer-events:auto}#tmin .tm-fzl.off{opacity:0}
#tmin.empty .tm-fzl{opacity:0!important}
#tmin .tm-col{z-index:3}
#tmin .tp-foes.in{animation:tpFzIn .65s cubic-bezier(.3,.7,.2,1) both}#tmin .tp-foes.off{animation:tpFzOut .65s cubic-bezier(.5,0,.75,0) both;pointer-events:none}
@keyframes tpFzIn{from{translate:0 60px;opacity:0}to{translate:0 0;opacity:1}}
@keyframes tpFzOut{from{translate:0 0;opacity:1}to{translate:0 60px;opacity:0}}
@media (max-width:640px){#tmin .tm-zone{left:8px;right:8px}#tmin .tm-fzl{left:8px;right:8px}#tmin .tm-zr .tm-it,#tmin .tm-zr .tm-sh{width:54px;height:54px}#tmin .tm-zl span{width:70%}}
`; document.head.appendChild(st); })();

/* heure toujours affichée en haut à droite (MJ et joueurs), mise à jour même volets fermés */
function tmHrPaint(){ const e=document.querySelector('#tmin .tm-hr'); if(!e) return; const h=typeof dgHour==='function'?dgHour():(S.hour??14), d=typeof dgDay==='function'?dgDay(h):1;
  const ic=d>.35?'<svg viewBox="0 0 24 24" fill="none" stroke="#ffd34d" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="#dcdcf0" stroke-width="2" stroke-linejoin="round"><path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z"/></svg>';
  const v=ic+(typeof hhmm==='function'?hhmm(h):'')+(!isPlayer&&S.tspd?`<i>×${S.tspd}</i>`:''); if(e.dataset.v!==v){ e.dataset.v=v; e.innerHTML=v; } }
setInterval(tmHrPaint,1000);

/* la scène suit les joueurs qui arrivent ou partent (délai de grâce compris), sans attendre un clic ou un redimensionnement */
setInterval(()=>{ if(typeof TMIN==='undefined'||!TMIN.on) return; const w=document.getElementById('tmin'); if(!w||w.hidden) return;
  const sig=S.tokens.filter(t=>t.type==='player'&&!t.inveh&&(window.DGTEST||!(typeof hubAway==='function'&&hubAway(t)))).map(t=>t.id+(t.name||'')+(t.race||'')+(t.sexe||'')).join('|');
  if(sig!==tminRender.psig){ const first=tminRender.psig==null; tminRender.psig=sig; if(!first){ if(typeof hubRender==='function') try{ hubRender(true); }catch(e){} tminRefresh(); } } },700);
