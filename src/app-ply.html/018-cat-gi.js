const CAT_GI={all:['grid4','var(--ink-strong)'],melee:['x_melee1','#d23b3b'],fire:['x_fire1','#e07b1a'],energy:['x_energy1','#16a0c8'],weapon:['x_bomb','#e07b1a'],armor:['x_armor','#4c5bd4'],care:['medkit','#e0558f'],drug:['x_drug','#9a4fc9'],book:['x_book','#3a63b8'],misc:['x_gear','#8a6040'],backpack:['bag','#6f8a2a'],cyb:['chip','#5b6b80']};
const CAT_G=[['melee','Corps à corps'],['fire','Armes à feu'],['energy','Armes à énergie'],['weapon','Explosifs & autres armes'],['armor','Habits & armures'],['care','Soins & drogues'],['book','Livres'],['misc','Divers'],['backpack','Sacs'],['cyb','Cyber & mutations']];
function catAll(){ const own=new Map(CAT.map(x=>[x.cid,x]));
  return [...BASE_CAT.map(b=>Object.assign({col:'inv',base:true},b)), ...CAT.filter(x=>!x.del&&!BASE_BY[x.cid])]; }
function catGroup(x){ const g=catGroup0(x); return g==='drug'?'care':g; }
function catGroup0(x){ if(x.col==='cyb') return 'cyb'; const d=x.data; if(d&&d.cat==='explo') return 'weapon';
  if(x.g) return x.g; if(['melee','fire','energy','care','drug','book'].includes(d.cat)) return d.cat; if(isWeapon(d)) return 'fire';
  return isWeapon(d)?'weapon':d.itemType==='armor'?'armor':d.itemType==='backpack'?'backpack':'misc'; }
const CAT_SKIP={inv:['id','cid','zone','equipped'],cyb:['id','cid','bodyPart']};
const catData=(it,col)=>{ const o={}; Object.keys(it).forEach(k=>{ if(!CAT_SKIP[col].includes(k)) o[k]=it[k]; }); return o; };
const newCid=()=>'o'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function syncCat(){ let ch=false;
  [['inv',C.inventory],['cyb',C.cybernetics]].forEach(([col,L])=>L.forEach(it=>{
    if(!it.cid) it.cid=newCid();
    const d=catData(it,col), b=BASE_BY[it.cid];
    if(b){ if(JSON.stringify(b.data)===JSON.stringify(d)) return; it.cid=newCid(); }   // copie modifiée d'un objet de base : devient un objet à part
    const e=CAT.find(x=>x.cid===it.cid);
    if(!e){ CAT.push({cid:it.cid,col,data:d,at:Date.now()}); ch=true; }
    else if(!e.del&&JSON.stringify(e.data)!==JSON.stringify(d)){ e.data=d; e.at=Date.now(); ch=true; } }));
  if(ch) catDirty(); }
function mergeCat(items){ items.forEach(x=>{ if(!x||!x.cid) return; const e=CAT.find(y=>y.cid===x.cid); if(!e) CAT.push(x); else if((x.at||0)>(e.at||0)) Object.assign(e,x); }); }
function catSerialize(){ return JSON.stringify({format:'aldebaran-catalogue',version:1,savedAt:new Date().toISOString(),items:CAT},null,2); }
let catT=null; function catDirty(){ clearTimeout(catT); catT=setTimeout(()=>Store.saveCat(),800); }
let autoTimer=null;
function setupAutosave(){
  clearInterval(autoTimer);
  if(prefs.autosave>0) autoTimer=setInterval(async()=>{
    if(!dirty) return; Store.saveLocal(); Store.saveCat();
    if(dirHandle&&await dirOK(false)){ try{ await writeFolder(); }catch(e){} }
    dirty=false; lastSaved=new Date(); updateSaveState();
  },prefs.autosave*1000);
}
const flushSheet=()=>{ Store.saveLocal(); Store.saveCat(); };
window.addEventListener('beforeunload',flushSheet); window.addEventListener('pagehide',flushSheet); document.addEventListener('visibilitychange',()=>{ if(document.hidden) flushSheet(); });
/* filet de sécurité : toute modification de la fiche (même reçue du MJ) est sauvegardée en local dans les 5 s */
setInterval(()=>{ const b=Store.last; Store.saveLocal(); if(b&&Store.last!==b&&!dirty){ dirty=true; updateSaveState(); } },5000);

/* =========================================================
   RENDU
   ========================================================= */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
/* Code des Vagabonds : glyphes façon hobo code (craie). Un glyphe = Abside (haut) + Nef (lieu) + Dévot (habitants, dans la nef) + Crypte (bas) */
const VGLYPH=(()=>{ const st=(cx,cy,R,r)=>{ let d=''; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, q=i%2?r:R; d+=(i?'L':'M')+(cx+q*Math.cos(a)).toFixed(1)+' '+(cy+q*Math.sin(a)).toFixed(1); } return d+'Z'; };
  const G={ /* abside */ tetra:['a','M16 12V8a8 6 0 0 1 16 0v4M20 12V9.5M24 12V8.5M28 12V9.5'], kimagic:['a',st(24,8.2,5.4,2.2)], micropoint:['a','',[[18.5,10],[24,4.5],[29.5,10]]], zagzag:['a','M12 10l4-5 4 5 4-5 4 5 4-5 4 5'], parthenos:['a','M28 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0'], concurso:['a','M28 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0M18 13.5L30 2.5'],
    /* nef */ kaza:['n','M10 46V27L24 16l14 11v19z'], prech:['n','M10 46L24 20 38 46zM24 20v-6M21 16.5h6'], facto:['n','M9 46V25l7 5v-5l7 5v-5l7 5V17h6v29z'], pit:['n','M9 46V33a15 15 0 0 1 30 0v13M5 46h38'], hold:['n','M9 46V19h5v5h5v-5h5v5h5v-5h5v5h5v-5h0v27z'], dloh:['n','M5 24h38M10 18h28L24 46z'], rest:['n','M13 46V25a11 11 0 0 1 22 0v21M7 46h34'],
    /* dévot */ orez:['d','M19 34h10'], bah:['d','',[[24,33]],2.8], peek:['d','M26.4 31a2.4 2.4 0 1 1-4.8 0a2.4 2.4 0 1 1 4.8 0M24 33.4V38'], ymra:['d','M20 29l8 8M28 29l-8 8'], tsaeb:['d','M19 28l3 10M23.5 27l3 11M28 28l3 10'],
    /* crypte */ quake:['c','M8 53l6 6 5-6 6 6 5-6 6 6 5-6'], weed:['c','M14 61l-3-9M14 61l3-9M24 61l-3-9M24 61l3-9M34 61l-3-9M34 61l3-9'], flow:['c','M8 55q4-4 8 0t8 0 8 0 8 0M8 61q4-4 8 0t8 0 8 0 8 0'], smog:['c','M14 61a4 4 0 0 1 0-8 5 5 0 0 1 9.5-1.5 5 5 0 0 1 9.5 1.5 4 4 0 0 1 0 8z'], nu:['c','M24 52v9'], xued:['c','M20 52v9M28 52v9'], siort:['c','M16 52v9M24 52v9M32 52v9'] };
  const VB={a:'7 0 34 16',n:'3 11 42 37',d:'14 22 20 20',c:'4 48 40 16'};
  const part=k=>{ const g=G[k]; if(!g) return ''; return (g[1]?`<path d="${g[1]}"/>`:'')+(g[2]||[]).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${g[3]||1.9}" fill="currentColor" stroke="none"/>`).join(''); };
  const svg=(keys,vb,cls)=>`<svg class="${cls||'vg'}" viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><g filter="url(#vgChalk)">${keys.map(part).join('')}</g></svg>`;
  return { has:k=>!!G[k], one:k=>G[k]?svg([k],VB[G[k][0]]):'', all:keys=>svg(keys,'2 0 44 64','vgx'),
    defs:'<svg width="0" height="0" style="position:absolute"><filter id="vgChalk"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.3"/></filter></svg>' }; })();
