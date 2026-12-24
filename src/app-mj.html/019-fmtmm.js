/* chapitres repliables (repliés de base ; ouverts pendant une recherche) */
const fmtMm=v=>(Math.round((+v||0)*100)/100).toString().replace('.',',')+' m';
const CAT_OPEN=new Set(), CAT_STARS={'Vermines':1,'Prédateurs':2,'Colosses':3,'Béhémoths':4,'Léviathans':5};
function bgrp(scope,key,label,n,rows,q){ const id=scope+':'+key, open=!!q||CAT_OPEN.has(id), st=CAT_STARS[key];
  return `<div class="bgrp${open?' open':''}"><button type="button" class="bcat" data-g="${esc(id)}" aria-expanded="${open}"><svg class="chv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg><span class="bcl">${esc(label)}</span>${st?`<span class="stars" title="${st} sur 5">${'★'.repeat(st)}<i>${'☆'.repeat(5-st)}</i></span>`:''}<small>${n}</small></button><div class="bgin">${rows}</div></div>`; }
document.addEventListener('click',e=>{ const b=e.target.closest('.bcat[data-g]'); if(!b) return; const g=b.parentNode, id=b.dataset.g, on=!g.classList.contains('open');
  g.classList.toggle('open',on); b.setAttribute('aria-expanded',on); on?CAT_OPEN.add(id):CAT_OPEN.delete(id); });
const BEST_CATS=['Formes de vie intelligentes','Organismes','Vermines','Prédateurs','Colosses','Béhémoths','Léviathans'];
const BOOK_RENAMED={'Cabot':'K-bot','Héliopoule':'Pneumocoq','Nécrogoule':'Mort-vivant','Cerbaire nain':'Cerbère royal'}, BOOK_REMOVED=['Mutants λ','Doppleganger'];
function importBook(){ let n=0; { const k=S.bestiary.length; S.bestiary=S.bestiary.filter(m=>!(m.cat&&BOOK_REMOVED.includes(m.name))); if(S.bestiary.length!==k) markDirty(); } S.bestiary.forEach(m=>{ const nn=m.cat&&BOOK_RENAMED[m.name]; if(nn&&!S.bestiary.some(x=>x.name===nn)){ m.name=nn; n++; } }); BOOK_BEST.forEach(b=>{ const i=S.bestiary.findIndex(m=>m.name.toLowerCase()===b.name.toLowerCase());
    if(i<0){ S.bestiary.push(clone(b)); n++; }
    else if(S.bestiary[i].cat&&(b.img||'')!==(S.bestiary[i].img||'')&&(!S.bestiary[i].img||/^mobs\/|sitesv-images/.test(S.bestiary[i].img))){ if(b.img) S.bestiary[i].img=b.img; else delete S.bestiary[i].img; n++; }   // images du livre : toujours à jour (vos images perso restent)   // nouvelles images du livre
    else if(S.bestiary[i].cat&&S.bestiary[i].pp==null){ const o=S.bestiary[i], keep=o.img&&!/sitesv-images/.test(o.img)?o.img:null; S.bestiary[i]=Object.assign(clone(b),keep?{img:keep,ico:o.ico}:{}); n++; } });
  if(n){ S.bestiary.sort((a,b)=>a.name.localeCompare(b.name,'fr')); markDirty(); } return n; }
function bestOpts(){ const L=S.bestiary.map((m,i)=>({m,i})), cats=[...BEST_CATS,...new Set(L.map(x=>x.m.cat).filter(c=>c&&!BEST_CATS.includes(c)))];
  const opt=x=>`<option value="${x.i}">${esc(x.m.name)}</option>`, mine=L.filter(x=>!x.m.cat);
  return (mine.length?`<optgroup label="Mes monstres">${mine.map(opt).join('')}</optgroup>`:'')+cats.map(c=>{ const g=L.filter(x=>x.m.cat===c); return g.length?`<optgroup label="${esc(c)}">${g.map(opt).join('')}</optgroup>`:''; }).join(''); }
