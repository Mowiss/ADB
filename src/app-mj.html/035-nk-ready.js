let NK_READY=false;
function nkInit(){ if(NK_READY) return; NK_READY=true; let al='nara', sg=null, us={}; try{ const st=JSON.parse(localStorage.getItem('narakeen.set')||'{}'); sg=JSON.parse(localStorage.getItem('narakeen.signs.'+al)||'null'); us=JSON.parse(localStorage.getItem('narakeen.user')||'{}'); }catch(e){}
  Duploye.setSigns(sg||Duploye.ALPHABETS[al].signs); Duploye.setUser(us||{}); Duploye.buildLexicon(NK_LEX.split(' ')); }
function nkInline(t,U=22){ nkInit(); const sw=1.8, re=/([A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+(?:['’\-][A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+)*)|([0-9]+(?:[.,][0-9]+)*)|([.,;:!?…«»"()\[\]—–\-+=×÷\/%<>*#&@$€])/g, MAXW=560;
  const lines=[[]]; let x=0, m;   /* même mise en page que Nahrrap's : mots posés sur une ligne de base, retour à la ligne si trop long */
  while((m=re.exec(t))){ let it; if(m[1]){ const g=Duploye.geom(Duploye.phon(m[1]),U); it={g,w:g.box.x1-g.box.x0,y0:g.box.y0,y1:g.box.y1,s:m[1]}; } else { const s2=m[2]||m[3]; it={s:s2,n:1,w:nkW(s2)*U,y0:-U*.95,y1:U*.3}; }
    if(x+it.w>MAXW&&lines[lines.length-1].length){ lines.push([]); x=0; } it.x=x; lines[lines.length-1].push(it); x+=it.w+U*(it.n&&!m[2]?.45:.9); }
  return lines.map(L=>{ if(!L.length) return ''; let a=-U*.9,b=U*.3,W=0; L.forEach(it=>{ a=Math.min(a,it.y0); b=Math.max(b,it.y1); W=Math.max(W,it.x+it.w); });
    const inner=L.map(it=>it.g?`<g transform="translate(${(it.x-it.g.box.x0).toFixed(2)} 0)">${Duploye.inner(it.g,sw,'currentColor')}</g>`:nkSvg(it.s,U,sw,'currentColor',it.x,0)).join('');
    return `<svg class="nkw" viewBox="-3 ${(a-3).toFixed(1)} ${(W+6).toFixed(1)} ${(b-a+6).toFixed(1)}" width="${(W+6).toFixed(1)}" height="${(b-a+6).toFixed(1)}"><title>${esc(L.map(i=>i.s).join(' '))}</title>${inner}</svg>`; }).join('');
}
/* Prononciation narakéenne : chaque son français devient un son narakéen (rotation à l'intérieur de chaque famille de signes).
   Les nombres se lisent d'abord en français, puis passent par la même table. Table modifiable par le MJ (adb-nk-say) */
const NK_SAY0={P:'k',T:'q',K:'t',B:'g',D:'b',G:'d',F:'th',S:'kh',CH:'s',V:'dh',Z:'v',JH:'z',L:'r',R:'l',M:'n',N:'m',GN:'ng',A:'o',E:'i',I:'é',U:'ou',EU:'aï',O:'a',OU:'u',AN:'ar',ON:'or',IN:'ir',UN:'ur'};
const NK_FAM=[['Lames','sons durs',['P','T','K','B','D','G']],['Croissants','sons soufflés',['F','S','CH','V','Z','JH']],['Boucles','sons liquides',['L','R','M','N','GN']],['Voyelles','',['A','E','I','U','EU','O','OU']],['Nasales','',['AN','ON','IN','UN']]];
function nkSayTab(){ let u={}; try{ u=JSON.parse(localStorage.getItem('adb-nk-say')||'{}')||{}; }catch(e){} return Object.assign({},NK_SAY0,u); }
function nkNumFr(n){ n=Math.floor(n); if(!n) return 'zéro';
  const U=['','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize'], D=['','dix','vingt','trente','quarante','cinquante','soixante','soixante','quatre-vingt','quatre-vingt'];
  const c2=n=>{ if(n<17) return U[n]; if(n<20) return 'dix-'+U[n-10]; const d=Math.floor(n/10), u=n%10; if(d===7||d===9) return D[d]+(d===7&&u===1?'-et-':'-')+c2(10+u); if(!u) return D[d]+(d===8?'s':''); return D[d]+(u===1&&d<8?'-et-':'-')+U[u]; };
  const c3=n=>{ const c=Math.floor(n/100), r=n%100; let s=c?(c>1?U[c]+'-cent':'cent')+(c>1&&!r?'s':''):''; if(r) s+=(s?'-':'')+c2(r); return s; };
  let s=''; for(const [v,w] of [[1e9,'milliard'],[1e6,'million'],[1e3,'mille']]){ const q=Math.floor(n/v); if(q){ s+=(s?' ':'')+(v===1e3?(q>1?c3(q)+'-mille':'mille'):c3(q)+' '+w+(q>1?'s':'')); n%=v; } }
  return n?s+(s?' ':'')+c3(n):s; }
function nkSayWord(w,M){ M=M||nkSayTab(); return w.split('-').map(p=>Duploye.phon(p).map(c=>M[c]??'').join('')).join('-'); }
function nkSay(t){ if(typeof nkInit==='function') nkInit(); const M=nkSayTab();
  return String(t).replace(/([0-9]+)(?:[.,]([0-9]+))?|([A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+(?:['’][A-Za-zÀ-ÖØ-öø-ÿŒœÆæ]+)*)/g,(m,n,dec,w)=>{
    if(n) return (nkNumFr(+n)+(dec?' virgule '+nkNumFr(+dec):'')).split(' ').map(x=>nkSayWord(x,M)).join(' ');
    const r=nkSayWord(w,M).replace(/r$/i,m=>m+m); return w[0]!==w[0].toLowerCase()?r.charAt(0).toUpperCase()+r.slice(1):r; }); }   /* R en fin de mot : roulé, écrit « rr » */
/* écriture phonétique (alphabet phonétique international) de la prononciation narakéenne */
const NK_IPA=[['rr','r'],['r','ʁ'],['kh','χ'],['th','θ'],['dh','ð'],['ng','ŋ'],['aï','aj'],['ou','u'],['ch','ʃ'],['gn','ɲ'],['é','e'],['è','ɛ'],['u','y'],['e','ə'],['g','ɡ'],['j','ʒ'],['y','j']];
function nkIPA(s){ s=String(s).toLowerCase(); let o=''; for(let i=0;i<s.length;){ const m=NK_IPA.find(([a])=>s.startsWith(a,i)); if(m){ o+=m[1]; i+=m[0].length; } else { const c=s[i]; o+=c==='-'?'':c; i++; } } return '/'+o.replace(/[.,;:!?…«»"()]/g,' ').trim().replace(/\s+/g,' ')+'/'; }
/* voix : la synthèse vocale de l'appareil lit la prononciation, réécrite pour une voix française, grave et lente */
function nkVoice(s){ if(!('speechSynthesis' in window)){ (typeof toast==='function'?toast:alert)('Pas de synthèse vocale sur cet appareil',1); return; }
  const t=s.toLowerCase().replace(/kh/g,'rr').replace(/dh/g,'z').replace(/th/g,'ss').replace(/q/g,'k').replace(/ng\b/g,'ngue').replace(/aï/g,'aille');
  speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t); u.lang='fr-FR'; u.rate=.82; u.pitch=.5; const v=speechSynthesis.getVoices().find(v=>/^fr/i.test(v.lang)); if(v) u.voice=v; speechSynthesis.speak(u); }

/* cours de Narakéen (règles) : les blocs <div class="nk-w" data-w="…"> deviennent interactifs */
function nkSign1(id){ const g=Duploye.geom([id],28), b=g.box, p=4, w=b.x1-b.x0+p*2, h=b.y1-b.y0+p*2; return `<svg class="nk-sg" viewBox="${(b.x0-p).toFixed(1)} ${(b.y0-p).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}">${Duploye.inner(g,2.2,'currentColor')}</svg>`; }
function nkLearnWire(R){ const W=[...R.querySelectorAll('.nk-w')]; if(!W.length) return; nkInit();
  const SG={}; (Duploye.signs||[]).forEach(s=>SG[s.id]=s);
  const say=txt=>{ const p=nkSay(txt); return `<div class="nk-ex"><div class="nk-sgn">${nkInline(txt,20)}</div><div class="nk-pr"><span>${esc(txt)}</span><b>${esc(p)}</b><i class="nk-ipa">${esc(nkIPA(p))}</i><button class="ib" type="button" data-voice="${esc(p)}" title="Écouter">${IB('volume',2)}</button></div></div>`; };
  const dups=M=>{ const c={}; Object.values(M).forEach(v=>{ v=(v||'').trim().toLowerCase(); if(v) c[v]=(c[v]||0)+1; }); return v=>!(v||'').trim()||c[v.trim().toLowerCase()]>1; };
  const one=el=>{ const k=el.dataset.w, M=nkSayTab();
    if(k==='table'){ const bad=dups(M); let h='<table class="nk-tab"><thead><tr><th>Son français</th><th>Signe</th><th>Son narakéen</th><th>API</th></tr></thead><tbody>';
      NK_FAM.forEach(([f,d,ids])=>{ h+=`<tr class="nk-fam"><td colspan="4">${f}${d?` <small>${d}</small>`:''}</td></tr>`; ids.forEach(id=>{ const s=SG[id]||{}, v=M[id]||'';
        h+=`<tr><td><b>${esc(s.lab||id)}</b><small>${esc(s.ex||'')}</small></td><td>${nkSign1(id)}</td><td><input class="nk-in${bad(v)?' dup':''}" data-id="${id}" value="${esc(v)}" maxlength="4" spellcheck="false" autocomplete="off"></td><td><i class="nk-ipa">${v?esc(nkIPA(v)):''}</i></td></tr>`; }); });
      el.innerHTML=h+'</tbody></table><div class="nk-acts"><button class="btn" type="button" data-nkreset>Table par défaut</button></div>'; }
    else if(k==='essai'){ const i=el.querySelector('.nk-try'), v=i?i.value:(el.dataset.t||''); if(!i) el.innerHTML=`<input class="nk-try" value="${esc(v)}" placeholder="Écrire en français" autocomplete="off"><div class="nk-out"></div>`; el.querySelector('.nk-out').innerHTML=v.trim()?say(v):''; }
    else if(k==='nombres'){ const N=[0,1,2,3,4,5,6,7,8,9,10,12,20,21,42,100,1000]; el.innerHTML='<table class="nk-tab nk-num"><thead><tr><th>Nombre</th><th>Signe</th><th>Français</th><th>Narakéen</th></tr></thead><tbody>'+N.map(n=>`<tr><td><b>${n}</b></td><td>${nkInline(String(n),24)}</td><td>${nkNumFr(n)}</td><td><b>${esc(nkSay(String(n)))}</b> <i class="nk-ipa">${esc(nkIPA(nkSay(String(n))))}</i></td></tr>`).join('')+'</tbody></table>'; }
    else if(k==='ex') el.innerHTML=(el.dataset.t||'').split('|').map(say).join(''); };
  W.forEach(one);
  let T=0; R.addEventListener('input',e=>{ const i=e.target;
    if(i.classList.contains('nk-in')){ const M=nkSayTab(), u={}; M[i.dataset.id]=i.value.trim().toLowerCase(); for(const k in M) if(M[k]!==NK_SAY0[k]) u[k]=M[k]; try{ localStorage.setItem('adb-nk-say',JSON.stringify(u)); }catch(_){}
      { const c=i.closest('tr').querySelector('.nk-ipa'); if(c) c.textContent=i.value.trim()?nkIPA(i.value):''; }
      const bad=dups(M); R.querySelectorAll('.nk-in').forEach(x=>x.classList.toggle('dup',bad(x.value))); clearTimeout(T); T=setTimeout(()=>W.forEach(el=>{ if(el.dataset.w!=='table') one(el); }),250); }
    else if(i.classList.contains('nk-try')) one(i.closest('.nk-w')); });
  R.addEventListener('click',e=>{ const v=e.target.closest('[data-voice]'); if(v){ nkVoice(v.dataset.voice); return; }
    if(e.target.closest('[data-nkreset]')){ try{ localStorage.removeItem('adb-nk-say'); }catch(_){} W.forEach(one); } }); }
function nkHTML(text){ return String(text).split(/(\[nk\][\s\S]*?\[\/nk\])/i).map(p=>{ const m=p.match(/^\[nk\]([\s\S]*?)\[\/nk\]$/i); return m?nkInline(m[1]):esc(p); }).join(''); }
/* Fame : le MJ attribue des succès (avec des PE s'il le souhaite) ; ils rejoignent l'onglet FAME des joueurs */
const FAME_CUP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5v1.5A3.5 3.5 0 0 0 8 11M17 6h2.5v1.5A3.5 3.5 0 0 1 16 11"/><path d="M12 14v3.5M8.5 20.5h7l-1-3h-5z"/></svg>';
const FAME_T0=Date.now();
let FAMESEL=[], FAMEIMG="", FAMECATO=false, FAMEFR="", FAMESRC="";
if(typeof IC==='object'&&IC){ IC.zoomin=IC.zoomin||'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M8 11h6M11 8v6"/>'; IC.zoomout=IC.zoomout||'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M8 11h6"/>'; }
if(typeof IC==='object'&&IC&&!IC.crop) IC.crop='<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>';
/* recadrage de la photo d'un succès : glisser pour déplacer, molette / curseur pour zoomer ; sortie carrée 240 px compressée */
function fameCrop(done){ if(!FAMESRC) return; const im=new Image(); im.onload=()=>{ const V=280, base=V/Math.min(im.width,im.height), st=FAMECROP=FAMECROP||{z:1,x:.5,y:.5};
    openDialog(`<h3>Recadrer la photo</h3><div class="fcr-wrap"><canvas id="fcr-c" width="${V*2}" height="${V*2}" style="width:${V}px;height:${V}px"></canvas><div class="fcr-shape" style="--sh:${FAMEFR==='r'?'50%':'0'}"></div></div>
      <div class="fcr-z"><span>${IB('zoomout')}</span><input type="range" id="fcr-z" min="1" max="4" step="0.01" value="${st.z}"><span>${IB('zoomin')}</span></div>
      <div class="actions"><button class="btn ghost" type="button" data-close>Annuler</button><button class="btn" type="button" id="fcr-ok">Valider</button></div>`);
    const cv=$('fcr-c'), g=cv.getContext('2d');
    const geo=(sz)=>{ const sc=base*st.z*sz/V, w=im.width*sc, h=im.height*sc; st.x=clamp(st.x,0,1); st.y=clamp(st.y,0,1); return {w,h,x:-(w-sz)*st.x,y:-(h-sz)*st.y}; };
    const draw=()=>{ const G=geo(cv.width); g.clearRect(0,0,cv.width,cv.height); g.imageSmoothingQuality='high'; g.drawImage(im,G.x,G.y,G.w,G.h); };
    let pd=null; cv.onpointerdown=e=>{ pd={x:e.clientX,y:e.clientY,sx:st.x,sy:st.y}; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove=e=>{ if(!pd) return; const G=geo(V); st.x=G.w>V?pd.sx-(e.clientX-pd.x)/(G.w-V):.5; st.y=G.h>V?pd.sy-(e.clientY-pd.y)/(G.h-V):.5; draw(); };
    cv.onpointerup=cv.onpointercancel=()=>{ pd=null; };
    cv.onwheel=e=>{ e.preventDefault(); st.z=clamp(st.z*(e.deltaY>0?1/1.08:1.08),1,4); $('fcr-z').value=st.z; draw(); };
    $('fcr-z').oninput=e=>{ st.z=+e.target.value; draw(); }; draw();
    $('fcr-ok').onclick=()=>{ const O=240, c=document.createElement('canvas'); c.width=c.height=O; const G=geo(O), x=c.getContext('2d'); x.imageSmoothingQuality='high'; x.drawImage(im,G.x,G.y,G.w,G.h);
      let u=c.toDataURL('image/webp',.55); if(!/^data:image\/webp/.test(u)) u=c.toDataURL('image/jpeg',.6); FAMEIMG=u; dlg.close(); done&&done(); }; };
  im.src=FAMESRC; }
let FAMECROP=null;
const FAME_SV={"c": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"1\"/>", "r": "<circle cx=\"12\" cy=\"12\" r=\"8\"/>", "t": "<path d=\"M12 4l8.5 15h-17z\"/>", "h": "<path d=\"M12 3l7.5 4.5v9L12 21l-7.5-4.5v-9z\"/>"};
/* catalogue des succès : gardé dans la partie ET dans le navigateur pour resservir d'une campagne à l'autre */
function fameCat(){ let L=[]; try{ L=JSON.parse(localStorage.getItem('adb-fame-cat')||'[]'); }catch(e){} const M=new Map(); [...(S.fameCat||[]),...L].forEach(c=>{ if(c&&c.title&&!M.has(c.title.toLowerCase())) M.set(c.title.toLowerCase(),c); }); return [...M.values()]; }
function fameCatSave(L){ S.fameCat=L; try{ localStorage.setItem('adb-fame-cat',JSON.stringify(L)); }catch(e){ try{ localStorage.setItem('adb-fame-cat',JSON.stringify(L.map(c=>({title:c.title,desc:c.desc,pe:c.pe})))); }catch(e2){} } markDirty(); }
function renderFame(){ const B=$('fame-body'); if(!B) return; const ps=mnPlayers(); S.fame=S.fame||[];
  B.innerHTML=`<div class="fm-new"><div class="field"><label class="cap" for="fm-t">Succès</label><input class="line-in" id="fm-t" placeholder="Pourfendeur de gobelins" maxlength="80"></div>
    <div class="field"><label class="cap" for="fm-d">Description</label><textarea id="fm-d" rows="2" placeholder="A terrassé 10 cyber-gobelins sans tomber" maxlength="300"></textarea></div>
    <div class="fm-row"><div class="field fm-pe"><label class="cap" for="fm-pe">PE 🧠</label><input class="line-in" id="fm-pe" type="number" min="0" max="99" value="0"></div>
      <div class="field" style="flex:1"><span class="cap">Pour</span><div class="mn-ps">${ps.length?ps.map(P=>{ const t=S.tokens.find(x=>x.owner===P.pid&&x.kind!=='vehicle'); return `<button type="button" class="mn-p${FAMESEL.includes(P.pid)?' on':''}${P.online?'':' off'}" data-fp="${esc(P.pid)}" title="${esc(P.name||'Aventurier')}" style="--pc:${pcol(P.pid)}"><span class="bface">${t?faceHTML(t,'sm'):esc((P.name||'?')[0])}</span><i>✓</i></button>`; }).join('')+`<button type="button" class="mn-all" data-fp="*">Tous</button>`:'<span class="mn-none">Aucun joueur à la table</span>'}</div></div></div>
    <div class="field"><span class="cap">Photo dans le cadre</span><div class="fm-ph">${FAMEIMG?`<button type="button" class="fm-phc" id="fm-phc" title="Recadrer"><img src="${FAMEIMG}" alt=""><i>${IB('crop')}</i></button><button class="ib" type="button" id="fm-phx" title="Retirer la photo">${IB('x')}</button>`:''}<label class="btn ghost" for="fm-ph">${FAMEIMG?'Changer':'Importer une photo'}</label><input type="file" id="fm-ph" accept="image/*" hidden></div></div>
    <div class="field"><span class="cap">Cadre</span><div class="fm-frs"><button type="button" class="fm-fr${FAMEFR?'':' on'}" data-ffr="" title="Au hasard"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.3" fill="currentColor"/><circle cx="15" cy="15" r="1.3" fill="currentColor"/><circle cx="15" cy="9" r="1.3" fill="currentColor"/><circle cx="9" cy="15" r="1.3" fill="currentColor"/></svg></button>${[['c','Carré'],['r','Rond'],['t','Triangle'],['h','Hexagone']].map(([k,l])=>`<button type="button" class="fm-fr${FAMEFR===k?' on':''}" data-ffr="${k}" title="${l}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">${FAME_SV[k]}</svg></button>`).join('')}</div></div>
    <button class="btn" type="button" id="fm-go">${FAME_CUP}Attribuer</button></div>
    ${(C=>C.length?`<details class="fm-cat"${FAMECATO?' open':''}><summary>Catalogue <small>${C.length}</small></summary><div class="fm-catl">${C.map((c,i)=>`<div class="fm-ci" data-fc="${i}" title="Reprendre ce succès">${c.img?`<img class="fm-mini" src="${c.img}" alt="">`:`<span class="fm-ico">${FAME_CUP}</span>`}<div><b>${esc(c.title)}</b>${c.pe?`<em>${c.pe} PE</em>`:''}${c.desc?`<p>${esc(c.desc)}</p>`:''}</div><button class="ib" type="button" data-fcx="${i}" title="Retirer du catalogue">${IB('x')}</button></div>`).join('')}</div></details>`:'')(fameCat())}
    ${(L=>L.length?`<div class="subttl">Attribués pendant cette séance</div><div class="fm-list">${L.map(f=>`<div class="fm-it">${f.img?`<img class="fm-mini" src="${f.img}" alt="">`:`<span class="fm-ico">${FAME_CUP}</span>`}<div><b>${esc(f.title)}</b>${f.pe?`<em>+${f.pe} PE</em>`:''}<small>${(f.to||[]).map((pid,i)=>esc((PL.get(pid)||{}).name||(f.names||[])[i]||'Joueur')).join(', ')}</small></div></div>`).join('')}</div>`:'')(S.fame.filter(f=>f.at>=FAME_T0).reverse())}`;
  B.querySelectorAll('[data-fp]').forEach(b=>b.onclick=()=>{ const id=b.dataset.fp; if(id==='*') FAMESEL=FAMESEL.length===ps.length?[]:ps.map(P=>P.pid); else FAMESEL=FAMESEL.includes(id)?FAMESEL.filter(x=>x!==id):[...FAMESEL,id];
    fameKeep(); });
  const fameKeep=()=>{ const keep={t:$('fm-t').value,d:$('fm-d').value,pe:$('fm-pe').value}; renderFame(); $('fm-t').value=keep.t; $('fm-d').value=keep.d; $('fm-pe').value=keep.pe; };
  B.querySelectorAll('[data-ffr]').forEach(b=>b.onclick=()=>{ FAMEFR=b.dataset.ffr; fameKeep(); });
  const cat=B.querySelector('.fm-cat'); if(cat) cat.ontoggle=()=>FAMECATO=cat.open;
  B.querySelectorAll('[data-fc]').forEach(el=>el.onclick=e=>{ const C=fameCat(), x=e.target.closest('[data-fcx]');
    if(x){ e.stopPropagation(); C.splice(+x.dataset.fcx,1); fameCatSave(C); fameKeep(); return; }
    const c=C[+el.dataset.fc]; if(!c) return; FAMEIMG=c.img||''; FAMESRC=c.img||''; FAMECROP=null; FAMEFR=c.fr||''; renderFame(); $('fm-t').value=c.title; $('fm-d').value=c.desc||''; $('fm-pe').value=c.pe||0; $('fm-t').focus(); });
  $('fm-ph').onchange=e=>{ const f=e.target.files[0]; if(!f) return; const rd=new FileReader(); rd.onload=()=>{ const im=new Image(); im.onload=()=>{ const k=Math.min(1,1200/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k); c.getContext('2d').drawImage(im,0,0,c.width,c.height); FAMESRC=c.toDataURL('image/jpeg',.9); fameCrop(fameKeep); }; im.src=rd.result; }; rd.readAsDataURL(f); };
  if($('fm-phc')) $('fm-phc').onclick=()=>fameCrop(fameKeep);
  if($('fm-phx')) $('fm-phx').onclick=()=>{ FAMEIMG=''; FAMESRC=''; FAMECROP=null; fameKeep(); };
  $('fm-go').onclick=()=>{ const title=$('fm-t').value.trim(), desc=$('fm-d').value.trim(), pe=Math.max(0,Math.min(99,Math.round(+$('fm-pe').value||0)));
    if(!title){ toast('Donnez un nom au succès',true); $('fm-t').focus(); return; } if(!FAMESEL.length){ toast('Choisissez au moins un joueur',true); return; }
    const f={id:Date.now(),title,desc,pe,to:FAMESEL.slice(),names:FAMESEL.map(pid=>(PL.get(pid)||{}).name||(S.tokens.find(x=>x.owner===pid)||{}).name||''),at:Date.now(),fr:FAMEFR||'crth'[Math.random()*4|0],rot:Math.round((Math.random()*10-5)*10)/10,img:FAMEIMG||''}; S.fame.push(f); f.to.forEach(pid=>netTo(pid,{t:'fame',id:f.id,title,desc,pe,at:f.at,fr:f.fr,rot:f.rot,img:f.img}));
    toast(`🏆 ${title} attribué${pe?` (+${pe} PE)`:''}`); chronoAdd('MJ','',`🏆 succès « ${title} »${pe?` (+${pe} PE)`:''} → ${f.names.filter(Boolean).join(', ')||'?'}`); { const C=fameCat().filter(c=>c.title.toLowerCase()!==title.toLowerCase()); C.unshift(Object.assign({title,desc,pe,img:f.img},FAMEFR?{fr:FAMEFR}:{})); fameCatSave(C); }
    FAMESEL=[]; FAMEIMG=''; FAMEFR=''; FAMESRC=''; FAMECROP=null; markDirty(); renderFame(); }; }
function fameResend(pid){ (S.fame||[]).forEach(f=>{ if((f.to||[]).includes(pid)) netTo(pid,{t:'fame',id:f.id,title:f.title,desc:f.desc,pe:f.pe,at:f.at,fr:f.fr,rot:f.rot,img:f.img,re:1}); }); }
function naraSend(){ const f=$('nara-body').querySelector('iframe'), fr=f&&f.contentDocument&&f.contentDocument.getElementById('fr'), v=fr?fr.value.trim():''; if(!v){ toast('Rien à envoyer',true); return; }
  const i=$('mb-in'); i.value=`[nk]${v.replace(/\s*\n\s*/g,' ')}[/nk]`; closeLeft(); if(document.documentElement.classList.contains('tui')&&$('bb-msg')) $('bb-msg').click(); i.focus(); i.setSelectionRange(0,0); toast('Message prêt : ajoute @nom au début pour un seul joueur, puis Entrée'); }
/* Nahrrap's dans l'appli MJ : barre allégée (Enregistrer → SVG / PDF), clavier en onglet en bas, clavier plus compact */
function naraSkin(D,W){ if(!D||D.getElementById('mjskin')) return; const st=D.createElement('style'); st.id='mjskin';
  st.textContent=`#bNew,#bOpen,#bSave,#bSaveAs,#bSvg,#bPng,#bUni,#bAlpha,#bKb,header .sep{display:none!important}
  header{height:44px}main{flex:1 1 auto}#kb{position:relative}
  .kbtab{position:fixed;left:12px;bottom:0;z-index:30;display:flex;align-items:center;gap:8px;padding:6px 18px 7px;border:1px solid var(--rule);border-bottom:0;border-radius:12px 12px 0 0;background:var(--paper);font:600 12px var(--f-body);letter-spacing:.12em;text-transform:uppercase;color:var(--ink);cursor:pointer;box-shadow:0 -4px 14px rgba(20,24,40,.12)}
  .kbtab svg{width:18px;height:18px}body.kbo .kbtab{bottom:var(--kbh,0px)}
  #comp{min-height:0;padding:4px 12px;gap:10px}#compSvg{min-width:70px;height:42px}#compSvg svg{max-height:36px}
  #keys{gap:8px 12px;padding:6px 12px 8px;max-height:34vh}.kg{gap:3px}.kg>span{font-size:9.5px;letter-spacing:.24em}
  .kg>div{gap:3px!important}#kb>.bands{display:none}
  .key{height:40px;padding:2px 1px 2px;border-radius:6px}.key .gl svg{max-width:32px;max-height:22px}.key .lb{font-size:9.5px}.key .sc{display:none}.key.wide{font-size:11px}
  .savw{position:relative}.savm{position:absolute;top:100%;left:0;margin-top:4px;background:var(--paper);border:1px solid var(--rule);border-radius:10px;box-shadow:0 10px 24px rgba(0,0,0,.18);padding:4px;display:none;flex-direction:column;z-index:40;min-width:140px}.savw.on .savm{display:flex}.savm button{justify-content:flex-start}`;
  D.head.appendChild(st);
  const dl='<svg class="i" viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
  const w=D.createElement('span'); w.className='savw'; w.innerHTML=`<button class="ib" type="button" id="bSaveX">${dl}Enregistrer</button><div class="savm"><button class="ib" type="button" data-x="svg">SVG</button><button class="ib" type="button" data-x="pdf">PDF</button></div>`;
  const br=D.querySelector('header .brand'); br.after(w);
  w.querySelector('#bSaveX').onclick=e=>{ e.stopPropagation(); w.classList.toggle('on'); }; D.addEventListener('click',()=>w.classList.remove('on'));
  w.querySelector('[data-x="svg"]').onclick=()=>D.getElementById('bSvg').click();
  w.querySelector('[data-x="pdf"]').onclick=()=>{ const sv=D.getElementById('st'), fr=D.getElementById('fr'), x=window.open('','_blank'); if(!x){ toast('Fenêtre bloquée par le navigateur',true); return; }
    x.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Narakéen</title><style>@page{size:A4;margin:14mm}body{margin:0;font:11pt Bastos,Quicksand,Arial,sans-serif}svg{max-width:100%;height:auto}.fr{color:#666;font-size:9pt;margin-top:10mm;white-space:pre-wrap}</style></head><body>${sv.outerHTML}<div class="fr">${esc(fr?fr.value:'')}</div></body></html>`); x.document.close(); setTimeout(()=>x.print(),400); };
  const kb=D.getElementById('kb'), t=D.createElement('button'); t.type='button'; t.className='kbtab'; t.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg><span>Clavier</span>'; D.body.appendChild(t);
  const sync=()=>{ const o=kb.classList.contains('open'); D.body.classList.toggle('kbo',o); D.body.style.setProperty('--kbh',o?kb.offsetHeight+'px':'0px'); };
  t.onclick=()=>{ D.getElementById('bKb').click(); setTimeout(sync,30); }; const shrink=()=>D.querySelectorAll('#keys .kg>div[style]').forEach(g=>{ const v=g.getAttribute('style'); if(/54px/.test(v)) g.setAttribute('style',v.replace(/54px/g,'42px')); }); new W.MutationObserver(shrink).observe(D.getElementById('keys'),{childList:true}); shrink(); new W.MutationObserver(sync).observe(kb,{attributes:true,attributeFilter:['class']}); sync(); }
function naraOpen(){ if($('nara-send')) $('nara-send').onclick=naraSend; const b=$('nara-body'); if(!b||b.firstChild) return; const f=document.createElement('iframe'); f.title="Nahrrap's"; f.src='res/nahrraps.html'; f.onload=()=>{ try{ naraSkin(f.contentDocument,f.contentWindow); }catch(e){} }; b.appendChild(f); }
let gesture=null;
function boardDown(e){
  if(isPlayer) return;
  if(e.target.closest('.tk')||e.target.closest('#card')) return;
  const [wx,wy]=toWorld(e.clientX,e.clientY);
  if(e.button===2&&tool==='dgn'&&DG.tool==='erase'){ e.preventDefault(); gesture={k:'dgn',last:null,all:1}; board.setPointerCapture(e.pointerId); dgPaint(wx,wy,gesture); return; }   /* gomme : clic droit maintenu = tout effacer en rectangle */
  if(e.button===2){ if(tool==='map'&&wallDraft){ e.preventDefault(); finishWall(); return; }
    if(e.pointerType==='mouse'){ gesture={k:'rsel',sx:e.clientX,sy:e.clientY,x1:wx,y1:wy,moved:false,add:e.shiftKey||e.ctrlKey||e.metaKey}; board.setPointerCapture(e.pointerId); } return; }
  if(e.button===0&&typeof FPS!=='undefined'&&FPS.mode==='prev'&&FPS.el&&FPS.cam&&Math.hypot(wx/CELL-FPS.cam.x,wy/CELL-FPS.cam.y)<.55){ e.preventDefault(); gesture={k:'cam'}; board.setPointerCapture(e.pointerId); return; }   /* caméra de l'aperçu : on la déplace sur la carte */
  if(e.button===0&&!tool&&typeof dgDecoAt==='function'&&dgOn()&&dgDecoAt(wx,wy)){ e.preventDefault(); closeCard(); if(sceneIs3D()){ DG.tool='sel'; openLeft('dgdrw',true); if(tool!=='dgn') setTool('dgn'); } gesture={k:'dgn',last:null,fs:1}; board.setPointerCapture(e.pointerId); dgPaint(wx,wy,gesture); return; }   /* décor : sélectionnable même volet fermé, son volet s'ouvre */   /* décor (luminaire, objet, végétation) : sélectionnable même volet fermé */
  if(e.button===0&&typeof DG!=='undefined'&&DG.linkSw){ e.preventDefault(); swLinkClick(wx,wy); return; }   /* câble d'interrupteur : on choisit l'élément relié */
  if(e.button===0&&!tool&&typeof winAt==='function'&&dgOn()&&sceneIs3D()){ const wk=winAt(wx,wy); if(wk&&!(typeof picAt==='function'&&picAt(wx,wy))&&!(typeof swAt==='function'&&swAt(wx,wy))){ e.preventDefault(); closeCard(); DG.tool='sel'; DG.cfgFn=null; openLeft('dgdrw',true); if(tool!=='dgn') setTool('dgn'); DG.edgeSel=wk; DG.glowE=wk; DG.glow=null; renderDgPanel(); drawDgLater(); return; } }   /* fenêtre : son volet s'ouvre au clic */
  if(e.button===0&&!tool&&typeof picAt==='function'&&dgOn()){ const pk=picAt(wx,wy); if(pk){ e.preventDefault(); closeCard(); if(sceneIs3D()){ DG.tool='sel'; openLeft('dgdrw',true); if(tool!=='dgn') setTool('dgn'); dgDock(()=>picEdit(pk)); } else picEdit(pk); return; } }
  if(e.button===0&&!tool&&typeof swAt==='function'&&dgOn()){ const sk=swAt(wx,wy); if(sk){ e.preventDefault(); closeCard(); if(sceneIs3D()){ DG.tool='sel'; openLeft('dgdrw',true); if(tool!=='dgn') setTool('dgn'); dgDock(()=>swEdit(sk)); } else swEdit(sk); return; } }
  if(e.button===0&&!tool&&typeof dgEdgeAt==='function'&&dgOn()&&S.dg.d){ const fx=wx/CELL, fy=wy/CELL, k=dgEdgeAt(wx,wy).k; if(Math.min(Math.abs(fy-Math.round(fy)),Math.abs(fx-Math.round(fx)))<.2&&S.dg.d[k]){ e.preventDefault(); closeCard(); if(sceneIs3D()){ DG.tool='sel'; openLeft('dgdrw',true); if(tool!=='dgn') setTool('dgn'); dgDock(()=>dgDoorEdit(k)); } else dgDoorEdit(k); return; } }   /* porte : son volet s'ouvre, même fermé */
  if(e.button===0&&!tool&&typeof dgMarkEdit==='function'&&dgOn()&&S.dg.m){ const ck=Math.floor(wx/CELL)+','+Math.floor(wy/CELL); if(S.dg.m[ck]&&!e.target.closest('.tk')){ e.preventDefault(); closeCard(); DG.glow=ck.split(',').map(Number); if(sceneIs3D()){ DG.tool='sel'; openLeft('dgdrw',true); if(tool!=='dgn') setTool('dgn'); dgDock(()=>dgMarkEdit(ck)); } else dgMarkEdit(ck); drawDgLater(); return; } }   /* panneau, zone TP, escalier : son volet s'ouvre, même fermé */
  closeCard(); if(e.button===0&&!tool) selClear();
  /* vue : clic molette (ou Alt + clic) à la souris ; au doigt, glisser dans le vide */
  if(e.button===1||(e.button===0&&e.altKey)||(e.button===0&&!tool&&e.pointerType!=='mouse')){ e.preventDefault(); gesture={k:'pan',sx:e.clientX,sy:e.clientY,vx:V.x,vy:V.y}; board.classList.add('panning'); board.setPointerCapture(e.pointerId); return; }
  if(jetStampOn&&!tool&&e.button===0&&!e.target.closest('.tk')){ e.preventDefault(); jetStampAt(wx,wy); return; }
  if(tool==='map'){ mapDown(e,wx,wy); if(gesture) board.setPointerCapture(e.pointerId); return; }
  if(tool==='measure'||tool==='scale'){ gesture={k:'measure',scale:tool==='scale',x1:wx,y1:wy,x2:wx,y2:wy}; board.setPointerCapture(e.pointerId); drawMeasure(gesture); }
  if(tool==='fog'){ gesture={k:'fog'}; board.setPointerCapture(e.pointerId); fogPaint(wx,wy); }
  if(tool==='fzone'&&e.button===0){ gesture={k:'fzone'}; DG.lasso=[[wx,wy]]; board.setPointerCapture(e.pointerId); return; }
  if(tool==='dgn'&&e.button===0){ gesture={k:'dgn',last:null}; board.setPointerCapture(e.pointerId); dgPaint(wx,wy,gesture); }
}
const pathD=pts=>pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('');
function boardMove(e){
  if(jetStampOn&&!gesture){ const ob=e.target; if(ob&&ob.closest&&ob.closest('#board,#tmin')) stampGhost(e); else stampGhost(null); }
  if(tool==='map'&&(!gesture||gesture.k==='map')){ mapMove(e); return; }
  if(tool==='dgn'&&!gesture){ const [wx,wy]=toWorld(e.clientX,e.clientY); dgHover(wx,wy); return; }
  if(!gesture) return;
  if(gesture.k==='dgn'){ const [wx,wy]=toWorld(e.clientX,e.clientY); dgPaint(wx,wy,gesture); return; }
  if(gesture.k==='cam'){ const [wx,wy]=toWorld(e.clientX,e.clientY); FPS.cam.x=wx/CELL; FPS.cam.y=wy/CELL; FPS.cam.z=dgH(Math.floor(FPS.cam.x),Math.floor(FPS.cam.y)); fpsLater(); drawDgLater(); return; }
  if(gesture.k==='fzone'){ const [wx,wy]=toWorld(e.clientX,e.clientY); DG.lasso.push([wx,wy]); drawDgLater(); return; }
  if(gesture.k==='rsel'){ const g=gesture; if(!g.moved&&Math.hypot(e.clientX-g.sx,e.clientY-g.sy)<6) return; g.moved=true; g.ex=e.clientX; g.ey=e.clientY;
    const b=$('selbox'); b.hidden=false; b.style.left=Math.min(g.sx,g.ex)+'px'; b.style.top=Math.min(g.sy,g.ey)+'px'; b.style.width=Math.abs(g.ex-g.sx)+'px'; b.style.height=Math.abs(g.ey-g.sy)+'px'; return; }
  if(gesture.k==='pan'){ V.x=gesture.vx+e.clientX-gesture.sx; V.y=gesture.vy+e.clientY-gesture.sy; applyView(); }
  else if(gesture.k==='measure'){ const [wx,wy]=toWorld(e.clientX,e.clientY); gesture.x2=wx; gesture.y2=wy; drawMeasure(gesture); }
  else if(gesture.k==='fog'){ const [wx,wy]=toWorld(e.clientX,e.clientY); fogPaint(wx,wy); }
}
function boardUp(e){
  if(!gesture) return; const g=gesture; gesture=null; board.classList.remove('panning');
  if(g.k==='dgn'&&typeof dgPaintEnd==='function') dgPaintEnd(g);
  if(g.k==='map'){ mapUp(e,g); return; }
  if(g.k==='rsel'){ rselAt=Date.now(); $('selbox').hidden=true;
    if(!g.moved){ ping(g.x1,g.y1); send({t:'ping',x:g.x1,y:g.y1}); return; }
    const [x2,y2]=toWorld(g.ex,g.ey), X0=Math.min(g.x1,x2), X1=Math.max(g.x1,x2), Y0=Math.min(g.y1,y2), Y1=Math.max(g.y1,y2);
    if(!g.add) SEL.clear(); let n=0; S.tokens.forEach(t=>{ if(t.type==='player'&&t.x>=X0&&t.x<=X1&&t.y>=Y0&&t.y<=Y1){ SEL.add(t.id); n++; } });
    selPaint(); if(n) toast(n>1?`${n} aventuriers sélectionnés`:'1 aventurier sélectionné'); return; }
  if(g.k==='fzone'){ const P=DG.lasso||[]; DG.lasso=null; fightEnd(P); drawDgLater(); return; }
  if(g.k==='fog'||g.k==='dgn'){ markDirty(); sync(); if(g.k==='dgn'&&$('dgdrw').classList.contains('open')) renderDgPanel(); return; }
  if(g.k==='measure'){ measure=null; $('over').innerHTML=''; $('mlabel').hidden=true; send({t:'measure',on:false}); if(g.scale){ setTool('scale'); scaleAsk(g); } }
}
function clearDrawings(){ if(!S.drawings.length){ toast('Aucun tracé à effacer'); return; } confirmDialog('Effacer les tracés','Tous les dessins de cette scène seront retirés.','Tout effacer',()=>{ S.drawings=[]; mapReset(); renderDrawings(); markDirty(); sync(); }); }
/* Mesure : un jeton = 72 px ≈ 1 m */
let measure=null;
function measureText(m){ const c=Math.hypot(m.x2-m.x1,m.y2-m.y1)/CELL; return `${(c*CELL_M).toFixed(1).replace('.',',')} m<small>${Math.round(c)} c</small>`; }
function drawMeasure(m){ measure=m;
  $('over').innerHTML=`<line class="mline" x1="${m.x1}" y1="${m.y1}" x2="${m.x2}" y2="${m.y2}"/><circle class="mend" cx="${m.x1}" cy="${m.y1}" r="${5/V.z}"/><circle class="mend" cx="${m.x2}" cy="${m.y2}" r="${5/V.z}"/>`;
  const L=$('mlabel'); L.innerHTML=measureText(m); L.hidden=false; placeMeasureLabel();
  if(!isPlayer&&!m.scale) send({t:'measure',on:true,x1:m.x1,y1:m.y1,x2:m.x2,y2:m.y2});
}
function placeMeasureLabel(){ if(!measure) return; const L=$('mlabel'); L.style.left=(V.x+measure.x2*V.z)+'px'; L.style.top=(V.y+measure.y2*V.z)+'px'; }
function ping(wx,wy){ ['','b'].forEach(c=>{ const p=document.createElement('div'); p.className='ping '+c; p.style.left=wx+'px'; p.style.top=wy+'px'; world.appendChild(p); setTimeout(()=>p.remove(),2000); }); }

/* Pinceau : couleur et épaisseur */
function closePop(){ document.querySelectorAll('.pop').forEach(p=>p.remove()); }
function inkPop(btn){
  closePop(); const r=btn.getBoundingClientRect(), p=document.createElement('div'); p.className='pop';
  p.innerHTML=`<span class="cap">Couleur du tracé</span><div class="swatches">${INKS.map(([c,n])=>`<button type="button" style="--c:${c}" data-ink="${c}" title="${n}" class="${prefs.ink===c?'on':''}"></button>`).join('')}</div>
    <span class="cap">Épaisseur</span><div class="widths">${[2,4,8,14].map(w=>`<button type="button" data-w="${w}" class="${prefs.width===w?'on':''}" title="${w} px"><i style="height:${Math.min(w,10)}px"></i></button>`).join('')}</div>
    <div class="actions" style="justify-content:space-between"><button class="mini" type="button" id="ink-clear">${IB('bin')}Tout effacer</button><button class="mini solid" type="button" id="ink-go">${IB('pen')}Dessiner</button></div>`;
  document.body.appendChild(p); p.style.left=(r.right+10)+'px'; p.style.top=Math.min(r.top,innerHeight-p.offsetHeight-10)+'px';
  p.querySelectorAll('[data-ink]').forEach(b=>b.onclick=()=>{ prefs.ink=b.dataset.ink; savePrefs(); p.querySelectorAll('[data-ink]').forEach(x=>x.classList.toggle('on',x===b)); paintInkSwatch(); });
  p.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{ prefs.width=+b.dataset.w; savePrefs(); p.querySelectorAll('[data-w]').forEach(x=>x.classList.toggle('on',x===b)); });
  $('ink-clear').onclick=()=>{ closePop(); clearDrawings(); };
  $('ink-go').onclick=()=>{ closePop(); if(tool!=='draw') setTool('draw'); };
}
function paintInkSwatch(){ $('draw-sw').style.background=prefs.ink; }

/* =========================================================
   Jetons : glisser, ouvrir la fiche, redimensionner, jeter
   ========================================================= */
function bindToken(el){
  el.addEventListener('pointerdown',e=>{
    if(e.button!==0||tool==='map') return;
    e.preventDefault(); e.stopPropagation();
    const t=tok(el.dataset.id); if(!t) return;
    const ej=e.target.closest('.vring [data-eject]'); if(ej){ const p=tok(ej.dataset.eject); if(p){ ejectVeh(p,t,paxOf(t).length); if(cardId===t.id) renderCard(); markDirty(); sync(); } return; }
    const [wx,wy]=toWorld(e.clientX,e.clientY), d={t,el,dx:t.x-wx,dy:t.y-wy,sx:e.clientX,sy:e.clientY,moved:false,ox:t.x,oy:t.y,grp:SEL.has(t.id)?S.tokens.filter(o=>o!==t&&SEL.has(o.id)).map(o=>({o,x:o.x,y:o.y})):[]};
    el.parentNode.appendChild(el);
    /* écoute sur la fenêtre : le jeton suit la souris même si elle va plus vite que lui */
    const mv=ev=>{ if(ev.pointerId!==e.pointerId) return; if(!d.moved&&Math.hypot(ev.clientX-d.sx,ev.clientY-d.sy)<5) return;
      if(!d.moved){ d.moved=true; el.classList.add('moving'); document.body.classList.add('dragging'); closeCard(); }
      const [x,y]=toWorld(ev.clientX,ev.clientY); t.x=bx(Math.round(x+d.dx),t); t.y=by(Math.round(y+d.dy),t); moveTokenEl(t);
      d.grp.forEach(g=>{ g.o.x=bx(g.x+t.x-d.ox,g.o); g.o.y=by(g.y+t.y-d.oy,g.o); moveTokenEl(g.o); });
      if(PAXT.includes(t.type)){ const v=vehAt(t); document.querySelectorAll('.tk.vdrop').forEach(x=>x.classList.toggle('vdrop',!!v&&x.dataset.id===v.id)); if(v){ const ve=document.querySelector(`.tk[data-id="${v.id}"]`); if(ve) ve.classList.add('vdrop'); } }
      const b=$('bin').getBoundingClientRect(); $('bin').classList.toggle('over',ev.clientX>=b.left-8&&ev.clientX<=b.right+8&&ev.clientY>=b.top-8&&ev.clientY<=b.bottom+8);
      fowLater(); if(!d.raf) d.raf=requestAnimationFrame(()=>{ d.raf=0; send({t:'mv',id:t.id,x:t.x,y:t.y,s:t.s}); d.grp.forEach(g=>send({t:'mv',id:g.o.id,x:g.o.x,y:g.o.y,s:g.o.s})); }); };
    const up=ev=>{ if(ev&&ev.pointerId!==e.pointerId) return; window.removeEventListener('pointermove',mv); window.removeEventListener('pointerup',up); window.removeEventListener('pointercancel',up);
      el.classList.remove('moving'); document.body.classList.remove('dragging');
      if(d.moved){ if($('bin').classList.contains('over')){ $('bin').classList.remove('over'); if(d.grp.length) removeTokens([t.id,...d.grp.map(g=>g.o.id)]); else removeToken(t.id); return; }
        document.querySelectorAll('.tk.vdrop').forEach(x=>x.classList.remove('vdrop'));
        [t,...d.grp.map(g=>g.o)].forEach(p=>{ if(dgSnap(p)){ moveTokenEl(p); send({t:'mv',id:p.id,x:p.x,y:p.y,s:p.s}); } });
        [t,...d.grp.map(g=>g.o)].forEach(p=>{ if(p.type==='player') dexAnchor(p); });
        [t,...d.grp.map(g=>g.o)].filter(p=>PAXT.includes(p.type)).forEach(p=>{ const v=vehAt(p); if(v) boardVeh(p,v); });
        if(t.kind==='item'){ const sh=shopAt(t.x,t.y,t); if(sh){ shopAdd(sh,itemData(t),t.g||'misc'); removeToken(t.id); return; } }
        markDirty(); sync(); }
      else toggleCard(t.id); };
    window.addEventListener('pointermove',mv); window.addEventListener('pointerup',up); window.addEventListener('pointercancel',up);
  });
  el.addEventListener('wheel',e=>{ if(!e.shiftKey) return; e.preventDefault(); e.stopPropagation(); const t=tok(el.dataset.id); if(!t) return;
    if(t.type==='light'){ t.r=clamp((t.r||150)+(e.deltaY>0?-20:20),50,1000); tokenEl(t); fowLater(); if(cardId===t.id) renderCard(); markDirty(); sync(); return; }
    t.s=t.kind==='deco'?clamp(Math.round((t.s||1)*(e.deltaY>0?1/1.08:1.08)*10)/10,.5,30):clamp(Math.round(((t.s||1)+(e.deltaY>0?-.1:.1))*10)/10,.5,5); moveTokenEl(t); placeCard(); if(cardId===t.id&&$('c-s')){ $('c-s').value=t.s; $('c-sv').textContent=fmtMm(t.s); } markDirty(); send({t:'mv',id:t.id,x:t.x,y:t.y,s:t.s}); },{passive:false});
  el.addEventListener('contextmenu',e=>{ e.preventDefault(); e.stopPropagation(); if(isPlayer) return; const id=el.dataset.id; if(SEL.has(id)) SEL.delete(id); else SEL.add(id); selPaint(); });
  el.addEventListener('touchend',e=>{ if(e.cancelable) e.preventDefault(); },{passive:false});
}