/* lecteur de livre : couverture, page de titre, puis le texte découpé en pages qu'on tourne */
function bookRead(t,onBurn){ const d=(t&&t.data)||t||{}, cov=(t&&t.img)||d.cover||'', name=(t&&t.name)||d.name||'Livre', tx=String(d.text||(t&&t.note)||'').trim(), E=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  if(!document.getElementById('bk-css')){ const st=document.createElement('style'); st.id='bk-css'; st.textContent=`
.bkov{position:fixed;inset:0;z-index:2147483000;background:rgba(10,8,14,.72);display:grid;place-items:center;animation:bkf .25s ease-out}@keyframes bkf{from{opacity:0}}
.bkbook{position:relative;width:min(520px,94vw);height:min(740px,86dvh);background:#fbf7ee;border-radius:4px 10px 10px 4px;box-shadow:-10px 0 0 #2a2320 inset,0 0 0 1px #d8ccb3,6px 0 0 -2px #efe6d2,10px 0 0 -4px #e3d8c0,0 24px 60px rgba(0,0,0,.55);display:flex;flex-direction:column;overflow:hidden;color:#2a2520}
.bkpage{flex:1;position:relative;overflow:hidden;padding:46px 34px 62px 30px}
.bkpage.cov{padding:0;background:#14110e}.bkpage.cov img{width:100%;height:100%;object-fit:contain;display:block}
.bkin{height:100%;overflow:hidden;font:16px/1.62 Georgia,'Times New Roman',serif}.bkin p{margin:0 0 .85em;text-align:justify;hyphens:auto;-webkit-hyphens:auto}.bkin p.cont{text-indent:0}
.bkin p.bul{position:relative;padding-left:1.1em;text-align:left;margin-bottom:.55em}.bkin p.bul:not(.cont)::before{content:'•';position:absolute;left:.15em;color:#5a1d1d}.bkin p.sig{text-align:right;font-style:italic;color:#5a4a3a}.bkcut{border-top:2px dashed #8a7f72;margin:.6em 0 1.4em;position:relative;height:0}.bkcut::before{content:'✂';position:absolute;left:6px;top:-.85em;background:#fbf7ee;padding:0 4px;color:#5a4a3a;font-size:18px}
.bkg{display:flex;gap:12px;align-items:center;margin:0 0 .75em}.bkg .vg{flex:0 0 auto;width:54px;height:54px;padding:6px;border-radius:8px;background:#3b3a36;color:#f4f0e4;box-shadow:inset 0 0 8px rgba(0,0,0,.5)}.bkg b{display:block;font:700 15px Georgia,serif;color:#5a1d1d}.bkg span{display:block;font:14px/1.45 Georgia,serif}.bkgx{margin:.4em auto 1em;text-align:center}.bkgx .vgx{width:120px;height:174px;padding:10px;border-radius:10px;background:#3b3a36;color:#f4f0e4;box-shadow:inset 0 0 12px rgba(0,0,0,.55)}.bkgx figcaption{font:italic 14px/1.4 Georgia,serif;color:#5a4a3a;margin-top:6px}
.bkrunes{text-align:center;font-size:30px;letter-spacing:.35em;color:#b3261e;margin:.6em 0 .9em;text-shadow:0 0 8px rgba(255,120,40,.8);animation:bkrn 1.4s ease-in-out infinite alternate}@keyframes bkrn{to{text-shadow:0 0 18px rgba(255,160,40,1),0 0 4px #ff0}}
.bkbook.bkfire{animation:bkburn 2.6s ease-in forwards}.bkflames{position:fixed;pointer-events:none;z-index:3;mix-blend-mode:screen;animation:bkrise 2.4s ease-in forwards}
.bkflames i{position:absolute;bottom:0;width:46%;height:70%;border-radius:50% 50% 20% 20%/60% 60% 40% 40%;background:radial-gradient(50% 60% at 50% 75%,#fff6b0,#ffb52e 35%,#ff5a12 60%,rgba(200,20,0,0) 78%);filter:blur(5px);animation:bkflame .5s ease-in-out infinite alternate;transform-origin:50% 100%}
.bkflames i:nth-child(1){left:-8%}.bkflames i:nth-child(2){left:18%;height:85%;animation-duration:.42s}.bkflames i:nth-child(3){left:42%;height:78%;animation-duration:.55s}.bkflames i:nth-child(4){left:64%;height:90%;animation-duration:.47s}.bkflames i:nth-child(5){left:30%;width:60%;height:45%;animation-duration:.38s}
.bkflames b{position:absolute;bottom:10%;width:5px;height:5px;border-radius:50%;background:#ffd36a;box-shadow:0 0 6px #ff8a1a;animation:bkemb 1.6s ease-out infinite;opacity:0}
@keyframes bkemb{0%{opacity:1;transform:translate(0,0)}100%{opacity:0;transform:translate(14px,-260px)}}
@keyframes bkflame{to{transform:scale(1.12,1.25) skewX(4deg);filter:blur(6px) brightness(1.15)}}@keyframes bkrise{0%{clip-path:inset(100% 0 0);opacity:1}70%{clip-path:inset(0 0 0);opacity:1}100%{clip-path:inset(0 0 0);opacity:0}}
@keyframes bkburn{0%{filter:none}55%{filter:sepia(1) brightness(.7) contrast(1.4)}100%{filter:sepia(1) brightness(.15);opacity:0;transform:scale(.92) translateY(-14px)}}
.bkin p.q{font-weight:700;text-align:left;margin:1em 0 .4em;color:#3a2a1a}.bkin p.ans{text-align:left;padding-left:1.4em;text-indent:-1.2em;margin:0 0 .35em}
.bkin p.eo{font-style:italic;color:#8a7f72;font-size:14px;margin-top:-.45em}.bkin p.sp b{color:#5a1d1d;letter-spacing:.03em}.bkin p.sp:not(.eo){margin-bottom:.5em}.bkimg{display:block;max-width:150px;max-height:150px;margin:.2em auto .9em}
.bknk{margin:.3em 0 .9em;text-align:center;color:#2b2140}.bknk svg{max-width:100%;height:auto}.bknk figcaption{font:italic 13px Georgia,serif;color:#8a7f72;margin-top:2px}
.bksg{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px;margin:.3em 0 1em}.bksg>div{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 2px 6px;border:1px solid #e3d8c0;border-radius:8px;background:#fffdf7}
.bksg .g{height:40px;display:grid;place-items:center;color:#2b2140}.bksg .g svg{max-height:38px;max-width:56px;width:auto;height:auto}.bksg b{font:800 13px Bastos,Quicksand,sans-serif;color:#5a4a3a}.bksg i{font:italic 700 15px Georgia,serif;color:#6a3fb5}
.bkpr{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:0 0 .4em;font:15px Georgia,serif}.bkpr span{color:#8a7f72;min-width:30%}.bkpr span::after{content:' →';}.bkpr b{color:#6a3fb5}.bkpr i{font-style:normal;color:#8a7f72;font-size:13px}
.bkw{display:flex;align-items:center;gap:10px;margin:0 0 .55em}.bkw .s{flex:0 0 42%;color:#2b2140}.bkw .s svg{max-width:100%;height:auto;max-height:46px}.bkw b{display:block;font:700 16px Georgia,serif;color:#6a3fb5}.bkw small{display:block;font:13px Georgia,serif;color:#8a7f72}
.bkin h5{font:700 13px Bastos,Quicksand,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8a5a2e;margin:.9em 0 .45em}
.bkin h4{font:700 18px Georgia,serif;margin:.4em 0 .6em;color:#5a1d1d}
.bktitle{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px}.bktitle b{font:700 28px/1.2 Georgia,serif;letter-spacing:.02em}.bktitle i{font:15px Georgia,serif;color:#7a6c5c}
.bkin{font:16.5px/1.6 'Iowan Old Style','Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif;font-variant-numeric:oldstyle-nums;text-rendering:optimizeLegibility;font-kerning:normal}
.bkin p{margin:0;text-indent:1.4em;text-align:justify;hyphens:auto;-webkit-hyphens:auto;hyphenate-limit-chars:6 3 3;orphans:2;widows:2}
.bkin p.cont,.bkin h4+p,.bkin h5+p,.bkin .bkcut+p,.bkin p.lead,.bkin p.bul,.bkin p.q,.bkin p.ans,.bkin p.sig,.bkin p.sp,.bkin p.eo,.bkin p.bkv{text-indent:0}
.bkin p.brk{text-align-last:justify}
.bkin p.bul,.bkin p.ans,.bkin p.sp{margin-bottom:.35em}.bkin p.bul:last-child{margin-bottom:0}
.bkin p.lead::first-letter{float:left;font-size:3.35em;line-height:.82;padding:.06em .08em 0 0;color:#5a1d1d;font-weight:700}
.bkin h4{font:600 19px/1.3 'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif;font-variant:small-caps;letter-spacing:.06em;text-align:center;color:#5a1d1d;margin:.2em 0 1em;padding-bottom:.55em;position:relative}
.bkin h4::after{content:'';position:absolute;left:50%;bottom:0;width:56px;height:1px;background:#b9a27a;transform:translateX(-50%)}
.bkin p+h4,.bkin div+h4,.bkin figure+h4{margin-top:1.4em}
.bkin h5{font:700 12px Bastos,Quicksand,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#8a5a2e;margin:1.1em 0 .5em}
.bkin h4+h5{margin-top:0}
.bkrh{position:absolute;left:30px;right:118px;top:22px;text-align:left;font:600 10.5px Bastos,Quicksand,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#a8977e;border-bottom:1px solid #e6dcc6;padding-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bkfo{position:absolute;left:0;right:10px;bottom:24px;text-align:center;font:italic 13px Georgia,serif;color:#a8977e}
.bktitle hr{width:60px;border:0;border-top:2px solid #b89b6a}
.bkbar{position:absolute;left:0;right:10px;bottom:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px 12px 12px;pointer-events:none}.bkbar>*{pointer-events:auto}.bkn{padding:4px 12px;border-radius:999px;background:rgba(20,16,12,.55);color:#fff;font:600 12px Bastos,Quicksand,sans-serif;backdrop-filter:blur(4px)}
.bkbar button{width:40px;height:40px;border-radius:50%;border:1px solid rgba(216,204,179,.9);background:rgba(255,255,255,.88);box-shadow:0 2px 8px rgba(0,0,0,.25);display:grid;place-items:center;cursor:pointer;color:#5a4a3a}.bkbar button:disabled{opacity:0;pointer-events:none}
.bkdl{position:absolute;top:8px;right:48px;z-index:2;width:34px;height:34px;border-radius:50%;border:0;background:rgba(0,0,0,.45);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0}
.bkx{position:absolute;top:8px;right:8px;z-index:2;width:34px;height:34px;border-radius:50%;border:0;background:rgba(0,0,0,.45);color:#fff;font:700 18px/34px sans-serif;cursor:pointer}
.bkturn{animation:bkt .28s ease-out}.bkturn.back{animation-name:bkb}@keyframes bkt{from{opacity:0;transform:translateX(24px)}}@keyframes bkb{from{opacity:0;transform:translateX(-24px)}}`; document.head.appendChild(st); }
  const ov=document.createElement('div'); ov.className='bkov'; ov.innerHTML=`<div class="bkbook"><button class="bkx" type="button" aria-label="Fermer">×</button><button class="bkdl" type="button" title="Télécharger en PDF" aria-label="Télécharger en PDF"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></button><div class="bkpage"><div class="bkin"></div></div><div class="bkbar"><button type="button" data-d="-1" aria-label="Page précédente"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg></button><span class="bkn"></span><button type="button" data-d="1" aria-label="Page suivante"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button></div></div>`;
  document.body.appendChild(ov); if(!document.getElementById('vgChalk')) document.body.insertAdjacentHTML('beforeend',VGLYPH.defs); const page=ov.querySelector('.bkpage'), box=ov.querySelector('.bkin');
  /* découpage : on remplit une page jusqu'à ce qu'elle déborde, un paragraphe trop long est coupé au mot près */
  const NKL={JH:'J',E:'É'}, nkOk=typeof nkInline==='function', NKS=typeof nkSayTab==='function'?nkSayTab():{}, nkpr=w=>{ const p=typeof nkSay==='function'?nkSay(w):w; return {p,i:typeof nkIPA==='function'?nkIPA(p):''}; };
  const nkBlock=p=>{ let m;   /* blocs narakéens : signes et prononciations calculés par le moteur (suivent la table du MJ) */
    if((m=p.match(/^\[nk:([^\]|]+)(?:\|([^\]]*))?\]$/))) return {at:`<figure class="bknk">${nkOk?nkInline(m[1],26):E(m[1])}${m[2]!=null?`<figcaption>${E(m[2])}</figcaption>`:''}</figure>`};
    if((m=p.match(/^\[sg:([A-Z,]+)\]$/))) return {at:`<div class="bksg">${m[1].split(',').map(id=>`<div><span class="g">${typeof nkSign1==='function'?nkSign1(id):''}</span><b>${NKL[id]||id}</b><i>${E(NKS[id]||'')}</i></div>`).join('')}</div>`};
    if((m=p.match(/^\[pr:([^\]]+)\]$/))){ const x=nkpr(m[1]); return {at:`<div class="bkpr"><span>${E(m[1])}</span><b>${E(x.p)}</b><i>${E(x.i)}</i></div>`}; }
    if((m=p.match(/^\[w:([^\]]+)\]$/))){ const x=nkpr(m[1]); return {at:`<div class="bkw"><span class="s">${nkOk?nkInline(m[1],20):''}</span><span class="t"><b>${E(x.p)}</b><small>${E(m[1])} · ${E(x.i)}</small></span></div>`}; }
    return null; };
  const blocks=(tx?tx.replace(/^(#{2,3} [^\n]+)\n(?=[^\n])/gm,'$1\n\n').replace(/^● /gm,'• ').split(/\n{2,}/):['_Pages blanches._']).map(p=>nkBlock(p)||(p=>/^\[runes\]/.test(p)?{at:'<div class="bkrunes">🜔 🜂 🝧 🜲</div>',nb:1}:/^\[g:\w+\]/.test(p)?(m=>({at:`<div class="bkg">${VGLYPH.one(m[1])}<div><b>${E(m[2])}</b><span>${E(m[3]||'')}</span></div></div>`}))(p.match(/^\[g:(\w+)\]\s*(.+?)(?:\s+—\s+([\s\S]+))?$/)):/^\[gx:/.test(p)?(m=>({at:`<figure class="bkgx">${VGLYPH.all(m[1].split(','))}<figcaption>${E(m[2]||'')}</figcaption></figure>`}))(p.match(/^\[gx:([\w,]+)\]\s*([\s\S]*)$/)):/^> /.test(p)?{at:`<p class="bkv" style="text-indent:0;text-align:left;margin:0 0 .85em;line-height:1.5;font-size:.95em;hyphens:none;-webkit-hyphens:none">${p.split('\n').map(l=>`<span style="display:block;padding-left:1.2em;text-indent:-1.2em">${E(l.replace(/^> ?/,''))}</span>`).join('')}</p>`}:/^### /.test(p)?{h:2,t:p.slice(4)}:/^## /.test(p)?{h:1,t:p.slice(3)}:/^✂/.test(p)?{cut:1}:/^\[img:/.test(p)?{at:`<img class="bkimg" src="${E(p.slice(5,-1))}" alt="">`}:/^~ /.test(p)?{t:p.slice(2),c:'eo'+(/^[A-ZÉÈ]{3,}\s?:/.test(p.slice(2))?' sp':'')}:/^[A-ZÉÈ]{3,}\s?:/.test(p)?{t:p,c:'sp'}:/^\? /.test(p)?{t:p.slice(2),c:'q'}:/^[a-d]\. /.test(p)?{t:p,c:'ans'}:/^• /.test(p)?{t:p.slice(2),c:'bul'}:/^— /.test(p)?{t:p,c:'sig'}:{t:p})(p));
  const pages=[]; let cur=''; box.innerHTML='';
  const fits=()=>box.scrollHeight<=box.clientHeight+1;
  box.setAttribute('lang','fr');
  const brk=h=>h.replace(/<p class="([^"]*)">([^]*)<\/p>$/,(m,c,t)=>`<p class="${c} brk">${t}</p>`);   /* paragraphe coupé en bas de page : dernière ligne justifiée */
  const push=()=>{ const m=cur.match(/(?:<h[45]>[^]*?<\/h[45]>)+$/);   /* un titre ne finit jamais une page : il passe avec la suite */
    if(m&&m.index>0){ pages.push(cur.slice(0,m.index)); cur=m[0]; } else { pages.push(cur); cur=''; } };
  const lines=()=>{ const el=box.lastElementChild; if(!el) return 9; const lh=parseFloat(getComputedStyle(el).lineHeight)||24; return Math.round(el.getBoundingClientRect().height/lh); };
  let lead=false;
  for(let b of blocks){
    if(b.nb&&cur) push();   /* les runes ouvrent la dernière page */
    if(b.at){ box.innerHTML=cur+b.at; if(!fits()&&cur) push(); cur+=b.at; lead=false; continue; }   /* glyphe, strophe : bloc insécable */
    if(b.cut){ if(cur) push(); cur='<div class="bkcut"></div>'; continue; }   /* coupon : nouvelle page, pointillés de découpe en tête */
    if(b.h){ const h=b.h===2?`<h5>${E(b.t)}</h5>`:`<h4>${E(b.t)}</h4>`; box.innerHTML=cur+h+'<p>x<br>x<br>x</p>'; if(!fits()&&cur) push(); cur+=h; lead=b.h===1; continue; }   /* un titre garde au moins trois lignes sous lui */
    let words=b.t.split(/\s+/), cont=false; const cls=(b.c||'')+(lead&&!b.c?' lead':''); lead=false;
    while(words.length){ const p=w=>`<p class="${cls}${cont?' cont':''}">${(h=>/\bsp\b/.test(b.c||'')&&!cont?h.replace(/^([^:]{2,22}:)/,'<b>$1</b>'):h)(E(w.join(' ')))}</p>`; box.innerHTML=cur+p(words); if(fits()){ cur+=p(words); break; }
      let lo=0, hi=words.length; while(lo<hi){ const m=Math.ceil((lo+hi)/2); box.innerHTML=cur+p(words.slice(0,m)); if(fits()) lo=m; else hi=m-1; }
      if(lo>0&&cur){ box.innerHTML=cur+p(words.slice(0,lo)); if(lines()<2) lo=0; }   /* pas de ligne orpheline en bas de page */
      if(lo>0&&lo<words.length){ box.innerHTML=p(words.slice(lo)); if(lines()<2&&lo>8) lo-=6; }   /* ni veuve en haut de la suivante */
      if(lo===0){ if(cur){ push(); continue; } lo=1; }
      cur+=brk(p(words.slice(0,lo))); push(); words=words.slice(lo); cont=true; } }
  if(cur) pages.push(cur);
  const all=[...(cov?['__cov']:[]),'__title',...pages]; let i=0;
  const show=dir=>{ const P=all[i]; page.classList.toggle('cov',P==='__cov'); page.innerHTML=P==='__cov'?`<img src="${cov}" alt="">`:`${P==='__title'?'':`<div class="bkrh">${E(name)}</div>`}<div class="bkin" lang="fr">${P==='__title'?`<div class="bktitle"><b>${E(name)}</b><hr>${d.theme?`<i>${E(d.theme)}</i>`:''}${d.author?`<i>${E(d.author)}</i>`:''}</div>`:P}</div>`;
    if(dir){ page.classList.remove('bkturn','back'); void page.offsetWidth; page.classList.add('bkturn'); if(dir<0) page.classList.add('back'); }
    ov.querySelector('.bkn').textContent=`${i+1} / ${all.length}`; ov.querySelector('[data-d="-1"]').disabled=i===0; ov.querySelector('[data-d="1"]').disabled=i===all.length-1; };
  let burnt=false;
  const burn=()=>{ if(burnt||!d.burn) return; burnt=true; setTimeout(()=>{ if(!ov.isConnected) return; const bk=ov.querySelector('.bkbook'), r=bk.getBoundingClientRect(), fl=document.createElement('div'); fl.className='bkflames'; fl.style.cssText=`left:${r.left}px;top:${r.top-r.height*.25}px;width:${r.width}px;height:${r.height*1.25}px`; fl.innerHTML='<i></i><i></i><i></i><i></i><i></i>'+Array.from({length:14},(_,k)=>`<b style="left:${(5+Math.random()*90).toFixed(0)}%;animation-delay:${(Math.random()*1.6).toFixed(2)}s"></b>`).join(''); ov.appendChild(fl); bk.classList.add('bkfire'); setTimeout(()=>{ close(); onBurn&&onBurn(); },2600); },1800); };   /* runes : le livre s'embrase en arrivant à la dernière page */
  const go=dd=>{ const n=Math.max(0,Math.min(all.length-1,i+dd)); if(n!==i){ i=n; show(dd); if(i===all.length-1) burn(); } };
  const close=()=>{ ov.remove(); document.removeEventListener('keydown',key,true); };
  const key=e=>{ if(e.key==='ArrowRight'){ go(1); e.preventDefault(); e.stopPropagation(); } else if(e.key==='ArrowLeft'){ go(-1); e.preventDefault(); e.stopPropagation(); } else if(e.key==='Escape'){ close(); e.preventDefault(); e.stopPropagation(); } };
  document.addEventListener('keydown',key,true);
  const pdf=()=>{ const css=(document.getElementById('bk-css')||{}).textContent||'', w=window.open('','_blank'); if(!w){ (typeof toast==='function'?toast:alert)('Fenêtre bloquée par le navigateur'); return; }   /* livre complet, mis en page pour l'impression : Enregistrer en PDF */
    const T=`<div class="bktitle"><b>${E(name)}</b><hr>${d.theme?`<i>${E(d.theme)}</i>`:''}${d.author?`<i>${E(d.author)}</i>`:''}</div>`;
    w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${E(name)}</title><style>${css}
@page{size:A5;margin:14mm 13mm}html,body{margin:0;background:#fff}.bkin{height:auto;overflow:visible}.pg{break-after:page}.pg:last-child{break-after:auto}.cov{height:182mm;display:flex;align-items:center;justify-content:center}.cov img{max-width:100%;max-height:182mm}.ttl{height:182mm}.ttl .bktitle{height:100%}
.bkin h4,.bkin h5{break-after:avoid}.pg.bkin h4:not(:first-child){break-before:page}.bknk,.bksg,.bkw,.bkpr,.bkg,.bkgx,.bkimg{break-inside:avoid}</style></head><body>
${cov?`<div class="pg cov"><img src="${new URL(cov,location.href).href}" alt=""></div>`:''}<div class="pg ttl bkin">${T}</div><div class="pg bkin">${pages.join('')}</div>${typeof VGLYPH!=='undefined'?VGLYPH.defs:''}</body></html>`);
    w.document.close(); const go=()=>{ try{ w.focus(); w.print(); }catch(e){} }; w.onload=()=>setTimeout(go,300); setTimeout(()=>{ if(w.document.readyState==='complete') go(); },1500); };
  ov.onclick=e=>{ if(e.target.closest('.bkdl')) return pdf(); if(e.target===ov||e.target.closest('.bkx')) return close(); const b=e.target.closest('[data-d]'); if(b) go(+b.dataset.d); };
  let sx=null; page.onpointerdown=e=>{ sx=e.clientX; }; page.onpointerup=e=>{ if(sx==null) return; const dx=e.clientX-sx; sx=null; if(Math.abs(dx)>40) go(dx<0?1:-1); else if(e.clientX>page.getBoundingClientRect().left+page.clientWidth*.6) go(1); else if(e.clientX<page.getBoundingClientRect().left+page.clientWidth*.4) go(-1); };   /* glisser ou toucher le bord pour tourner la page */
  show(0); }

/* ACCESSIBILITÉ (MJ et Aventurier) : animations réduites, taille du texte, contraste renforcé, libellés des boutons-icônes.
   Réglages propres à l'appareil (localStorage « adb-a11y »). « Animations réduites » suit par défaut le réglage du système. */
const A11Y=(()=>{ let P={rm:'auto',fs:1,hc:false,tv:'min',gore:.1}; try{ Object.assign(P,JSON.parse(localStorage.getItem('adb-a11y')||'{}')); }catch(e){}
  const mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null, H=document.documentElement;
  const rmOn=()=>P.rm==='on'||(P.rm==='auto'&&!!(mq&&mq.matches));
  const css=document.createElement('style'); css.id='a11y-css'; css.textContent=`
html.rm *,html.rm *::before,html.rm *::after{animation-duration:.001ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}
html.rm .hboom,html.rm .bkflames,html.rm .hshell{display:none!important}
html.fsb dialog{zoom:var(--a11y-fs,1);max-width:calc((100vw - 16px)/var(--a11y-fs,1))!important;max-height:calc((100dvh - 16px)/var(--a11y-fs,1))!important}
html.fsb .bkin,html.fsb .chrono .chl,html.fsb .card .cbody,html.fsb .drawer>:not(header),html.fsb .ds,html.fsb .iic-tip{zoom:var(--a11y-fs,1)}
html.hc .hubt .hb-deco,html.hc .hubt .hb-fx{filter:brightness(.42) saturate(.6)!important}
html.hc .hubt .hs .nm{background:#000!important;color:#fff!important;font-size:13.5px}
html.hc .hubt .hs .pf{box-shadow:0 0 0 3px #fff,0 0 0 5px #000!important}
html.hc .hst{transform:scale(1.25);transform-origin:50% 100%}
html.hc .meta,html.hc small,html.hc .cap{color:#222!important}
.hleg-b{position:absolute;left:12px;bottom:12px;z-index:900;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(14,12,18,.78);color:#fff;font:800 17px/1 Bastos,Quicksand,sans-serif;cursor:pointer}
.hleg{position:absolute;left:12px;bottom:56px;z-index:900;max-height:60%;overflow:auto;background:rgba(252,250,245,.96);color:#2a2630;border-radius:12px;padding:10px 12px;display:grid;grid-template-columns:1fr 1fr;gap:5px 14px;font:600 12.5px Bastos,Quicksand,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5)}
.hleg[hidden]{display:none}.hleg h5{grid-column:1/-1;margin:0 0 4px;font:700 11px Bastos,Quicksand,sans-serif;letter-spacing:.2em;color:#8a6a1a}.hleg div{display:flex;align-items:center;gap:7px}.hleg svg{width:18px;height:18px;flex:0 0 auto}`;
  document.head.appendChild(css);
  const apply=()=>{ H.classList.toggle('rm',rmOn()); H.classList.toggle('hc',!!P.hc); H.classList.toggle('fsb',+P.fs!==1); H.style.setProperty('--a11y-fs',String(+P.fs||1)); };
  if(mq&&mq.addEventListener) mq.addEventListener('change',apply);
  /* les animations lancées en JavaScript (douilles, chocs, explosions…) sont raccourcies aussi */
  const an=Element.prototype.animate; Element.prototype.animate=function(k,o){ if(H.classList.contains('rm')){ o=typeof o==='number'?1:Object.assign({},o,{duration:1,delay:0,iterations:1}); } return an.call(this,k,o); };
  /* boutons-icônes sans texte : leur infobulle devient leur nom pour les lecteurs d'écran */
  const label=root=>{ (root||document).querySelectorAll('button[title]:not([aria-label]),[role=button][title]:not([aria-label])').forEach(b=>{ if(!b.textContent.trim()) b.setAttribute('aria-label',b.title); }); (root||document).querySelectorAll('[title]').forEach(e=>{ if(e instanceof SVGElement&&e.tagName.toLowerCase()!=='svg') return; const t=e.getAttribute('title'); if(t&&!e.hasAttribute('aria-label')&&!e.textContent.trim()) e.setAttribute('aria-label',t); e.removeAttribute('title'); });   /* pas d'infobulles */ };
  let lt=0; new MutationObserver(()=>{ if(lt) return; lt=setTimeout(()=>{ lt=0; label(); },120); }).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['title']});
  const save=()=>{ try{ localStorage.setItem('adb-a11y',JSON.stringify(P)); }catch(e){} apply(); };
  apply(); setTimeout(label,300);
  return { P, apply, rmOn,
    html:()=>`<div class="subttl">Accessibilité</div>
      <div class="kv"><label for="a11y-rm">Animations</label><select class="line-in" id="a11y-rm"><option value="auto"${P.rm==='auto'?' selected':''}>Comme l'appareil</option><option value="on"${P.rm==='on'?' selected':''}>Réduites</option><option value="off"${P.rm==='off'?' selected':''}>Toutes</option></select></div>
      <div class="kv"><label for="a11y-fs">Taille du texte</label><select class="line-in" id="a11y-fs">${[[1,'Normale'],[1.15,'Grande'],[1.3,'Très grande']].map(([v,l])=>`<option value="${v}"${+P.fs===v?' selected':''}>${l}</option>`).join('')}</select></div>
      <div class="kv" hidden><label for="a11y-tv">Vue de la table</label><select class="line-in" id="a11y-tv">${[['min','Minimale (volets)'],['fps','À la première personne'],['ortho','Vue de dessus']].map(([v,l])=>`<option value="${v}"${(P.tv||'min')===v?' selected':''}>${l}</option>`).join('')}</select></div>
      <div class="gl-gauge" style="margin:10px 0 12px"><label for="a11y-gore" style="display:block;font-weight:600;margin-bottom:6px">Sang à l'écran</label><input type="range" id="a11y-gore" min="0" max="100" step="1" value="${Math.round((P.gore??.1)*100)}" style="width:100%;accent-color:#8a0f12"><div style="display:flex;justify-content:space-between;font-size:10.5px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;opacity:.75"><span>Bloodless</span><b style="color:#a3201a;letter-spacing:.16em">HÉMORRAGIQUE</b></div></div>
      <label class="switch"><input type="checkbox" id="a11y-hc"${P.hc?' checked':''}>Contraste renforcé (décor assombri, noms et états plus lisibles)</label>`,
    wire:()=>{ const g=id=>document.getElementById(id); if(!g('a11y-rm')) return; g('a11y-rm').onchange=e=>{ P.rm=e.target.value; save(); }; g('a11y-fs').onchange=e=>{ P.fs=+e.target.value; save(); }; g('a11y-hc').onchange=e=>{ P.hc=e.target.checked; save(); }; if(g('a11y-gore')) g('a11y-gore').onchange=e=>{ P.gore=+e.target.value/100; save(); if(typeof vehToFrame==='function') vehToFrame(); }; if(g('a11y-tv')) g('a11y-tv').onchange=e=>{ P.tv=e.target.value; save(); if(typeof vehToFrame==='function') vehToFrame(); }; } }; })();

/* paramètres en onglets : chaque intertitre (.subttl) devient un onglet ; le pied de fenêtre reste visible */
function dlgTabs(key){ const B=document.getElementById('dlg-body')||document.querySelector('dialog[open]'); if(!B) return; const H=[...B.children].filter(e=>e.classList&&e.classList.contains('subttl')); if(H.length<2) return;
  const foot=[...B.children].filter(e=>e.classList.contains('actions')).pop(), bar=document.createElement('div'); bar.className='dtabs'; bar.setAttribute('role','tablist'); H[0].before(bar);
  const panes=H.map(h=>{ const pn=document.createElement('div'); pn.className='dpane'; pn.setAttribute('role','tabpanel'); h.before(pn); let n=h; while(n&&n!==foot&&!(n!==h&&n.classList&&n.classList.contains('subttl'))){ const nx=n.nextElementSibling; if(n!==h) pn.appendChild(n); n=nx; } return {lbl:h.textContent.trim(),pn,h}; });
  panes.forEach(x=>x.h.remove()); let cur=0; try{ cur=Math.min(panes.length-1,+localStorage.getItem('adb-dtab-'+key)||0); }catch(e){}
  const show=i=>{ cur=i; panes.forEach((x,k)=>{ x.pn.hidden=k!==i; x.b.classList.toggle('on',k===i); x.b.setAttribute('aria-selected',k===i); }); try{ localStorage.setItem('adb-dtab-'+key,i); }catch(e){} };
  panes.forEach((x,k)=>{ const b=document.createElement('button'); b.type='button'; b.setAttribute('role','tab'); b.textContent=x.lbl; b.onclick=()=>show(k); bar.appendChild(b); x.b=b; }); show(cur);
  if(!document.getElementById('dtabs-css')){ const st=document.createElement('style'); st.id='dtabs-css'; st.textContent=`.dtabs{display:flex;gap:4px;border-bottom:1px solid var(--rule,#ddd);margin:4px 0 14px;overflow-x:auto;scrollbar-width:none}.dtabs button{flex:0 0 auto;background:none;border:0;border-bottom:2px solid transparent;padding:8px 12px 7px;font:600 12px var(--f-title,inherit);letter-spacing:.16em;text-transform:uppercase;color:var(--ink-soft,#888);cursor:pointer;margin-bottom:-1px}.dtabs button.on{color:var(--ink-strong,#222);border-bottom-color:currentColor}.dpane{min-height:260px}@media (max-width:600px){.dtabs button{letter-spacing:.05em;padding:8px 8px 7px;font-size:11.5px}}`; document.head.appendChild(st); } }

/* ADB MAP : la carte d'Aldébaran (vectorielle), façon appli de cartes.
   Joueur : neige « NO SIGNAL » tant que le MJ n'a pas activé le GPS ; sinon la carte, « VOUS ÊTES ICI », 5 épingles mémoire, la règle, recentrer.
   MJ : interrupteur GPS, pion du groupe et 5 épingles à glisser depuis la barre du bas (grisés une fois posés ; un clic sur un grisé le reprend). */
const ADMAP={ SRC:'res/map/aldebaran.svg', W:7680, H:4320,
  PLACES:[['Edenia',4288,1912],['Naraka',4800,2144],['Tartaros',4872,1696],['Tenoktitlan',4112,2488],['Viridania',4732,2768],['Cryos',4792,1136],['Le Pilier',3784,1420],
    ['Kryptopia',2884,1700],['Le Levant',2416,2048],['Rimland',2724,3188],['Eastern',5956,1856],['Nebula',5680,3260]],
  LAYERS:[['Nomenclature','Noms'],['Routes','Routes'],['Ruelles_et_sentiers','Sentiers'],['Batiments','Bâtiments']],
  KM:2500/Math.hypot(4882-4181,1882-1784),   /* étalon : la ville de la côte (Edenia) → la ville du désert (Tartaros) = 2 500 km */
  PCOL:['#e8433a','#f08a24','#e6b800','#2fa84f','#8a4fd8'] };
let ADM_TXT=null;
const admLoad=()=>ADM_TXT||(ADM_TXT=fetch(ADMAP.SRC).then(r=>{ if(!r.ok) throw new Error(r.status); return r.text(); }).catch(e=>{ ADM_TXT=null; throw e; }));
const ADM_PIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-7.2 7-12.5A7 7 0 0 0 5 9.5C5 14.8 12 22 12 22z" fill="currentColor"/><circle cx="12" cy="9.5" r="2.8" fill="#fff"/></svg>';
const ADM_I={ q:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>', ly:'<path d="M12 3 2.5 8 12 13l9.5-5z"/><path d="m2.5 12.5 9.5 5 9.5-5"/><path d="m2.5 16.8 9.5 5 9.5-5"/>', plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>',
  me:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/><circle cx="12" cy="12" r="7"/>', ru:'<path d="M3 16.5 16.5 3 21 7.5 7.5 21z"/><path d="M7 13l1.8 1.8M9.8 10.2l1.8 1.8M12.6 7.4l1.8 1.8"/>', grp:'<circle cx="9" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M3.5 19c0-3 2.5-5.3 5.5-5.3s5.5 2.3 5.5 5.3M14.5 14.2c3 0 6 1.8 6 4.8"/>' };
const admIco=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ADM_I[k]}</svg>`;
/* o : { mj, gps:()=>({on,pos,label}), onSetPos:(x,y)=>{}, panel:html (MJ) } */
function admMount(host,o){ o=o||{}; if(host._adm){ host._adm.refresh(); return host._adm; }
  host.innerHTML=`<div class="adm"><div class="adm-v"></div><div class="adm-pins"></div><canvas class="adm-snow" hidden></canvas><div class="adm-ns" hidden><b>NO SIGNAL</b><span>C.A.R.T.E recherche votre position<i>.</i><i>.</i><i>.</i></span></div><div class="adm-crt" hidden></div><div class="adm-tv" hidden><i class="adm-gb"></i></div>
    <svg class="adm-ms"></svg><div class="adm-dock"><div class="adm-dg">${o.mj?`<button type="button" class="adm-dk grp" data-k="grp" aria-label="Pion du groupe">${admIco('grp')}</button>`:''}${ADMAP.PCOL.map((c,i)=>`<button type="button" class="adm-dk" data-k="${i}" style="color:${c}" aria-label="Épingle ${i+1}">${ADM_PIN}</button>`).join('')}</div><div class="adm-dg adm-tools"><button type="button" class="adm-b" data-a="me" aria-label="Recentrer sur le groupe">${admIco('me')}</button><button type="button" class="adm-b" data-a="ru" aria-label="Mesurer une distance" aria-pressed="false">${admIco('ru')}</button><button type="button" class="adm-b" data-a="out" aria-label="Dézoomer">${admIco('minus')}</button><button type="button" class="adm-b" data-a="in" aria-label="Zoomer">${admIco('plus')}</button></div>${o.dock?`<div class="adm-dg">${o.dock}</div>`:''}</div></div>`;   /* une seule barre en bas, pleine largeur, avec toutes les options */
  const R=host.querySelector('.adm'), Vw=R.querySelector('.adm-v'), PN=R.querySelector('.adm-pins'), SN=R.querySelector('.adm-snow'), NS=R.querySelector('.adm-ns');
  let svg=null, V={x:ADMAP.W*.58,y:ADMAP.H*.5,z:.2}, V0=null, cT=0, W=0, H=0, raf=0, place=null, snowOn=false, meas=null, drag=null; const MS=R.querySelector('.adm-ms'), DK=R.querySelector('.adm-dock');
  const pinsOf=()=>(o.getPins&&o.getPins())||{grp:null,p:[]};
  const zMin=()=>Math.max(W/ADMAP.W,H/ADMAP.H), zMax=()=>3.2;
  const clampV=()=>{ V.z=Math.max(zMin(),Math.min(zMax(),V.z)); const hw=W/2/V.z, hh=H/2/V.z; V.x=Math.max(hw,Math.min(ADMAP.W-hw,V.x)); V.y=Math.max(hh,Math.min(ADMAP.H-hh,V.y)); };   /* bloqué aux bords de la carte : jamais de vide autour */
  /* rendu : la carte est dessinée avec une marge (×2) ; pendant un geste on ne fait que la déplacer, on la redessine net quand le doigt s'arrête */
  const commit=()=>{ cT=0; if(!svg) return; V0={...V}; const w=W*2/V.z, h=H*2/V.z; svg.setAttribute('viewBox',`${(V.x-w/2).toFixed(1)} ${(V.y-h/2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`); svg.style.transform=''; };
  const apply=()=>{ raf=0; if(svg&&V0){ const s=V.z/V0.z, tx=(V0.x-V.x)*V.z+W*(1-s)/2*2-W*(1-s)/2, ty=(V0.y-V.y)*V.z+H*(1-s)/2*2-H*(1-s)/2; svg.style.transform=`translate(${((V0.x-V.x)*V.z+W*(1-s)).toFixed(1)}px,${((V0.y-V.y)*V.z+H*(1-s)).toFixed(1)}px) scale(${s.toFixed(4)})`; }
    pins(); clearTimeout(cT); cT=setTimeout(commit,140); };
  const draw=()=>{ clampV(); if(!raf) raf=requestAnimationFrame(apply); };
  const toScr=(x,y)=>[(x-V.x)*V.z+W/2,(y-V.y)*V.z+H/2], toMap=(sx,sy)=>[(sx-W/2)/V.z+V.x,(sy-H/2)/V.z+V.y];
  function pins(){ const S0=pinsOf(), L=[]; if(S0.grp) L.push({x:S0.grp.x,y:S0.grp.y,cls:'me',k:o.mj?'grp':'',t:o.mj?'Groupe':'VOUS ÊTES ICI'}); (S0.p||[]).forEach((q,i)=>{ if(q) L.push({x:q.x,y:q.y,cls:'mm',k:String(i),c:ADMAP.PCOL[i],n:i+1}); }); if(place) L.push({x:place[1],y:place[2],cls:'pl',t:place[0]});
    if(drag&&drag.on&&drag.mx!=null) L.forEach(p=>{ if(p.k===drag.k){ p.x=drag.mx; p.y=drag.my; } });
    PN.innerHTML=L.map(p=>{ const [sx,sy]=toScr(p.x,p.y); return `<div class="adm-pin ${p.cls}"${p.k!==undefined&&p.k!==''?` data-k="${p.k}"`:''} style="left:${sx.toFixed(1)}px;top:${sy.toFixed(1)}px${p.c?';color:'+p.c:''}">${p.cls==='me'?'<i></i>':ADM_PIN}${p.t?`<span>${p.t}</span>`:''}</div>`; }).join('');
    DK.querySelectorAll('.adm-dk').forEach(b=>{ const k=b.dataset.k, on=k==='grp'?!!S0.grp:!!(S0.p||[])[+k]; b.classList.toggle('used',on); b.setAttribute('aria-pressed',on?'true':'false'); });
    if(meas&&meas.length){ const P2=meas.map(m=>toScr(m.x,m.y)); let h=''; if(P2.length>1){ const km=Math.hypot(meas[1].x-meas[0].x,meas[1].y-meas[0].y)*ADMAP.KM, mx=(P2[0][0]+P2[1][0])/2, my=(P2[0][1]+P2[1][1])/2; h=`<line x1="${P2[0][0]}" y1="${P2[0][1]}" x2="${P2[1][0]}" y2="${P2[1][1]}"/><g transform="translate(${mx},${my})"><rect x="-58" y="-14" width="116" height="28" rx="14"/><text text-anchor="middle" dy="5">${km<10?km.toFixed(1):Math.round(km).toLocaleString('fr-FR')} km</text></g>`; } MS.innerHTML=h+P2.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6"/>`).join(''); } else MS.innerHTML=''; }
  function size(){ const r=R.getBoundingClientRect(); W=r.width; H=r.height; if(svg){ svg.style.left=(-W/2)+'px'; svg.style.top=(-H/2)+'px'; svg.setAttribute('width',W*2); svg.setAttribute('height',H*2); } SN.width=Math.max(1,W/3|0); SN.height=Math.max(1,H/3|0); clampV(); commit(); pins(); }
  function fly(x,y,z){ const a={...V}, b={x,y,z:z||Math.max(V.z,.45)}, t0=performance.now(); const st=now=>{ const k=Math.min(1,(now-t0)/650), e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2; V.x=a.x+(b.x-a.x)*e; V.y=a.y+(b.y-a.y)*e; V.z=a.z*Math.pow(b.z/a.z,e); clampV(); apply(); if(k<1) requestAnimationFrame(st); }; requestAnimationFrame(st); }
  /* neige NO SIGNAL */
  function snow(){ if(!snowOn||!R.isConnected) return; const x=SN.getContext('2d'), d=x.createImageData(SN.width,SN.height), a=d.data; for(let i=0;i<a.length;i+=4){ const v=Math.random()*255|0; a[i]=a[i+1]=a[i+2]=v; a[i+3]=255; } x.putImageData(d,0,0); setTimeout(()=>requestAnimationFrame(snow),60); }
  let wasOff=null;
  function refresh(){ const off=!o.mj&&!(o.gpsOn&&o.gpsOn()); NS.hidden=!off; SN.hidden=!off; R.querySelector('.adm-crt').hidden=!off; R.querySelector('.adm-tv').hidden=off||!!o.mj; if(!off&&!o.mj) tvGlitch(); R.classList.toggle('off',off); if(off&&!snowOn){ snowOn=true; snow(); } if(!off) snowOn=false;
    if(wasOff===true&&!off) intro(); wasOff=off; pins(); }
  /* ouverture du GPS (joueur) : le logo C.A.R.T.E — le cercle, le satellite qui arrive comme l'astéroïde de l'ouverture — puis les bandes de couleur ferment l'écran et s'ouvrent sur la carte */
  let tvT=0; function tvGlitch(){ if(tvT||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const go=()=>{ tvT=0; if(!R.isConnected) return; const tv=R.querySelector('.adm-tv'); if(tv.hidden) return;
      if(!document.hidden&&R.offsetParent){ const gb=tv.firstElementChild, big=Math.random()<.3;
        gb.style.top=(Math.random()*85)+'%'; gb.style.height=(2+Math.random()*(big?18:6))+'%'; R.classList.remove('gl','gl2'); void R.offsetWidth; R.classList.add(big?'gl2':'gl');
        setTimeout(()=>R.classList.remove('gl','gl2'),big?380:200); }
      tvT=setTimeout(go,3500+Math.random()*9000); };
    tvT=setTimeout(go,2500+Math.random()*4000); }
  function intro(){ if(o.mj||R.querySelector('.adm-in')) return; const I=document.createElement('div'); I.className='adm-in';
    I.innerHTML=`<div class="ai-l"><img class="ai-rf" src="res/gps/ringfull.png?v=657" alt=""><img class="ai-r" src="res/gps/ring.png?v=657" alt=""><img class="ai-s" src="res/gps/sat.png?v=657" alt=""></div><div class="ai-t">${'C.A.R.T.E'.split('').map((c,i)=>`<span style="--d:${(1.45+i*.07).toFixed(2)}s">${c}</span>`).join('')}</div><div class="ai-st">Calculateur Automatique de Repérage Terrestre et Extraterrestre</div><div class="ai-b">${['--c-for,#c79600','--c-res,#2b79bd','--c-cha,#33964d','--c-sav,#d24c4c','--c-dex,#d2569a','--c-per,#7a5cc9'].map((c,i)=>`<i style="--bc:var(${c});--k:${i}"></i>`).join('')}</div>`;
    R.appendChild(I); const done=()=>{ if(!I.isConnected) return; I.classList.add('out'); setTimeout(()=>I.remove(),900); };
    const reduce=document.documentElement.classList.contains('rm'); const T=setTimeout(()=>I.classList.add('close'),reduce?300:2900), T2=setTimeout(done,reduce?700:3550);
    I.addEventListener('pointerdown',e=>{ e.stopPropagation(); clearTimeout(T); clearTimeout(T2); I.classList.add('close'); setTimeout(done,500); }); }
  /* gestes : glisser, pincer, molette */
  const P=new Map(); let g0=null;
  /* épingles : depuis la barre (glisser) ou déjà posées (déplacer) ; un clic sur un pion grisé le reprend */
  const pinDown=(e,k,fromDock)=>{ e.preventDefault(); e.stopPropagation(); drag={k,fromDock,sx:e.clientX,sy:e.clientY,on:false,id:e.pointerId}; try{ R.setPointerCapture(e.pointerId); }catch(er){} };
  DK.addEventListener('pointerdown',e=>{ const b=e.target.closest('.adm-dk'); if(!b) return; pinDown(e,b.dataset.k,true); });
  PN.addEventListener('pointerdown',e=>{ const p=e.target.closest('.adm-pin[data-k]'); if(!p) return; pinDown(e,p.dataset.k,false); });
  R.addEventListener('pointermove',e=>{ if(!drag||e.pointerId!==drag.id) return; if(!drag.on&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<6) return; drag.on=true; const r=R.getBoundingClientRect(); [drag.mx,drag.my]=toMap(e.clientX-r.left,e.clientY-r.top);
    let gh=R.querySelector('.adm-gh'); if(drag.fromDock){ if(!gh){ gh=document.createElement('div'); gh.className='adm-gh'; const b=DK.querySelector(`[data-k="${drag.k}"]`); gh.innerHTML=b?b.innerHTML:''; gh.style.color=b?b.style.color:''; R.appendChild(gh); } gh.style.left=(e.clientX-r.left)+'px'; gh.style.top=(e.clientY-r.top)+'px'; } else pins(); },true);
  const pinUp=e=>{ if(!drag||e.pointerId!==drag.id) return false; const d=drag; drag=null; const gh=R.querySelector('.adm-gh'); if(gh) gh.remove(); const r=R.getBoundingClientRect(), inMap=e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom&&!document.elementFromPoint(e.clientX,e.clientY)?.closest('.adm-dock,.adm-top,.adm-side');
    const S0=pinsOf(), placed=d.k==='grp'?!!S0.grp:!!(S0.p||[])[+d.k];
    if(!d.on){ if(d.fromDock&&placed) o.setPin&&o.setPin(d.k,null); pins(); return true; }   /* clic sur un pion grisé : on le reprend */
    if(e.type==='pointerup'&&inMap){ const [x,y]=toMap(e.clientX-r.left,e.clientY-r.top); o.setPin&&o.setPin(d.k,{x:Math.round(x),y:Math.round(y)}); } pins(); return true; };
  R.addEventListener('pointerup',e=>{ if(pinUp(e)) e.stopImmediatePropagation(); },true); R.addEventListener('pointercancel',e=>{ if(pinUp(e)) e.stopImmediatePropagation(); },true);
  Vw.parentNode.addEventListener('pointerdown',e=>{ if(drag||e.target.closest('.adm-top,.adm-side,.adm-gps,.adm-pin,.adm-dock')) return; P.set(e.pointerId,{x:e.clientX,y:e.clientY}); try{ R.setPointerCapture(e.pointerId); }catch(er){} g0={V:{...V},P:new Map([...P].map(([k,v])=>[k,{...v}])),t:performance.now(),moved:false}; });
  R.addEventListener('pointermove',e=>{ if(drag||!P.has(e.pointerId)||!g0) return; P.set(e.pointerId,{x:e.clientX,y:e.clientY}); const A=[...P.values()], B=[...g0.P.values()]; if(A.length!==B.length){ g0={V:{...V},P:new Map([...P].map(([k,v])=>[k,{...v}])),t:g0.t,moved:g0.moved}; return; }
    const c=p=>[p.reduce((s,q)=>s+q.x,0)/p.length,p.reduce((s,q)=>s+q.y,0)/p.length], [ax,ay]=c(A), [bx,by]=c(B); let z=g0.V.z;
    if(A.length>1){ const d=(p)=>Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y); z=g0.V.z*d(A)/Math.max(20,d(B)); }
    if(Math.hypot(ax-bx,ay-by)>4) g0.moved=true; const r=R.getBoundingClientRect(), [mx,my]=[(bx-r.left-W/2)/g0.V.z+g0.V.x,(by-r.top-H/2)/g0.V.z+g0.V.y];
    V.z=z; V.x=mx-(ax-r.left-W/2)/z; V.y=my-(ay-r.top-H/2)/z; draw(); });
  const up=e=>{ if(!P.has(e.pointerId)) return; P.delete(e.pointerId); if(!P.size&&g0){ const tap=!g0.moved&&performance.now()-g0.t<500; g0=null; if(tap&&meas){ const r=R.getBoundingClientRect(), [x,y]=toMap(e.clientX-r.left,e.clientY-r.top); if(meas.length>=2) meas=[]; meas.push({x,y}); pins(); } }   /* règle : deux touches = une distance */ else if(g0) g0={V:{...V},P:new Map([...P].map(([k,v])=>[k,{...v}])),t:g0.t,moved:true}; };
  R.addEventListener('pointerup',up); R.addEventListener('pointercancel',up);
  R.addEventListener('wheel',e=>{ if(e.target.closest('.adm-res,.adm-ly,.adm-gps,.adm-dock')) return; e.preventDefault(); const r=R.getBoundingClientRect(), sx=e.clientX-r.left, sy=e.clientY-r.top, [mx,my]=toMap(sx,sy); V.z*=Math.pow(1.0015,-e.deltaY); clampV(); V.x=mx-(sx-W/2)/V.z; V.y=my-(sy-H/2)/V.z; draw(); },{passive:false});
  /* boutons, calques, recherche */
  DK.addEventListener('click',e=>{ const b=e.target.closest('[data-a]'); if(!b) return; const a=b.dataset.a;
    if(a==='in'){ fly(V.x,V.y,V.z*1.6); } else if(a==='out'){ fly(V.x,V.y,V.z/1.6); } else if(a==='ly'){ const l=R.querySelector('.adm-ly'); l.hidden=!l.hidden; }
    else if(a==='me'){ const g=pinsOf().grp; if(g) fly(g.x,g.y,Math.max(V.z,.6)); }
    else if(a==='ru'){ meas=meas?null:[]; b.classList.toggle('on',!!meas); b.setAttribute('aria-pressed',meas?'true':'false'); R.classList.toggle('meas',!!meas); pins(); } });
  R.querySelector('.adm-ly')&&R.querySelector('.adm-ly').addEventListener('change',e=>{ const k=e.target.dataset.ly; if(!svg||!k) return; const gg=svg.querySelector('#'+CSS.escape(k)); if(gg) gg.style.display=e.target.checked?'':'none'; });
  /* (recherche de lieux retirée pour l'instant) */
  admLoad().then(t=>{ Vw.innerHTML=t.replace(/<title>[\s\S]*?<\/title>/,''); svg=Vw.querySelector('svg'); svg.removeAttribute('width'); svg.removeAttribute('height'); svg.setAttribute('preserveAspectRatio','xMidYMid meet'); svg.style.position='absolute'; svg.style.transformOrigin='0 0'; { const g=pinsOf().grp; if(g){ V.x=g.x; V.y=g.y; V.z=.4; } } size(); V0={...V}; refresh(); })   /* à l'ouverture : centré sur le groupe */
    .catch(()=>{ Vw.innerHTML='<p class="adm-err">Carte introuvable.</p>'; });
  const ro=new ResizeObserver(()=>size()); ro.observe(R);
  ['pointerdown','wheel'].forEach(ev=>DK.addEventListener(ev,e=>{ if(ev==='wheel') e.stopPropagation(); },{passive:true}));
  host._adm={ refresh, fly, R, pins, intro }; requestAnimationFrame(()=>{ size(); refresh(); }); return host._adm; }
(()=>{ const st=document.createElement('style'); st.textContent=`
.adm{position:relative;width:100%;height:100%;min-height:320px;overflow:hidden;background:#163356;touch-action:none;user-select:none;-webkit-user-select:none;font-family:Bastos,Quicksand,sans-serif}
.adm-v{position:absolute;inset:0}.adm-v svg{will-change:transform}.adm-err{color:#fff;padding:20px}
.adm-pins{position:absolute;inset:0;pointer-events:none}
.adm-pin{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;color:#e8433a;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))}.adm-pin svg{width:34px;height:34px}
.adm-pin span{order:-1;background:#fff;color:#1d1b22;font:700 12px Bastos,Quicksand,sans-serif;border-radius:10px;padding:3px 9px;margin-bottom:3px;white-space:nowrap}
.adm-pin.me{transform:translate(-50%,-50%)}.adm-pin.me i{width:18px;height:18px;border-radius:50%;background:#2f7cf6;border:3px solid #fff;box-shadow:0 0 0 0 rgba(47,124,246,.55);animation:admPulse 1.8s infinite}.adm-pin.me span{margin-bottom:6px}
@keyframes admPulse{0%{box-shadow:0 0 0 0 rgba(47,124,246,.55)}100%{box-shadow:0 0 0 22px rgba(47,124,246,0)}}
.adm-top{position:absolute;left:12px;right:64px;top:12px;z-index:3;max-width:460px}
.adm-bar{display:flex;align-items:center;gap:10px;background:#fff;border-radius:999px;padding:7px 14px;box-shadow:0 3px 12px rgba(0,0,0,.35)}
.adm-logo{display:flex;align-items:center;gap:3px;font:300 13px Bastos,'Josefin Sans',sans-serif;letter-spacing:.18em;color:#2f3340;white-space:nowrap}.adm-logo b{font-weight:600;letter-spacing:.18em}.adm-logo svg{width:20px;height:20px;color:#e8433a;margin-right:2px}
.adm-q{flex:1;min-width:0;border:0;outline:0;font:600 14px Bastos,Quicksand,sans-serif;color:#1d1b22;background:none}.adm-qi svg{width:19px;height:19px;color:#6b6f7d;display:block}
.adm-res{margin-top:6px;background:#fff;border-radius:14px;box-shadow:0 6px 18px rgba(0,0,0,.35);padding:4px;max-height:240px;overflow:auto}.adm-res button{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;padding:9px 10px;border-radius:10px;font:600 14px Bastos,Quicksand,sans-serif;color:#1d1b22;cursor:pointer;text-align:left}.adm-res button:hover{background:#f1eee8}.adm-res svg{width:18px;height:18px;color:#e8433a}
.adm-side{position:absolute;right:12px;top:12px;z-index:3;display:flex;flex-direction:column;gap:8px;align-items:flex-end}
.adm-b{width:44px;height:44px;border-radius:50%;border:0;background:#fff;color:#2f3340;display:grid;place-items:center;box-shadow:0 3px 10px rgba(0,0,0,.35);cursor:pointer;padding:0}.adm-b svg{width:22px;height:22px}
.adm-ly{background:#fff;border-radius:12px;padding:8px 12px;box-shadow:0 6px 18px rgba(0,0,0,.35);display:flex;flex-direction:column;gap:6px;font:600 13px Bastos,Quicksand,sans-serif;color:#1d1b22}.adm-ly label{display:flex;gap:8px;align-items:center;white-space:nowrap}
.adm-snow{position:absolute;inset:0;width:100%;height:100%;z-index:5;image-rendering:pixelated}
.adm-tv{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden;background:repeating-linear-gradient(0deg,rgba(0,0,0,.12) 0 1px,transparent 1px 3px),radial-gradient(ellipse 80% 75% at 50% 50%,transparent 48%,rgba(0,0,0,.35) 78%,rgba(0,0,0,.85) 100%);animation:admTvF 5.3s steps(1) infinite}
.adm-tv::after{content:'';position:absolute;left:0;right:0;height:22%;top:-25%;background:linear-gradient(180deg,transparent,rgba(255,255,255,.10) 45%,rgba(0,0,0,.07) 60%,transparent);animation:admRoll 6.5s linear infinite}
@keyframes admRoll{to{top:105%}}@keyframes admTvF{0%{opacity:1}31%{opacity:.82}32%{opacity:1}77%{opacity:.9}78%{opacity:1}}
.adm-gb{position:absolute;left:0;right:0;opacity:0;background:repeating-linear-gradient(90deg,rgba(255,0,70,.32) 0 3px,rgba(0,210,255,.32) 3px 6px,transparent 6px 11px);backdrop-filter:hue-rotate(120deg) saturate(2.5) brightness(1.25)}
.adm.gl .adm-gb,.adm.gl2 .adm-gb{animation:admGb .2s steps(3) 1}
@keyframes admGb{0%{opacity:1;transform:translateX(-8px)}50%{opacity:.7;transform:translateX(12px)}100%{opacity:0;transform:none}}
.adm.gl2 .adm-v,.adm.gl2 .adm-pins{animation:admJit .38s steps(4) 1}
@keyframes admJit{0%{translate:0 0;filter:none}25%{translate:-5px 2px;filter:drop-shadow(3px 0 rgba(255,0,60,.55)) drop-shadow(-3px 0 rgba(0,200,255,.55))}50%{translate:6px -3px;filter:brightness(1.35) contrast(1.2)}75%{translate:-2px 0;filter:drop-shadow(-2px 0 rgba(255,0,60,.5))}100%{translate:0 0;filter:none}}
@media (prefers-reduced-motion:reduce){.adm-tv,.adm-tv::after{animation:none}.adm-tv::after{display:none}}
.adm-crt{position:absolute;inset:0;z-index:7;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 1px,transparent 1px 3px),radial-gradient(ellipse 75% 70% at 50% 50%,rgba(0,0,0,0) 45%,rgba(0,0,0,.55) 78%,#000 100%);animation:admFlk 3.2s steps(1) infinite}
@keyframes admFlk{0%,100%{opacity:1}47%{opacity:.86}49%{opacity:1}73%{opacity:.92}}
.adm-ns span i{font-style:normal;animation:admDot 1.4s infinite}.adm-ns span i:nth-child(2){animation-delay:.2s}.adm-ns span i:nth-child(3){animation-delay:.4s}@keyframes admDot{0%,60%,100%{opacity:.15}30%{opacity:1}}
.adm-in{position:absolute;inset:0;z-index:20;background:#fbfaf7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;overflow:hidden;cursor:pointer}
.adm-in .ai-l{position:relative;width:min(46vmin,260px);aspect-ratio:1}.adm-in .ai-l img{position:absolute;inset:0;width:100%;height:100%}
.adm-in .ai-rf{animation:aiRing .7s cubic-bezier(.2,.8,.3,1) .1s both,aiOff .08s linear 1.42s forwards}.adm-in .ai-r{opacity:0;animation:aiOn .08s linear 1.42s forwards}@keyframes aiOff{to{opacity:0}}@keyframes aiOn{to{opacity:1}}   /* le cercle reste entier jusqu'à l'arrivée du satellite, puis se découpe */@keyframes aiRing{from{opacity:0;transform:scale(.6) rotate(-90deg)}to{opacity:1;transform:none}}
.adm-in .ai-s{animation:aiSat .85s cubic-bezier(.35,.9,.45,1) .6s both,aiHit .3s 1.45s}@keyframes aiSat{from{transform:translate(120%,-120%);opacity:0}15%{opacity:1}to{transform:none;opacity:1}}@keyframes aiHit{0%,100%{translate:0 0}25%{translate:-5px 5px}55%{translate:3px -3px}80%{translate:-1px 1px}}
.adm-in .ai-w{position:absolute;left:46%;top:54%;width:20%;aspect-ratio:1;border-radius:50%;border:3px solid rgba(20,22,29,.5);transform:translate(-50%,-50%) scale(.3);opacity:0;animation:aiWave .45s ease-out 1.45s}@keyframes aiWave{0%{opacity:1;transform:translate(-50%,-50%) scale(.4)}100%{opacity:0;transform:translate(-50%,-50%) scale(3.2)}}
.adm-in .ai-t{display:flex;font:300 clamp(28px,7vmin,46px) Bastos,'Josefin Sans',sans-serif;letter-spacing:.32em;color:#2f3340;margin-top:10px;padding-left:.32em}.adm-in .ai-t span{opacity:0;animation:aiLet .35s ease-out var(--d) both}@keyframes aiLet{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.adm-in .ai-st{font:600 clamp(10px,2.4vmin,13px) Bastos,Quicksand,sans-serif;color:#6b6f7d;letter-spacing:.06em;text-align:center;padding:0 16px;opacity:0;animation:aiLet .5s ease-out 2.05s both}
.adm-in .ai-b{position:absolute;inset:-30%;display:flex;transform:rotate(-24deg);pointer-events:none}.adm-in .ai-b i{flex:1;background:color-mix(in srgb,var(--bc) 42%,#fff);transform:translateY(-110%);transition:transform .5s cubic-bezier(.6,0,.3,1) calc(var(--k)*.05s)}
.adm-in.close .ai-b i{transform:none}.adm-in.out{background:transparent}.adm-in.out>:not(.ai-b){display:none}.adm-in.out .ai-b i{transform:translateY(110%);transition-delay:calc((5 - var(--k))*.05s)}
.adm-ns{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;pointer-events:none}.adm-ns b{font:700 30px Bastos,'Josefin Sans',sans-serif;letter-spacing:.35em;color:#fff;background:rgba(0,0,0,.65);padding:8px 18px}.adm-ns span{font:600 13px Bastos,Quicksand,sans-serif;color:#fff;background:rgba(0,0,0,.6);padding:4px 10px;letter-spacing:.04em}
.adm.off .adm-top,.adm.off .adm-side{display:none}
.adm.meas{cursor:crosshair}.adm-b.on{background:#2f7cf6;color:#fff}
.adm-ms{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}.adm-ms line{stroke:#fff;stroke-width:3;stroke-dasharray:8 6;filter:drop-shadow(0 1px 2px rgba(0,0,0,.7))}.adm-ms circle{fill:#2f7cf6;stroke:#fff;stroke-width:3}.adm-ms rect{fill:#fff;filter:drop-shadow(0 2px 4px rgba(0,0,0,.5))}.adm-ms text{font:700 13px Bastos,Quicksand,sans-serif;fill:#1d1b22}
.adm-pins .adm-pin[data-k]{pointer-events:auto;cursor:grab;touch-action:none}.adm-pin.mm b{position:absolute;top:6px;left:50%;transform:translateX(-50%);font:800 11px Bastos,Quicksand,sans-serif;color:#1d1b22}
.adm-dock{position:absolute;left:0;right:0;bottom:0;z-index:3;display:flex;align-items:stretch;flex-wrap:nowrap;background:rgba(255,255,255,.97);padding:4px 4px calc(4px + env(safe-area-inset-bottom,0px));box-shadow:0 -4px 14px rgba(0,0,0,.3)}.adm-dg{display:flex;align-items:center;justify-content:space-evenly;flex:1 1 auto;min-width:0;position:relative}.adm-dg+.adm-dg{border-left:1px solid #e2ddd3}   /* une seule rangée : épingles | outils | GPS, réparties sur toute la largeur */.adm-tools .adm-b{width:36px;height:42px;flex:0 1 auto;border-radius:10px;box-shadow:none;background:none}.adm-tools .adm-b svg{width:21px;height:21px}.adm-tools .adm-b:hover{background:#f1eee8}.adm-tools .adm-b.on{background:#2f7cf6;color:#fff}.adm-tools .adm-ly{position:absolute;bottom:52px;left:50%;transform:translateX(-50%)}
.adm-dk{position:relative;width:36px;height:42px;flex:0 1 auto;border:0;background:none;border-radius:50%;display:grid;place-items:center;cursor:grab;touch-action:none;padding:0}.adm-dk svg{width:28px;height:28px}.adm-dk.grp{color:#2f7cf6}.adm-dk.grp svg{width:26px;height:26px}.adm-dk b{position:absolute;top:12px;line-height:1;left:50%;transform:translateX(-50%);font:800 11px Bastos,Quicksand,sans-serif;color:#1d1b22}
.adm-dk.used{filter:grayscale(1);opacity:.35;cursor:pointer}
.adm-gh{position:absolute;z-index:9;transform:translate(-50%,-100%);pointer-events:none;width:40px;height:40px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5))}.adm-gh svg{width:40px;height:40px}.adm-gh b{position:absolute;top:8px;left:50%;transform:translateX(-50%);font:800 12px Bastos,Quicksand,sans-serif;color:#1d1b22}
.adm-sw{display:flex;align-items:center;gap:8px;padding:0 8px;font:700 12.5px Bastos,Quicksand,sans-serif;color:#1d1b22;white-space:nowrap;cursor:pointer;border-top:0;border-right:0;border-bottom:0;background:none}.adm-sw i{width:38px;height:22px;border-radius:11px;background:#c9c4ba;position:relative;transition:background .2s}.adm-sw i::after{content:"";position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .2s}.adm-sw.on i{background:#2fa84f}.adm-sw.on i::after{left:19px}
.adm.off .adm-dock{display:none}
.adm-gps{position:absolute;left:12px;bottom:12px;z-index:3;background:rgba(255,255,255,.96);border-radius:14px;padding:10px 12px;box-shadow:0 6px 18px rgba(0,0,0,.35);font:600 13px Bastos,Quicksand,sans-serif;color:#1d1b22;max-width:calc(100% - 24px)}
.adm-gps h4{margin:0 0 8px;font:700 11px Bastos,'Josefin Sans',sans-serif;letter-spacing:.2em;color:#6b6f7d}.adm-gps .gl{display:flex;flex-wrap:wrap;gap:6px}.adm-gps .gl button{border:1.5px solid #c9c4ba;background:#fff;border-radius:999px;padding:5px 11px;font:700 12.5px Bastos,Quicksand,sans-serif;cursor:pointer;color:#6b6f7d}.adm-gps .gl button.on{border-color:#2f7cf6;background:#2f7cf6;color:#fff}
.adm-gps .ga{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.adm-gps .ga button{border:0;background:#2f3340;color:#fff;border-radius:999px;padding:6px 12px;font:700 12.5px Bastos,Quicksand,sans-serif;cursor:pointer}.adm-gps .ga button.arm{background:#e8433a}
.adm-gps small{display:block;color:#6b6f7d;font-weight:500;margin-top:6px}`; document.head.appendChild(st); })();
(()=>{ const st=document.createElement('style'); st.textContent='@media (max-width:560px){.adm-sw span{display:none}.adm-dk{width:30px}.adm-tools .adm-b{width:32px}}'; document.head.appendChild(st); })();