const STAT_INFO={
  FOR:{name:'Force',col:'var(--c-for)',ico:'<path d="M4 10v4M7 7.5v9M17 7.5v9M20 10v4M7 12h10"/>'},
  RES:{name:'Résistance',col:'var(--c-res)',ico:'<path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6z"/><path d="M12 7v10"/>'},
  CHA:{name:'Charisme',col:'var(--c-cha)',ico:'<path d="M4 5h16v10H10l-5 4v-4H4z"/><path d="M8.5 10h.01M12 10h.01M15.5 10h.01"/>'},
  SAV:{name:'Savoir',col:'var(--c-sav)',ico:'<path d="M3 5.5c3-1.2 6-1 9 1 3-2 6-2.2 9-1V19c-3-1.2-6-1-9 1-3-2-6-2.2-9-1z"/><path d="M12 6.5V20"/>'},
  DEX:{name:'Dextérité',col:'var(--c-dex)',ico:'<path d="M8 12V6a1.5 1.5 0 0 1 3 0v5M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v6M17 12V9a1.5 1.5 0 0 1 3 0v5c0 4-3 7-7 7-3 0-5-1.6-6.6-4.4L4 13a1.5 1.5 0 0 1 2.5-1.6L8 13.5"/>'},
  PER:{name:'Perception',col:'var(--c-per)',ico:'<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'}
};
/* Pictogrammes dessinés (grille 24, trait) — jamais d'emoji */
const IC={o_food:'<path d="M12 7.2c-1.4-1-3.6-1.4-5.2-.3C4.6 8.4 4.3 11.6 5.4 14.6c1 2.8 3 5.6 5 5.6.6 0 1-.3 1.6-.3s1 .3 1.6.3c2 0 4-2.8 5-5.6 1.1-3 .8-6.2-1.4-7.7-1.6-1.1-3.8-.7-5.2.3z"/><path d="M12 7.2c0-1.6.6-3.2 2-4.2"/><path d="M12.6 5.2c1.4-.9 3.1-.9 4.2-.2-.7 1.4-2.4 2-4.2 1.4"/>',o_melee:'<g transform="translate(1.90 1.85) scale(0.848)" stroke-width="1.47"><path d="M5.82 11.62L13 18.17L12.44 18.78L5.26 12.23ZM20.2 2.94L11.17 16.51M9.23 15.85L5.67 19.76M20.2 2.94L7.5 13.16M8.33 15.03L4.79 18.91M20.2 2.94L11.24 12.75"/><circle cx="4.64" cy="19.94" r="1.04"/></g>',o_fire:'<g transform="translate(3.51 3.49) scale(0.725)" stroke-width="1.72"><path d="M7.87 6.64L7.8 6.45L20.64 1.44M21.08 1.27L21.38 1.15L22.11 3.02L14.75 5.9M8.49 15.02L6.99 15.61L4.07 8.12L14.09 4.21L17.01 11.69L12.13 13.6M7.03 7.87L12.64 5.68L14.46 10.32L8.84 12.52ZM4.9 10.25L4.28 11.87L3.43 12.54L3.78 17.55L5.77 21.58L8.41 22.63L12.6 19.82L10.01 17.22M11.09 13.05L10.64 15.16L11.45 16.17L10.1 15.41L9.85 13.15M21.08 1.27L20.39 0.84L20.64 1.44M4.45 7.97L4.15 7.2L4.94 6.89L5.54 7.23L5.65 7.5M4.85 10.14L3.22 9.57L1.3 10.32L1.45 10.72L2.8 10.2L4.29 11.85M18.16 16.08L21.62 16.08L21.62 21.08L18.16 21.08ZM18.16 21.3L21.63 21.3L21.63 21.88L18.16 21.88ZM21.62 16.08L21.57 15.69L21.45 15.33L21.24 15L20.97 14.73L20.64 14.52L20.28 14.39L19.89 14.35L19.51 14.39L19.14 14.52L18.81 14.73L18.54 15L18.34 15.33L18.21 15.69L18.16 16.08M21.46 21.08L21.46 21.3M18.29 21.3L18.29 21.08"/><circle cx="10.64" cy="15.16" r="2.16"/></g>',o_energy:'<g transform="translate(3.21 3.26) scale(0.739)" stroke-width="1.69"><path d="M7.64 6.72L7.57 6.54L20.41 1.52M20.85 1.35L21.16 1.23L21.89 3.1L14.52 5.98M8.26 15.1L6.76 15.69L3.84 8.2L13.86 4.29L16.78 11.78L11.91 13.68M6.8 7.95L12.42 5.76L14.23 10.41L8.62 12.6ZM4.67 10.33L4.05 11.95L3.2 12.63L3.56 17.64L5.55 21.66L8.19 22.72L12.37 19.9L9.79 17.3M10.86 13.13L10.41 15.24L11.22 16.25L9.88 15.49L9.63 13.23M20.85 1.35L20.17 0.93L20.41 1.52M4.23 8.05L3.93 7.28L4.71 6.97L5.32 7.31L5.42 7.58M4.63 10.22L2.99 9.65L1.07 10.4L1.23 10.8L2.58 10.28L4.07 11.93M20.22 9.63L16.44 16.48L19.94 16.56L17.93 22.67L22.72 15.43L19.5 14.95Z"/><circle cx="10.41" cy="15.24" r="2.16"/></g>',o_weapon:'<circle cx="10.5" cy="14" r="7"/><path d="M15.2 8.8l2-2M16.4 5.6l1.2 1.2"/><path d="M17.6 6.4c.8-1.6 2.2-2.2 3.4-1.6"/><path d="M20.5 2.5v1.2M22.6 4.6h-1.2M21.9 2.9l-.8.8"/><path d="M7 12.2a3.6 3.6 0 0 1 2.4-2.1"/>',o_armor:'<g transform="translate(0.75 0.67) scale(0.928)" stroke-width="1.35"><path d="M14.97 4.37L17.42 4.37M17.42 10.12L17.42 20.05L6.83 20.05L6.83 10.12M6.83 4.37L9.28 4.37M6.83 10.12L4.47 11.78L1.76 7.94L6.83 4.37M12.12 7.22L12.62 7.17L13.1 7.04L13.55 6.83L13.95 6.55L14.3 6.2L14.59 5.79L14.8 5.34L14.92 4.86L14.97 4.37M9.28 4.37L9.32 4.86L9.45 5.34L9.66 5.79L9.94 6.2L10.3 6.55L10.7 6.83L11.15 7.04L11.63 7.17L12.12 7.22M12.12 7.22L12.12 20.05M17.42 10.12L19.77 11.78L22.48 7.94L17.42 4.37"/></g>',o_care:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4.8h6V7M12 10.5v6M9 13.5h6"/>',o_drug:'<g transform="translate(1.35 0.97) scale(0.894)" stroke-width="1.40"><path d="M19.88 9.77L15.61 15.23L8.21 9.44L12.49 3.98L12.63 3.8L12.79 3.63L12.95 3.47L13.12 3.31L13.3 3.17L13.49 3.03L13.68 2.9L13.88 2.78L14.08 2.68L14.29 2.58L14.5 2.49L14.72 2.41L14.94 2.35L15.16 2.29L15.39 2.25L15.62 2.21L15.85 2.19L16.08 2.18L16.31 2.18L16.54 2.19L16.77 2.22L17 2.25L17.22 2.29L17.45 2.35L17.67 2.42L17.88 2.5L18.1 2.59L18.3 2.68L18.51 2.79L18.71 2.91L18.9 3.04L19.08 3.18L19.26 3.33L19.43 3.48L19.59 3.64L19.75 3.81L19.89 3.99L20.03 4.18L20.16 4.37L20.28 4.57L20.39 4.77L20.48 4.98L20.57 5.19L20.65 5.41L20.71 5.63L20.77 5.86L20.82 6.08L20.85 6.31L20.87 6.54L20.88 6.77L20.88 7L20.87 7.23L20.85 7.46L20.81 7.69L20.77 7.92L20.71 8.14L20.64 8.36L20.56 8.58L20.48 8.79L20.38 9L20.27 9.2L20.15 9.4L20.02 9.59Z" fill="currentColor" stroke="none" opacity=".45"/><path d="M3.93 14.9L12.49 3.98M19.88 9.77L11.33 20.69M19.88 9.77L20.26 9.22L20.55 8.62L20.75 7.98L20.86 7.32L20.88 6.65L20.8 5.98L20.62 5.33L20.36 4.72L20.01 4.14L19.58 3.63L19.08 3.18L18.53 2.8L17.92 2.51L17.28 2.31L16.62 2.2L15.95 2.18L15.29 2.27L14.64 2.44L14.02 2.71L13.45 3.06L12.94 3.48L12.49 3.98M3.93 14.9L3.56 15.45L3.27 16.06L3.06 16.7L2.95 17.36L2.94 18.03L3.02 18.69L3.19 19.34L3.46 19.96L3.81 20.53L4.24 21.04L4.73 21.49L5.29 21.87L5.89 22.16L6.53 22.36L7.19 22.47L7.86 22.49L8.53 22.41L9.18 22.23L9.79 21.97L10.36 21.62L10.88 21.19L11.33 20.69M8.21 9.44L15.61 15.23"/></g>',o_book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8.5 7.5h7M8.5 11h5"/>',o_misc:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',o_backpack:'<path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',o_cyb:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4M10 10h4v4h-4z"/>',
  shop:'<path d="M3.5 9.5 5 4.5h14l1.5 5"/><path d="M3.5 9.5c0 1.4 1.2 2.5 2.7 2.5s2.7-1.1 2.7-2.5c0 1.4 1.2 2.5 2.7 2.5s2.7-1.1 2.7-2.5c0 1.4 1.2 2.5 2.7 2.5s2.6-1.1 2.6-2.5"/><path d="M5 12v7.5h14V12"/><path d="M10 19.5v-4.5h4v4.5"/>',
  hand:'<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M11 10.5V4a1.5 1.5 0 0 1 3 0v6.5"/><path d="M14 10.5V5.5a1.5 1.5 0 0 1 3 0V13"/><path d="M8 11.5 6.6 10a1.6 1.6 0 0 0-2.4 2.1l3.3 4.7A6 6 0 0 0 12.4 20H13a4 4 0 0 0 4-4v-3"/>',
  carv:'<path d="M3 15.5v-3.2l2.2-4.6c.3-.6.9-1 1.6-1h10.4c.7 0 1.3.4 1.6 1l2.2 4.6v3.2c0 .6-.4 1-1 1H4c-.6 0-1-.4-1-1z"/><path d="M3.4 12h17.2"/><circle cx="7" cy="16.5" r="2"/><circle cx="17" cy="16.5" r="2"/>',
  chat:'<path d="M3 4.5h12v8H8.2L5 15v-2.5H3z"/><path d="M15 8.5h6v8h-2V19l-3-2.5h-5.6v-4"/>',
  send:'<path d="M4 11.6L20 4.5l-6.4 15.9-2.9-6.4z"/><path d="M10.7 14L20 4.5"/>',
  mega:'<path d="M4 9.5h3l9-4.5v14l-9-4.5H4z"/><path d="M7 14.5l1.4 4.6h2.4L9.6 15"/><path d="M19 9.5a3 3 0 0 1 0 5"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><path d="M12 14.5v2.2"/>',
  unlock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.7"/><path d="M12 14.5v2.2"/>',
  person:'<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20c.6-4 3.4-6.5 7-6.5s6.4 2.5 7 6.5"/>',
  hood:'<path d="M12 3c-4 2-6.5 6-6.5 11v6.5h13V14C18.5 9 16 5 12 3z"/><path d="M9 13.5c1.2 1.6 4.8 1.6 6 0"/>',
  helmet:'<path d="M4 14a8 8 0 0 1 16 0v2.5H4z"/><path d="M9 16.5v3.5h6v-3.5M12 6v4.5"/>',
  robot:'<rect x="5" y="8" width="14" height="11" rx="2"/><path d="M12 4.5V8M9 13h.01M15 13h.01M9.5 16.2h5" stroke-width="2"/><circle cx="12" cy="3.6" r="1"/>',
  skull:'<path d="M12 3a7 7 0 0 0-7 7c0 2.6 1.2 4.3 3 5.3V19h8v-3.7c1.8-1 3-2.7 3-5.3a7 7 0 0 0-7-7z"/><circle cx="9.3" cy="10.5" r="1.5"/><circle cx="14.7" cy="10.5" r="1.5"/><path d="M10.5 19v2M13.5 19v2M11.3 14.2l.7-1.2.7 1.2z"/>',
  claw:'<path d="M6 3.5c2.2 5 2.2 11.5 0 17M11.5 3c2.4 6 2.4 12 0 18M17 3.5c2.2 5 2.2 11.5 0 17"/>',
  ghost:'<path d="M6 20.5V10a6 6 0 0 1 12 0v10.5l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5z"/><path d="M10 10h.01M14 10h.01" stroke-width="2.4"/>',
  drone:'<circle cx="12" cy="12" r="3"/><path d="M9.8 9.8L6.4 6.4M14.2 9.8l3.4-3.4M9.8 14.2l-3.4 3.4M14.2 14.2l3.4 3.4"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/>',
  mutant:'<circle cx="12" cy="9" r="5.5"/><circle cx="12" cy="9" r="1.8"/><path d="M8 13.5c-1 3-3 4.5-4 7M12 14.5v6.5M16 13.5c1 3 3 4.5 4 7"/>',
  box:'<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
  barrel:'<ellipse cx="12" cy="5" rx="6" ry="2"/><path d="M6 5v14c0 1.1 2.7 2 6 2s6-.9 6-2V5"/><path d="M6 10c0 1.1 2.7 2 6 2s6-.9 6-2M6 15c0 1.1 2.7 2 6 2s6-.9 6-2"/>',
  tree:'<path d="M12 21v-5"/><path d="M12 3l-6 8h3l-4 5h14l-4-5h3z"/>',
  door:'<path d="M6 21V3h12v18"/><path d="M4 21h16M14.5 12h.01" stroke-width="2"/>',
  chest:'<rect x="3" y="9" width="18" height="11" rx="1.5"/><path d="M3 9a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5M3 13h18M11 12h2v3h-2z"/>',
  rock:'<path d="M3 18l3-8 5-4 5 2 4 6 1 4z"/><path d="M11 6l1 5 4 2"/>',
  terminal:'<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M7 8.5l2.5 2-2.5 2M11.5 12.5h4M8 20h8M12 16v4"/>',
  car:'<path d="M3 15l2-5c.4-1 1.2-2 2.5-2h9c1.3 0 2.1 1 2.5 2l2 5v3H3z"/><circle cx="7.5" cy="16.5" r="1.5"/><circle cx="16.5" cy="16.5" r="1.5"/><path d="M5 11.5h14"/>',
  trap:'<path d="M3 18h18M5 18l2-6 2 6M10 18l2-8 2 8M15 18l2-6 2 6"/>',
  bulb:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  /* interface */
  ruler:'<path d="M3 16.5L16.5 3 21 7.5 7.5 21z"/><path d="M7 12.5l1.8 1.8M9.5 10l2.6 2.6M12 7.5l1.8 1.8M14.5 5l2.6 2.6"/>',
  pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  brush:'<path d="M14.5 4.5l5 5L10 19c-1.5 1.5-4.5 1.5-6 0 1.5-1.5 1.5-3 3-4.5z"/><path d="M12 7l5 5"/>',
  drop:'<path d="M12 3.5c3 4 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2.5-6 5.5-10z"/>',
  eraser:'<path d="M8.5 20H20M4.6 15.4l9.9-9.9a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8L11 19H8.2z"/><path d="M9.5 10.5l5 5"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  grid:'<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M3.5 9.2h17M3.5 14.8h17M9.2 3.5v17M14.8 3.5v17"/>',
  daynight:'<circle cx="12" cy="12" r="4.2"/><path d="M12 7.8a4.2 4.2 0 0 1 0 8.4z" fill="currentColor"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  fine:'<circle cx="12" cy="12" r="4.6" fill="currentColor" fill-opacity=".25"/><path d="M12 1.8v3.2M12 19v3.2M1.8 12H5M19 12h3.2M4.8 4.8l2.2 2.2M17 17l2.2 2.2M4.8 19.2L7 17M17 7l2.2-2.2"/>',
  rain:'<path d="M7 15.5a4 4 0 0 1-.6-7.96 5.5 5.5 0 0 1 10.6 1.46 3.25 3.25 0 0 1 .5 6.5z"/><path d="M8.5 18l-1 2.5M12.5 18l-1 2.5M16.5 18l-1 2.5"/>',
  envir:'<path d="M8.5 7.5a4 4 0 0 1 7.6-1"/><path d="M12 1.8v1.4M5.7 4.3l1 1M18.3 4.3l-1 1M4 9.5h1.3"/><path d="M7 20a4 4 0 0 1-.6-7.96 5.5 5.5 0 0 1 10.6 1.46 3.25 3.25 0 0 1 .5 6.5z"/>',
  acid:'<path d="M7 14a4 4 0 0 1-.6-7.96 5.5 5.5 0 0 1 10.6 1.46 3.25 3.25 0 0 1 .5 6.5z"/><path d="M8.5 17.5v.5M12.5 18.5v.5M16.5 17.5v.5M10.5 21v.01M14.5 21v.01"/><circle cx="12" cy="10.2" r="1.2"/>',
  demo:'<path d="M7 14.5a4 4 0 0 1-.6-7.96 5.5 5.5 0 0 1 10.6 1.46 3.25 3.25 0 0 1 .5 6.5"/><path d="M12.8 12.5l-2.6 4.3h3.4l-2.4 4.7"/><path d="M18.5 17.5l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5zM5.5 17.5v.01"/>',
  comet:'<circle cx="16.5" cy="7.5" r="3"/><path d="M14.3 9.7L4 20M15.5 10.4L8 18M13.6 8.5L6 16M17 4.5l.5-1.5M19.5 7.5H21"/>',
  align:'<circle cx="12" cy="12" r="3.2"/><path d="M12 5.5v1.6M12 16.9v1.6M5.5 12h1.6M16.9 12h1.6M7.4 7.4l1.1 1.1M15.5 15.5l1.1 1.1M7.4 16.6l1.1-1.1M15.5 8.5l1.1-1.1"/><circle cx="3" cy="12" r=".8"/><circle cx="21" cy="12" r=".8"/>',
  hot:'<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a3.5 3.5 0 1 1-4 0z"/><path d="M12 10v6"/><path d="M17.5 5.5c1 .8 1 1.7 0 2.5s-1 1.7 0 2.5M20 5.5c1 .8 1 1.7 0 2.5s-1 1.7 0 2.5"/>',
  cold:'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M10 4.5l2 1.8 2-1.8M10 19.5l2-1.8 2 1.8M4.6 10.3l2.6-.6-.8-2.6M19.4 13.7l-2.6.6.8 2.6M4.6 13.7l2.6.6-.8 2.6M19.4 10.3l-2.6-.6.8-2.6"/>',
  storm:'<path d="M7 14.5a4 4 0 0 1-.6-7.96 5.5 5.5 0 0 1 10.6 1.46 3.25 3.25 0 0 1 .5 6.5"/><path d="M12.8 12.5l-2.6 4.3h3.4l-2.4 4.7"/><path d="M7.8 17l-.9 2.2M17 17l-.9 2.2"/>',
  grab:'<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V12M17 10.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1.5a6.5 6.5 0 0 1-5.2-2.6L3.6 15.8a1.6 1.6 0 0 1 2.5-2L8 15.5"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  planet:'<circle cx="12" cy="12" r="6.5"/><path d="M6.2 9.2C2.6 8.6.9 9.4 1.6 11.2c.9 2.4 6.3 5 11.7 6.4 5.4 1.4 9.6 1.2 9.7-.9.1-1.2-1.2-2.4-3.4-3.6"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9.5" r="2"/><path d="M21 16l-5-5-9 9"/>',
  target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  screen:'<rect x="2.5" y="4" width="19" height="12.5" rx="1.5"/><path d="M8 20.5h8M12 16.5v4"/><path d="M10 8.2l4 2-4 2z"/>',
  full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  shuffle:'<path d="M3 7h3.5c2.5 0 3.5 1.5 5 5s2.5 5 5 5H21M3 17h3.5c1.5 0 2.4-.5 3.2-1.6M14.3 8.6C15 7.5 15.9 7 17.5 7H21"/><path d="M18.5 4.5L21 7l-2.5 2.5M18.5 14.5L21 17l-2.5 2.5"/>',
  next:'<path d="M4 5l8 7-8 7z"/><path d="M12 5l8 7-8 7z"/>',
  hourglass:'<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  bin:'<path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 13h11l1-13M9 7V4h6v3"/>',
  up:'<path d="M6 15l6-6 6 6"/>', down:'<path d="M6 9l6 6 6-6"/>',
  left:'<path d="M15 6l-6 6 6 6"/>', right:'<path d="M9 6l6 6-6 6"/>',
  eye:'<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff:'<path d="M3 3l18 18M10.6 5.6A10 10 0 0 1 12 5.5C18.4 5.5 22 12 22 12a17 17 0 0 1-3 3.6M6.6 6.6C3.7 8.4 2 12 2 12s3.6 6.5 10 6.5c1.6 0 3-.4 4.2-1M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  scroll:'<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7"/><path d="M6 4a2 2 0 0 0-2 2v2h4V6a2 2 0 0 0-2-2zM8 8v11a2 2 0 1 1-4 0v-1h4M11 9h5M11 12.5h5M11 16h3"/>',
  note:'<path d="M6 3h12v18H6z"/><path d="M9 3v18M12 8h4M12 12h4"/>',
  coins:'<ellipse cx="9" cy="7" rx="5.5" ry="2.5"/><path d="M3.5 7v4c0 1.4 2.5 2.5 5.5 2.5M3.5 11v4c0 1.4 2.5 2.5 5.5 2.5"/><ellipse cx="15" cy="14" rx="5.5" ry="2.5"/><path d="M9.5 14v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-4"/>',
  map:'<path d="M9 4L3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
  clap:'<path d="M4 9h16v11H4z"/><path d="M4 9l1.5-4.5 14 3.2L20 9M8.5 5.3L10 9M13.5 6.4L15 9"/>',
  camera:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',
  page:'<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>',
  print:'<path d="M7 8V3h10v5M7 17H4v-7h16v7h-3"/><path d="M7 14h10v7H7z"/>',
  upload:'<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M4 15v5h16v-5"/>',
  save:'<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
  saveas:'<path d="M13 21H5V3h11l3 3v5"/><path d="M8 3v5h7V3"/><path d="M15 20l5-5 2 2-5 5h-2z"/>',
  open:'<path d="M3 7V5h6l2 2h8v3"/><path d="M3 7v12h15l3-9H6l-3 9"/>',
  home:'<path d="M3 11l9-7 9 7"/><path d="M5.5 9.5V20h13V9.5M10 20v-5.5h4V20"/>',
  table:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
  server:'<rect x="3.5" y="4" width="17" height="6.5" rx="1.6"/><rect x="3.5" y="13.5" width="17" height="6.5" rx="1.6"/><circle cx="7.5" cy="7.25" r=".9" fill="currentColor"/><circle cx="7.5" cy="16.75" r=".9" fill="currentColor"/><path d="M11.5 7.25h5M11.5 16.75h5"/>',
  wifi:'<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.3a9.5 9.5 0 0 1 13 0M8.7 15.6a5 5 0 0 1 6.6 0"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  film:'<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M7 5v14M17 5v14M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4"/>',
  newf:'<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M12 11v6M9 14h6"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.8-2.5 2-2.5 4M12 17h.01"/>',
  book:'<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H19v-3"/><path d="M8 7h7M8 10.5h5"/>',
  dice:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01" stroke-width="2.6"/>',
  pause:'<path d="M8 5v14M16 5v14"/>', play:'<path d="M7 4.5l12 7.5-12 7.5z"/>',
  hand:'<g transform="rotate(180 12 12)"><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15V4a2 2 0 0 1 4 0v6a2 2 0 0 1 4 0v1a2 2 0 0 1 3 0z" fill="var(--paper)"/><path d="M11 10V9M15 11v-.5M18 11v1"/></g>',
  chevd:'<path d="M5 8l7 9 7-9" stroke-width="2.4"/>',
  sword:'<path d="M2.5 7.5h16.5v3.2H11.4l-1 2.1c-.3.6-.9.9-1.5.9h-.4l-1 4.8H4.2l1.7-7H2.5z"/><path d="M19 8.6h2.2M9.6 10.7v1.8"/>'
};
const D10ICO=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M11.97 22.00L1.80 14.72L2.10 9.84L11.93 2.00L21.87 9.91L22.20 14.76ZM11.97 22.00L11.97 17.75L18.35 14.59L22.20 14.76M11.97 17.75L5.62 14.66L1.80 14.72M5.62 14.66L11.93 2.00L18.35 14.59"/><path d="M8.92 10.11L8.92 10.90L10.16 10.20L10.16 15.01L11.00 15.01L11.00 8.45L10.41 8.45ZM13.31 14.11L13.02 14.03L12.75 13.79L12.52 13.40L12.35 12.91L12.24 12.33L12.21 11.71L12.25 11.10L12.37 10.52L12.55 10.03L12.78 9.65L13.05 9.41L13.34 9.33L13.63 9.42L13.90 9.66L14.13 10.04L14.30 10.53L14.41 11.11L14.44 11.73L14.40 12.35L14.28 12.92L14.10 13.41L13.87 13.79L13.60 14.03ZM13.31 8.51L13.79 8.62L14.24 8.94L14.62 9.44L14.92 10.11L15.11 10.88L15.18 11.71L15.12 12.54L14.94 13.32L14.65 13.98L14.27 14.50L13.82 14.82L13.34 14.93L12.86 14.83L12.41 14.51L12.03 14.00L11.73 13.34L11.54 12.56L11.47 11.73L11.53 10.90L11.71 10.13L12.00 9.46L12.38 8.95L12.83 8.62Z" fill="currentColor" stroke="none" fill-rule="evenodd"/></svg>`;
const IB=(k,sw=1.7)=>`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${IC[k]||''}</svg>`;
const D10SVG='<svg class="d10" viewBox="0 0 50 50" aria-hidden="true"><polygon class="o" points="24.93,47.55 2.0,31.14 2.67,20.13 24.85,2.45 47.25,20.28 48.0,31.22"/><polygon class="k" points="6.05,31.07 24.85,2.45 43.78,31.04 24.93,37.96"/><path class="e" d="M24.93 47.55L24.93 37.96M43.78 31.04L48.0 31.22M6.05 31.07L2.0 31.14M6.05 31.07L24.85 2.45M24.85 2.45L43.78 31.04M43.78 31.04L24.93 37.96M24.93 37.96L6.05 31.07"/></svg>';


