let RG=null, RGcur=null, RGq='', RGopen=new Set();
let RGDB=null;
function rgDB(){ if(RGDB) return RGDB; const P='IV. Base de données', E=v=>esc(String(v??''));
  const nb=v=>(+v||0).toLocaleString('fr-FR');
  let inv=''; OBJ_G.forEach(([g,l])=>{ if(g==='book') return; const L=OBJ_BOOK.filter(x=>x.g===g); if(!L.length) return;   /* les livres ont leur chapitre (Bibliothèque) */   /* même fiche que l'inventaire MJ : photo, rareté, stats, traits expliqués, description */
    inv+=`<h2>${E(l)}</h2><div class="rgic">${L.map(x=>{ const d=x.data; return itemSheetHTML({data:d,g:x.g,name:d.name,img:d.photo||d.cover||objImg(d.name)}).replace('<img class="isph"','<img loading="lazy" class="isph"'); }).join('')}</div>`; });
  inv+=`<h2>Véhicules et montures</h2><table><tr><th>Véhicule</th><th>Fact.</th><th>Intégr.</th><th>Moteur</th><th>Arme</th><th>Places</th><th>Soute</th><th>Type</th><th>Prix</th></tr>${VEH_CAT.map(v=>`<tr><td><b>${E(v.name)}</b>${v.desc?`<br><i>${E(v.desc)}</i>`:''}</td><td>${v.factor}</td><td>${v.integMax}</td><td>${v.mot}</td><td>${v.arm==null?'✗':v.arm?'+'+v.arm:'✓'}</td><td>${v.seats}</td><td>${v.soute}</td><td>${E(v.kind)}</td><td>${nb(v.price)} ₿</td></tr>`).join('')}</table>`;
  inv+=`<h2>Modules de véhicule</h2><table><tr><th>Module</th><th>Soute</th><th>Effet</th><th>Prix</th></tr>${VMODS.map(m=>`<tr><td><b>${E(m.name)}</b></td><td>−${m.slot} PC</td><td>${E(m.desc)}</td><td>${nb(m.price)} ₿</td></tr>`).join('')}</table>`;
  /* bestiaire : une page par MOB, façon fiche Aventurier (photo ronde, nom narakéen en fond, onglet d'étoiles sur le bord) */
  const TAXON={'👤':'Humanoïde','👽':'Peau-verte','🔮':'Thaumaturge','💀':'Mort-vivant','👾':'Augmenté','🐙':'Mollusque','⚙️':'Automate','⚙':'Automate','🐟':'Poisson','🦟':'Arthropode','🦖':'Théropode','🐱':'Chatrocité','🐂':'Mammifère','🐍':'Reptile','🌳':'Végétal','🛸':'Xénoïde','❓':'Inconnu'};
  const TIER={'Formes de vie intelligentes':'λ','Organismes':'·','Vermines':'★','Prédateurs':'★★','Colosses':'★★★','Béhémoths':'★★★★','Léviathans':'★★★★★'};
  const skills=(t,d10)=>{ const L=String(t||'').split('↳').map(x=>x.trim()).filter(Boolean), n=L.length;
    return L.map((x,i)=>{ const m=x.match(/^([^:]{2,48}?)\s*:\s*([\s\S]*)$/), a=Math.floor(i*10/n)+1, b=Math.floor((i+1)*10/n), rg=d10?`<span class="mp-d10">${a===b?a:a+'–'+b}</span>`:'';
      return m?`<div class="mp-skl${d10?' d10':''}">${rg}<div><b>${E(m[1])}</b><p>${E(m[2])}</p></div></div>`:`<div class="mp-skl${d10?' d10':''}">${rg}<div><p>${E(x)}</p></div></div>`; }).join(''); };   /* Léviathans : chaque paragraphe est une attaque, tirée au D10 */
  let best=''; BEST_CATS.forEach((c,ci)=>{ const L=BOOK_BEST.filter(m=>m.cat===c); if(!L.length) return;
    L.forEach(m=>{ const pw=(String(m.note||'').match(/Puissance\s*(\S+)/)||[])[1], rest=String(m.note||'').replace(/Puissance\s*\S+\s*/,'').trim(), D=MOB_DESC[m.name];
      let nkw=''; try{ nkw=nkInline(m.name.replace(/[λαβγδεζ]/g,'').trim(),30); }catch(e){}
      const TX=TAXON[m.emo]||'', I=MOB_INFO[m.name]||{}, FI=[['Taille',I.t],['Poids',I.p],['Biomes',I.b],['Caractère',I.c]].filter(x=>x[1]);
      best+=`<div class="mobpg" style="--ti:${ci}">
        <div class="mp-head"><div class="mp-ph">${m.img?`<img src="${E(m.img)}" alt="" onerror="this.remove()">`:`<span>${E(m.emo||'')}</span>`}</div>
          <div class="mp-id"><div class="mp-nk" aria-hidden="true">${nkw}</div><div class="mp-tier">${c==='Formes de vie intelligentes'?'Forme de vie intelligente':`<b>${TIER[c]||''}</b> ${E(c)}`}</div><h3>${E(m.name).replace(/[α-ω]/g,'<span class="gk">$&</span>')}</h3>${I.n?`<div class="mp-lat">${E(I.n)}</div>`:''}${TX?`<div class="mp-cat">${E(m.emo)} ${E(TX)}</div>`:''}</div></div>
        <div class="mp-res"><span>❤️ <b>${m.hpMax}</b> PV</span><span>💙 <b>${m.pp||0}</b> PP</span><span>🦶 <b>${m.pa||1}</b> PA</span>${m.pt?`<span>🌀 <b>${m.pt}</b> PT</span>`:''}${pw?`<span class="pw"><i class="pwr">${[...'POWER'].map((l,k)=>`<i style="color:${['#f6d65a','#8ec3ec','#9fd59a','#f49a92','#f3a2cf'][k]}">${l}</i>`).join('')}</i> <b>${E(pw)}</b></span>`:''}</div>
        <div class="mp-sts">${STATS.map(k=>{ const I=STAT_INFO[k]; return `<div class="mp-st" style="--sc:${I.col}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${I.ico}</svg><span>${k}</span><b>${(m.stats||{})[k]||0}</b></div>`; }).join('')}</div>
        ${(m.attacks||[]).length?`<div class="mp-atk">${m.attacks.map(a=>`<span><b>${E(a.name)}</b> ${E(a.stat)}${+a.bonus?` ${+a.bonus>0?'+':''}${a.bonus}`:''}</span>`).join('')}</div>`:''}
        ${FI.length?`<div class="mp-fic">${FI.map(([a,b])=>`<span><i>${a}</i>${E(b)}</span>`).join('')}</div>`:''}
        <div class="mp-cols">${I.d?`<div class="mp-desc"><div class="mp-skt">Description</div>${String(I.d||'').split('\n').filter(Boolean).map(x=>`<p>${E(x)}</p>`).join('')}</div>`:''}
        ${(c==='Léviathans'||MOB_ATK[m.name])&&(D||rest)?`<div class="mp-sk"><div class="mp-skt">Compétences passives</div>${skills(D||rest)}</div>${MOB_ATK[m.name]?`<div class="mp-sk"><div class="mp-skt">Schéma comportemental — lancez 1 D10 à chaque tour</div>${MOB_ATK[m.name].map(([a,b,nm,tx])=>`<div class="mp-skl d10"><span class="mp-d10">${a===b?a:a+'–'+b}</span><div><b>${E(nm)}</b><p>${E(tx)}</p></div></div>`).join('')}</div>`:''}`:`<div class="mp-sk"><div class="mp-skt">Compétences</div>${D?skills(D):rest?skills(rest):'<p class="mp-none">Pas de compétences particulières.</p>'}</div>`}</div></div>`; }); });
  /* bibliothèque : les livres du jeu (le lore), couverture, fiche et texte intégral */
  const mdB=tx=>String(tx||'').replace(/^(#{2,3} [^\n]+)\n(?=[^\n])/gm,'$1\n\n').replace(/^● /gm,'• ').split(/\n{2,}/).map(x=>x.trim()).filter(Boolean).map(x=>(typeof bkAt==='function'&&bkAt(x))||(/^### /.test(x)?`<h4>${E(x.slice(4))}</h4>`:/^## /.test(x)?`<h4>${E(x.slice(3))}</h4>`:/^# /.test(x)?`<h4>${E(x.slice(2))}</h4>`:/^> /.test(x)?`<p class="rgbv">${x.split('\n').map(l=>E(l.replace(/^> ?/,''))).join('<br>')}</p>`:/^• /.test(x)?`<ul>${x.split('\n').map(l=>`<li>${E(l.replace(/^• ?/,''))}</li>`).join('')}</ul>`:`<p>${E(x.replace(/^[~?] /,'')).replace(/\n/g,'<br>')}</p>`)).join('');
  try{ bkCss(); if(!document.getElementById('vgChalk')) document.body.insertAdjacentHTML('beforeend',VGLYPH.defs); }catch(e){}   /* styles et filtre craie des glyphes */
  const BK=OBJ_BOOK.filter(x=>x.g==='book').slice().sort((a,b)=>String(a.data.name).localeCompare(String(b.data.name),'fr'));
  const lib=`<p>Les ouvrages qui circulent sur Aldébaran. Chacun peut être trouvé, acheté ou offert en jeu ; leur contenu fait partie du monde.</p>`+BK.map(x=>{ const d=x.data, cv=d.cover||d.photo||objImg(d.name), r=rarOf(d,'book',d.name), pr=priceOf(d,d.name);
    return `<details class="rgbk"><summary class="rgbk-h">${cv?`<img loading="lazy" src="${E(cv)}" alt="">`:''}<div><h2>${E(d.name)}</h2>${d.author?`<div class="rgbk-a">${E(d.author)}</div>`:''}${d.theme?`<div class="rgbk-t">${E(d.theme)}</div>`:''}<div class="rgbk-m">${r!=null?`<span style="color:${RARS[r][1]}">${RARS[r][0]}</span>`:''}${d.weight!=null?`<span>${d.weight} 📦</span>`:''}${pr?`<span>${pr.toLocaleString('fr-FR')} ₿</span>`:''}</div>${d.specialAbility?`<p class="rgbk-e">${E(d.specialAbility)}</p>`:''}</div><svg class="rgbk-c" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></summary><div class="rgbk-x">${mdB(d.text)}</div></details>`; }).join('');
  return RGDB=[{id:'db-inv',title:'Inventaire',html:inv,part:P,base:1},{id:'db-lib',title:'Bibliothèque',html:lib,part:P,base:1},{id:'db-best',title:'Bestiaire',html:best,part:P,base:1}]; }
const rgAll=()=>[...REGLES_BASE.map((c,i)=>({id:'b'+i,title:c.t,html:c.h,part:c.p,base:1,hide:c.hide})).filter(c=>!c.hide),   /* chapitre masqué tant qu'il n'est pas finalisé */...rgDB(),...(RG||[]).map(c=>({...c,part:'Ajouts'}))];
async function rgLoad(){ if(RG) return RG; RG=(await kv.get('regles'))||[]; return RG; }
const rgSave=()=>kv.set('regles',RG);
function mdInline(t){ return esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/__(.+?)__/g,'<b>$1</b>').replace(/(^|[^*])\*(?!\s)(.+?)\*/g,'$1<i>$2</i>').replace(/`(.+?)`/g,'<code>$1</code>'); }
function mdHTML(src){ const L=src.replace(/\r/g,'').split('\n'), o=[]; let i=0;
  while(i<L.length){ const l=L[i];
    if(!l.trim()){ i++; continue; }
    let m=l.match(/^(#{1,4})\s+(.*)$/); if(m){ o.push(`<h${m[1].length}>${mdInline(m[2])}</h${m[1].length}>`); i++; continue; }
    if(/^\s*\|/.test(l)){ const rows=[]; while(i<L.length&&/^\s*\|/.test(L[i])) rows.push(L[i++]); const cells=r=>r.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
      const sep=rows[1]&&/^[\s|:-]+$/.test(rows[1]); const head=sep?rows[0]:null, body=sep?rows.slice(2):rows;
      o.push('<table>'+(head?'<tr>'+cells(head).map(c=>`<th>${mdInline(c)}</th>`).join('')+'</tr>':'')+body.map(r=>'<tr>'+cells(r).map(c=>`<td>${mdInline(c)}</td>`).join('')+'</tr>').join('')+'</table>'); continue; }
    if(/^\s*([-*•]|\d+[.)])\s+/.test(l)){ const ol=/^\s*\d/.test(l), it=[]; while(i<L.length&&/^\s*([-*•]|\d+[.)])\s+/.test(L[i])) it.push(L[i++].replace(/^\s*([-*•]|\d+[.)])\s+/,'')); o.push(`<${ol?'ol':'ul'}>${it.map(x=>`<li>${mdInline(x)}</li>`).join('')}</${ol?'ol':'ul'}>`); continue; }
    if(/^>\s?/.test(l)){ const q=[]; while(i<L.length&&/^>\s?/.test(L[i])) q.push(L[i++].replace(/^>\s?/,'')); o.push(`<blockquote>${mdInline(q.join(' '))}</blockquote>`); continue; }
    const p=[]; while(i<L.length&&L[i].trim()&&!/^(#{1,4}\s|\s*\||\s*([-*•]|\d+[.)])\s|>)/.test(L[i])) p.push(L[i++]); o.push(`<p>${p.map(mdInline).join('<br>')}</p>`); }
  return o.join(''); }
function cleanHTML(h){ const d=new DOMParser().parseFromString(h,'text/html'); d.querySelectorAll('script,style,link,meta,iframe,object,embed,form').forEach(x=>x.remove());
  d.querySelectorAll('*').forEach(x=>[...x.attributes].forEach(a=>{ if(/^on/i.test(a.name)||a.name==='style'||a.name==='class'||(a.name==='href'&&/^\s*javascript:/i.test(a.value))) x.removeAttribute(a.name); }));
  return d.body.innerHTML; }
async function docxHTML(f){ const { unzip }=await rgZip(); const files=await unzip(await f.arrayBuffer()); const xml=files['word/document.xml']; if(!xml) throw 0;
  const D=new DOMParser().parseFromString(xml,'application/xml'), W='http://schemas.openxmlformats.org/wordprocessingml/2006/main', o=[];
  const runs=p=>[...p.getElementsByTagNameNS(W,'r')].map(r=>{ const t=[...r.childNodes].map(n=>n.localName==='t'?n.textContent:n.localName==='tab'?' ':n.localName==='br'?'\n':'').join(''); if(!t) return ''; const rp=r.getElementsByTagNameNS(W,'rPr')[0]; let h=esc(t).replace(/\n/g,'<br>'); if(rp&&rp.getElementsByTagNameNS(W,'b').length) h=`<b>${h}</b>`; if(rp&&rp.getElementsByTagNameNS(W,'i').length) h=`<i>${h}</i>`; return h; }).join('');
  let list=null; const flush=()=>{ if(list){ o.push(`<ul>${list.join('')}</ul>`); list=null; } };
  const body=D.getElementsByTagNameNS(W,'body')[0];
  [...body.childNodes].forEach(n=>{
    if(n.localName==='tbl'){ flush(); o.push('<table>'+[...n.getElementsByTagNameNS(W,'tr')].map(tr=>'<tr>'+[...tr.getElementsByTagNameNS(W,'tc')].map(tc=>`<td>${[...tc.getElementsByTagNameNS(W,'p')].map(runs).join('<br>')}</td>`).join('')+'</tr>').join('')+'</table>'); return; }
    if(n.localName!=='p') return; const h=runs(n); const ps=n.getElementsByTagNameNS(W,'pStyle')[0], st=ps?ps.getAttributeNS(W,'val')||ps.getAttribute('w:val')||'':'';
    const isList=n.getElementsByTagNameNS(W,'numPr').length>0||/list|liste|puce/i.test(st); if(!h.trim()){ flush(); return; }
    const hm=st.match(/(?:Heading|Titre)\s*(\d)/i)||(/^Title$/i.test(st)?[0,1]:null);
    if(hm){ flush(); const lv=Math.min(4,+hm[1]||1); o.push(`<h${lv}>${h}</h${lv}>`); }
    else if(isList){ (list=list||[]).push(`<li>${h}</li>`); } else { flush(); o.push(`<p>${h}</p>`); } });
  flush(); return o.join(''); }
/* mini dézippeur (deflate via DecompressionStream) pour les .docx */
async function rgZip(){ return { unzip: async buf=>{ const v=new DataView(buf), u8=new Uint8Array(buf), out={}; let e=buf.byteLength-22; while(e>0&&v.getUint32(e,true)!==0x06054b50) e--;
    let p=v.getUint32(e+16,true); const n=v.getUint16(e+10,true);
    for(let k=0;k<n;k++){ const meth=v.getUint16(p+10,true), cs=v.getUint32(p+20,true), fl=v.getUint16(p+28,true), xl=v.getUint16(p+30,true), cl=v.getUint16(p+32,true), lo=v.getUint32(p+42,true);
      const name=new TextDecoder().decode(u8.subarray(p+46,p+46+fl)); p+=46+fl+xl+cl;
      if(!/^word\/document\.xml$/.test(name)) continue;
      const ds=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true), data=u8.subarray(ds,ds+cs);
      let bytes=data; if(meth===8){ const s=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')); bytes=new Uint8Array(await new Response(s).arrayBuffer()); }
      out[name]=new TextDecoder().decode(bytes); }
    return out; } }; }
function rgTitle(html,fname){ const d=document.createElement('div'); d.innerHTML=html; const h=d.querySelector('h1,h2,h3'); return (h&&h.textContent.trim())||fname.replace(/\.[^.]+$/,'').replace(/^\d+[\s._-]*/,'').replace(/[_-]+/g,' ').trim()||'Chapitre'; }
async function rgImport(files){ files=files.filter(f=>/\.(md|markdown|txt|html?|docx)$/i.test(f.name)); if(!files.length){ toast('Formats acceptés : .md, .txt, .html, .docx',true); return; }
  await rgLoad(); files.sort((a,b)=>a.name.localeCompare(b.name,'fr',{numeric:true})); let n=0;
  for(const f of files){ let html=''; try{
      if(/\.docx$/i.test(f.name)) html=await docxHTML(f); else if(/\.html?$/i.test(f.name)) html=cleanHTML(await f.text()); else html=mdHTML(await f.text());
    }catch(e){ toast(`Lecture impossible : ${f.name}`,true); continue; }
    const title=rgTitle(html,f.name), ex=RG.find(c=>normTxt(c.title)===normTxt(title));
    if(ex){ ex.html=html; ex.at=Date.now(); } else RG.push({id:nid(),title,html,at:Date.now()}); n++; }
  await rgSave(); RGcur=null; rgRender(); if(n) toast(n>1?`${n} chapitres importés`:'Chapitre importé'); }
const RGT=new Map(); const rgText=c=>{ if(RGT.has(c.id+c.html.length)) return RGT.get(c.id+c.html.length); { const d=document.createElement('div'); d.innerHTML=c.html.replace(/></g,'> <'); RGT.set(c.id+c.html.length,d.textContent); } return RGT.get(c.id+c.html.length); };
function rgMark(html,q){ if(!q) return html; const d=document.createElement('div'); d.innerHTML=html; const w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT), N=[]; while(w.nextNode()) N.push(w.currentNode);
  const k=normTxt(q); N.forEach(t=>{ const s=t.nodeValue, ns=normTxt(s); let i=ns.indexOf(k); if(i<0) return; const f=document.createDocumentFragment(); let last=0;
    while(i>=0){ f.append(s.slice(last,i)); const m=document.createElement('mark'); m.textContent=s.slice(i,i+k.length); f.append(m); last=i+k.length; i=ns.indexOf(k,last); } f.append(s.slice(last)); t.replaceWith(f); });
  return d.innerHTML; }
/* livret de règles imprimable : couverture (logo sur les bandes de couleur), sommaire, un chapitre par page */
const BACK_TXT="Plusieurs millénaires après l'arrivée des humains sur la planète Aldébaran, dans le système du même nom, une société pour le moins hétéroclite s'y reconstruit. Mêlant aventure, technologie, magie et force brute, vous aurez la possibilité d'arpenter la planète à la recherche d'artefacts et de trésors cosmiques. Que vous vouliez incarner un cybermaraudeur de l'espace, spécialiste des armes à polarisation laser, chevauchant une licorne robotique à la crinière arc-en-ciel, un troll musculeux, adepte du culturisme, luttant dans le désert de sel à la seule force de ses poings, ou encore un mage-démon nécromancien maîtrisant les puissantes forces élémentaires du haut de sa tour maudite, vous pourrez arpenter les plaines d'Aldébaran, offrant votre aide aux habitants ou, au contraire, écumer les temples oubliés et donjons perdus à la recherche de puissants artefacts dans le seul but d'assouvir votre cupidité. Aldébaran est avant tout un jeu de rôle décomplexé permettant de choisir les règles que vous voudrez appliquer ou non. Composez votre aventure et amusez-vous. Vous aurez la possibilité de créer LE personnage dont vous rêvez. Alors, rangez votre frustration de rôliste et sortez vos dés.";   /* texte de 4e de couverture, imprimé en narakéen seul */
function nkWord(w){ try{ return nkInline(w,30).replace(/viewBox="(-?[0-9.]+) (-?[0-9.]+) ([0-9.]+) ([0-9.]+)" width="[0-9.]+" height="[0-9.]+"/,(m,x,y,W)=>`viewBox="${x} -51 ${W} 102" style="width:calc(var(--nh) * ${(W/102).toFixed(3)})"`); }catch(e){ return ''; } }   /* mots sur une ligne de base commune, pour composer un paragraphe */
