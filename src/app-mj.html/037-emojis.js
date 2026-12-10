const EMOJIS='💀 👹 👺 👻 👽 👾 🤖 🎃 🐉 🦖 🦕 🐙 🦑 🦀 🦐 🐍 🦎 🐊 🕷️ 🦂 🦟 🪲 🐛 🐜 🦗 🐺 🦊 🐗 🐻 🐀 🦇 🦉 🦅 🐟 🦈 🐂 🦏 🦍 🐱 🐈‍⬛ 🧟 🧛 🧙 🧌 🧝 👤 🛸 ⚙️ 🌳 🍄 🪼 🦠 🦄 🐌 🐸 🦌 🐦 🦆 🐷 🐐 🐇 🦔 ❓ 🔮'.split(' ');
const normTxt=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const mobProfile=(r,cat)=>({name:r.name,cat,ico:r.ico,emo:r.emo,img:r.img,hpMax:r.hpMax,pp:r.pp,pa:r.pa,pt:r.pt,stats:{...r.stats},attacks:clone(r.attacks||[]),note:r.note||''});
const firstGlyph=v=>{ try{ return [...new Intl.Segmenter().segment(v)][0].segment; }catch(e){ return [...v][0]||''; } };
const mobBase=()=>({type:'mob',name:'',ico:'skull',emo:'💀',img:null,stats:{},hp:TYPES.mob.hp,hpMax:TYPES.mob.hp,pp:0,pa:1,pt:0,attacks:[],note:''});
/* formulaire MOB, affiché dans le volet Jetons ; o={edit, top, onBack, onChange} ; renvoie la fonction de lecture */
function mobForm(box,t,o){
  const T=TYPES.mob, edit=o.edit;
  STATS.forEach(s=>{ if(t.stats[s]==null) t.stats[s]=T.stat; }); if(t.ico!=='emoji') t.ico='skull';
  const mode=()=>t.img?'img':t.ico==='emoji'?'emoji':'logo';
  const V=[['hp','❤️','PV',t.hpMax],['pp','💙','PP',t.pp],['pa','🦶🏻','PA',t.pa],['pt','🌀','PT',t.pt]];
  const back=()=>{ document.onpaste=null; box.ondragover=box.ondrop=null; o.onBack&&o.onBack(); };
  box.innerHTML=(`<div class="mform">${o.top||''}
    <div class="who"><button class="portrait" type="button" id="m-face" title="Importer une image (ou coller / déposer une image dans ce volet)"></button>
      <div style="display:flex;flex-direction:column;gap:10px;min-width:0">
        <div class="field"><label class="cap" for="e-name">Nom</label><input id="e-name" class="line-in name-in" placeholder="Sans nom" value="${esc(t.name)}" autocomplete="off"></div>
        ${o.look?`<div class="mopts"><button type="button" class="mopt" data-m="logo">${IB('skull',1.8)}<span>Logo MOB</span></button><button type="button" class="mopt" data-m="emoji"><span class="me" id="m-emo"></span><span>Émoji</span></button><button type="button" class="mopt" data-m="img">${IB('upload',1.8)}<span>Image</span></button></div>`:''}
      </div></div>
    ${o.look?`<div class="emogrid" id="m-emos" hidden>${EMOJIS.map(e=>`<button type="button" data-e="${e}">${e}</button>`).join('')}<input class="line-in" id="m-emoin" maxlength="12" placeholder="Autre…" aria-label="Autre émoji"></div>`:''}
    ${typeof MAP_OFF!=='undefined'&&MAP_OFF?'':`<div class="subttl">Taille du jeton</div><div class="bgscale"><input type="range" id="m-s" min="0.5" max="5" step="0.1" value="${t.s||1}" aria-label="Taille du jeton"><b id="m-sv" style="min-width:40px">${fmtMm(t.s||1)}</b></div>`}
    <div class="subttl">Vitalité</div>
    <div class="sgrid vit${edit?' five':''}">${V.map(([k,e,l,v])=>`<label class="sin"><div class="cir"><i class="vb">${e}</i><input inputmode="numeric" maxlength="3" id="m-${k}" value="${v??0}"></div><span>${l}</span></label>`).join('')}${edit?`<label class="sin"><div class="cir"><i class="vb">❤️</i><input inputmode="numeric" maxlength="3" id="m-hpc" value="${t.hp}"></div><span>PV ACTUELS</span></label>`:''}</div>
    <div class="subttl">Caractéristiques</div>
    ${statsBlock(t)}
    <div class="subttl sadd">Attaques<button class="ib" type="button" id="e-addatk" title="Ajouter une attaque" aria-label="Ajouter une attaque">${IB('plus')}</button></div><div class="arows" id="e-atks">${(t.attacks||[]).map(atkRow).join('')}</div>
    <div class="subttl">Notes & remarques</div><textarea class="cnote" id="e-note" placeholder="Capacités, résistances, faiblesses, butin…" aria-label="Notes et remarques">${esc(t.note||'')}</textarea>
    ${edit?`<div class="actions"><button class="btn ghost" type="button" id="m-cancel">Annuler</button><button class="btn" type="button" id="e-ok" style="background:${T.col};border-color:${T.col}">Valider</button><button class="btn ghost" type="button" id="m-save" title="Enregistrer ce MOB dans le bestiaire">${IB('book')}Enregistrer</button></div>`
      :`<div class="actions jstamp"><button class="btn ghost" type="button" id="m-save" title="Enregistrer ce MOB dans le bestiaire">${IB('book')}Enregistrer au bestiaire</button></div>`}</div>`);
  if($('m-cancel')) $('m-cancel').onclick=back;
  const face=()=>{ $('m-face').innerHTML=faceHTML({...t,name:$('e-name').value||t.name}); if(!o.look) return; $('m-emo').textContent=t.emo||'💀'; document.querySelectorAll('.mopt').forEach(b=>b.classList.toggle('on',b.dataset.m===mode())); };
  const setImg=img=>{ t.img=img; face(); };
  const upl=()=>{ imgTarget=setImg; $('file-img').click(); };
  if(o.look) document.querySelectorAll('.mopt').forEach(b=>b.onclick=()=>{ const m=b.dataset.m; if(m==='img'){ upl(); return; }
    t.img=null; t.ico=m==='emoji'?'emoji':'skull'; $('m-emos').hidden=m!=='emoji'||!$('m-emos').hidden; face(); });
  if(o.look){ $('m-emos').querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{ t.emo=b.dataset.e; t.ico='emoji'; t.img=null; $('m-emos').hidden=true; face(); });
  $('m-emoin').oninput=e=>{ const v=e.target.value.trim(); if(v){ t.emo=firstGlyph(v); t.ico='emoji'; t.img=null; face(); } };
  $('m-face').onclick=upl; }
  $('e-name').oninput=face; face();
  if(!o.edit&&typeof jetStampAt==='function') dragOut($('m-face'),()=>faceHTML({...t,type:'mob'}),(x,y)=>jetStampAt(x,y),()=>{});   /* la pastille de la fiche se glisse sur le plateau (ou à la table) */
  /* une image copiée (clic droit › Copier l'image) se colle ici ; un fichier image se dépose ici */
  const body=box;
  body.ondragover=e=>{ if($('m-face')) e.preventDefault(); };
  body.ondrop=e=>{ if(!$('m-face')) return; const f=[...(e.dataTransfer.files||[])].find(isImgFile); if(f){ e.preventDefault(); readImage(f,128,setImg); } };
  document.onpaste=e=>{ if(!$('m-face')||!P.classList.contains('open')) return; const f=[...((e.clipboardData&&e.clipboardData.files)||[])].find(x=>/^image\//.test(x.type)); if(f){ e.preventDefault(); readImage(f,128,img=>{ setImg(img); toast('Image collée'); }); } };
  const num=(id,d)=>{ const v=parseInt($(id).value); return Number.isFinite(v)?v:d; };
  const read=()=>{ t.name=$('e-name').value.trim(); t.hpMax=Math.max(1,num('m-hp',1)); t.hp=$('m-hpc')?clamp(num('m-hpc',t.hpMax),-1,t.hpMax):t.hpMax;
    t.pp=Math.max(0,num('m-pp',0)); t.pa=num('m-pa',0); t.pt=num('m-pt',0);
    document.querySelectorAll('[data-stat]').forEach(i=>t.stats[i.dataset.stat]=Math.max(0,parseInt(i.value)||0));
    t.attacks=[...document.querySelectorAll('#e-atks .arow')].map(r=>({name:r.querySelector('[data-an]').value.trim(),stat:r.querySelector('[data-as]').value,bonus:parseInt(r.querySelector('[data-ab]').value)||0}));
    if($('m-s')){ t.s=+$('m-s').value; $('m-sv').textContent=fmtMm(t.s); } t.note=$('e-note').value; return t; };
  const bindAtk=()=>document.querySelectorAll('#e-atks [data-arm]').forEach(b=>b.onclick=()=>b.closest('.arow').remove());
  $('e-addatk').onclick=()=>{ $('e-atks').insertAdjacentHTML('beforeend',atkRow({stat:'FOR'})); bindAtk(); $('e-atks').lastElementChild.querySelector('input').focus(); }; bindAtk();
  $('m-save').onclick=()=>{ const r=read(); if(!r.name){ toast('Donnez un nom au MOB',true); $('e-name').focus(); return; }
    const i=S.bestiary.findIndex(m=>m.name.toLowerCase()===r.name.toLowerCase()), prof=mobProfile(r,i>=0?S.bestiary[i].cat:undefined);
    if(i>=0) S.bestiary[i]=prof; else S.bestiary.push(prof); S.bestiary.sort((a,b)=>a.name.localeCompare(b.name,'fr')); markDirty(); toast(`« ${r.name} » enregistré au bestiaire`); };
  if($('e-ok')) $('e-ok').onclick=()=>{ const r=read(); Object.assign(edit,r); tokenEl(edit); renderTracker(); if(cardId===edit.id) renderCard(); markDirty(); sync(); back(); };
  box.oninput=()=>{ read(); o.onChange&&o.onChange(); }; box.onclick=e=>{ if(e.target.closest('button')) setTimeout(()=>{ if($('e-name')){ read(); o.onChange&&o.onChange(); } }); };
  return read;
}
function mobDialog(edit,preset){ openJet(edit?{view:'config',edit}:preset?{secBoard:false,secBest:true,secCreate:false,secProp:false,cfg:Object.assign(mobBase(),clone(preset),{type:'mob'},preset.hpMax!=null?{hp:preset.hpMax}:{})}:{secBoard:false,secCreate:true,secBest:false,secProp:false}); }
const bookTodo=()=>BOOK_BEST.filter(b=>{ const m=S.bestiary.find(x=>x.name.toLowerCase()===b.name.toLowerCase()); return !m||(m.cat&&m.pp==null); }).length;
function bestiaryDialog(edit){
  importBook(); const todo=bookTodo();
  openDialog(`<div class="mobhead"><h3>Bestiaire</h3><button class="btn ghost" type="button" id="b-back">${IB('left')}Retour</button></div>
    <div class="bsearch"><input class="line-in" id="b-q" placeholder="Rechercher un MOB…" autocomplete="off">${todo?`<button class="mini" type="button" id="b-imp" title="Ajouter les créatures du livre Aldebaran">${IB('book')}Importer le livre (${todo})</button>`:''}</div>
    <div class="blist" id="b-list"></div>`,TYPES.mob.col);
  const row=x=>{ const m=x.m; return `<div class="brow" data-i="${x.i}" title="Invoquer ${esc(m.name)}"><span class="bface">${faceHTML({...m,type:'mob'},'sm')}</span><b>${esc(m.name)}</b><span class="bv">${m.hpMax}</span><span class="bv">${m.pp||0}</span><span class="bss">${STATS.map(s=>`<i style="--sc:${STAT_INFO[s].col}" title="${s}">${m.stats&&m.stats[s]!=null?m.stats[s]:0}</i>`).join('')}</span>${m.cat?'<span class="nodel"></span>':`<button class="ib del" type="button" data-del="${x.i}" title="Retirer du bestiaire">${IB('bin')}</button>`}</div>`; };
  const draw=()=>{ const q=normTxt($('b-q').value), L=S.bestiary.map((m,i)=>({m,i})).filter(x=>!q||normTxt(x.m.name).includes(q));
    const cats=[...BEST_CATS,...new Set(L.map(x=>x.m.cat).filter(c=>c&&!BEST_CATS.includes(c)))], mine=L.filter(x=>!x.m.cat);
    let h=mine.length?bgrp('best','perso','MOBs perso',mine.length,mine.map(row).join(''),q):'';
    cats.forEach(c=>{ const g=L.filter(x=>x.m.cat===c); if(g.length) h+=bgrp('best',c,c,g.length,g.map(row).join(''),q); });
    const head=`<div class="bhead"><span></span><span></span><span class="bv" title="Points de vie">❤️</span><span class="bv" title="Points de protection (armure)">💙</span><span class="bss">${STATS.map(s=>`<i style="--sc:${STAT_INFO[s].col}" title="${STAT_INFO[s].name}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${STAT_INFO[s].ico}</svg></i>`).join('')}</span><span></span></div>`;
    $('b-list').innerHTML=h?head+h:`<p class="meta" style="text-align:left;padding:10px 4px">${S.bestiary.length?'Aucun MOB ne correspond.':'Le bestiaire est vide : importez les créatures du livre, ou enregistrez vos propres MOBs depuis « Nouveau MOB ».'}</p>`;
    { const bh=$('b-list').querySelector('.bhead'); if(bh) $('b-list').style.setProperty('--bh',bh.offsetHeight+'px'); }
    $('b-list').querySelectorAll('.brow').forEach(r=>r.onclick=e=>{ const d=e.target.closest('[data-del]');
      if(d){ e.stopPropagation(); const m=S.bestiary[+d.dataset.del]; S.bestiary.splice(+d.dataset.del,1); markDirty(); toast(`« ${m.name} » retiré du bestiaire`); draw(); return; }
      mobDialog(edit,S.bestiary[+r.dataset.i]); }); };
  $('b-q').oninput=draw; $('b-back').onclick=()=>mobDialog(edit);
  if($('b-imp')) $('b-imp').onclick=()=>{ const n=importBook(); toast(n?`Bestiaire du livre : ${n} créature${n>1?'s':''} ajoutée${n>1?'s':''} ou mise${n>1?'s':''} à jour`:'Le bestiaire du livre est déjà complet'); bestiaryDialog(edit); };
  draw(); setTimeout(()=>{ const q=$('b-q'); if(q&&matchMedia('(pointer:fine)').matches) q.focus(); },50);
}

/* =========================================================
   DESSIN DE CARTE — moteur repris de l'Éditeur de Donjon (DongeonMapper)
   Les objets sont en coordonnées du plateau ; S.drawings les contient.
   ========================================================= */
const MAP=(function(){
  var SVG_STAMPS = {
    /* Conventions : lumière venant du haut-gauche → faces droites / toits côté droit en « shade ».
       Couches : fill (parchemin) · shade (parchemin ombré) · ink (encre) · fine:true (trait fin) · stroke:false */
    maison: {
      title:'Maison', cat:'Bâtiments',
      layers:[
        { d:'M15.4 6.2V2.8h2.4v5.2', fill:true },                                                     // cheminée
        { d:'M16.6 2.8v4.4', fine:true },
        { d:'M4.6 11.4h14.8v9.1H4.6z', fill:true },                                                   // murs
        { d:'M16 11.4h3.4v9.1H16z', shade:true, stroke:false },                                       // mur à l'ombre
        { d:'M4.6 11.4h14.8v9.1H4.6z' },
        { d:'M4.6 14.2h3.2 M16.2 14.2h3.2 M4.6 17.3h4 M15.6 17.3h3.8', fine:true },                   // colombages
        { d:'M2.4 12L7 4.6h10L21.6 12z', fill:true },                                                 // toit
        { d:'M12 4.6h5L21.6 12H12z', shade:true, stroke:false },                                      // pan à l'ombre
        { d:'M2.4 12L7 4.6h10L21.6 12z' },
        { d:'M4.3 9h15.4 M5.8 6.8h12.4 M8 4.6l-1.6 2.2 M11 4.6l-.8 2.2 M14 4.6l.6 2.2 M7.4 6.8l-1.3 2.2 M11 6.8l-.4 2.2 M14.6 6.8l.7 2.2 M18 6.8l1.3 2.2 M6 9l-1.6 3 M9.6 9l-.8 3 M13.2 9l.2 3 M17 9l1 3', fine:true }, // tuiles
        { d:'M10.4 20.5v-4.3a1.6 1.6 0 0 1 3.2 0v4.3z', shade:true },                                 // porte
        { d:'M12 14.8v5.7 M13 18.3h0', fine:true },
        { d:'M6.2 13.4h2.6v2.6H6.2z M15.2 13.4h2.6v2.6h-2.6z', ink:true },                            // fenêtres
        { d:'M7.5 13.4v2.6 M6.2 14.7h2.6 M16.5 13.4v2.6 M15.2 14.7h2.6', fine:true, light:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.4 20.5l.4-1 .4 1 M21 20.5l.4-1.1.4 1.1 M3.4 20.5l.3-.8', fine:true }                   // touffes
      ]
    },
    immeuble: {
      title:'Immeuble', cat:'Moderne',
      layers:[
        { d:'M12.6 4.8V2.6h2.4v2.2', fill:true },                                                  // local technique
        { d:'M4.4 6.2V4.8h12.2v1.4z', fill:true },
        { d:'M5 6.2h11v14.3H5z', fill:true },
        { d:'M13.4 6.2H16v14.3h-2.6z', shade:true, stroke:false },
        { d:'M5 6.2h11v14.3H5z' },
        { d:'M6.2 7.6h1.5v1.6h-1.5z M8.9 7.6h1.5v1.6h-1.5z M11.6 7.6h1.5v1.6h-1.5z M6.2 10.4h1.5v1.6h-1.5z M8.9 10.4h1.5v1.6h-1.5z M11.6 10.4h1.5v1.6h-1.5z M6.2 13.2h1.5v1.6h-1.5z M8.9 13.2h1.5v1.6h-1.5z M11.6 13.2h1.5v1.6h-1.5z M6.2 16h1.5v1.6h-1.5z M8.9 16h1.5v1.6h-1.5z M11.6 16h1.5v1.6h-1.5z', ink:true },
        { d:'M9.2 20.5v-2.8h2.6v2.8z', shade:true },
        { d:'M16 11.8h3.8v8.7H16z', fill:true },
        { d:'M18.2 11.8h1.6v8.7h-1.6z', shade:true, stroke:false },
        { d:'M16 11.8h3.8v8.7H16z' },
        { d:'M16.9 13.4h0.9v1.4h-0.9z M18.5 13.4h0.9v1.4h-0.9z M16.9 16.2h0.9v1.4h-0.9z M18.5 16.2h0.9v1.4h-0.9z', ink:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    gratte_ciel: {
      title:'Gratte-ciel', cat:'Moderne',
      layers:[
        { d:'M12 3V.9', fine:true },
        { d:'M10 4.8V3h4v1.8', fill:true },
        { d:'M8.6 4.8h6.8v15.7H8.6z', fill:true },
        { d:'M12.9 4.8h2.5v15.7h-2.5z', shade:true, stroke:false },
        { d:'M8.6 4.8h6.8v15.7H8.6z' },
        { d:'M8.6 6.6h6.8 M8.6 8.4h6.8 M8.6 10.2h6.8 M8.6 12h6.8 M8.6 13.8h6.8 M8.6 15.6h6.8 M8.6 17.4h6.8 M10.8 4.8v13.6 M12.9 4.8v13.6', fine:true },
        { d:'M11 20.5v-2h2v2z', ink:true },
        { d:'M3.6 11h5v9.5h-5z', fill:true },
        { d:'M3.6 11h5v9.5h-5z' },
        { d:'M4.4 12.4h1.1v1.3h-1.1z M6.3 12.4h1.1v1.3h-1.1z M4.4 14.8h1.1v1.3h-1.1z M6.3 14.8h1.1v1.3h-1.1z M4.4 17.2h1.1v1.3h-1.1z M6.3 17.2h1.1v1.3h-1.1z', ink:true },
        { d:'M15.4 13.6h4.6v6.9h-4.6z', fill:true },
        { d:'M18.2 13.6h1.8v6.9h-1.8z', shade:true, stroke:false },
        { d:'M15.4 13.6h4.6v6.9h-4.6z' },
        { d:'M16.2 15.2h1.4v1.2h-1.4z M16.2 17.6h1.4v1.2h-1.4z', ink:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    usine: {
      title:'Usine', cat:'Moderne',
      layers:[
        { d:'M18.9 3.6m-1.3 0a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0 M20.6 2.1m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M21.9 6.9m-.9 0a.9 .9 0 1 0 1.8 0a.9 .9 0 1 0 -1.8 0', fill:true, fine:true },
        { d:'M18 20.5V5.2h1.8v15.3', fill:true },
        { d:'M19 5.2h.8v15.3H19z', shade:true, stroke:false },
        { d:'M18 20.5V5.2h1.8v15.3 M18 7h1.8 M18 8.4h1.8', fine:false },
        { d:'M20.4 20.5V8.4h1.4v12.1', fill:true },
        { d:'M2.8 12l3.4-3.3V12l3.4-3.3V12l3.4-3.3V12l3.4-3.3V12z', fill:true },
        { d:'M6.2 8.7V12 M9.6 8.7V12 M13 8.7V12 M16.4 8.7V12', bold:true },
        { d:'M2.8 12h14.6v8.5H2.8z', fill:true },
        { d:'M14.2 12h3.2v8.5h-3.2z', shade:true, stroke:false },
        { d:'M2.8 12l3.4-3.3V12l3.4-3.3V12l3.4-3.3V12l3.4-3.3V12 M2.8 12h14.6v8.5H2.8z' },
        { d:'M4 14h1.8v1.6h-1.8z M6.8 14h1.8v1.6h-1.8z M9.6 14h1.8v1.6h-1.8z M12.4 14h1.8v1.6h-1.8z', ink:true },
        { d:'M8.4 20.5v-3.4h4v3.4z', shade:true },
        { d:'M8.4 18.2h4 M8.4 19.3h4', fine:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    centrale: {
      title:'Centrale', cat:'Moderne',
      layers:[
        { d:'M5.4 5.6m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0 M8.2 4.6m-1.8 0a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0 M10.6 6.2m-1.2 0a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0', fill:true, fine:true },
        { d:'M3.4 20.5c1.3-3.6 1.3-7.4.4-11.2h8c-.9 3.8-.9 7.6.4 11.2z', fill:true },
        { d:'M9.4 9.3h2.4c-.9 3.8-.9 7.6.4 11.2H9.8c-.9-3.7-.9-7.5-.4-11.2z', shade:true, stroke:false },
        { d:'M3.4 20.5c1.3-3.6 1.3-7.4.4-11.2h8c-.9 3.8-.9 7.6.4 11.2z' },
        { d:'M3.8 9.3a4 1 0 0 0 8 0', fine:true },
        { d:'M4.6 13.4h6.4', fine:true },
        { d:'M17.6 13V4.6h1.6V13', fill:true },
        { d:'M17.6 6.4h1.6 M17.6 8h1.6', fine:true },
        { d:'M13.4 13h8v7.5h-8z', fill:true },
        { d:'M19 13h2.4v7.5H19z', shade:true, stroke:false },
        { d:'M13.4 13h8v7.5h-8z' },
        { d:'M14.4 14.6h1.6v1.4h-1.4z M17 14.6h1.6v1.4H17z M14.4 17.4h1.6v1.4h-1.6z', ink:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    entrepot: {
      title:'Entrepôt', cat:'Moderne',
      layers:[
        { d:'M2.6 11.2c3.2-4 15.6-4 18.8 0z', fill:true },
        { d:'M12 8.2c4 0 7.6 1 9.4 3H12z', shade:true, stroke:false },
        { d:'M2.6 11.2c3.2-4 15.6-4 18.8 0z' },
        { d:'M7 8.8l.6 2.4 M12 8.2v3 M17 8.8l-.6 2.4', fine:true },
        { d:'M2.6 11.2h18.8v9.3H2.6z', fill:true },
        { d:'M17 11.2h4.4v9.3H17z', shade:true, stroke:false },
        { d:'M2.6 11.2h18.8v9.3H2.6z' },
        { d:'M4.6 20.5v-6.2h5.2v6.2z M14.2 20.5v-6.2h5.2v6.2z', fill:true },
        { d:'M4.6 15.6h5.2 M4.6 16.9h5.2 M4.6 18.2h5.2 M4.6 19.4h5.2 M14.2 15.6h5.2 M14.2 16.9h5.2 M14.2 18.2h5.2 M14.2 19.4h5.2', fine:true },
        { d:'M11 12.6h2v1.4h-2z', ink:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    reservoirs: {
      title:'Réservoirs', cat:'Moderne',
      layers:[
        { d:'M3 8.4v11a4.2 1.1 0 0 0 8.4 0v-11', fill:true },
        { d:'M8.6 8.4h2.8v11c0 .4-1.2.9-2.8 1z', shade:true, stroke:false },
        { d:'M3 8.4v11a4.2 1.1 0 0 0 8.4 0v-11' },
        { d:'M3 8.4a4.2 1.1 0 0 0 8.4 0a4.2 1.1 0 0 0 -8.4 0z', fill:true },
        { d:'M4.6 9.8v10 M5.6 9.8v10 M4.6 11.6h1 M4.6 13.4h1 M4.6 15.2h1 M4.6 17h1 M4.6 18.8h1 M3 13.8a4.2 1 0 0 0 8.4 0', fine:true },
        { d:'M13.2 12v7.6a3.6 1 0 0 0 7.2 0V12', fill:true },
        { d:'M18.2 12h2.2v7.6c0 .4-1 .8-2.2.9z', shade:true, stroke:false },
        { d:'M13.2 12v7.6a3.6 1 0 0 0 7.2 0V12' },
        { d:'M13.2 12a3.6 1 0 0 0 7.2 0a3.6 1 0 0 0 -7.2 0z', fill:true },
        { d:'M11.4 16.4h1.8 M11.4 17.4h1.8 M16.8 10.4V8.6h-5.4', fine:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    pylone: {
      title:'Pylône', cat:'Moderne',
      layers:[
        { d:'M7.6 20.5L11 3.2h2l3.4 17.3' },
        { d:'M5.4 7.2h13.2 M6.6 11h10.8', bold:true },
        { d:'M11 3.2l2 4 M13 3.2l-2 4 M10.3 7.2l3.4 3.8 M13.7 7.2l-3.4 3.8 M9.6 11l5 4.6 M14.4 11l-5 4.6 M8.7 15.6l6.8 4.9 M15.3 15.6l-6.8 4.9', fine:true },
        { d:'M5.1 7.2h.6v1.6h-.6z M18.3 7.2h.6v1.6h-.6z M6.3 11h.6v1.6h-.6z M17.1 11h.6v1.6h-.6z', ink:true },
        { d:'M5.4 8.8c-1.6 1.2-2.8 1.4-4.2 1.2 M18.6 8.8c1.6 1.2 2.8 1.4 4.2 1.2 M6.6 12.6c-2 1.2-3.6 1.4-5.4 1.2 M17.4 12.6c2 1.2 3.6 1.4 5.4 1.2', fine:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    chateau: {
      title:'Château fort', cat:'Bâtiments',
      layers:[
        { d:'M8.6 14V4.6h1.3v1.2h1V4.6h1.3v1.2h1V4.6h1.3v1.2h1V4.6h1.1V14z', fill:true },             // donjon (arrière)
        { d:'M13.2 4.6h2.2V14h-2.2z', shade:true, stroke:false },
        { d:'M8.6 14V4.6h1.3v1.2h1V4.6h1.3v1.2h1V4.6h1.3v1.2h1V4.6h1.1V14' },
        { d:'M11.3 8.6a.7.7 0 0 1 1.4 0v1.6h-1.4z', ink:true },
        { d:'M12 4.6V1.4 M12 1.4l2.6.8L12 3', fine:false },                                          // bannière
        { d:'M5.4 20.5V11.8h1.4v1.3h1.2v-1.3h1.4v1.3h1.2v-1.3H12v1.3h1.2v-1.3h1.4v1.3h1.2v-1.3h1.4v1.3h1.2v-1.3h1.4v8.7z', fill:true }, // courtine crénelée
        { d:'M5.6 15.6h3.2 M10 15.6h4 M15.4 15.6h3.2 M5.6 18h2 M8.8 18h1.4 M15 18h3.6', fine:true },  // assises de pierre
        { d:'M9.8 20.5v-3.4a2.2 2.2 0 0 1 4.4 0v3.4z', ink:true },                                    // porte
        { d:'M2 20.5V9.4h4.4v11.1z', fill:true },                                                     // tour gauche (éclairée)
        { d:'M17.6 20.5V9.4H22v11.1z', shade:true },                                                  // tour droite (ombre)
        { d:'M2 12.6h4.4 M2 15.8h4.4 M17.6 12.6H22 M17.6 15.8H22 M3.6 9.4v3.2 M4.8 12.6v3.2 M19.2 9.4v3.2 M20.4 12.6v3.2', fine:true },
        { d:'M3.8 17.2h.8v2h-.8z M19.4 17.2h.8v2h-.8z', ink:true },                                   // meurtrières
        { d:'M1.2 9.6L4.2 3l3 6.6z', fill:true },                                                     // toits coniques
        { d:'M4.2 3l3 6.6H4.2z', shade:true, stroke:false },
        { d:'M1.2 9.6L4.2 3l3 6.6z' },
        { d:'M16.8 9.6L19.8 3l3 6.6z', shade:true },
        { d:'M4.2 3V1.6 M19.8 3V1.6', fine:true },
        { d:'M1 20.5h22' }
      ]
    },
    tour: {
      title:'Tour', cat:'Bâtiments',
      layers:[
        { d:'M8 20.5V9.2h8v11.3z', fill:true, stroke:false },                                         // fût
        { d:'M13.4 9.2H16v11.3h-2.6z', shade:true, stroke:false },                                    // côté ombre
        { d:'M8 20.5V9.2h8v11.3' },
        { d:'M8 11.8h8 M8 14.6h8 M8 17.4h8 M10.2 9.2v2.6 M13.4 11.8v2.8 M10.8 14.6v2.8 M14 17.4v3.1', fine:true }, // pierres
        { d:'M11.3 12.6a.7.7 0 0 1 1.4 0v1.8h-1.4z', ink:true },                                      // fenêtre
        { d:'M10.6 20.5v-2.6a1.4 1.4 0 0 1 2.8 0v2.6z', ink:true },                                   // porte
        { d:'M6.4 9.6L12 1.8l5.6 7.8c-3.6 1-7.6 1-11.2 0z', fill:true, stroke:false },                // toit conique
        { d:'M12 1.8l5.6 7.8c-1.8.5-3.7.8-5.6.8z', shade:true, stroke:false },
        { d:'M6.4 9.6L12 1.8l5.6 7.8c-3.6 1-7.6 1-11.2 0z' },
        { d:'M12 1.8L9.2 9.9 M12 1.8l2.8 8.1 M12 1.8v8.6', fine:true },                               // arêtes du toit
        { d:'M12 1.8V.5 M12 .5l1.8.6-1.8.6', fine:true },                                             // fanion
        { d:'M4 20.5h16' },
        { d:'M5 20.5l.4-1 .4 1 M18.6 20.5l.4-1 .4 1', fine:true }
      ]
    },
    grotte: {
      title:'Grotte', cat:'Nature',
      layers:[
        { d:'M1.8 19.5L3.6 15l1.6-.6L6.4 11l2-1.2L9.6 7l2.4-.8 1.4 1.4 2-.4 1.8 2.6 1.4.4 1.6 3.4 1.2 1.2 1.4 4.7z', fill:true }, // massif rocheux escarpé
        { d:'M7.2 19.5c.2-3.5 1.7-6.3 4-6.7 2.6-.4 4.7 2.4 5.1 6.7z', ink:true },                                // bouche sombre, décentrée
        { d:'M9.4 14.4l.7 2 .8-2.7z M12.4 13.2l.6 1.7.7-1.6z', fill:true, stroke:false },                        // stalactites (roche sur le noir)
        { d:'M4.8 15.6l2.2.4 M10.2 9.4l2.4.3 M15.6 10.8l1.6 1.2 M18.2 15l1.4.3 M13.4 8.6l-.6 1.2' },             // strates / fissures
        { d:'M17.4 19.5c.1-1.4.9-2.2 2-2.2s1.9.8 2 2.2z', fill:true },                                           // rocher éboulé
        { d:'M1 19.5h22' }                                                                                         // sol
      ]
    },
    rochers: {
      title:'Rochers', cat:'Nature',
      layers:[
        { d:'M2.2 20l1-4.4 2.8-3.2 4-1 3 1.8 1.2 3.6-.4 3.2z', fill:true, stroke:false },                 // gros bloc
        { d:'M9.4 14.4l3.6-1.2 1.2 3.6-.4 3.2H10z', shade:true, stroke:false },                           // face à l'ombre
        { d:'M2.2 20l1-4.4 2.8-3.2 4-1 3 1.8 1.2 3.6-.4 3.2' },
        { d:'M6 12.4l3.4 2 3.6-1.2 M9.4 14.4L10 20', fine:true },                                         // arêtes
        { d:'M11.2 15.8l1.4 1.3 M11 18l1.8 1.5 M5.2 16.4l1.2.9', fine:true },                              // hachures / fissure
        { d:'M14.6 20l.6-3 2.2-2.2 2.8-.2 1.8 2 .4 3.4z', fill:true, stroke:false },                      // bloc moyen
        { d:'M19 17.2l3-.6.4 3.4h-2.8z', shade:true, stroke:false },
        { d:'M14.6 20l.6-3 2.2-2.2 2.8-.2 1.8 2 .4 3.4' },
        { d:'M17.4 14.8l1.6 2.4 3-.6 M19 17.2l.6 2.8', fine:true },
        { d:'M20.4 18.2l1 1.1', fine:true },
        { d:'M12.6 20l.5-1.2 1.1-.2.6 1.4z', fill:true },                                                  // caillou
        { d:'M1 20h22' }
      ]
    },
    rocher: {
      title:'Rocher', cat:'Nature',
      layers:[
        { d:'M3 20.2l1.2-5.4 3.2-4.4L12 8l4.6.6 3.2 3 1.4 4.4-.6 4.2z', fill:true, stroke:false },        // silhouette (éclairée)
        { d:'M16.4 20.2l-1-7.2 4.4-1.4 1.4 4.4-.6 4.2z', shade:true, stroke:false },                       // face droite à l'ombre
        { d:'M9.2 20.2l.8-7.6 5.4.4 1 7.2z', fill:true, stroke:false },                                    // face avant
        { d:'M3 20.2l1.2-5.4 3.2-4.4L12 8l4.6.6 3.2 3 1.4 4.4-.6 4.2' },                                    // contour
        { d:'M7.4 10.4l2.6 2.2 5.4.4 4.4-1.4 M10 12.6l-.8 7.6 M15.4 13l1 7.2', fine:true },                // arêtes des facettes
        { d:'M17.4 14.4l1.4 1.3 M17.3 16.6l2.6 2.2 M17.6 18.8l1.4 1.2 M19.2 13.1l1.3 1.7', fine:true },    // hachures d'ombre
        { d:'M12.2 14.6l.8 1.8-.6 1.6.5 1.2 M5.4 16.4l1.4.5 M12.6 9.6l1.6.4', fine:true },                // fissures
        { d:'M20.8 20.2l.5-1.1 1.2-.3.7 1.4z M.9 20.2l.4-.9.9-.1.4 1z', fill:true },                      // cailloux
        { d:'M.6 20.2h22.8' }
      ]
    },
    buisson: {
      title:'Buisson', cat:'Nature',
      layers:[
        { d:'M2.8 16.6a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0z M6.2 13.2a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0z M11 13.4a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z M15 16.8a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0z M8.6 16.4a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0 -7.6 0z M6.4 16.6V20.2H18.4V16.6z', bold:true },                                        // contour de l'union des touffes (moitié recouverte)
        { d:'M2.8 16.6a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0z M6.2 13.2a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0z M11 13.4a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z M15 16.8a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0z M8.6 16.4a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0 -7.6 0z M6.4 16.6V20.2H18.4V16.6z', fill:true, stroke:false },                          // feuillage : masque les arcs internes
        { d:'M8.4 14.4c.8-.7 1.9-.9 2.8-.6 M12.9 15.8c.6-.9 1.7-1.4 2.7-1.2 M7.4 18.6c.5-.8 1.3-1.2 2.1-1.2', fine:true }, // creux entre touffes
        { d:'M9.4 10.6l.7.3 M13.4 10.8l.6.4 M5.4 15.2l.6.2 M11.4 17.8l.6.3 M14.4 18.8l.5.4', fine:true },      // feuilles (côté éclairé)
        { d:'M16.6 11.4l1.3 1.2 M17.4 13.4l1.6 1.5 M19.2 15.2l1.5 1.4 M18.6 17.4l1.8 1.6 M16.4 17.6l1.6 1.6 M16 15.4l1.2 1.2', fine:true }, // hachures d'ombre
        { d:'M1.2 20.2h21.6' },
        { d:'M2.4 20.2l.4-1 .4 1 M21.4 20.2l.4-.9.4.9', fine:true }
      ]
    },
    buissons: {
      title:'Buissons', cat:'Nature',
      layers:[
        { d:'M2.6 17.8a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0z M4.8 16.2a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z M8 18a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0z M5 17.8V20.4H10.2V17.8z M11.4 17a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0z M14.4 15.4a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0z M18.2 18a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0z M14.6 17V20.4H20.6V17z', bold:true },
        { d:'M2.6 17.8a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0z M4.8 16.2a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z M8 18a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0z M5 17.8V20.4H10.2V17.8z M11.4 17a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0z M14.4 15.4a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0z M18.2 18a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0z M14.6 17V20.4H20.6V17z', fill:true, stroke:false },
        { d:'M6.2 17.4c.5-.5 1.2-.7 1.8-.6 M15.6 17.8c.6-.6 1.5-.9 2.3-.8', fine:true },
        { d:'M7 13.8l.5.3 M16.8 12.8l.6.3 M3.8 16.8l.5.2 M13.4 15.2l.5.3', fine:true },
        { d:'M9.2 16.2l1 1 M10.4 18.2l.9.9 M19.4 13.6l1.2 1.1 M20.2 15.8l1.3 1.2 M21.4 17.6l.9.9 M18.6 17.8l1.2 1.1', fine:true },
        { d:'M1 20.4h22' },
        { d:'M12 20.4l.3-.9.3.9 M12.8 20.4l.3-.7.3.7', fine:true }
      ]
    },
    arbre_mort: {
      title:'Arbre mort', cat:'Nature',
      layers:[
        { d:'M9.2 8C8.2 6.4 6.6 5.4 4.6 5 M8.9 7.2L8.1 4.2 M14.4 6.6c1-1.4 2.4-2.2 4-2.4 M14.7 6.1l.5-3.1 M16.6 4.6l1.7-1.9 M11.3 12.6c-1.4-.7-2.9-.7-4.3-.1 M12.6 13.4c1.2-.9 2.6-1.1 4-.8' }, // branches
        { d:'M4.6 5l-1.7-.4 M4.6 5l-.6-1.5 M6.4 5.7l-1 1.2 M8.1 4.2l-.7-1.5 M8.1 4.2l.8-1.2 M18.4 4.2l1.6-.1 M18.4 4.2l.8 1.1 M15.2 3l-.5-1.4 M15.2 3l.9-1.1 M7 12.5l-1.3-.7 M7 12.5l-1 .9 M16.6 12.6l1.2-.8 M16.6 12.6l.8 1', fine:true }, // brindilles
        { d:'M9.2 20.4c1.2-2.2 1.6-5 1.2-8.2-.2-1.6-.8-3-1.6-4.2h1.6c.6 1 1 2 1.3 3.2.4-1.6 1.2-3.2 2.4-4.6l1.2.6c-1.2 1.6-1.9 3.4-2 5.4-.1 2.8.6 5.4 1.9 7.8z', fill:true, stroke:false }, // tronc fourchu
        { d:'M12.5 12c-.1 2.8.6 5.6 1.8 8.4h-1.9c-.5-2.6-.5-5.4.1-8.4z', shade:true, stroke:false },   // côté à l'ombre
        { d:'M9.2 20.4c1.2-2.2 1.6-5 1.2-8.2-.2-1.6-.8-3-1.6-4.2h1.6c.6 1 1 2 1.3 3.2.4-1.6 1.2-3.2 2.4-4.6l1.2.6c-1.2 1.6-1.9 3.4-2 5.4-.1 2.8.6 5.4 1.9 7.8' },
        { d:'M11.2 15.6a.45.65 0 1 0 .9 0a.45.65 0 1 0-.9 0z', ink:true },                            // nœud
        { d:'M11.2 13l.1 1.3 M12.1 17.4l.2 1.7 M10.6 18.2l-.2 1.4 M10.6 10.4l.3 1', fine:true },        // écorce
        { d:'M7.4 20.4c.8-.3 1.5-.8 2-1.6 M16.8 20.4c-.9-.3-1.6-.8-2-1.6', fine:true },                // racines
        { d:'M2 20.4h20' },
        { d:'M4 20.4l.3-.9.3.9 M19.4 20.4l.3-.8.3.8', fine:true }
      ]
    },
    tombe: {
      title:'Tombe', cat:'Architecture',
      layers:[
        { d:'M8 18.8V8.6a4 4 0 0 1 8 0v10.2z', fill:true, stroke:false },                           // stèle
        { d:'M14 5.1A4 4 0 0 1 16 8.6v10.2h-2z', shade:true, stroke:false },                         // côté à l'ombre
        { d:'M8 18.8V8.6a4 4 0 0 1 8 0v10.2' },
        { d:'M12 8.6v5 M10.2 10.3h3.6', fine:false },                                                 // croix gravée
        { d:'M10.3 15.6h3.4 M10.8 16.9h2.4 M9.1 11.6l.8.9-.4 1.2', fine:true },                       // épitaphe, fêlure
        { d:'M4.6 20.4c1.8-2.2 4.6-3 7.4-3s5.6.8 7.4 3z', fill:true },                                // tertre
        { d:'M8.2 19.4l.9-.3 M11.6 18.6l.8.2 M15 19.2l.8.3 M6.8 20l.6-.4', fine:true },               // mottes
        { d:'M1.6 20.4h20.8' },
        { d:'M3 20.4l.3-.9.3.9 M20.4 20.4l.3-.8.3.8', fine:true }
      ]
    },
    colonne: {
      title:'Colonne grecque', cat:'Architecture',
      layers:[
        { d:'M8.4 7.6h7.2V18H8.4z', fill:true },                                                                   // fût
        { d:'M10.8 9v7.6 M13.2 9v7.6' },                                                                           // cannelures
        { d:'M7 18h10v1.5H7z', fill:true },                                                                        // base
        { d:'M5.5 19.5h13V21h-13z', fill:true },                                                                   // socle
        { d:'M7.2 5.2h9.6c0 1.6-.9 2.4-2 2.4H9.2c-1.1 0-2-.8-2-2.4z', fill:true },                                 // échine
        { d:'M6 6.6a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0z M15.6 6.6a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0z', fill:true }, // volutes
        { d:'M5.5 3.6h13v1.6h-13z', fill:true }                                                                    // abaque
      ]
    },
    colonne_brisee: {
      title:'Colonne brisée', cat:'Architecture',
      layers:[
        { d:'M5.4 18V10.2l1.6-1.4 1.2 1.6 1.7-2 1.3 1.4 1.4-.6V18z', fill:true },                                  // fût brisé
        { d:'M7.8 11.6v5 M10.2 11.2v5.4' },                                                                        // cannelures
        { d:'M4 18h10v1.5H4z', fill:true },                                                                        // base
        { d:'M2.5 19.5h13V21h-13z', fill:true },                                                                   // socle
        { d:'M16.6 18.2h4.6a1.4 1.4 0 0 1 0 2.8h-4.6z', fill:true },                                              // tambour tombé
        { d:'M16.6 18.2a1 1.4 0 1 0 0 2.8a1 1.4 0 1 0 0-2.8z', fill:true },                                       // sa face
        { d:'M17.6 15.6l.6.5 M20.6 16l.5-.6' }                                                                     // éclats
      ]
    },
    eglise: {
      title:'Église', cat:'Bâtiments',
      layers:[
        { d:'M3.4 12.6h10v7.9h-10z', fill:true },
        { d:'M3.4 12.6h10v7.9h-10z' },
        { d:'M2.4 13L5.8 8.4h8.6L13.6 13z', fill:true },
        { d:'M9.5 8.4h4.9L13.6 13H9.5z', shade:true, stroke:false },
        { d:'M2.4 13L5.8 8.4h8.6L13.6 13z' },
        { d:'M13.4 8.8h5.2v11.7h-5.2z', fill:true },
        { d:'M16.6 8.8h2v11.7h-2z', shade:true, stroke:false },
        { d:'M13.4 8.8h5.2v11.7h-5.2z' },
        { d:'M12.8 9L16 4.4 19.2 9z', fill:true },
        { d:'M16 4.4L19.2 9H16z', shade:true, stroke:false },
        { d:'M12.8 9L16 4.4 19.2 9z' },
        { d:'M16 4.4V1.2 M14.9 2.3h2.2', fine:false },
        { d:'M15 11.2a1 1 0 0 1 2 0v1.6h-2z M5.4 15a1 1 0 0 1 2 0v2h-2z M9.4 15a1 1 0 0 1 2 0v2h-2z', ink:true },
        { d:'M14.8 20.5v-3.4a1.2 1.2 0 0 1 2.4 0v3.4z', shade:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    moulin: {
      title:'Moulin', cat:'Bâtiments',
      layers:[
        { d:'M8 20.5l1.4-10.6h5.2L16 20.5z', fill:true },
        { d:'M12.6 9.9h2L16 20.5h-3z', shade:true, stroke:false },
        { d:'M8 20.5l1.4-10.6h5.2L16 20.5z' },
        { d:'M8.8 10L12 6.6l3.2 3.4z', fill:true },
        { d:'M8.8 10L12 6.6l3.2 3.4z' },
        { d:'M10.8 20.5v-2.6a1.2 1.2 0 0 1 2.4 0v2.6z', shade:true },
        { d:'M11.2 13h1.6v1.8h-1.6z', ink:true },
        { d:'M12 8.4L17.09 3.31 M12 8.4L6.91 3.31 M12 8.4L6.91 13.49 M12 8.4L17.09 13.49', spin:[12,8.4,9] },
        { d:'M13.56 6.84L16.88 3.52L18.22 4.86L14.90 8.19z M10.44 6.84L7.12 3.52L8.46 2.18L11.79 5.50z M10.44 9.96L7.12 13.28L5.78 11.94L9.10 8.61z M13.56 9.96L16.88 13.28L15.54 14.62L12.21 11.30z', fill:true, spin:[12,8.4,9] },
        { d:'M13.56 6.84L16.88 3.52L18.22 4.86L14.90 8.19z M10.44 6.84L7.12 3.52L8.46 2.18L11.79 5.50z M10.44 9.96L7.12 13.28L5.78 11.94L9.10 8.61z M13.56 9.96L16.88 13.28L15.54 14.62L12.21 11.30z', spin:[12,8.4,9] },
        { d:'M12 8.4m-.9 0a.9 .9 0 1 0 1.8 0a.9 .9 0 1 0 -1.8 0', ink:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    grange: {
      title:'Grange', cat:'Bâtiments',
      layers:[
        { d:'M3.4 11.6h17.2v8.9H3.4z', fill:true },
        { d:'M15.6 11.6h5v8.9h-5z', shade:true, stroke:false },
        { d:'M3.4 11.6h17.2v8.9H3.4z' },
        { d:'M2.4 12.2L4.6 7.4 12 4l7.4 3.4 2.2 4.8z', fill:true },
        { d:'M12 4l7.4 3.4 2.2 4.8H12z', shade:true, stroke:false },
        { d:'M2.4 12.2L4.6 7.4 12 4l7.4 3.4 2.2 4.8z' },
        { d:'M4.6 7.4h14.8', fine:true },
        { d:'M8.6 20.5v-6.4h6.8v6.4z', fill:true },
        { d:'M8.6 14.1l6.8 6.4 M15.4 14.1l-6.8 6.4 M12 14.1v6.4', fine:true },
        { d:'M8.6 20.5v-6.4h6.8v6.4' },
        { d:'M11 8.6h2v1.8h-2z', ink:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    auberge: {
      title:'Auberge', cat:'Bâtiments',
      layers:[
        { d:'M4.4 9.4h12.2v11.1H4.4z', fill:true },
        { d:'M13.6 9.4h3v11.1h-3z', shade:true, stroke:false },
        { d:'M4.4 9.4h12.2v11.1H4.4z' },
        { d:'M4.4 14.6h12.2', fine:false },
        { d:'M3 9.8L6.4 4.4h8.2l3.4 5.4z', fill:true },
        { d:'M10.5 4.4h4.1l3.4 5.4h-7.5z', shade:true, stroke:false },
        { d:'M3 9.8L6.4 4.4h8.2l3.4 5.4z' },
        { d:'M5.8 11h1.8v2h-1.8z M9.4 11h1.8v2h-1.8z M13 11h1.8v2h-1.8z', ink:true },
        { d:'M5.8 16.4h1.8v2h-1.8z M13 16.4h1.8v2h-1.8z', ink:true },
        { d:'M9.2 20.5v-3.6a1.3 1.3 0 0 1 2.6 0v3.6z', shade:true },
        { d:'M16.6 11.4h3.2 M18.6 11.4v1', fine:true },
        { d:'M17.4 12.4h2.6v2.2h-2.6z', fill:true },
        { d:'M18.2 13.5h1', fine:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    hutte: {
      title:'Hutte', cat:'Bâtiments',
      layers:[
        { d:'M5.4 20.5v-6h13.2v6z', fill:true },
        { d:'M15 14.5h3.6v6H15z', shade:true, stroke:false },
        { d:'M5.4 20.5v-6h13.2v6' },
        { d:'M3.6 15.2L12 4.2l8.4 11z', fill:true },
        { d:'M12 4.2l8.4 11H12z', shade:true, stroke:false },
        { d:'M3.6 15.2L12 4.2l8.4 11z' },
        { d:'M12 4.2l-5 11 M12 4.2l-2 11 M12 4.2l1.6 11 M12 4.2l4.6 11 M7 9.8h10', fine:true },
        { d:'M12 4.2l-.8-2 M12 4.2l.9-2', fine:true },
        { d:'M10.4 20.5v-3a1.6 1.6 0 0 1 3.2 0v3z', ink:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    tente: {
      title:'Tente', cat:'Bâtiments',
      layers:[
        { d:'M3 20.5L12 5.6l9 14.9z', fill:true },
        { d:'M12 5.6l9 14.9h-9z', shade:true, stroke:false },
        { d:'M3 20.5L12 5.6l9 14.9z' },
        { d:'M12 5.6V3.2 M12 3.2l2.4.8-2.4.8', fine:false },
        { d:'M12 9.6l-3 10.9h6z', ink:true },
        { d:'M12 9.6l-1.2 10.9', fine:true, light:true },
        { d:'M3 20.5l-1-1.2 M21 20.5l1-1.2', fine:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    puits: {
      title:'Puits', cat:'Bâtiments',
      layers:[
        { d:'M6.4 14.4h11.2v6.1H6.4z', fill:true },
        { d:'M14.6 14.4h3v6.1h-3z', shade:true, stroke:false },
        { d:'M6.4 14.4h11.2v6.1H6.4z' },
        { d:'M6.4 16.4h11.2 M6.4 18.4h11.2 M9 14.4v2 M13 14.4v2 M11 16.4v2 M15 16.4v2 M9 18.4v2.1 M13 18.4v2.1', fine:true },
        { d:'M7.2 14.4V7.8 M16.8 14.4V7.8', bold:true },
        { d:'M5 8.2L12 3.6l7 4.6z', fill:true },
        { d:'M12 3.6l7 4.6h-7z', shade:true, stroke:false },
        { d:'M5 8.2L12 3.6l7 4.6z' },
        { d:'M7.2 9.8h9.6 M12 9.8v2.4', fine:true },
        { d:'M10.9 12.2h2.2v1.8h-2.2z', fill:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    phare: {
      title:'Phare', cat:'Bâtiments',
      layers:[
        { d:'M8.4 20.5L10 8.4h4l1.6 12.1z', fill:true },
        { d:'M12.8 8.4H14l1.6 12.1h-2.4z', shade:true, stroke:false },
        { d:'M8.4 20.5L10 8.4h4l1.6 12.1z' },
        { d:'M9.6 11.4h4.8l.3 2.6H9.3z M8.9 16.6h6.2l.3 2.4H8.6z', ink:true },
        { d:'M9.2 8.4h5.6', bold:true },
        { d:'M10 8.4V5.4h4v3', fill:true },
        { d:'M10.6 5.6h2.8v2.2h-2.8z', fill:true, light:true },
        { d:'M9.6 5.4L12 3l2.4 2.4z', fill:true },
        { d:'M14.6 6.6l5.6-1.6 M14.6 7.2l5.6 1.4 M9.4 6.6L3.8 5 M9.4 7.2L3.8 8.6', fine:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    echoppe: {
      title:'Échoppe', cat:'Bâtiments',
      layers:[
        { d:'M4.4 12.4h15.2v8.1H4.4z', fill:true },
        { d:'M4.4 12.4h15.2v8.1H4.4z' },
        { d:'M4.4 15.4h15.2v2H4.4z', shade:true },
        { d:'M6.4 15.4a1.2 1.2 0 0 1 2.4 0 M10.4 15.4a1.2 1.2 0 0 1 2.4 0 M14.6 15.4a1.4 1 0 0 1 2.8 0', fine:true },
        { d:'M3 8.6L4.6 5h14.8L21 8.6z', fill:true },
        { d:'M3 8.6h3l1.6-3.6 M9 8.6l1-3.6 M15 8.6l-1-3.6 M18 8.6l-1.4-3.6', fine:true },
        { d:'M3 8.6a1.5 1.5 0 0 0 3 0a1.5 1.5 0 0 0 3 0a1.5 1.5 0 0 0 3 0a1.5 1.5 0 0 0 3 0a1.5 1.5 0 0 0 3 0a1.5 1.5 0 0 0 3 0', fill:true },
        { d:'M3 8.6L4.6 5h14.8L21 8.6' },
        { d:'M5 10v2.4 M19 10v2.4', bold:false },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    station: {
      title:'Station-service', cat:'Moderne',
      layers:[
        { d:'M2.8 6.6h13.6v2.2H2.8z', fill:true },
        { d:'M2.8 6.6h13.6v2.2H2.8z' },
        { d:'M3.6 7.7h6', fine:true },
        { d:'M4.4 8.8v11.7 M14.8 8.8v11.7', bold:false },
        { d:'M7.4 13.2h4.4v7.3H7.4z', fill:true },
        { d:'M10 13.2h1.8v7.3H10z', shade:true, stroke:false },
        { d:'M7.4 13.2h4.4v7.3H7.4z' },
        { d:'M8.2 14.2h2.8v2h-2.8z', ink:true },
        { d:'M11.8 15.4c1.4 0 1.4 1.4 1.4 2.6v1.4', fine:true },
        { d:'M16.4 11h5.2v9.5h-5.2z', fill:true },
        { d:'M19.4 11h2.2v9.5h-2.2z', shade:true, stroke:false },
        { d:'M16.4 11h5.2v9.5h-5.2z' },
        { d:'M17.2 12.4h3.4v2.4h-3.4z', ink:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    antenne: {
      title:'Antenne', cat:'Moderne',
      layers:[
        { d:'M8.4 20.5L12 4.4l3.6 16.1' },
        { d:'M12 4.4l-1.8 4.2 3.6 3.6-4.4 4 5.4 4.3 M12 4.4l1.8 4.2-3.6 3.6 4.4 4-5.4 4.3', fine:true },
        { d:'M12 4.4V1.6', fine:false },
        { d:'M12 1.6m-.7 0a.7 .7 0 1 0 1.4 0a.7 .7 0 1 0 -1.4 0', ink:true },
        { d:'M7.6 6.4a6 6 0 0 1 0-4.4 M16.4 6.4a6 6 0 0 0 0-4.4 M5.4 7.6a9 9 0 0 1 0-6.8 M18.6 7.6a9 9 0 0 0 0-6.8', fine:true },
        { d:'M14 9.6l2.4-.8v3.2l-2.4-.8z', fill:true },
        { d:'M4 20.5v-3.6h4.4v3.6', fill:true },
        { d:'M15.8 20.5v-2.8h4v2.8', fill:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    villa: {
      title:'Villa moderne', cat:'Moderne',
      layers:[
        { d:'M3 12.4h11.4v8.1H3z', fill:true },
        { d:'M3 12.4h11.4v8.1H3z' },
        { d:'M9.4 7.8h11.2v12.7H9.4z', fill:true },
        { d:'M17.6 7.8h3v12.7h-3z', shade:true, stroke:false },
        { d:'M9.4 7.8h11.2v12.7H9.4z' },
        { d:'M2.2 12.4h7.2 M8.6 7.8h12.8', bold:true },
        { d:'M4.4 14.4h4v4.2h-4z M10.8 9.6h6v3.2h-6z', ink:true },
        { d:'M6.4 14.4v4.2 M13.8 9.6v3.2', fine:true, light:true },
        { d:'M11.4 20.5v-5.6h3v5.6z', shade:true },
        { d:'M16.2 15h3v3.2h-3z', ink:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    eolienne: {
      title:'Éolienne', cat:'Moderne',
      layers:[
        { d:'M11.4 20.5l.2-12.6h.8l.2 12.6z', fill:true },
        { d:'M11.4 20.5l.2-12.6h.8l.2 12.6z' },
        { d:'M12 7.6L12.6 1.6c.3 2.2.1 4.2-.3 6z', fill:true, spin:[12,7.6,3.5] },
        { d:'M12 7.6l5.6 2.6c-2-.2-3.9-.8-5.4-2z', fill:true, spin:[12,7.6,3.5] },
        { d:'M12 7.6l-5.4 3c1.4-1.6 3.1-2.6 5-3.4z', fill:true, spin:[12,7.6,3.5] },
        { d:'M12 7.6m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0', fill:true },
        { d:'M8.4 20.5c.6-1.2 1.6-1.6 3-1.6 M15.6 20.5c-.6-1.2-1.6-1.6-3-1.6', fine:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    conteneurs: {
      title:'Conteneurs', cat:'Moderne',
      layers:[
        { d:'M2.6 14.6h9.4v5.9H2.6z', fill:true },
        { d:'M2.6 14.6h9.4v5.9H2.6z' },
        { d:'M4.2 14.6v5.9 M5.8 14.6v5.9 M7.4 14.6v5.9 M9 14.6v5.9 M10.6 14.6v5.9', fine:true },
        { d:'M12 14.6h9.4v5.9H12z', fill:true },
        { d:'M12 14.6h9.4v5.9H12z', shade:true },
        { d:'M13.6 14.6v5.9 M15.2 14.6v5.9 M16.8 14.6v5.9 M18.4 14.6v5.9 M20 14.6v5.9', fine:true },
        { d:'M6.8 8.6h9.4v6H6.8z', fill:true },
        { d:'M6.8 8.6h9.4v6H6.8z' },
        { d:'M8.4 8.6v6 M10 8.6v6 M11.6 8.6v6 M13.2 8.6v6 M14.8 8.6v6', fine:true },
        { d:'M14.2 8.6h2v6h-2z', shade:true, stroke:false },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    sapin: {
      title:'Sapin', cat:'Nature',
      layers:[
        { d:'M11.2 20.5v-3h1.6v3z', shade:true },
        { d:'M12 2.4l-6.8 15.1h13.6z', fill:true },
        { d:'M12 2.4l6.8 15.1H12z', shade:true, stroke:false },
        { d:'M12 2.4L9 9.4h1.6l-3.4 4.8h2l-4 3.3h13.6l-4-3.3h2l-3.4-4.8H15z' },
        { d:'M10 12l1-1.2 M13.2 9.4l.8 1 M9.6 15.8l1.2-1 M14.4 15.6l-1-1', fine:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    arbre: {
      title:'Arbre', cat:'Nature',
      layers:[
        { d:'M11 20.5c.4-2.4.4-5.2 0-8h2c-.4 2.8-.4 5.6 0 8z', shade:true },
        { d:'M12 13.4c-4.8 1.4-9-2-7.4-5.6-1-3.4 3-6 5.6-4.2 2-2.4 6.2-1.6 6.8 1.4 3.2.4 4 4.4 1.6 6.2.2 2.6-3.6 4-6.6 2.2z', fill:true },
        { d:'M16.6 5c3.2.4 4 4.4 1.6 6.2.2 2.6-3.6 4-6.6 2.2l.4-8.4c2-1 3.6-.6 4.6 0z', shade:true, stroke:false },
        { d:'M12 13.4c-4.8 1.4-9-2-7.4-5.6-1-3.4 3-6 5.6-4.2 2-2.4 6.2-1.6 6.8 1.4 3.2.4 4 4.4 1.6 6.2.2 2.6-3.6 4-6.6 2.2z' },
        { d:'M8 8.6c.8-.8 1.8-1 2.8-.6 M13.4 6.8c.8-.4 1.8-.2 2.4.4 M12 11.4c.6-.6 1.4-.8 2.2-.4 M12 13.4v-2.6', fine:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    palmier: {
      title:'Palmier', cat:'Nature',
      layers:[
        { d:'M11.4 20.5c.2-4.4.8-8.6 2-12.2h1c-1 3.6-1.6 7.8-1.6 12.2z', fill:true },
        { d:'M12 9.6h1.2 M11.9 12h1 M11.8 14.4h1 M11.7 16.8h1', fine:true },
        { d:'M13.8 8.2c-2.2-2.4-6-2.6-9-1 2.8-.2 5.6.6 7.6 2.4z', fill:true },
        { d:'M13.8 8.2c2-2.6 5.6-3.4 8.4-2-2.6.2-5.2 1.2-7 3.4z', fill:true },
        { d:'M13.8 8.2c-.4-2.6-2.6-4.6-5.4-5 2.4 1 4 2.8 4.6 5.2z', fill:true },
        { d:'M13.8 8.2c1.4-2.2 3.8-3.4 6.4-3-2.4.6-4.4 2-5.6 3.8z', fill:true },
        { d:'M13.8 8.2c-2.4.4-4.4 2.4-5 5 1.2-2 3-3.4 5-4z', fill:true },
        { d:'M13.8 8.2c2.6.2 4.8 2 5.4 4.6-1.4-1.8-3.4-3-5.6-3.6z', fill:true },
        { d:'M13 8.6m-.8 0a.8 .8 0 1 0 1.6 0a.8 .8 0 1 0 -1.6 0 M14.4 8.8m-.7 0a.7 .7 0 1 0 1.4 0a.7 .7 0 1 0 -1.4 0', ink:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    cactus: {
      title:'Cactus', cat:'Nature',
      layers:[
        { d:'M10 20.5V5.6a2 2 0 0 1 4 0v14.9z', fill:true },
        { d:'M12.6 4a2 2 0 0 1 1.4 1.6v14.9h-1.4z', shade:true, stroke:false },
        { d:'M10 20.5V5.6a2 2 0 0 1 4 0v14.9' },
        { d:'M10 13H7.4a1.6 1.6 0 0 1-1.6-1.6V8.2a1.2 1.2 0 0 1 2.4 0v2.6H10', fill:true },
        { d:'M14 11.4h2V7.6a1.2 1.2 0 0 1 2.4 0v3.8a2.2 2.2 0 0 1-2.2 2.2H14', fill:true },
        { d:'M11.4 6.4v12 M12.6 6.4v12', fine:true },
        { d:'M9.4 8.4l-.8-.2 M14.6 9.8l.8-.2 M9.4 16l-.8-.2 M14.6 17.4l.8-.2 M6.4 9l-.6-.4 M17.8 8.4l.6-.4', fine:true },
        { d:'M7 20.5c.6-1 1.6-1.4 3-1.4 M17 20.5c-.6-1-1.6-1.4-3-1.4', fine:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    champignons: {
      title:'Champignons', cat:'Nature',
      layers:[
        { d:'M8.4 20.5v-5.6h2.4v5.6z', fill:true },
        { d:'M8.4 20.5v-5.6h2.4v5.6' },
        { d:'M3.8 15.2a5.8 5.4 0 0 1 11.6 0z', fill:true },
        { d:'M9.6 9.8a5.8 5.4 0 0 1 5.8 5.4H9.6z', shade:true, stroke:false },
        { d:'M3.8 15.2a5.8 5.4 0 0 1 11.6 0z' },
        { d:'M6.4 12.2m-.9 0a.9 .9 0 1 0 1.8 0a.9 .9 0 1 0 -1.8 0 M10.2 11.2m-.8 0a.8 .8 0 1 0 1.6 0a.8 .8 0 1 0 -1.6 0 M12.8 13.4m-.7 0a.7 .7 0 1 0 1.4 0a.7 .7 0 1 0 -1.4 0', ink:true },
        { d:'M16.2 20.5v-3.4h1.6v3.4z', fill:true },
        { d:'M16.2 20.5v-3.4h1.6v3.4' },
        { d:'M13.8 17.4a3.2 3 0 0 1 6.4 0z', fill:true },
        { d:'M13.8 17.4a3.2 3 0 0 1 6.4 0z' },
        { d:'M16.4 15.6m-.5 0a.5 .5 0 1 0 1 0a.5 .5 0 1 0 -1 0', ink:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    souche: {
      title:'Souche', cat:'Nature',
      layers:[
        { d:'M6.6 20.5c1-1.6 1.4-3.4 1.4-6.8h8c0 3.4.4 5.2 1.4 6.8z', fill:true },
        { d:'M13.4 13.7H16c0 3.4.4 5.2 1.4 6.8h-3.4c-.4-2-.6-4-.6-6.8z', shade:true, stroke:false },
        { d:'M6.6 20.5c1-1.6 1.4-3.4 1.4-6.8 M16 13.7c0 3.4.4 5.2 1.4 6.8' },
        { d:'M8 13.7a4 1.6 0 0 0 8 0a4 1.6 0 0 0 -8 0z', fill:true },
        { d:'M12 13.7m-1.6 0a1.6 .6 0 1 0 3.2 0a1.6 .6 0 1 0 -3.2 0 M10 15.6v3.4 M13.8 15.8v3', fine:true },
        { d:'M6.6 20.5c-1.2-.2-2.2.2-3 .8 M17.4 20.5c1.2-.4 2.4 0 3.2.8', fine:false },
        { d:'M15.6 11.6l1.4-1.8 M17 9.8l.9.3', fine:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    statue: {
      title:'Statue', cat:'Architecture',
      layers:[
        { d:'M7.4 20.5v-3.6h9.2v3.6z', fill:true },
        { d:'M14.4 16.9h2.2v3.6h-2.2z', shade:true, stroke:false },
        { d:'M7.4 20.5v-3.6h9.2v3.6z' },
        { d:'M6.6 16.9h10.8', bold:true },
        { d:'M12 4.4m-1.6 0a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0', fill:true },
        { d:'M9.6 16.9l.6-6.2-1.8-2.4 1-1.2h5.2l1 1.2-1.8 2.4.6 6.2z', fill:true },
        { d:'M12.6 6.6h2l1 1.2-1.8 2.4.6 6.7h-1.8z', shade:true, stroke:false },
        { d:'M9.6 16.9l.6-6.2-1.8-2.4 1-1.2h5.2l1 1.2-1.8 2.4.6 6.2z' },
        { d:'M15.6 7.8l1.6-3.6 M17.2 4.2l.3-1.6', fine:false },
        { d:'M11 10.4l.6 6.2 M13 10.8l-.4 5.8', fine:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    fontaine: {
      title:'Fontaine', cat:'Architecture',
      layers:[
        { d:'M3.4 17.2h17.2v3.3H3.4z', fill:true },
        { d:'M16.6 17.2h4v3.3h-4z', shade:true, stroke:false },
        { d:'M3.4 17.2h17.2v3.3H3.4z' },
        { d:'M3.4 17.2c2.4.8 4.6-.6 6.4.2s4 .6 6-.2 3.4.2 4.8 0', fine:true },
        { d:'M10.8 17.2v-5.6h2.4v5.6z', fill:true },
        { d:'M10.8 17.2v-5.6h2.4v5.6' },
        { d:'M7.4 11.6h9.2l-1.2 1.6H8.6z', fill:true },
        { d:'M7.4 11.6h9.2l-1.2 1.6H8.6z' },
        { d:'M12 11.6V6 M12 6c-1.6-2.2-4.6-2.4-5.6 1.4 M12 6c1.6-2.2 4.6-2.4 5.6 1.4 M6.4 7.4c-.6 1.6-.4 3.2.4 4.2 M17.6 7.4c.6 1.6.4 3.2-.4 4.2', fine:true, flow:true },
        { d:'M8.2 13.4c-.2 1.2-.2 2.4 0 3.6 M15.8 13.4c.2 1.2.2 2.4 0 3.6', fine:true, flow:true },
        { d:'M12 4.6m-.9 0a.9 .9 0 1 0 1.8 0a.9 .9 0 1 0 -1.8 0', fill:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    obelisque: {
      title:'Obélisque', cat:'Architecture',
      layers:[
        { d:'M8.4 20.5v-2.8h7.2v2.8z', fill:true },
        { d:'M8.4 20.5v-2.8h7.2v2.8z' },
        { d:'M9.8 17.7l.8-13.4h2.8l.8 13.4z', fill:true },
        { d:'M12 4.3h1.4l.8 13.4H12z', shade:true, stroke:false },
        { d:'M9.8 17.7l.8-13.4h2.8l.8 13.4z' },
        { d:'M10.6 4.3L12 1.8l1.4 2.5z', fill:true },
        { d:'M10.6 4.3L12 1.8l1.4 2.5z' },
        { d:'M11.2 7h1.6 M11.4 8.6h1.2 M11.1 10.4h1.8 M11.3 12.2h1.4 M11 14h2', fine:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    arche: {
      title:'Arche', cat:'Architecture',
      layers:[
        { d:'M3.6 20.5V9.4a8.4 6.4 0 0 1 16.8 0v11.1h-4.4v-9a4 3.4 0 0 0-8 0v9z', fill:true },
        { d:'M17.4 4.8a8.4 6.4 0 0 1 3 4.6v11.1H16v-9c0-1.4-.6-2.6-1.6-3.4z', shade:true, stroke:false },
        { d:'M3.6 20.5V9.4a8.4 6.4 0 0 1 16.8 0v11.1h-4.4v-9a4 3.4 0 0 0-8 0v9z' },
        { d:'M3.6 12.6h4.4 M16 12.6h4.4 M3.6 16.4h4.4 M16 16.4h4.4 M6 9.4L4 8.2 M18 9.4l2-1.2 M9 6.6L7.8 4.4 M15 6.6l1.2-2.2 M12 6V3', fine:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    autel: {
      title:'Autel', cat:'Architecture',
      layers:[
        { d:'M5.4 20.5v-6.6h13.2v6.6z', fill:true },
        { d:'M15.6 13.9h3v6.6h-3z', shade:true, stroke:false },
        { d:'M5.4 20.5v-6.6h13.2v6.6z' },
        { d:'M4.4 13.9h15.2v-1.6H4.4z', fill:true },
        { d:'M4.4 13.9h15.2v-1.6H4.4z' },
        { d:'M9.4 16.2h5.2 M10.4 18h3.2', fine:true },
        { d:'M7.6 12.3V10h1.6v2.3 M14.8 12.3V10h1.6v2.3', fill:true },
        { d:'M8.4 9.6c-.8-1-.4-2 0-2.6.3.8.9 1 .6 1.8 M15.6 9.6c-.8-1-.4-2 0-2.6.3.8.9 1 .6 1.8', fine:false },
        { d:'M12 12.3V8.6 M10.6 9.6h2.8', fine:false },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    menhir: {
      title:'Menhir', cat:'Architecture',
      layers:[
        { d:'M8.2 20.5c-.6-5 .2-11 2.6-16.2 1.4-.8 2.8-.4 3.6.6 1.6 4.8 1.8 10.4 1.2 15.6z', fill:true },
        { d:'M13.4 4.4c.4.1.7.3 1 .5 1.6 4.8 1.8 10.4 1.2 15.6h-2.8c.8-5.4.8-10.8.6-16.1z', shade:true, stroke:false },
        { d:'M8.2 20.5c-.6-5 .2-11 2.6-16.2 1.4-.8 2.8-.4 3.6.6 1.6 4.8 1.8 10.4 1.2 15.6' },
        { d:'M10.2 9.6l1.4.8 M10.6 13.4c.6.6 1.4.6 2 0 M10 17l.8-.6', fine:true },
        { d:'M4.4 20.5c.4-1.4 1.4-2 2.4-2.2.8.4 1 1.2 1.2 2.2z', fill:true },
        { d:'M17.4 20.5c.2-1 .8-1.6 1.6-1.6.8.3 1.1.9 1.2 1.6z', fill:true },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    lampadaire: {
      title:'Lampadaire', cat:'Lumières',
      layers:[
        { d:'M11.2 20.5V7.6h1.6v12.9z', fill:true },
        { d:'M11.2 20.5V7.6h1.6v12.9z' },
        { d:'M9.6 20.5v-1.6h4.8v1.6z', fill:true },
        { d:'M12 7.6c0-2.4 1.8-3.6 4-3.6', fine:false },
        { d:'M14.4 4.6h3.6l-.8 2.4h-2z', fill:true },
        { d:'M14.4 4.6h3.6l-.8 2.4h-2z' },
        { d:'M15.4 7h1.6l-.2.8h-1.2z', fill:true, light:true },
        { d:'M14 9.6l-1.2 1.6 M19.4 9.6l1.2 1.6 M16.2 10.4v2', fine:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    calvaire: {
      title:'Calvaire', cat:'Architecture',
      layers:[
        { d:'M8 20.5v-2.6h8v2.6z', fill:true },
        { d:'M8 20.5v-2.6h8v2.6z' },
        { d:'M9.2 17.9v-2h5.6v2', fill:true },
        { d:'M9.2 17.9v-2h5.6v2' },
        { d:'M11 15.9V7.4H7.4V5.6H11V2.4h2v3.2h3.6v1.8H13v8.5z', fill:true },
        { d:'M12.2 2.4h.8v13.5h-.8z M13 5.6h3.6v1.8H13z', shade:true, stroke:false },
        { d:'M11 15.9V7.4H7.4V5.6H11V2.4h2v3.2h3.6v1.8H13v8.5z' },
        { d:'M1.6 20.5h20.8' },
        { d:'M2.6 20.5l.3-.9.3.9 M21 20.5l.3-.8.3.8', fine:true }
      ]
    },
    muret: {
      title:'Muret en ruine', cat:'Architecture',
      layers:[
        { d:'M2.8 20.5v-6.4l2.4-.6v-2.4l3.2-.4v2.2l3-.2V20.5z', fill:true },
        { d:'M2.8 20.5v-6.4l2.4-.6v-2.4l3.2-.4v2.2l3-.2V20.5' },
        { d:'M13.6 20.5v-4.6l3.2-.4v1.4l3.4-.2v3.8z', fill:true },
        { d:'M13.6 20.5v-4.6l3.2-.4v1.4l3.4-.2v3.8' },
        { d:'M2.8 16.2h8.6 M2.8 18.4h8.6 M5.2 13.5v2.7 M8.4 13v3.2 M4 16.2v2.2 M7 16.2v2.2 M10 16.2v2.2 M5.4 18.4v2.1 M8.6 18.4v2.1 M13.6 18.2h6.6 M16.4 15.8v2.4 M18.6 18.2v2.3 M15 18.2v2.3', fine:true },
        { d:'M11.8 20.5l.6-1.2 1 .4.2.8 M21 20.5l-.4-1 .8-.2', fine:true },
        { d:'M12 19.4h1.4v1.1H12z', fill:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    candelabre: {
      title:'Candélabre', cat:'Lumières',
      layers:[
        { d:'M8.4 20.5h7.2l-1.2-1.6H9.6z', fill:true },
        { d:'M8.4 20.5h7.2l-1.2-1.6H9.6z' },
        { d:'M12 18.9V9.6', bold:true },
        { d:'M5.4 9.6c0 3 3 4.2 6.6 4.2s6.6-1.2 6.6-4.2' },
        { d:'M4.4 9.6h2v-3h-2z M11 9.6h2v-3h-2z M17.6 9.6h2v-3h-2z', fill:true },
        { d:'M4.4 9.6h2v-3h-2z M11 9.6h2v-3h-2z M17.6 9.6h2v-3h-2z' },
        { d:'M5.4 3.65c0.98 1.05 1.42 1.80 0.83 2.25a0.90 0.90 0 0 1-1.65 0c-0.60-0.45-0.15-1.20 0.83-2.25z M12 3.65c0.98 1.05 1.42 1.80 0.83 2.25a0.90 0.90 0 0 1-1.65 0c-0.60-0.45-0.15-1.20 0.83-2.25z M18.6 3.65c0.98 1.05 1.42 1.80 0.83 2.25a0.90 0.90 0 0 1-1.65 0c-0.60-0.45-0.15-1.20 0.83-2.25z', fill:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    bougies: {
      title:'Bougies', cat:'Lumières',
      layers:[
        { d:'M5 20.5v-6.6h3v6.6z M10.6 20.5V11h3v9.5z M16.2 20.5v-4.6h3v4.6z', fill:true },
        { d:'M12.4 11h1.2v9.5h-1.2z M7 13.9h1v6.6H7z M18.2 15.9h1v4.6h-1z', shade:true, stroke:false },
        { d:'M5 20.5v-6.6h3v6.6z M10.6 20.5V11h3v9.5z M16.2 20.5v-4.6h3v4.6z' },
        { d:'M10.6 12.4c.6.4.6 1.2.2 1.8 M8 15.4c-.5.3-.5 1-.1 1.5 M16.2 17c.5.3.5 1 .1 1.4', fine:true },
        { d:'M6.5 13.9v-1 M12.1 11V10 M17.7 15.9v-1', fine:true },
        { d:'M6.5 10.08c1.04 1.12 1.52 1.92 0.88 2.40a0.96 0.96 0 0 1-1.76 0c-0.64-0.48-0.16-1.28 0.88-2.40z M12.1 7.18c1.04 1.12 1.52 1.92 0.88 2.40a0.96 0.96 0 0 1-1.76 0c-0.64-0.48-0.16-1.28 0.88-2.40z M17.7 12.08c1.04 1.12 1.52 1.92 0.88 2.40a0.96 0.96 0 0 1-1.76 0c-0.64-0.48-0.16-1.28 0.88-2.40z', fill:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    torche: {
      title:'Lampe à huile', cat:'Lumières',
      layers:[
        { d:'M4.6 16.4c0-2.3 3.3-3.6 7.4-3.6s7.4 1.3 7.4 3.6c0 1.5-3.3 2.4-7.4 2.4s-7.4-.9-7.4-2.4z', fill:true },
        { d:'M4.6 16.4c0-2.3 3.3-3.6 7.4-3.6s7.4 1.3 7.4 3.6c0 1.5-3.3 2.4-7.4 2.4s-7.4-.9-7.4-2.4z' },
        { d:'M18.8 15.4l2.6-1.9c.5-.3.9.3.5.7l-2.4 2.3' },
        { d:'M4.8 16c-2.1-.1-3-2.5-1.3-3.4 1.3-.6 2.2.7 1.5 1.5' },
        { d:'M10 13c.3-1.3 3.7-1.3 4 0 M11.4 11.7c.1-.6 1.1-.6 1.2 0', fine:true },
        { d:'M9.2 18.6l-.7 1.9h7l-.7-1.9' },
        { d:'M21.7 8.7c1.3 1.5 1.7 2.8.9 3.6a1.2 1.2 0 0 1-1.9 0c-.8-.8-.3-2.1 1-3.6z', fill:true },
        { d:'M21.7 8.7c1.3 1.5 1.7 2.8.9 3.6a1.2 1.2 0 0 1-1.9 0c-.8-.8-.3-2.1 1-3.6z', fine:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    brasero: {
      title:'Brasero', cat:'Lumières',
      layers:[
        { d:'M8.4 20.5l2.4-6.4 M15.6 20.5l-2.4-6.4 M12 14.1v6.4', bold:false },
        { d:'M5.4 11.4h13.2c-.4 2-2.8 3.2-6.6 3.2s-6.2-1.2-6.6-3.2z', fill:true },
        { d:'M14.4 11.4h4.2c-.3 1.6-1.8 2.6-4.2 3z', shade:true, stroke:false },
        { d:'M5.4 11.4h13.2c-.4 2-2.8 3.2-6.6 3.2s-6.2-1.2-6.6-3.2z' },
        { d:'M9 7.80c1.30 1.40 1.90 2.40 1.10 3.00a1.20 1.20 0 0 1-2.20 0c-0.80-0.60-0.20-1.60 1.10-3.00z M12 6.10c1.95 2.10 2.85 3.60 1.65 4.50a1.80 1.80 0 0 1-3.30 0c-1.20-0.90-0.30-2.40 1.65-4.50z M15 7.80c1.30 1.40 1.90 2.40 1.10 3.00a1.20 1.20 0 0 1-2.20 0c-0.80-0.60-0.20-1.60 1.10-3.00z', fill:true },
        { d:'M8.4 12.6h.8 M11 13h.8 M14 12.6h.8', fine:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    feu_camp: {
      title:'Feu de camp', cat:'Lumières',
      layers:[
        { d:'M4 19l15-3.4 .6 2-15 3.4z M5 15.6l15 3.4-.6 2L4.4 17.6z', fill:true },
        { d:'M4 19l15-3.4 .6 2-15 3.4z M5 15.6l15 3.4-.6 2L4.4 17.6z' },
        { d:'M12 9.26c2.73 2.94 3.99 5.04 2.31 6.30a2.52 2.52 0 0 1-4.62 0c-1.68-1.26-0.42-3.36 2.31-6.30z', fill:true },
        { d:'M9.4 12.86c1.43 1.54 2.09 2.64 1.21 3.30a1.32 1.32 0 0 1-2.42 0c-0.88-0.66-0.22-1.76 1.21-3.30z M14.8 12.52c1.56 1.68 2.28 2.88 1.32 3.60a1.44 1.44 0 0 1-2.64 0c-0.96-0.72-0.24-1.92 1.32-3.60z', fill:true },
        { d:'M12 11.6c.6.8.6 1.8 0 2.4', fine:true },
        { d:'M2.4 20.5a1 .7 0 0 1 2 0 M19.6 20.5a1 .7 0 0 1 2 0', fill:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    lanterne: {
      title:'Lanterne', cat:'Lumières',
      layers:[
        { d:'M4.4 20.5V2.6h7.2', bold:true },
        { d:'M11.6 2.6v2.2', fine:false },
        { d:'M10 4.8h3.2l.6 1.4h-4.4z', fill:true },
        { d:'M9.6 6.2h4l.6 7.4H9z', fill:true, light:true },
        { d:'M9.6 6.2h4l.6 7.4H9z' },
        { d:'M11.6 8.94c1.17 1.26 1.71 2.16 0.99 2.70a1.08 1.08 0 0 1-1.98 0c-0.72-0.54-0.18-1.44 0.99-2.70z', fill:true },
        { d:'M8.6 13.6h6l-.8 1.4H9.4z', fill:true },
        { d:'M10.4 6.2l-.4 7.4 M12.8 6.2l.4 7.4', fine:true },
        { d:'M3 20.5h3', bold:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    lustre: {
      title:'Lustre', cat:'Lumières',
      layers:[
        { d:'M12 1.4v5', fine:false },
        { d:'M10.4 6.4h3.2v1.4h-3.2z', fill:true },
        { d:'M4 10.4c0 3 3.6 4.4 8 4.4s8-1.4 8-4.4 M12 7.8v7' },
        { d:'M8 12.6c0 1.2 1.8 2 4 2s4-.8 4-2', fine:true },
        { d:'M3 10.4h2v-2.4H3z M7.6 12h2V9.6h-2z M14.4 12h2V9.6h-2z M19 10.4h2v-2.4h-2z', fill:true },
        { d:'M3 10.4h2v-2.4H3z M7.6 12h2V9.6h-2z M14.4 12h2V9.6h-2z M19 10.4h2v-2.4h-2z' },
        { d:'M4 5.42c0.91 0.98 1.33 1.68 0.77 2.10a0.84 0.84 0 0 1-1.54 0c-0.56-0.42-0.14-1.12 0.77-2.10z M8.6 7.02c0.91 0.98 1.33 1.68 0.77 2.10a0.84 0.84 0 0 1-1.54 0c-0.56-0.42-0.14-1.12 0.77-2.10z M15.4 7.02c0.91 0.98 1.33 1.68 0.77 2.10a0.84 0.84 0 0 1-1.54 0c-0.56-0.42-0.14-1.12 0.77-2.10z M20 5.42c0.91 0.98 1.33 1.68 0.77 2.10a0.84 0.84 0 0 1-1.54 0c-0.56-0.42-0.14-1.12 0.77-2.10z', fill:true },
        { d:'M12 14.8m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M12 16.4l-.8 1.6h1.6z', fill:true }
      ]
    },
    reverbere: {
      title:'Réverbère moderne', cat:'Lumières',
      layers:[
        { d:'M8 20.5V6.4c0-2 1.6-3.4 3.6-3.4h6', bold:true },
        { d:'M14.4 3h6.4v1.6c0 .6-.6 1-1.2 1h-4c-.6 0-1.2-.4-1.2-1z', fill:true },
        { d:'M14.4 3h6.4v1.6c0 .6-.6 1-1.2 1h-4c-.6 0-1.2-.4-1.2-1z' },
        { d:'M15.4 5.6h4.4', fine:true, light:true },
        { d:'M14.6 7.4l-1.2 2 M17.6 7.6v2.2 M20.6 7.4l1.2 2', fine:true },
        { d:'M6.4 20.5v-1.8h3.2v1.8', fill:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    projecteur: {
      title:'Projecteur', cat:'Lumières',
      layers:[
        { d:'M12 13.4l-4.4 7.1 M12 13.4l4.4 7.1 M12 13.4v7.1' },
        { d:'M8.4 6.2l7.6-2.6 1.6 4.8L10 11z', fill:true },
        { d:'M14.8 4l1.2-.4 1.6 4.8-1.2.4z', shade:true, stroke:false },
        { d:'M8.4 6.2l7.6-2.6 1.6 4.8L10 11z' },
        { d:'M15.8 3.6l2.2-.8 1.8 5.2-2.2.8z', fill:true, light:true },
        { d:'M15.8 3.6l2.2-.8 1.8 5.2-2.2.8z' },
        { d:'M10.4 10.4L12 13.4 M11.4 9.6l1.4 3', fine:false },
        { d:'M20.6 3.4l1.8-.8 M21 6l2 0 M21 8.6l1.6.8', fine:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    enseigne: {
      title:'Enseigne néon', cat:'Lumières',
      layers:[
        { d:'M7 3.4v3 M17 3.4v3', fine:false },
        { d:'M3.6 6.4h16.8v9.2H3.6z', fill:true },
        { d:'M3.6 6.4h16.8v9.2H3.6z' },
        { d:'M5.2 8h13.6v6H5.2z', ink:true },
        { d:'M6.8 12.6l1.6-3.2 1.6 3.2 1.6-3.2 1.6 3.2 M14.6 9.4v3.2h2.6', fine:true, light:true },
        { d:'M12 15.6v4.9', bold:true },
        { d:'M9.6 20.5h4.8', bold:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    feu_tricolore: {
      title:'Feu tricolore', cat:'Lumières',
      layers:[
        { d:'M11.2 20.5v-6.8h1.6v6.8', fill:true },
        { d:'M11.2 20.5v-6.8h1.6v6.8' },
        { d:'M8.8 2.4h6.4v11.3H8.8z', fill:true },
        { d:'M13.2 2.4h2v11.3h-2z', shade:true, stroke:false },
        { d:'M8.8 2.4h6.4v11.3H8.8z' },
        { d:'M12 4.8m-1.3 0a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0', ink:true },
        { d:'M12 8.1m-1.3 0a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0', fill:true },
        { d:'M12 11.4m-1.3 0a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0', fill:true },
        { d:'M8.8 4.2l-1.6.6 M15.2 4.2l1.6.6 M8.8 7.6l-1.6.6 M15.2 7.6l1.6.6', fine:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    balise: {
      title:'Balise', cat:'Lumières',
      layers:[
        { d:'M10.4 20.5l.8-11h1.6l.8 11z', fill:true },
        { d:'M10.4 20.5l.8-11h1.6l.8 11z' },
        { d:'M11 13h2 M10.8 16.4h2.4', bold:true },
        { d:'M9.8 9.5h4.4V7.2a2.2 2.2 0 0 0-4.4 0z', fill:true, light:true },
        { d:'M9.8 9.5h4.4V7.2a2.2 2.2 0 0 0-4.4 0z' },
        { d:'M9.2 9.5h5.6', bold:true },
        { d:'M12 3.4V1.6 M7.6 5.2L6.2 4 M16.4 5.2L17.8 4 M6.8 8H5 M17.2 8H19', fine:false },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    banc: {
      title:'Banc', cat:'Architecture',
      layers:[
        { d:'M3.4 13.4h17.2v1.8H3.4z', fill:true },
        { d:'M3.4 13.4h17.2v1.8H3.4z' },
        { d:'M4 9.4h16v2.4H4z', fill:true },
        { d:'M4 9.4h16v2.4H4z' },
        { d:'M4 10.6h16', fine:true },
        { d:'M5.4 11.8v1.6 M18.6 11.8v1.6', bold:false },
        { d:'M5 15.2l-.6 5.3 M19 15.2l.6 5.3 M5.6 15.2l1 5.3 M18.4 15.2l-1 5.3', bold:false },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    lampion: {
      title:'Lampions', cat:'Lumières',
      layers:[
        { d:'M2 4.4c3.4 2.4 6.6 3.2 10 3.2s6.6-.8 10-3.2', fine:false },
        { d:'M5.4 6.6v1.2 M12 7.6v1.2 M18.6 6.6v1.2', fine:true },
        { d:'M3.8 7.8h3.2c.6 1.2.6 3.2 0 4.4H3.8c-.6-1.2-.6-3.2 0-4.4z M10.4 8.8h3.2c.6 1.2.6 3.2 0 4.4h-3.2c-.6-1.2-.6-3.2 0-4.4z M17 7.8h3.2c.6 1.2.6 3.2 0 4.4H17c-.6-1.2-.6-3.2 0-4.4z', fill:true },
        { d:'M3.8 7.8h3.2c.6 1.2.6 3.2 0 4.4H3.8c-.6-1.2-.6-3.2 0-4.4z M10.4 8.8h3.2c.6 1.2.6 3.2 0 4.4h-3.2c-.6-1.2-.6-3.2 0-4.4z M17 7.8h3.2c.6 1.2.6 3.2 0 4.4H17c-.6-1.2-.6-3.2 0-4.4z' },
        { d:'M3.6 10h3.6 M10.2 11h3.6 M16.8 10h3.6', fine:true },
        { d:'M5.4 12.2v1.4 M12 13.2v1.4 M18.6 12.2v1.4', fine:true }
      ]
    },
    guirlande: {
      title:'Guirlande', cat:'Lumières',
      layers:[
        { d:'M2 5.6c3.4 3.2 6.6 4.4 10 4.4s6.6-1.2 10-4.4', fine:false },
        { d:'M4.4 7.6l-.2 1.8 M8 9.4v1.8 M12 10v1.8 M16 9.4v1.8 M19.6 7.6l.2 1.8', fine:true },
        { d:'M4.2 10.6m-.9 0a.9 1.2 0 1 0 1.8 0a.9 1.2 0 1 0 -1.8 0 M8 12.4m-.9 0a.9 1.2 0 1 0 1.8 0a.9 1.2 0 1 0 -1.8 0 M12 13m-.9 0a.9 1.2 0 1 0 1.8 0a.9 1.2 0 1 0 -1.8 0 M16 12.4m-.9 0a.9 1.2 0 1 0 1.8 0a.9 1.2 0 1 0 -1.8 0 M19.8 10.6m-.9 0a.9 1.2 0 1 0 1.8 0a.9 1.2 0 1 0 -1.8 0', fill:true },
        { d:'M2 5.6v14.9 M22 5.6v14.9', bold:false },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    lanterne_pierre: {
      title:'Lanterne de pierre', cat:'Lumières',
      layers:[
        { d:'M8.4 20.5h7.2v-1.6H8.4z', fill:true },
        { d:'M8.4 20.5h7.2v-1.6H8.4z' },
        { d:'M10.6 18.9v-5h2.8v5', fill:true },
        { d:'M10.6 18.9v-5h2.8v5' },
        { d:'M7.6 13.9h8.8l-1-1.6H8.6z', fill:true },
        { d:'M7.6 13.9h8.8l-1-1.6H8.6z' },
        { d:'M9 12.3V8.4h6v3.9', fill:true },
        { d:'M9 12.3V8.4h6v3.9' },
        { d:'M10.6 9.4h2.8v2.2h-2.8z', fill:true, light:true },
        { d:'M10.6 9.4h2.8v2.2h-2.8z' },
        { d:'M6.4 8.4L12 4.6l5.6 3.8z', fill:true },
        { d:'M12 4.6l5.6 3.8H12z', shade:true, stroke:false },
        { d:'M6.4 8.4L12 4.6l5.6 3.8z' },
        { d:'M12 4.6V3.2', bold:false },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    lucioles: {
      title:'Lucioles', cat:'Lumières',
      layers:[
        { d:'M6 8m-.9 0a.9 .9 0 1 0 1.8 0a.9 .9 0 1 0 -1.8 0 M13.6 5m-.7 0a.7 .7 0 1 0 1.4 0a.7 .7 0 1 0 -1.4 0 M17.8 10.6m-.9 0a.9 .9 0 1 0 1.8 0a.9 .9 0 1 0 -1.8 0 M9.4 13.6m-.7 0a.7 .7 0 1 0 1.4 0a.7 .7 0 1 0 -1.4 0 M14.4 15.4m-.8 0a.8 .8 0 1 0 1.6 0a.8 .8 0 1 0 -1.6 0', fill:true },
        { d:'M5.2 7.2l-1-.8 M6.8 7.2l1-.8 M13 4.4l-.8-.7 M14.2 4.4l.8-.7 M17 9.8l-1-.8 M18.6 9.8l1-.8', fine:true },
        { d:'M4 12c1.6-1.4 3.4-1.2 4.4.4 M11 9c1.4-1.6 3.6-1.6 4.8.2 M16 13.6c1.2 1.4 1.4 3 .4 4.4', fine:true },
        { d:'M3 20.5c.6-1.6 1.4-2.4 2.4-2.6 M5.4 20.5c.2-1.8.8-3 1.8-3.6 M18 20.5c.4-1.4 1.2-2.2 2.2-2.4 M20.4 20.5c-.2-1.4.2-2.6 1-3.4', fine:true },
        { d:'M1.6 20.5h20.8' }
      ]
    },
    cristal: {
      title:'Cristal lumineux', cat:'Lumières',
      layers:[
        { d:'M12 3l3 6.2-3 10.6-3-10.6z', fill:true },
        { d:'M12 3l3 6.2-3 10.6z', shade:true, stroke:false },
        { d:'M12 3l3 6.2-3 10.6-3-10.6z' },
        { d:'M9 9.2h6 M12 3v16.8', fine:true },
        { d:'M7.2 12.4l1.8 3.4-1.4 4.7-2-4.2z', fill:true },
        { d:'M7.2 12.4l1.8 3.4-1.4 4.7-2-4.2z' },
        { d:'M16.8 11.6l2 3.2-1.4 5.7-1.8-4.8z', fill:true },
        { d:'M16.8 11.6l2 3.2-1.4 5.7-1.8-4.8z' },
        { d:'M12 1v-1 M8.6 2.2L7.8 1.4 M15.4 2.2l.8-.8', fine:true },
        { d:'M1.6 20.5h20.8' }
      ]
    }
  };
  var svgPathCache = {};
  function stampPaths(key){
    if(svgPathCache[key]) return svgPathCache[key];
    var st=SVG_STAMPS[key]; if(!st) return null;
    svgPathCache[key]=st.layers.map(function(l){ return { p:new Path2D(l.d), fill:!!l.fill, shade:!!l.shade, ink:!!l.ink, stroke:l.stroke!==false, fine:!!l.fine, light:!!l.light, bold:!!l.bold }; });
    return svgPathCache[key];
  }
  function stampMarkup(key,f){
    var st=SVG_STAMPS[key]; if(!st) return ''; f=f||1; var W=function(v){ return +(v*f).toFixed(3); };
    var h='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="'+W(1.1)+'" stroke-linecap="round" stroke-linejoin="round">';
    var open=null;
    st.layers.forEach(function(l){
      var f=l.ink ? 'currentColor' : l.shade ? STAMP_SHADE : (l.fill ? STAMP_FILL : 'none');
      var st2=l.stroke===false ? ' stroke="none"' : (l.fine ? ' stroke-width="'+W(0.6)+'"'+(l.light?' stroke="'+STAMP_FILL+'"':'') : (l.bold ? ' stroke-width="'+W(2.2)+'"' : ''));
      var sk=l.spin?l.spin.join(','):null;
      if(open!==sk){ if(open) h+='</g>'; if(sk) h+='<g class="spin" style="transform-origin:'+l.spin[0]+'px '+l.spin[1]+'px;animation-duration:'+l.spin[2]+'s">'; open=sk; }
      h+='<path d="'+l.d+'" fill="'+f+'"'+st2+(l.flow?' class="flow"':'')+'/>';
    });
    if(open) h+='</g>';
    return h+'</svg>';
  }

  
  var PARCHMENT_COLOR = '#ece0c3';
  var INK_COLOR = '#241a12';
  var STAMP_SHADE = '#e2e4e9', STAMP_FILL = '#ffffff';   /* pictos : fond blanc, faces à l'ombre gris clair */
  /* ÉPAISSEURS DE TRAIT UNIFORMES (unités monde) — toute la carte s'aligne sur ces deux valeurs */
  var LINE_W = 3;          // contours : couloirs, murs, berges, feuillage, portes, escaliers, flèches, pictos
  var LINE_FINE = 1.5;     // détails : marches, briques, cadre de texte
  var INK_THICKNESS = LINE_W;
  var WATER_FILL = '#c7d7dd';   /* fond opaque (masque la hachure sous l'eau) */
  var WAVE_COLOR = '#4f7286';   /* trait des vaguelettes */
  var FOLIAGE_FILL = '#9cb37e'; /* vert sourd de la canopée */
  var SAND_FILL = '#e7d29b';    /* désert : sable doré */
  var SAND_GRAIN = '#b99a5c';   /* grains de sable */
    var MEADOW_FILL = '#d3d3a0';  /* prairie : vert-paille clair */
  var MEADOW_GRASS = '#6f7d45'; /* brins d'herbe */
  var FOLIAGE_DARK = '#5f7346'; /* touffes/points plus foncés */
  var BRICK_FILL = '#d6c08f';   /* briques : parchemin un ton plus soutenu */
  var HATCH_BAND = 18;     // largeur de la bordure hachurée (unités monde)

  
  
  
  

  
  
  

  /* ---- motif de hachure uniforme (lignes diagonales régulières) ---- */
  var hatchTile = document.createElement('canvas');
  function buildHatch(){
    var TS=7; hatchTile.width=TS; hatchTile.height=TS;
    var tc=hatchTile.getContext('2d');
    tc.strokeStyle=INK_COLOR; tc.lineWidth=1; tc.lineCap='square';
    tc.clearRect(0,0,TS,TS); tc.beginPath(); tc.moveTo(-1,TS+1); tc.lineTo(TS+1,-1); tc.stroke();   // diagonale 45°, tuilée = lignes parallèles
  } buildHatch();
  var waveTile = document.createElement('canvas');
  function buildWave(){
    var W=16, H=8; waveTile.width=W; waveTile.height=H;
    var wc=waveTile.getContext('2d');
    wc.strokeStyle=WAVE_COLOR; wc.lineWidth=1.1; wc.lineCap='round';
    wc.beginPath();
    wc.clearRect(0,0,W,H); wc.beginPath();
    for(var x=0;x<=W;x++){ var y=H/2+Math.sin(x/W*Math.PI*2)*2; if(x===0) wc.moveTo(x,y); else wc.lineTo(x,y); }
    wc.stroke();
  } buildWave();
  /* le navigateur peut vider ces petites toiles hors écran (veille, mémoire) : on les refait à chaque rendu */
  function freshTiles(){ buildHatch(); buildWave(); if(woodTile){ try{ var wx=woodTile.getContext('2d'); if((wx.isContextLost&&wx.isContextLost())||wx.getImageData(1,1,1,1).data[3]===0) woodTile=null; }catch(e){ woodTile=null; } } }

  /* ---- géométrie ---- */
  function roundRectPath(c,x,y,w,h,r){
    r=Math.min(r, w/2, h/2);
    c.beginPath();
    c.moveTo(x+r,y);
    c.arcTo(x+w,y,   x+w,y+h, r);
    c.arcTo(x+w,y+h, x,  y+h, r);
    c.arcTo(x,  y+h, x,  y,   r);
    c.arcTo(x,  y,   x+w,y,   r);
    c.closePath();
  }

  /* ---- COULOIR : passes séparées ---- */
  function corridorPath(c,pts){
    c.beginPath(); c.moveTo(pts[0].x,pts[0].y);
    for(var i=1;i<pts.length;i++){ c.lineTo(pts[i].x,pts[i].y); }
  }
  function strokeHalo(c,o,pattern){    // bordure hachurée uniforme, sous les murs
    if(!o.points||o.points.length<2) return;
    c.lineCap='round'; c.lineJoin='round';
    corridorPath(c,o.points);
    c.lineWidth=o.width+INK_THICKNESS*2+HATCH_BAND*2; c.strokeStyle=pattern; c.stroke();
  }
  function strokeWalls(c,o){
    if(!o.points||o.points.length<2) return;
    c.lineCap='round'; c.lineJoin='round';
    corridorPath(c,o.points);
    c.lineWidth=o.width+INK_THICKNESS*2; c.strokeStyle=INK_COLOR; c.stroke();
  }
  function strokeFloor(c,o){
    if(!o.points||o.points.length<2) return;
    c.lineCap='round'; c.lineJoin='round';
    corridorPath(c,o.points);
    c.lineWidth=o.width; c.strokeStyle=PARCHMENT_COLOR; c.stroke();
  }
  // aperçu couloir (pendant le tracé)
  function paintCorridorPreview(c,o){
    buildHatch(); var hp=c.createPattern(hatchTile,'repeat');
    c.globalCompositeOperation='source-over';
    if(hp) strokeHalo(c,o,hp);
    strokeWalls(c,o);
    strokeFloor(c,o);
  }

  /* ---- PORTE ---- */
  function paintDoor(c,obj){
    var a=obj.a, b=obj.b;
    var dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy);
    if(len<6){ var cx=a.x, cy=a.y; a={x:cx-22,y:cy}; b={x:cx+22,y:cy}; dx=44; dy=0; len=44; }
    var ang=Math.atan2(dy,dx), depth=16;
    c.save();
    c.translate((a.x+b.x)/2,(a.y+b.y)/2); c.rotate(ang);
    c.globalCompositeOperation='source-over';
    c.fillStyle=PARCHMENT_COLOR; c.fillRect(-len/2-3,-depth/2-3,len+6,depth+6);
    c.strokeStyle=INK_COLOR; c.lineJoin='miter'; c.lineCap='butt'; c.lineWidth=LINE_W;
    c.strokeRect(-len/2,-depth/2,len,depth);
    c.beginPath();
    c.moveTo(-len/2,-depth); c.lineTo(-len/2,depth);
    c.moveTo( len/2,-depth); c.lineTo( len/2,depth);
    c.stroke();
    c.restore();
  }

  /* ---- PORTE SECRÈTE : comme une porte mais jambages pointillés + « S » ---- */
  function paintSecret(c,obj){
    var a=obj.a, b=obj.b;
    var dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy);
    if(len<6){ var cx=a.x, cy=a.y; a={x:cx-22,y:cy}; b={x:cx+22,y:cy}; dx=44; dy=0; len=44; }
    var ang=Math.atan2(dy,dx), depth=16;
    c.save();
    c.translate((a.x+b.x)/2,(a.y+b.y)/2); c.rotate(ang);
    c.globalCompositeOperation='source-over';
    c.fillStyle=PARCHMENT_COLOR; c.fillRect(-len/2-3,-depth/2-3,len+6,depth+6);
    c.strokeStyle=INK_COLOR; c.lineJoin='miter'; c.lineCap='butt'; c.lineWidth=LINE_W;
    c.setLineDash([5,4]);                      // contour du vantail en pointillés = secret
    c.strokeRect(-len/2,-depth/2,len,depth);
    c.setLineDash([]);
    c.beginPath();                             // jambages pleins
    c.moveTo(-len/2,-depth); c.lineTo(-len/2,depth);
    c.moveTo( len/2,-depth); c.lineTo( len/2,depth);
    c.stroke();
    c.fillStyle=INK_COLOR; c.textAlign='center'; c.textBaseline='middle';
    c.font='bold 13px "Cinzel", serif';
    c.fillText('S', 0, 0);                     // marque « S » au centre
    c.restore();
  }

  /* ---- ESCALIER : rectangle + marches perpendiculaires au sens du tracé ---- */
  /* ---- PONT : tablier de planches, garde-corps et poteaux, ombre portée ---- */
  function paintBridge(c,obj){
    var a=obj.a, b=obj.b, dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy);
    if(len<6){ len=120; a={x:obj.a.x-60,y:obj.a.y}; b={x:obj.a.x+60,y:obj.a.y}; dx=120; dy=0; }
    var w=Math.max(30,obj.width||72), L=len+10;
    c.save(); c.translate((a.x+b.x)/2,(a.y+b.y)/2); c.rotate(Math.atan2(dy,dx)); c.globalCompositeOperation='source-over';
    c.fillStyle='rgba(0,0,0,.22)'; c.fillRect(-L/2+4,-w/2+5,L,w);                     // ombre sur l'eau
    c.fillStyle=WOOD_FILL; c.fillRect(-L/2,-w/2,L,w);                                    // tablier
    c.strokeStyle=INK_COLOR; c.lineCap='butt'; c.lineWidth=LINE_FINE; c.beginPath();      // planches en travers
    for(var x=-L/2+9,i=0; x<L/2-2; x+=9,i++){ var j=(seeded(i*1.7,len)*2-1)*0.8; c.moveTo(x+j,-w/2+3); c.lineTo(x-j,w/2-3); }
    c.stroke();
    c.lineWidth=LINE_FINE*0.7; c.globalAlpha=.5; c.beginPath();                          // quelques joints décalés
    for(x=-L/2+9,i=0; x<L/2-9; x+=9,i++){ if(seeded(i,w)<.35){ var yy=(seeded(w,i)*2-1)*(w/2-8); c.moveTo(x+2,yy); c.lineTo(x+7,yy); } }
    c.stroke(); c.globalAlpha=1;
    var rw=Math.max(4,w*0.09);                                                           // garde-corps des deux côtés
    c.fillStyle=WOOD_FILL; c.lineWidth=LINE_W; c.lineJoin='round';
    [-w/2,w/2-rw].forEach(function(y0){ c.fillRect(-L/2,y0,L,rw); c.strokeRect(-L/2,y0,L,rw); });
    c.fillStyle=INK_COLOR; var n=Math.max(2,Math.round(L/40)), ps=rw+3;                   // poteaux
    for(i=0;i<=n;i++){ x=-L/2+i*(L/n); x=Math.max(-L/2+ps/2,Math.min(L/2-ps/2,x)); [-w/2+rw/2,w/2-rw/2].forEach(function(y){ c.fillRect(x-ps/2,y-ps/2,ps,ps); }); }
    c.lineWidth=LINE_W; c.strokeRect(-L/2,-w/2,L,w);                                     // contour
    c.restore();
  }
  function paintStairs(c,obj){
    var a=obj.a, b=obj.b;
    var dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy);
    if(len<6){ len=48; a={x:obj.a.x-24,y:obj.a.y}; b={x:obj.a.x+24,y:obj.a.y}; dx=48; dy=0; }
    var ang=Math.atan2(dy,dx);
    var w=Math.max(16, (obj.width||40)*0.7);   // largeur de l'escalier (perpendiculaire)
    c.save();
    c.translate((a.x+b.x)/2,(a.y+b.y)/2); c.rotate(ang);
    c.globalCompositeOperation='source-over';
    c.fillStyle=PARCHMENT_COLOR; c.fillRect(-len/2,-w/2,len,w);   // sol
    c.strokeStyle=INK_COLOR; c.lineJoin='miter'; c.lineCap='butt'; c.lineWidth=LINE_W;
    c.strokeRect(-len/2,-w/2,len,w);                              // contour
    // marches : traits transversaux régulièrement espacés, resserrés vers le "haut" (b)
    var step=12;
    c.lineWidth=LINE_FINE;
    c.beginPath();
    for(var x=-len/2+step; x<len/2-1; x+=step){
      c.moveTo(x,-w/2); c.lineTo(x,w/2);
    }
    c.stroke();
    // flèche de montée le long de l'axe (indique le sens vers b)
    c.strokeStyle=INK_COLOR; c.lineWidth=LINE_FINE; c.lineCap='round'; c.lineJoin='round';
    c.beginPath(); c.moveTo(-len/2+6,0); c.lineTo(len/2-8,0); c.stroke();
    c.beginPath();
    c.moveTo(len/2-8,0); c.lineTo(len/2-16,-5); c.moveTo(len/2-8,0); c.lineTo(len/2-16,5);
    c.stroke();
    c.restore();
  }

  /* ---- ICÔNE ---- */
  function paintIcon(c,obj){
    c.save(); c.globalCompositeOperation='source-over';
    c.font='30px serif'; c.textAlign='center'; c.textBaseline='middle';
    c.fillText(obj.emoji, obj.x, obj.y); c.restore();
  }

  /* ---- PICTOGRAMME SVG ---- */
  function paintSvgStamp(c,obj){
    var layers=stampPaths(obj.key); if(!layers) return;
    var size=obj.size||40, k=size/24;
    c.save(); c.globalCompositeOperation='source-over';
    c.translate(obj.x-size/2, obj.y-size/2); c.scale(k,k);
    var lw=Math.min(LINE_W, size*0.06)/k*0.6, lwf=Math.min(LINE_FINE, size*0.035)/k*0.7;   // trait affiné   // contours = LINE_W, détails = LINE_FINE
    c.lineCap='round'; c.lineJoin='round';
    layers.forEach(function(l){
      if(l.fill || l.ink || l.shade){ c.fillStyle = l.ink ? INK_COLOR : l.shade ? STAMP_SHADE : STAMP_FILL; c.fill(l.p); }
      if(l.stroke){ c.lineWidth = l.fine ? lwf : l.bold ? lw*2 : lw; c.strokeStyle = l.light ? STAMP_FILL : INK_COLOR; c.stroke(l.p); }
    });
    c.restore();
  }

  /* ---- FLÈCHE ---- */
  function paintArrow(c,obj){
    var tip=obj.tip, tail=obj.tail;
    c.save(); c.globalCompositeOperation='source-over';
    c.strokeStyle=INK_COLOR; c.fillStyle=INK_COLOR; c.lineCap='round'; c.lineJoin='round'; c.lineWidth=LINE_W;
    c.beginPath(); c.moveTo(tail.x,tail.y); c.lineTo(tip.x,tip.y); c.stroke();
    var ang=Math.atan2(tip.y-tail.y, tip.x-tail.x), hl=16, ha=Math.PI/7;
    c.beginPath();
    c.moveTo(tip.x, tip.y);
    c.lineTo(tip.x-hl*Math.cos(ang-ha), tip.y-hl*Math.sin(ang-ha));
    c.lineTo(tip.x-hl*Math.cos(ang+ha), tip.y-hl*Math.sin(ang+ha));
    c.closePath(); c.fill();
    c.restore();
  }

  /* ---- TEXTE : toujours dans un cadre arrondi, au-dessus de tout ---- */
  function paintText(c,obj){
    c.save(); c.globalCompositeOperation='source-over';
    c.font='18px "Special Elite", monospace';
    c.textAlign='left'; c.textBaseline='top';
    var padX=9, padY=6, r=9, lh=22;
    var lines=String(obj.text).split('\n');
    var tw=0;
    for(var i=0;i<lines.length;i++){ var w=c.measureText(lines[i]).width; if(w>tw) tw=w; }
    var bw=tw+padX*2, bh=lines.length*lh+padY*2;
    roundRectPath(c, obj.x, obj.y, bw, bh, r);
    c.fillStyle=PARCHMENT_COLOR; c.fill();
    c.lineWidth=LINE_FINE; c.strokeStyle=INK_COLOR; c.stroke();
    c.fillStyle=INK_COLOR;
    for(var j=0;j<lines.length;j++){ c.fillText(lines[j], obj.x+padX, obj.y+padY+j*lh); }
    c.restore();
  }

  /* ---- aperçu d'un objet actif ---- */
  /* ---- FEUILLAGE : touffes rondes qui se chevauchent (forêt OSR) ---- */
  function foliageClumps(pts, w){
    // place des centres régulièrement le long de la polyligne, pas <= rayon*0.55
    var r=w/2, step=Math.max(6, r*0.55), out=[], i, acc=0;
    if(!pts.length) return out;
    out.push({x:pts[0].x, y:pts[0].y});
    for(i=1;i<pts.length;i++){
      var a=pts[i-1], b=pts[i], dx=b.x-a.x, dy=b.y-a.y, seg=Math.hypot(dx,dy);
      if(seg<1e-6) continue;
      var d=step-acc;
      while(d<seg){ out.push({x:a.x+dx*(d/seg), y:a.y+dy*(d/seg)}); d+=step; }
      acc=(seg-(d-step));
    }
    var last=pts[pts.length-1];
    if(Math.hypot(last.x-out[out.length-1].x, last.y-out[out.length-1].y) > step*0.5) out.push({x:last.x, y:last.y});
    return out;
  }
  // pseudo-hasard DÉTERMINISTE à partir des coordonnées (stable entre rendus et après save/load)
  function seeded(x,y){ var n=Math.sin(x*12.9898 + y*78.233)*43758.5453; return n-Math.floor(n); }
  // touffe IRRÉGULIÈRE en lobes de feuilles : rayon modulé par angle (bosses pointues) + jitter déterministe
  function leafBlobPath(c, cx, cy, base){
    var phase = seeded(cx, cy)*Math.PI*2;
    var lobes = 7 + Math.floor(seeded(cx*0.7, cy*1.3)*4);   // 7..10 lobes
    var steps = lobes*5;                                     // assez de points pour des pointes nettes
    for(var s=0;s<=steps;s++){
      var t = s/steps * Math.PI*2;
      // bosses principales (lobes) + harmonique + petit bruit positionnel = bord "feuillu"
      var wob = 0.20*Math.sin(t*lobes + phase)
              + 0.09*Math.sin(t*(lobes*2+1) - phase*1.7)
              + (seeded(cx + Math.cos(t)*9.1, cy + Math.sin(t)*9.1) - 0.5)*0.16;
      var rr = base*(1 + wob);
      var x = cx + Math.cos(t)*rr, y = cy + Math.sin(t)*rr;
      if(s===0) c.moveTo(x,y); else c.lineTo(x,y);
    }
    c.closePath();
  }
  /* Feuillage et eau sont peints en PASSES GLOBALES (comme les couloirs) :
     tous les contours d'abord, puis tous les remplissages par-dessus → les tracés qui se croisent fusionnent. */
  function foliageRadAt(r,x,y){ return r*(0.70 + seeded(x,y)*0.28); }
  function foliageGeom(o){
    if(!o.points||!o.points.length) return null;
    var r=o.width/2; return { r:r, clumps:foliageClumps(o.points, o.width) };
  }
  function foliageStage(c,g,stage){
    var i,a;
    if(stage===1){        // 1) contour encre de toutes les touffes
      c.strokeStyle=INK_COLOR; c.lineWidth=LINE_W*2;   // moitié recouverte par le vert → LINE_W visible
      for(i=0;i<g.clumps.length;i++){ a=g.clumps[i]; c.beginPath(); leafBlobPath(c, a.x, a.y, foliageRadAt(g.r,a.x,a.y)); c.stroke(); }
    } else if(stage===2){ // 2) remplissage vert : couvre tous les arcs internes, ne garde que le bord extérieur festonné
      c.fillStyle=FOLIAGE_FILL;
      for(i=0;i<g.clumps.length;i++){ a=g.clumps[i]; c.beginPath(); leafBlobPath(c, a.x, a.y, foliageRadAt(g.r,a.x,a.y)); c.fill(); }

    }
  }
  function foliagePass(c,list){
    var gs=[], i, st;
    for(i=0;i<list.length;i++){ var g=foliageGeom(list[i]); if(g) gs.push(g); }
    if(!gs.length) return;
    c.save(); c.globalCompositeOperation='source-over'; c.lineJoin='round'; c.lineCap='round';
    for(st=1;st<=2;st++){ for(i=0;i<gs.length;i++) foliageStage(c,gs[i],st); }
    c.restore();
  }
  function paintFoliage(c,o){ foliagePass(c,[o]); }

  /* ---- RIVIÈRE : berges encre + eau + reflet, sans hachures (fusion entre tracés) ---- */
  function riverPass(c,list){
    var rs=[], i; for(i=0;i<list.length;i++){ if(list[i].points && list[i].points.length>=2) rs.push(list[i]); }
    if(!rs.length) return;
    c.save(); c.lineCap='round'; c.lineJoin='round'; c.globalCompositeOperation='source-over';
    for(i=0;i<rs.length;i++){ corridorPath(c,rs[i].points); c.lineWidth=rs[i].width+LINE_W*2; c.strokeStyle=INK_COLOR; c.stroke(); }   // toutes les berges
    for(i=0;i<rs.length;i++){ corridorPath(c,rs[i].points); c.lineWidth=rs[i].width; c.strokeStyle=WATER_FILL; c.stroke(); }  // toute l'eau par-dessus
    var wp=c.createPattern(waveTile,'repeat');
    if(wp){                                                     // vaguelettes : un seul tracé par largeur → trame continue
      var byW={}; for(i=0;i<rs.length;i++){ (byW[rs[i].width]=byW[rs[i].width]||[]).push(rs[i]); }
      Object.keys(byW).forEach(function(w){
        c.beginPath();
        byW[w].forEach(function(o){ c.moveTo(o.points[0].x,o.points[0].y); for(var k=1;k<o.points.length;k++) c.lineTo(o.points[k].x,o.points[k].y); });
        c.lineWidth=+w; c.strokeStyle=wp; c.stroke();
      });
    }
    c.restore();
  }
  function paintRiver(c,o){ riverPass(c,[o]); }

  /* ---- PRAIRIE : aplat vert-paille + touffes d'herbes hautes sur une GRILLE MONDE commune
     → deux zones qui se chevauchent partagent les mêmes touffes : fusion parfaite, pas de double densité ---- */
  var GRASS_STEP = 24;                         // pas de la grille des touffes
  /* cellules d'une grille MONDE (pas « step ») couvertes par un tracé peint — partagées par tous les tracés du même type */
  var gridCache = (typeof WeakMap!=='undefined') ? new WeakMap() : null;
  function gridCells(o, step, margin, salt){
    var pts=o.points, n=pts.length, ck=step+':'+salt, all=gridCache && gridCache.get(o);
    if(all && all[ck] && all[ck].n===n && all[ck].w===o.width) return all[ck].cells;
    var cells={}, r=o.width/2, lim=r-margin, i, gx, gy;
    for(i=0;i<n;i++){
      var a=pts[i], b=pts[i+1]||a;
      var x0=Math.floor((Math.min(a.x,b.x)-r)/step), x1=Math.ceil((Math.max(a.x,b.x)+r)/step);
      var y0=Math.floor((Math.min(a.y,b.y)-r)/step), y1=Math.ceil((Math.max(a.y,b.y)+r)/step);
      for(gx=x0;gx<=x1;gx++) for(gy=y0;gy<=y1;gy++){
        var key=gx+','+gy; if(cells[key]) continue;
        var px=(gx+(seeded(gx*1.31+salt,gy*0.77)-0.5)*0.8)*step, py=(gy+(seeded(gy*1.13,gx*0.59+salt)-0.5)*0.8)*step;
        if(distToSeg({x:px,y:py},a,b)<=lim) cells[key]={x:px,y:py};
      }
    }
    if(gridCache){ if(!all){ all={}; gridCache.set(o,all); } all[ck]={n:n,w:o.width,cells:cells}; }
    return cells;
  }
  function meadowTufts(o){ return gridCells(o, GRASS_STEP/Math.max(.3,o.dens||1), 2, 0); }   // densité réglable : cases plus serrées
  function paintTuft(c,t){
    var s1=seeded(t.x,t.y), blades=3+Math.floor(s1*3);
    for(var k=0;k<blades;k++){
      var sk=seeded(t.x+k*3.7, t.y-k*2.3);
      var bx=t.x+(sk-0.5)*7, L=9+seeded(t.y+k, t.x-k)*8;                 // herbes HAUTES : 9 à 17
      var lean=0.32+(seeded(t.x*0.5+k, t.y*0.5)-0.5)*0.6;                 // couchées par le vent, vers la droite
      c.moveTo(bx,t.y);
      c.quadraticCurveTo(bx+lean*L*0.15, t.y-L*0.65, bx+lean*L, t.y-L);
    }
  }
  function meadowPass(c,list){
    var ms=[], i, k; for(i=0;i<list.length;i++){ if(list[i].points && list[i].points.length) ms.push(list[i]); }
    if(!ms.length) return;
    c.save(); c.globalCompositeOperation='source-over'; c.lineCap='round'; c.lineJoin='round';
    /* prairie : seulement des brins d'herbe, sans aplat de sol */
    var all={};                                                           // 2) touffes : union des cellules
    for(i=0;i<ms.length;i++){ var cl=meadowTufts(ms[i]), dk=(ms[i].dens||1)+':'; for(k in cl) all[dk+k]=cl[k]; }
    c.strokeStyle=MEADOW_GRASS; c.lineWidth=LINE_FINE;
    c.beginPath(); for(k in all){ var tf=all[k]; if(seeded(tf.x*0.61,tf.y*0.83)<0.85) paintTuft(c,tf); } c.stroke();   // touffes un peu plus denses
    c.restore();
  }
  function paintMeadow(c,o){ meadowPass(c,[o]); }

  /* ---- DÉSERT : aplat de sable + grains fins (grille monde commune → fusion sans raccord) ---- */
  var SAND_GRAIN_STEP = 9;
  function desertPass(c,list){
    var ds=[], i, k; for(i=0;i<list.length;i++){ if(list[i].points && list[i].points.length) ds.push(list[i]); }
    if(!ds.length) return;
    c.save(); c.globalCompositeOperation='source-over'; c.lineCap='round'; c.lineJoin='round';
    c.fillStyle=SAND_FILL; c.strokeStyle=SAND_FILL;                     // 1) aplat de sable, sans contour
    for(i=0;i<ds.length;i++){
      var pts=ds[i].points;
      if(pts.length===1){ c.beginPath(); c.arc(pts[0].x,pts[0].y,ds[i].width/2,0,Math.PI*2); c.fill(); }
      else { corridorPath(c,pts); c.lineWidth=ds[i].width; c.stroke(); }
    }
    var grains={};
    for(i=0;i<ds.length;i++){
      var g=gridCells(ds[i], SAND_GRAIN_STEP, 1, 3); for(k in g) grains[k]=g[k];
    }
    c.fillStyle=SAND_GRAIN; c.beginPath();                               // 2) grains de sable épars
    for(k in grains){ var p=grains[k]; if(seeded(p.x*2.1,p.y*1.7)<0.55){ var rr=0.6+seeded(p.y,p.x)*0.6; c.moveTo(p.x+rr,p.y); c.arc(p.x,p.y,rr,0,Math.PI*2); } }
    c.fill();
    c.restore();
  }
  function paintDesert(c,o){ desertPass(c,[o]); }

  /* ---- PLANCHER : motif de lames de bois tuilé dans l'espace MONDE (fusion parfaite, pas de raccord) ---- */
  /* style « encre » : fond parchemin à peine teinté, rainures et raccords à l'encre, quelques traits de veinage */
  var WOOD_FILL='#e4d5b1';
  var woodTile=null, WOOD_TS=2;                                       // tuile dessinée en x2 pour rester nette au zoom
  function buildWoodTile(){
    var TW=200, TH=80, BH=16, S=WOOD_TS;                              // 5 lames de 16 de haut, tuile 200 × 80
    woodTile=document.createElement('canvas'); woodTile.width=TW*S; woodTile.height=TH*S;
    var t=woodTile.getContext('2d'); t.scale(S,S);
    t.fillStyle=WOOD_FILL; t.fillRect(0,0,TW,TH);
    var offs=[0,120,52,160,86];                                       // raccords décalés d'une lame à l'autre
    t.strokeStyle=INK_COLOR; t.lineCap='round';
    for(var r=0;r<5;r++){
      var y=r*BH;
      t.lineWidth=LINE_FINE;                                          // rainure entre deux lames
      t.beginPath(); t.moveTo(0,y); t.lineTo(TW,y); t.stroke();
      t.lineWidth=LINE_FINE*0.9;                                      // raccord de bout de lame
      var jx=offs[r]; t.beginPath(); t.moveTo(jx,y); t.lineTo(jx,y+BH); t.stroke();
      t.lineWidth=0.7; t.globalAlpha=0.55;                            // 2 ou 3 traits de veinage, courts et sobres
      for(var g=0; g<3; g++){
        var gx=(offs[r]+18+g*58+seeded(r*2.3,g*1.9)*20)%TW, gy=y+5+seeded(g*3.1,r*1.3)*6, gl=14+seeded(r,g)*18;
        if(gx+gl>TW) gx=TW-gl-2;
        t.beginPath(); t.moveTo(gx,gy); t.quadraticCurveTo(gx+gl*0.5, gy-1, gx+gl, gy); t.stroke();
      }
      t.globalAlpha=1;
    }
  }
  function woodPass(c,list){
    var ws=[], i; for(i=0;i<list.length;i++){ if(list[i].points && list[i].points.length) ws.push(list[i]); }
    if(!ws.length) return;
    if(!woodTile) buildWoodTile();
    var pat=c.createPattern(woodTile,'repeat'); if(!pat) return;
    if(pat.setTransform && typeof DOMMatrix!=='undefined') pat.setTransform(new DOMMatrix().scale(1/WOOD_TS));
    c.save(); c.globalCompositeOperation='source-over'; c.lineCap='round'; c.lineJoin='round';
    c.strokeStyle=pat; c.fillStyle=pat;
    var byW={};                                                       // un seul tracé par largeur → pas de liseré aux recouvrements
    for(i=0;i<ws.length;i++){
      var pts=ws[i].points;
      if(pts.length===1){ c.beginPath(); c.arc(pts[0].x,pts[0].y,ws[i].width/2,0,Math.PI*2); c.fill(); }
      else (byW[ws[i].width]=byW[ws[i].width]||[]).push(pts);
    }
    Object.keys(byW).forEach(function(w){
      c.beginPath();
      byW[w].forEach(function(pts){ c.moveTo(pts[0].x,pts[0].y); for(var k=1;k<pts.length;k++) c.lineTo(pts[k].x,pts[k].y); });
      c.lineWidth=+w; c.stroke();
    });
    c.restore();
  }
  function paintWood(c,o){ woodPass(c,[o]); }

  /* ---- CRAYON : trait d'encre libre, lissé (courbes par les milieux) ---- */
  function pencilWidth(o){ return o.w ? o.w : Math.max(1, (o.width||40)*LINE_W/40); }
  function paintPencil(c,o){
    var pts=o.points; if(!pts||!pts.length) return;
    c.save(); c.globalCompositeOperation='source-over';
    c.lineCap='round'; c.lineJoin='round'; c.strokeStyle=o.c||INK_COLOR; c.fillStyle=o.c||INK_COLOR; c.lineWidth=pencilWidth(o);
    if(pts.length===1){ c.beginPath(); c.arc(pts[0].x,pts[0].y,pencilWidth(o)/2,0,Math.PI*2); c.fill(); c.restore(); return; }
    c.beginPath(); c.moveTo(pts[0].x,pts[0].y);
    for(var i=1;i<pts.length-1;i++){ var mx=(pts[i].x+pts[i+1].x)/2, my=(pts[i].y+pts[i+1].y)/2; c.quadraticCurveTo(pts[i].x,pts[i].y,mx,my); }
    c.lineTo(pts[pts.length-1].x,pts[pts.length-1].y); c.stroke();
    c.restore();
  }

  /* ---- MUR : bande encre + remplissage + briques éparses (fusion entre murs) ---- */
  function wallThick(o){ return Math.max(8, (o.width||40)*0.4); }
  function wallPath(c,pts){ c.beginPath(); c.moveTo(pts[0].x,pts[0].y); for(var i=1;i<pts.length;i++) c.lineTo(pts[i].x,pts[i].y); }
  function wallBricks(c,o){
    var th=wallThick(o), pts=o.points, bh=th*0.30, bl=th*0.62, gap=th*0.08;
    c.lineWidth=LINE_FINE; c.strokeStyle=INK_COLOR; c.fillStyle=BRICK_FILL;
    for(var i=1;i<pts.length;i++){
      var a=pts[i-1], b=pts[i], dx=b.x-a.x, dy=b.y-a.y, L=Math.hypot(dx,dy); if(L<1) continue;
      var ang=Math.atan2(dy,dx), step=bl+gap, n=Math.floor((L-th*0.3)/step);
      c.save(); c.translate(a.x,a.y); c.rotate(ang);
      for(var row=0;row<2;row++){                          // deux assises, décalées d'une demi-brique
        var yy=(row===0 ? -bh-gap/2 : gap/2), off=row ? step/2 : 0;
        for(var k=0;k<=n;k++){
          var x=th*0.15+off+k*step; if(x+bl>L-th*0.15) break;
          var sx=a.x+Math.cos(ang)*x, sy=a.y+Math.sin(ang)*x;
          if(seeded(sx*0.37+row*13.1, sy*0.53-row*7.7) > 0.42) continue;   // ÉPARSE : ~40 % des briques
          var jx=(seeded(sx,sy+row)-0.5)*gap*1.5;
          c.beginPath(); c.rect(x+jx, yy, bl, bh); c.fill(); c.stroke();
        }
      }
      c.restore();
    }
  }
  /* ombre portée : peinte opaque sur un calque, puis posée en transparence → les ombres qui se croisent ne s'additionnent pas */
  var WALL_SHADOW_ALPHA = 0.26;
  var shadowLayer = document.createElement('canvas'), shadowCtx = shadowLayer.getContext('2d');
  function wallShadows(c,ws){
    var W=c.canvas.width, H=c.canvas.height;
    if(shadowLayer.width!==W || shadowLayer.height!==H){ shadowLayer.width=W; shadowLayer.height=H; }
    shadowCtx.setTransform(1,0,0,1,0,0); shadowCtx.clearRect(0,0,W,H);
    shadowCtx.setTransform(c.getTransform());
    shadowCtx.lineJoin='miter'; shadowCtx.miterLimit=4; shadowCtx.lineCap='square'; shadowCtx.strokeStyle=INK_COLOR;
    for(var i=0;i<ws.length;i++){
      var th=wallThick(ws[i]), off=Math.max(3, th*0.35);              // lumière du haut-gauche → ombre vers le bas-droite
      shadowCtx.save(); shadowCtx.translate(off,off);
      wallPath(shadowCtx,ws[i].points); shadowCtx.lineWidth=th+LINE_W*2; shadowCtx.stroke();
      shadowCtx.restore();
    }
    c.save(); c.setTransform(1,0,0,1,0,0); c.globalAlpha=WALL_SHADOW_ALPHA; c.globalCompositeOperation='source-over';
    c.drawImage(shadowLayer,0,0); c.restore();
  }
  function wallPass(c,list){
    var ws=[], i; for(i=0;i<list.length;i++){ if(list[i].points && list[i].points.length>=2) ws.push(list[i]); }
    if(!ws.length) return;
    wallShadows(c,ws);                                                 // 0) ombres portées, sous tous les murs
    c.save(); c.globalCompositeOperation='source-over'; c.lineJoin='miter'; c.miterLimit=4; c.lineCap='square';
    for(i=0;i<ws.length;i++){ wallPath(c,ws[i].points); c.lineWidth=wallThick(ws[i])+LINE_W*2; c.strokeStyle=INK_COLOR; c.stroke(); }   // tous les contours
    for(i=0;i<ws.length;i++){ wallPath(c,ws[i].points); c.lineWidth=wallThick(ws[i]); c.strokeStyle=PARCHMENT_COLOR; c.stroke(); }        // tous les intérieurs
    for(i=0;i<ws.length;i++){ wallBricks(c,ws[i]); }                                                                                    // briques
    c.restore();
  }
  function paintActive(c,obj){
    if(obj.type==='corridor') paintCorridorPreview(c,obj);
    else if(obj.type==='river') paintRiver(c,obj);
    else if(obj.type==='foliage') paintFoliage(c,obj);
    else if(obj.type==='pencil') paintPencil(c,obj);
    else if(obj.type==='meadow') paintMeadow(c,obj);
    else if(obj.type==='desert') paintDesert(c,obj);
    else if(obj.type==='wood') paintWood(c,obj);
    else if(obj.type==='door') paintDoor(c,obj);
    else if(obj.type==='secret') paintSecret(c,obj);
    else if(obj.type==='stairs') paintStairs(c,obj);
    else if(obj.type==='bridge') paintBridge(c,obj);
    else if(obj.type==='arrow') paintArrow(c,obj);
  }

  function distToSeg(p,a,b){
    var vx=b.x-a.x, vy=b.y-a.y, wx=p.x-a.x, wy=p.y-a.y;
    var c1=vx*wx+vy*wy; if(c1<=0) return Math.hypot(p.x-a.x,p.y-a.y);
    var c2=vx*vx+vy*vy; if(c2<=c1) return Math.hypot(p.x-b.x,p.y-b.y);
    var t=c1/c2; return Math.hypot(p.x-(a.x+vx*t), p.y-(a.y+vy*t));
  }
  function distToPolyline(p,pts){
    var d=Infinity; for(var i=0;i<pts.length-1;i++){ d=Math.min(d, distToSeg(p,pts[i],pts[i+1])); }
    if(pts.length===1) d=Math.hypot(p.x-pts[0].x,p.y-pts[0].y);
    return d;
  }
  function hitObject(o,p){
    if(o.type==='wood'){ return distToPolyline(p,o.points) <= o.width/2; }
    if(o.type==='desert'){ return distToPolyline(p,o.points) <= o.width/2; }
    if(o.type==='meadow'){ return distToPolyline(p,o.points) <= o.width/2; }
    if(o.type==='pencil'){ return distToPolyline(p,o.points) <= pencilWidth(o)/2 + 6; }
    if(o.type==='wall'){ return distToPolyline(p,o.points) <= wallThick(o)/2 + 6; }
    if(o.type==='corridor' || o.type==='river' || o.type==='foliage'){ return distToPolyline(p,o.points) <= (o.width/2 + 8); }
    if(o.type==='door' || o.type==='secret' || o.type==='stairs' || o.type==='bridge'){
      /* même géométrie que le dessin : un simple clic pose un objet centré de longueur par défaut */
      var A=o.a, B=o.b; if(Math.hypot(B.x-A.x,B.y-A.y)<6){ var hl=o.type==='bridge'?60:24; A={x:o.a.x-hl,y:o.a.y}; B={x:o.a.x+hl,y:o.a.y}; }
      var tol=o.type==='bridge'?Math.max(30,o.width||72)/2+8:o.type==='stairs'?Math.max(16,(o.width||40)*.7)/2+14:20;
      return distToSeg(p,A,B) <= Math.max(20,tol); }
    if(o.type==='arrow'){ return distToSeg(p,o.tip,o.tail) <= 12; }
    if(o.type==='icon'){ return Math.hypot(p.x-o.x, p.y-o.y) <= 22; }
    if(o.type==='svg'){ return Math.abs(p.x-o.x) <= (o.size||40)/2+4 && Math.abs(p.y-o.y) <= (o.size||40)/2+4; }
    if(o.type==='text'){
      var lines=String(o.text).split('\n'); var ml=0; for(var t=0;t<lines.length;t++){ if(lines[t].length>ml) ml=lines[t].length; }
      var bw=ml*11+24, bh=lines.length*22+16;
      return p.x>=o.x-4 && p.x<=o.x+bw+4 && p.y>=o.y-4 && p.y<=o.y+bh+4;
    }
    return false;
  }
  function renderAll(c, objects){
    freshTiles(); var i,o, by=function(t){ return objects.filter(function(q){ return q.type===t; }); };
    desertPass(c, by('desert')); meadowPass(c, by('meadow')); woodPass(c, by('wood'));
    var hp=c.createPattern(hatchTile,'repeat'); c.globalCompositeOperation='source-over';
    if(hp) objects.forEach(function(q){ if(q.type==='corridor') strokeHalo(c,q,hp); });
    riverPass(c, by('river'));
    objects.forEach(function(q){ if(q.type==='corridor') strokeWalls(c,q); });
    objects.forEach(function(q){ if(q.type==='corridor') strokeFloor(c,q); });
    foliagePass(c, by('foliage')); wallPass(c, by('wall'));
    ['bridge','stairs','door','secret','pencil','icon','svg','arrow','text'].forEach(function(t){ for(i=0;i<objects.length;i++){ o=objects[i]; if(o.type!==t) continue;
      if(t==='bridge') paintBridge(c,o); else if(t==='stairs') paintStairs(c,o); else if(t==='door') paintDoor(c,o); else if(t==='secret') paintSecret(c,o); else if(t==='pencil') paintPencil(c,o);
      else if(t==='icon') paintIcon(c,o); else if(t==='svg') paintSvgStamp(c,o); else if(t==='arrow') paintArrow(c,o); else paintText(c,o); } });
  }
  /* thème : encre noire sur parchemin (fond clair) ou bleu-gris clair sur fond sombre */
  var THEME='light';
  function setTheme(dark){ var k=dark?'dark':'light'; if(k===THEME) return false; THEME=k;
    INK_COLOR=dark?'#a3b2c7':'#241a12'; PARCHMENT_COLOR=dark?'#e4eaf2':'#ece0c3'; BRICK_FILL=dark?'#c9d3e0':'#d6c08f'; WOOD_FILL=dark?'#d9e0ea':'#e4d5b1';
    buildHatch(); woodTile=null; return true; }
  return { setTheme:setTheme, renderAll:renderAll, paintActive:paintActive, hitObject:hitObject, stampMarkup:stampMarkup, STAMPS:SVG_STAMPS, distToSeg:distToSeg, pencilWidth:pencilWidth };
})();