const TYPES={
  player:{label:'Joueur',col:'var(--c-res)',icons:['person','hood','helmet','robot'],def:'person',hp:20,stat:2},
  npc:{label:'PNJ',col:'var(--c-cha)',icons:['person','hood','helmet','robot','drone','mutant'],def:'hood',hp:10,stat:2},
  mob:{label:'MOB',col:'var(--danger)',icons:['skull','claw','ghost','drone','mutant','robot','helmet','hood'],def:'skull',hp:10,stat:2},
  prop:{label:'Décor',col:'var(--brown)',icons:['box','barrel','chest','door','tree','rock','terminal','car','trap','shop'],def:'box'},
  light:{label:'Lumière',col:'var(--gold)',icons:['bulb'],def:'bulb'}
};
const LOOT=[{n:'Rien',t:0,c:'var(--ink-soft)'},{n:'Bastos ≈ 50',t:1,c:'var(--gold)',b:1},{n:'Bastos ≈ 100',t:2,c:'var(--gold)',b:1},{n:'Item commun',t:3,c:'#8b5a2b',r:0},
  {n:'Bastos ≈ 200',t:4,c:'var(--gold)',b:1},{n:'Item remarquable',t:5,c:'#2f6fdb',r:1},{n:'Bastos ≈ 500',t:6,c:'var(--gold)',b:1},{n:'Item rare',t:7,c:'#2e9b47',r:2},
  {n:'Item convoité',t:8,c:'#d9a400',r:3},{n:'Item légendaire',t:9,c:'#8e44ad',r:4},{n:'Item unique',t:10,c:'#d0312d',r:5}];
const PROF=[['Désertique','var(--ink-soft)'],['Pauvre','var(--brown)'],['Moyen','#e07b1a'],['Cossu','var(--ok)'],['Riche','var(--c-res)'],['Blindé','var(--c-per)']];

const PX_M=72, CELL=72, CELL_M=CELL/PX_M;   // une case = un jeton (72 px) ≈ 1 m
const ALIVE=t=>t&&(t.type==='player'||t.type==='mob'||t.type==='npc');
/* plateau infini ; avec un fond de carte, il prend la taille de l'image */
const bounded=()=>!!(S.bg&&S.bgW&&S.bgH);
/* seuls les jetons des joueurs restent sur la carte ; PNJ, monstres, objets et lumières peuvent en sortir */
const keepIn=t=>bounded()&&(!t||t.type==='player');
const bx=(x,t)=>keepIn(t)?clamp(x,0,S.bgW):x, by=(y,t)=>keepIn(t)?clamp(y,0,S.bgH):y;

/* =========================================================
   État de la table
   ========================================================= */
const GROUND0=()=>({k:'color',c:'#2a2e36'});
const blankTable=()=>({bg:'',light:true,weather:'',ground:GROUND0(),drawings:[],tokens:[],order:[],turn:-1,scenes:[],scene:-1,notes:'',mjnotes:[],bestiary:[],items:[],view:null,profusion:2,grid:true});
let S=blankTable();
let prefs={autosave:60,ink:'#2f3340',width:4};
const LS_TABLE='aldebaran.mj.table', LS_PREF='aldebaran.mj.prefs', LS_SYNC='aldebaran.mj.sync';
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}};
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
function bkCss(){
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
}
/* blocs spéciaux d'un livre (glyphes du Code des Vagabonds, narakéen, image) — partagés avec le livre de règles */
function bkAt(p){ let m; const E=esc, NKL={JH:'J',E:'É'}, nkOk=typeof nkInline==='function', NKS=typeof nkSayTab==='function'?nkSayTab():{}, nkpr=w=>{ const q=typeof nkSay==='function'?nkSay(w):w; return {p:q,i:typeof nkIPA==='function'?nkIPA(q):''}; };
  if((m=p.match(/^\[nk:([^\]|]+)(?:\|([^\]]*))?\]$/))) return `<figure class="bknk">${nkOk?nkInline(m[1],26):E(m[1])}${m[2]!=null?`<figcaption>${E(m[2])}</figcaption>`:''}</figure>`;
  if((m=p.match(/^\[sg:([A-Z,]+)\]$/))) return `<div class="bksg">${m[1].split(',').map(id=>`<div><span class="g">${typeof nkSign1==='function'?nkSign1(id):''}</span><b>${NKL[id]||id}</b><i>${E(NKS[id]||'')}</i></div>`).join('')}</div>`;
  if((m=p.match(/^\[pr:([^\]]+)\]$/))){ const x=nkpr(m[1]); return `<div class="bkpr"><span>${E(m[1])}</span><b>${E(x.p)}</b><i>${E(x.i)}</i></div>`; }
  if((m=p.match(/^\[w:([^\]]+)\]$/))){ const x=nkpr(m[1]); return `<div class="bkw"><span class="s">${nkOk?nkInline(m[1],20):''}</span><span class="t"><b>${E(x.p)}</b><small>${E(m[1])} · ${E(x.i)}</small></span></div>`; }
  if(/^\[runes\]/.test(p)) return '<div class="bkrunes">🜔 🜂 🝧 🜲</div>';
  if((m=p.match(/^\[g:(\w+)\]\s*(.+?)(?:\s+—\s+([\s\S]+))?$/))) return `<div class="bkg">${VGLYPH.one(m[1])}<div><b>${E(m[2])}</b><span>${E(m[3]||'')}</span></div></div>`;
  if((m=p.match(/^\[gx:([\w,]+)\]\s*([\s\S]*)$/))) return `<figure class="bkgx">${VGLYPH.all(m[1].split(','))}<figcaption>${E(m[2]||'')}</figcaption></figure>`;
  if(/^\[img:/.test(p)) return `<img class="bkimg" src="${E(p.slice(5,-1))}" alt="">`;
  return null; }
function bookRead(t,onBurn){ const d=(t&&t.data)||t||{}, cov=(t&&t.img)||d.cover||'', name=(t&&t.name)||d.name||'Livre', tx=String(d.text||(t&&t.note)||'').trim(), E=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  bkCss();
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
const A11Y=(()=>{ let P={rm:'auto',fs:1,hc:false}; try{ Object.assign(P,JSON.parse(localStorage.getItem('adb-a11y')||'{}')); }catch(e){}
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
  const label=root=>{ (root||document).querySelectorAll('button[title]:not([aria-label]),[role=button][title]:not([aria-label])').forEach(b=>{ if(!b.textContent.trim()) b.setAttribute('aria-label',b.title); }); };
  let lt=0; new MutationObserver(()=>{ if(lt) return; lt=setTimeout(()=>{ lt=0; label(); },400); }).observe(document.documentElement,{childList:true,subtree:true});
  const save=()=>{ try{ localStorage.setItem('adb-a11y',JSON.stringify(P)); }catch(e){} apply(); };
  apply(); setTimeout(label,1500);
  return { P, apply, rmOn,
    html:()=>`<div class="subttl">Accessibilité</div>
      <div class="kv"><label for="a11y-rm">Animations</label><select class="line-in" id="a11y-rm"><option value="auto"${P.rm==='auto'?' selected':''}>Comme l'appareil</option><option value="on"${P.rm==='on'?' selected':''}>Réduites</option><option value="off"${P.rm==='off'?' selected':''}>Toutes</option></select></div>
      <div class="kv"><label for="a11y-fs">Taille du texte</label><select class="line-in" id="a11y-fs">${[[1,'Normale'],[1.15,'Grande'],[1.3,'Très grande']].map(([v,l])=>`<option value="${v}"${+P.fs===v?' selected':''}>${l}</option>`).join('')}</select></div>
      <label class="switch"><input type="checkbox" id="a11y-hc"${P.hc?' checked':''}>Contraste renforcé (décor assombri, noms et états plus lisibles)</label>`,
    wire:()=>{ const g=id=>document.getElementById(id); if(!g('a11y-rm')) return; g('a11y-rm').onchange=e=>{ P.rm=e.target.value; save(); }; g('a11y-fs').onchange=e=>{ P.fs=+e.target.value; save(); }; g('a11y-hc').onchange=e=>{ P.hc=e.target.checked; save(); }; } }; })();

