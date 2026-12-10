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

function nkSign1(id){ const g=Duploye.geom([id],28), b=g.box, p=4, w=b.x1-b.x0+p*2, h=b.y1-b.y0+p*2; return `<svg class="nk-sg" viewBox="${(b.x0-p).toFixed(1)} ${(b.y0-p).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}">${Duploye.inner(g,2.2,'currentColor')}</svg>`; }
let NM_K='';
/* nom narakéen en fond du cartouche : mots répartis sur le nombre de lignes qui remplit le mieux la place */
function nmNk(force){ const el=$('nm-nk'); if(!el||typeof Duploye==='undefined') return; const n=(C.name||'').trim(), W=el.clientWidth, H=el.clientHeight, key=n+'|'+W+'|'+H; if(key===NM_K&&!force) return; NM_K=key;
  try{ const U=20, G=n.split(/[^A-Za-zÀ-ÖØ-öø-ÿŒœÆæ'’\-]+/).filter(Boolean).map(w=>Duploye.phon(w)).filter(c=>c.length).map(c=>Duploye.geom(c,U));
    if(!G.length||!W||!H){ el.innerHTML=''; return; } const gap=U*.7, Y0=Math.min(...G.map(g=>g.box.y0)), Y1=Math.max(...G.map(g=>g.box.y1)), lh=Y1-Y0+U*.3;
    let best=null; for(let n2=1;n2<=G.length;n2++){ const tot=G.reduce((a,g)=>a+g.box.x1-g.box.x0,0)+gap*(G.length-n2), tw=tot/n2; const L=[[]]; let x=0;
      G.forEach(g=>{ const w=g.box.x1-g.box.x0; if(x>0&&x+w/2>tw&&L.length<n2){ L.push([]); x=0; } L[L.length-1].push(g); x+=w+gap; });
      const lw=L.map(l=>l.reduce((a,g)=>a+g.box.x1-g.box.x0,0)+gap*(l.length-1)), mw=Math.max(...lw), mh=lh*L.length, sc=Math.min(W/mw,H/mh); if(!best||sc>best.sc) best={sc,L,lw,mw,mh}; }
    let svg=''; best.L.forEach((l,r)=>{ let x=(best.mw-best.lw[r])/2; const base=r*lh-Y0; l.forEach(g=>{ svg+=`<g transform="translate(${(x-g.box.x0).toFixed(1)} ${base.toFixed(1)})">${Duploye.inner(g,Math.max(.8,3/best.sc),'currentColor')}</g>`; x+=g.box.x1-g.box.x0+gap; }); });
    el.innerHTML=`<svg viewBox="-4 -4 ${(best.mw+8).toFixed(1)} ${(best.mh+8).toFixed(1)}" preserveAspectRatio="xMidYMid meet">${svg}</svg>`; }catch(e){ el.innerHTML=''; } }
window.addEventListener('resize',()=>nmNk());
function renderIdentity(){
  const pc=C.photoCrop; $('portrait').innerHTML=C.photo?`<img src="${C.photo}" alt="Portrait"${pc?` class="cropped" style="left:${-pc.l*100}%;top:${-pc.t*100}%;width:${pc.w*100}%;height:${pc.h*100}%"`:''}>`:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="9" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>`;
  if(document.activeElement!==$('f-name')) $('f-name').value=C.name||'';
  nmNk();
  $('f-race').value=C.race; sexPaint();
}
function handName(h){ const it=C.inventory.find(i=>handsOf(i).includes(h)); return it?(it.name||'Arme'):''; }
function encSync(){   /* Encombré se pose et s'enlève tout seul selon la charge */
  const i=(C.effects||[]).findIndex(e=>e.key==='encumbered'), over=derive(Object.assign({},C,{effects:(C.effects||[]).filter(e=>e.key!=='encumbered')})).over;
  if(ENC_LAST&&i<0&&over>0) C.encOff=over;   /* retiré à la main (joueur ou MJ) : on ne le remet pas tant que la charge n'augmente pas */
  if(over<=0) C.encOff=0;
  if(over>0&&i<0&&over>(C.encOff||0)){ C.encOff=0; C.effects.push(Object.assign(presetFx('encumbered'),{auto:true})); ENC_LAST=true; toast(`Encombré : −${over} DEX`); return true; }
  ENC_LAST=i>=0; if(over<=0&&i>=0&&C.effects[i].auto){ C.effects.splice(i,1); ENC_LAST=false; return true; } return false; }
let ENC_LAST=null;
function renderDerived(){
  { const D0=derive(C), f=$('pvb-f'); if(f){ const q=D0.pvMax?Math.max(0,Math.min(1,C.pv/D0.pvMax)):0; f.style.width=(q*100).toFixed(1)+'%'; f.style.background=q>.5?'#9ad18b':q>.25?'#f0c05a':'#e8746a'; $('pvb-v').textContent=`${C.pv} / ${D0.pvMax} PV`; } }   /* barre de vie sous le personnage */
  if(encSync()&&typeof renderFx==='function'){ try{ renderFx(); renderFxList(); }catch(e){} }
  const D=derive(C);
  $('v-pv').innerHTML=`${C.pv}<small> / ${D.pvMax}</small>`; $('d-pv').classList.toggle('alert',C.pv<=4);
  $('v-pc').textContent=D.pc; $('c-pc').textContent=`max ${D.pcMax}`; $('d-pc').classList.toggle('alert',D.pc<0);
  $('v-pa').textContent=D.pa; $('c-pa').textContent='DEX / 3';
  $('v-pp').textContent=D.pp; $('c-pp').textContent=C.race==='droide'?'+1 droïde':'armures';
  $('v-pt').textContent=C.pt; $('v-pe').textContent=C.pe; $('d-pe').classList.toggle('glow',C.pe>=10);
  $('bastos-val').textContent=(+C.bastos||0).toLocaleString('fr-FR'); if($('bank').classList.contains('open')) renderBank();
  STATS.forEach(s=>{ const base=C.stats[s]||0, eff=D.r[s], el=$('s-'+s);
    $('sv-'+s).textContent=eff;
    const b=$('sc-'+s); if(document.activeElement!==b) b.value=base;
    // bulle : symbole de ce qui modifie la stat
    const why=[]; if(D.ptRed>0) why.push(['pt',`Tourment −${D.ptRed}`]);
    if(D.halved.has(s)) why.push(['fr',(C.fractures.filter(z=>FRACTURE_STAT[z]===s).map(z=>'Fracture '+z).join(', ')||'Hypoesthésie')+' ÷ 2']);
    const fxm=C.effects.filter(e=>e.stat===s&&+e.mod); if(fxm.length) why.push(['fx',fxm.map(e=>`${e.name} ${+e.mod>0?'+':''}${+e.mod}`).join(', ')]);
    const arm=armorMods(C).filter(a=>a.stat===s); if(arm.length) why.push(['ar',arm.map(a=>`${a.name} ${a.mod>0?'+':''}${a.mod}`).join(', ')]);
    const bub=$('sb-'+s); bub.classList.toggle('n2',why.length>1);
    bub.innerHTML=why.slice(0,2).map(([k])=>WHY_ICO[k]).join(''); bub.title=`Base ${base} · `+why.map(w=>w[1]).join(' · ');
    el.classList.toggle('mod',eff!==base); el.classList.toggle('malus',eff<base); el.classList.toggle('bonus',eff>base); });
  const R=RACES[C.race];
  renderFx();
  const cl=$('capline'); cl.innerHTML=`<b>${D.pc}</b> / ${D.pcMax} PC`; cl.title='Charge restante'; cl.classList.toggle('over',D.pc<0);
  renderMarks();
  const dead=C.pv<=-1; $('layout').classList.toggle('dead',dead);
  let stamp=document.querySelector('.stamp'); if(dead&&!stamp){stamp=document.createElement('div');stamp.className='stamp';stamp.textContent='Décédé';document.body.appendChild(stamp);} if(!dead&&stamp) stamp.remove();
}
const ORB={cx:452,cy:530,r:442};
const FX_ICO={
  burn:'<path d="M12 2.5c.5 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.5 1.3-4 2.5-5 .1 1.8.8 3 2 3.5-.6-3.5.4-6.5 1-9z"/>',
  bleed:'<path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',
  stun:'<path d="M12.00 12.60L11.92 12.66L11.83 12.71L11.72 12.74L11.61 12.76L11.48 12.76L11.35 12.74L11.22 12.70L11.09 12.63L10.97 12.55L10.85 12.45L10.75 12.32L10.65 12.18L10.58 12.02L10.52 11.84L10.49 11.65L10.49 11.45L10.51 11.24L10.56 11.03L10.63 10.83L10.74 10.63L10.88 10.43L11.04 10.26L11.24 10.09L11.45 9.96L11.69 9.84L11.95 9.76L12.23 9.71L12.51 9.69L12.81 9.71L13.10 9.76L13.40 9.86L13.69 9.99L13.96 10.17L14.22 10.38L14.45 10.62L14.66 10.90L14.83 11.21L14.97 11.54L15.06 11.90L15.11 12.27L15.12 12.66L15.08 13.05L14.99 13.44L14.85 13.82L14.66 14.19L14.42 14.53L14.14 14.86L13.81 15.15L13.45 15.40L13.05 15.61L12.62 15.77L12.17 15.88L11.70 15.94L11.22 15.93L10.73 15.87L10.25 15.75L9.78 15.57L9.33 15.32L8.91 15.02L8.52 14.67L8.17 14.27L7.86 13.82L7.62 13.33L7.43 12.80L7.30 12.25L7.24 11.69L7.25 11.11L7.33 10.53L7.48 9.95L7.71 9.39L8.00 8.86L8.36 8.36L8.79 7.90L9.27 7.49L9.80 7.14L10.38 6.85L11.00 6.63L11.64 6.48L12.31 6.42L12.99 6.43L13.66 6.53L14.33 6.71L14.98 6.97L15.60 7.32L16.18 7.74L16.71 8.23L17.18 8.78L17.58 9.40L17.92 10.07L18.17 10.78L18.33 11.52L18.41 12.28L18.39 13.06L18.28 13.83L18.07 14.60L17.77 15.34L17.38 16.04L16.90 16.70L16.34 17.30L15.71 17.84L15.01 18.30L14.26 18.67L13.46 18.96L12.62 19.14L11.76 19.23L10.88 19.21L10.01 19.09L9.15 18.85L8.32 18.52L7.53 18.08L6.79 17.55L6.12 16.93L5.52 16.22L5.00 15.44L4.58 14.60L4.26 13.71L4.05 12.78L3.95 11.82L3.97 10.84L4.10 9.87L4.35 8.92L4.72 8.00L5.20 7.12L5.79 6.30L6.47 5.55L7.25 4.88L8.11 4.30L9.04 3.83L10.02 3.48L11.05 3.24L12.11 3.13L13.18 3.14L14.24 3.28L15.30 3.56L16.31 3.95L17.28 4.48"/>',
  hypoesthesia:'<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><path d="M12 9.5a2.5 2.5 0 1 0 2.5 2.5M4 20L20 4"/>',
  dazzle:'<circle cx="12" cy="12" r="3"/><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><path d="M12 1v2.5M4.2 3.8l1.6 1.8M19.8 3.8l-1.6 1.8"/>',
  pasTop:'<circle cx="11" cy="13" r="7.5"/><path d="M8.5 11.5h.01M13.5 11.5h.01M8.5 16.2c1.4-.9 3.6-.9 5 0M19 3.5s1.6 1.8 1.6 2.9a1.6 1.6 0 0 1-3.2 0c0-1.1 1.6-2.9 1.6-2.9z"/>',
  snare:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  sick:'<path d="M6.8 19.5h10.4a2.9 2.9 0 0 0 .6-5.7 2.6 2.6 0 0 0-2-4.1h-.4a2.7 2.7 0 0 0-2.4-3.9c.5.9.3 1.9-.6 2.3a2.7 2.7 0 0 0-3 1.6 2.6 2.6 0 0 0-2.4 4.1 2.9 2.9 0 0 0-.2 5.7z"/><path d="M8.2 13.8h7.6M9.6 9.8h4.8"/>',
  frenzy:'<path d="M9 3.5v3a2.5 2.5 0 0 1-2.5 2.5h-3M15 3.5v3a2.5 2.5 0 0 0 2.5 2.5h3M9 20.5v-3A2.5 2.5 0 0 0 6.5 15h-3M15 20.5v-3a2.5 2.5 0 0 1 2.5-2.5h3"/>',
  pompette1:'<path d="M8 3h8l-.6 5.5a3.4 3.4 0 0 1-6.8 0z"/><path d="M12 12v8M8.5 20.5h7M8.4 6.5h7.2"/>',
  pompette2:'<path d="M5 7h10v12a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 5 19z"/><path d="M15 10h2.5a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H15M8.5 11v6M11.5 11v6M5 7a2.5 2.5 0 0 1 5-1.5A2.5 2.5 0 0 1 15 7"/>',
  crado:'<path d="M5 7h14M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 10.5v6.5M14 10.5v6.5"/>',
  terrified:'<path d="M6.5 12.5c0 3.5 2.5 6 5.5 6s6-2.4 6-5.6c0-1.6-.8-2.7-2-3.2"/><path d="M6.5 12.5c0-2 .7-3.4 1.5-4.3a2.4 2.4 0 1 1 4.2-2.1"/><path d="M8.4 4.6l.7-1.4.8 1.2.8-1.2.7 1.4"/><path d="M12.2 6l2.1.8-2.1.7"/><circle cx="10" cy="6.5" r=".6" fill="currentColor"/><path d="M9.5 12.8c1.6 1.7 4.2 1.7 5.6 0M10 18.5v2.6M14 18.5v2.6M9 21.1h2M13 21.1h2"/>',
  piteux:'<path d="M4 8.5l5-1.3M20 8.5l-5-1.3"/><ellipse cx="8" cy="12.5" rx="2.6" ry="2.2"/><ellipse cx="16" cy="12.5" rx="2.6" ry="2.2"/><circle cx="8" cy="13.8" r="1" fill="currentColor"/><circle cx="16" cy="13.8" r="1" fill="currentColor"/><path d="M9 19.5c1.8-1 4.2-1 6 0"/>',
  encumbered:'<path d="M4 7.5l8-4 8 4v9l-8 4-8-4z"/><path d="M4 7.5l8 4 8-4M12 11.5v9M8 5.5l8 4"/>',
  soaked:'<path d="M7 14a3.5 3.5 0 0 1-.4-7A5 5 0 0 1 16 5.7a3.6 3.6 0 0 1 1 7.1z"/><path d="M8.5 17l-1 2.6M12.5 17l-1 2.6M16.5 17l-1 2.6"/>',
  pompette3:'<circle cx="12" cy="12" r="8.5"/><path d="M8 8.5l2.2 2.2M10.2 8.5L8 10.7M13.8 8.5l2.2 2.2M16 8.5l-2.2 2.2M8.5 15.8c1-1 2-1 3 0s2 1 3 0"/>',
  fracture:'<g transform="rotate(-45 12 12)" style="fill:var(--c,currentColor);stroke:none"><rect x="6" y="10.5" width="12" height="3" rx="1"/><circle cx="5.8" cy="10" r="2.4"/><circle cx="5.8" cy="14" r="2.4"/><circle cx="18.2" cy="10" r="2.4"/><circle cx="18.2" cy="14" r="2.4"/></g>',
  race:'<path d="M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12"/><path d="M8.5 7h7M8.5 17h7M10 12h4"/>',
  buff:'<circle cx="12" cy="12" r="8.5"/><path d="M12 16.5v-9M8 11l4-4 4 4"/>',
  malus:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M8 13l4 4 4-4"/>',
  etat:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/>'
};
function fxBubbles(){
  const L=[], R=RACES[C.race];
  L.push({k:'race',ico:FX_ICO.race,col:'var(--gold)',name:R.name,sub:'Trait racial · '+RACE_LABEL[C.race],desc:R.desc});
  C.fractures.forEach(z=>L.push({k:'frac:'+z,ico:FX_ICO.fracture,col:'var(--danger)',name:'Fracture · '+z,sub:`${FRACTURE_STAT[z]} ÷ 2`,desc:'Un clic sur la zone du corps la soigne aussi.',heal:z}));
  C.effects.forEach(e=>{ const S=STATUS[e.key];
    const sub=[KIND[e.kind]||'État']; if(e.stat&&+e.mod) sub.push(`${e.stat} ${+e.mod>0?'+':''}${+e.mod}`); if(e.turns!=null&&e.turns!=='') sub.push(`${e.turns} tour${e.turns>1?'s':''}`);
    L.push({k:'fx:'+e.id,ico:FX_ICO[e.key]||FX_ICO[e.kind]||FX_ICO.etat,col:S?S.col:(e.kind==='buff'?'var(--ok)':e.kind==='malus'?'var(--danger)':'var(--ink-soft)'),name:e.name,sub:sub.join(' · '),desc:e.desc,fx:e.id}); });
  return L;
}
let orbAng=-Math.PI/2, orbPaused=false, orbLast=null;
function renderFx(){
  const box=$('orbit'), L=fxBubbles();
  box.innerHTML=`<div class="oslot"><button type="button" class="bub add" id="b-addfx" title="Ajouter un effet" aria-label="Ajouter un effet"><svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg></button></div>`+L.map((b,i)=>`<div class="oslot"><div class="bub" data-i="${i}" style="--c:${b.col}" tabindex="0" aria-label="${esc(b.name)}">
    <svg viewBox="0 0 24 24">${b.ico}</svg>
    <div class="bub-tip" role="tooltip"><b>${esc(b.name)}</b><span class="st">${esc(b.sub)}</span>${b.desc?`<span>${esc(b.desc)}</span>`:''}
      ${b.heal?`<div class="bt"><button type="button" class="mini" data-heal="${esc(b.heal)}">Soigner</button></div>`:b.fx?`<div class="bt"><button type="button" class="mini ghost" data-fxedit="${b.fx}">Modifier</button><button type="button" class="mini" data-fxdel="${b.fx}">Retirer</button></div>`:''}</div></div></div>`).join('');
  syncOrbit(); placeBubbles();
}
// les bulles tournent en sens inverse de l'orbite pour rester droites : on les cale sur le temps de l'orbite
function syncOrbit(){ const box=$('orbit'), an=box.getAnimations?box.getAnimations()[0]:null, ct=an?an.currentTime||0:0;
  box.querySelectorAll('.bub').forEach(b=>{ b.style.animationDelay=(-ct)+'ms'; }); }
function placeBubbles(){
  const box=$('orbit'), fig=$('figure'); if(!box||!fig) return;
  const R=ORB.r*fig.clientWidth/910, bs=[...box.children], n=bs.length; if(!n) return;
  const step=Math.min(2*Math.PI/n, .42);           // rapprochées si peu nombreuses
  box.style.left=ORB.cx/910*100+'%'; box.style.top=ORB.cy/990*100+'%';
  bs.forEach((s,i)=>{ const a=-Math.PI/2+i*step; s.style.transform=`rotate(${a}rad) translateX(${R}px) rotate(${-a}rad)`; });
}
window.addEventListener('resize',placeBubbles);
// infobulle du bon côté selon la position réelle de la bulle ; l'orbite s'arrête au survol
function orbHover(b){ const r=b.getBoundingClientRect(), f=$('figure').getBoundingClientRect(), dx=r.left+r.width/2-(f.left+f.width*ORB.cx/910), dy=r.top+r.height/2-(f.top+f.height*ORB.cy/990), R=f.width*ORB.r/910;
  b.classList.toggle('tip-l',dx>R*.3); b.classList.toggle('tip-up',dy>R*.5); }
document.addEventListener('pointerover',e=>{ const b=e.target.closest&&e.target.closest('#orbit .bub'); $('orbit').classList.toggle('paused',!!b); if(b) orbHover(b); });
document.addEventListener('focusin',e=>{ const b=e.target.closest&&e.target.closest('#orbit .bub'); if(b){ $('orbit').classList.add('paused'); orbHover(b); } });
function renderFxList(){
  const rows=[], R=RACES[C.race];
  rows.push(`<div class="fx racial-fx"><span class="dot" style="background:var(--gold)"></span><div class="nm">${esc(R.name)}<span class="tg race">Trait racial · ${RACE_LABEL[C.race]}</span></div><div class="ds">${esc(R.desc)}</div></div>`);
  C.fractures.forEach(z=>rows.push(`<div class="fx"><span class="dot" style="background:var(--danger)"></span><div class="nm">Fracture · ${esc(z)}<span class="tg malus">${FRACTURE_STAT[z]} / 2</span></div>
    <div class="acts"><button class="ib" type="button" data-heal="${esc(z)}" title="Soigner">${svgI('x')}</button></div></div>`));
  C.effects.forEach(e=>{ const S=STATUS[e.key], col=S?S.col:(e.kind==='buff'?'var(--ok)':e.kind==='malus'?'var(--danger)':'var(--ink-soft)');
    const meta=[]; if(e.stat&&+e.mod) meta.push(`${e.stat} ${+e.mod>0?'+':''}${+e.mod}`);
    rows.push(`<div class="fx" data-fx="${e.id}"><span class="dot" style="background:${col}"></span><div class="nm">${esc(e.name)}<span class="tg ${e.kind}">${KIND[e.kind]||'État'}</span>${meta.map(m=>`<span class="tg ${+e.mod>0?'buff':'malus'}">${m}</span>`).join('')}</div>
      <div class="acts">${e.turns!=null&&e.turns!==''?`<span class="turns" title="Tours restants">${e.turns} t.</span>`:''}<button class="ib" type="button" data-fxedit="${e.id}" title="Modifier">${svgI('pen')}</button><button class="ib" type="button" data-fxdel="${e.id}" title="Retirer">${svgI('x')}</button></div>
      ${e.desc?`<div class="ds">${esc(e.desc)}</div>`:''}</div>`); });
  if($('fx')) $('fx').innerHTML=rows.join('')+(rows.length===1?`<div class="fx-empty">Aucun autre effet : tout va bien.</div>`:'');
}
function renderMarks(){
  applySilhouette(C.race);
  // poings fermés sur les mains occupées
  HANDS.forEach(h=>{ const s=h==='Main G'?'G':'D', busy=!!handName(h);
    $('mk-'+s).setAttribute('visibility',busy?'visible':'hidden'); $('fist-'+s).setAttribute('opacity',busy?1:0); });
  // armures : trait bleu le long de la silhouette sur la zone protégée
  const d=ARMOR_PATH;
  const prot=new Set(); C.inventory.forEach(it=>{ if(it.itemType==='armor'&&ARM_Z.includes(it.zone)) prot.add(it.zone); });
  const full=prot.has('Combi')||['Tête','Haut','Bas','Pied'].every(z=>prot.has(z));
  $('armor').innerHTML='<g clip-path="url(#clip-wrist)">'+(full?`<path class="armor-line" d="${d}"/>`:[...prot].map(z=>`<g clip-path="url(#clipy-${z==='Pied'?'p':z==='Bas'?'b':'all'})"><path class="armor-line" d="${d}" clip-path="url(#clipa-${ARM_Z.indexOf(z)})"/></g>`).join(''))+'</g>';
  document.querySelectorAll('#zones .zone').forEach(z=>z.classList.toggle('frac',C.fractures.includes(z.dataset.zone)));
  document.querySelectorAll('.bone').forEach(b=>b.classList.toggle('frac',C.fractures.includes(b.dataset.zone)));
  const out=[];
  renderTags();
  $('marks').innerHTML=out.join('');
}
let ARMOR_PATH='M73.1 294.5L69.9 298.6L69.1 301.3L69.1 304.0L70.6 308.9L73.5 312.9L75.1 317.8L78.9 322.9L80.8 324.1L82.0 327.5L83.7 329.7L91.0 333.9L95.9 334.0L112.9 330.4L131.5 329.7L144.0 327.6L196.6 334.1L229.6 336.0L262.9 335.9L314.7 343.4L355.2 341.3L370.3 343.8L371.3 344.8L372.9 373.3L379.4 413.3L383.4 448.3L381.5 466.9L370.3 519.1L366.6 556.1L366.1 594.0L371.3 642.8L379.6 678.2L379.3 716.6L381.5 747.7L386.4 778.1L394.1 805.9L403.4 849.2L403.4 860.6L400.3 872.9L401.5 878.1L398.9 882.9L394.3 887.6L392.1 895.2L391.9 898.2L392.5 901.1L393.9 903.7L395.9 905.8L398.5 907.2L401.4 907.9L440.5 911.4L443.1 911.3L447.9 909.2L451.0 905.0L452.6 895.9L446.3 869.9L447.7 863.5L446.4 855.4L447.4 817.9L451.1 779.6L451.3 785.9L455.8 820.3L456.2 854.0L455.1 883.0L452.8 897.4L453.3 900.0L457.1 906.5L461.0 910.2L466.3 911.4L497.1 910.2L545.0 903.3L549.6 901.4L552.9 897.5L554.9 889.8L554.7 884.6L552.0 880.1L547.5 877.5L544.9 877.1L517.0 876.4L503.6 866.6L501.2 846.2L510.5 801.5L525.6 710.2L529.0 705.8L530.9 701.4L530.0 674.9L538.7 573.4L532.8 512.6L517.8 438.6L518.9 408.1L529.7 360.8L531.4 344.8L534.5 342.5L557.0 343.5L591.2 342.7L637.0 336.6L697.1 335.4L731.3 331.3L752.0 327.6L785.6 330.8L805.7 334.6L811.0 334.2L818.1 329.5L820.4 325.3L825.9 321.3L828.3 316.6L828.4 313.0L832.4 308.4L833.4 305.9L833.7 303.3L832.3 298.2L829.2 293.2L827.7 292.1L823.3 284.1L818.6 281.3L815.9 280.9L797.9 280.6L798.9 276.7L798.7 274.3L797.3 269.2L795.8 267.0L791.4 263.9L785.3 263.1L780.5 263.8L778.4 264.9L765.4 274.0L762.6 276.9L758.2 283.7L748.4 286.3L680.3 283.1L651.9 283.5L566.7 277.1L543.6 272.9L501.0 273.2L480.4 263.5L478.0 260.4L486.4 249.3L488.0 246.2L491.3 235.7L493.9 234.4L496.1 232.5L497.7 230.0L498.5 227.2L502.0 204.8L500.5 200.2L496.6 195.7L495.8 183.4L494.9 179.7L488.0 164.6L484.6 160.5L470.1 150.4L451.4 148.0L433.8 149.9L430.7 150.7L428.0 152.5L414.1 165.1L408.3 178.4L407.5 181.8L406.6 196.5L403.4 199.9L402.0 205.1L405.0 218.3L405.9 229.8L408.9 234.4L412.1 236.3L417.6 250.7L419.8 254.1L425.2 260.0L425.3 260.8L424.3 262.4L404.9 271.4L398.1 273.3L380.2 272.5L353.6 273.1L319.1 279.0L259.3 282.9L229.6 281.2L203.9 283.5L171.5 288.3L149.2 287.8L143.7 283.6L140.9 277.5L138.6 275.3L123.2 264.4L120.5 263.1L117.6 262.5L114.5 262.9L111.8 264.0L106.7 267.5L105.1 269.7L103.8 275.0L105.0 280.5L80.1 283.1L75.6 286.4L74.1 288.8Z';
const D10SVG='<svg class="d10" viewBox="0 0 50 50" aria-hidden="true"><polygon class="o" points="24.93,47.55 2.0,31.14 2.67,20.13 24.85,2.45 47.25,20.28 48.0,31.22"/><polygon class="k" points="6.05,31.07 24.85,2.45 43.78,31.04 24.93,37.96"/><path class="e" d="M24.93 47.55L24.93 37.96M43.78 31.04L48.0 31.22M6.05 31.07L2.0 31.14M6.05 31.07L24.85 2.45M24.85 2.45L43.78 31.04M43.78 31.04L24.93 37.96M24.93 37.96L6.05 31.07"/></svg>';
const dieHTML=(r,cls,delay)=>`<div class="die ${cls}" style="animation-delay:${delay}ms">${D10SVG}<b>${r}</b></div>`;
const WHY_ICO={
  pt:`<svg viewBox="0 0 24 24" style="stroke:var(--c-per)"><path d="M12.80 12.00 L12.94 12.17 L13.04 12.39 L13.09 12.65 L13.08 12.94 L12.99 13.24 L12.82 13.54 L12.58 13.81 L12.27 14.04 L11.89 14.22 L11.46 14.31 L10.99 14.32 L10.50 14.24 L10.02 14.05 L9.56 13.75 L9.14 13.35 L8.79 12.86 L8.53 12.28 L8.38 11.64 L8.35 10.96 L8.46 10.25 L8.70 9.55 L9.08 8.89 L9.60 8.28 L10.25 7.77 L11.00 7.37 L11.84 7.11 L12.74 7.00 L13.68 7.07 L14.61 7.31 L15.51 7.73 L16.34 8.32 L17.06 9.08 L17.65 9.98 L18.08 11.00 L18.31 12.11 L18.35 13.27 L18.16 14.44 L17.76 15.59 L17.14 16.67 L16.32 17.64 L15.31 18.46 L14.15 19.10 L12.86 19.53 L11.49 19.72 L10.08 19.65 L8.67 19.33 L7.33 18.74 L6.08 17.91 L4.99 16.84 L4.09 15.58 L3.43 14.14 L3.03 12.58 L2.91 10.95 L3.09 9.29 L3.58 7.67 L4.37 6.14 L5.44 4.75 L6.76 3.56"/></svg>`,
  fr:`<svg viewBox="0 0 24 24" style="--c:var(--danger)"><g transform="rotate(-45 12 12)" style="fill:var(--c,currentColor);stroke:none"><rect x="6" y="10.5" width="12" height="3" rx="1"/><circle cx="5.8" cy="10" r="2.4"/><circle cx="5.8" cy="14" r="2.4"/><circle cx="18.2" cy="10" r="2.4"/><circle cx="18.2" cy="14" r="2.4"/></g></svg>`,
  ar:`<svg viewBox="0 0 24 24" style="stroke:var(--c-res)"><path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6z"/></svg>`,
  fx:`<svg viewBox="0 0 24 24" style="stroke:var(--gold)"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>`};
const ANCH={'Tête':[452,205],'Corps':[452,410],'Combi':[452,470],'Bras G':[255,306],'Bras D':[655,306],'Main G':[126,302],'Main D':[784,302],'Jambe G':[420,720],'Jambe D':[484,720],'Haut':[452,330],'Bas':[452,700],'Pied':[452,885]};
const TAGCOL={weapon:'var(--ink-strong)',armor:'var(--c-res)',cyb:'var(--c-per)',misc:'#a0642b'};
function tagList(){
  const L=[];
  C.inventory.forEach(it=>{ let z=[]; if(isWeapon(it)){ z=handsOf(it); if(z.length===2) z=['Main D']; } else if(it.zone) z=[it.zone];
    if(z.length) L.push({col:'inv',it,z,kind:isWeapon(it)?'weapon':it.itemType==='armor'?'armor':'misc'}); });
  C.cybernetics.forEach(c=>{ if(c.bodyPart) L.push({col:'cyb',it:c,z:[c.bodyPart],kind:'cyb'}); });
  return L;
}
function diceOf(it){ const D=derive(C); return {stat:it.stat,base:D.r[it.stat]||0,bonus:+it.diceBonus||0,total:(D.r[it.stat]||0)+(+it.diceBonus||0)}; }
const tagKey=t=>t.col+t.it.id;
function tagIco(t){ const T=t.col==='cyb'?(CYB_TYPES[t.it.type]||CYB_TYPES.particularity):(ITEM_TYPES[typeKey(t.it)]||ITEM_TYPES.misc); return svgI(T.ico,T.col); }
const IORB={cx:452,cy:463,r:276.3, L:[164,246], R:[376,296]};   // arcs intérieurs (DXF) : gauche = équipement, droite = amélioration (angles en degrés, du haut vers le bas)
function renderTags(){
  const RANK={weapon:0,armor:1,misc:2,cybernetic:0,mutation:1,particularity:2};
  const rk=t=>t.col==='cyb'?(RANK[t.it.type]??3):(RANK[t.kind]??3);
  const box=$('iorbit'), list=tagList().map((t,i)=>({t,i})).sort((a,b)=>rk(a.t)-rk(b.t)||a.i-b.i).map(x=>x.t); $('tags').innerHTML=''; $('leads').innerHTML='';   // armes, armures… / cyber, mutations, particularités
  const ct=box.getAnimations&&box.getAnimations()[0]?box.getAnimations()[0].currentTime||0:0;
  box.innerHTML=list.map((t,i)=>{ const d=diceOf(t.it), canRoll=t.it.stat&&(t.kind==='weapon'||t.kind==='cyb'), ds=t.col==='cyb'?t.it.ability:t.it.specialAbility,
      T=t.col==='cyb'?(CYB_TYPES[t.it.type]||CYB_TYPES.particularity):(ITEM_TYPES[typeKey(t.it)]||ITEM_TYPES.misc),
      zones=t.col==='inv'&&isWeapon(t.it)?(handsOf(t.it).length===2?'Deux mains':handsOf(t.it)[0]):t.z.map(z=>z==='Combi'?'Tout le corps':z).join(' + ');
    return `<div class="islot" data-side="${t.col==='cyb'?'R':'L'}"><button type="button" class="iic" data-i="${i}" data-id="${t.it.id}" data-col="${t.col}" style="--c:${T.col};animation-delay:${-ct}ms" aria-label="${esc(t.it.name)}">${svgI(T.ico,T.col,1.9)}
      <div class="iic-tip" role="tooltip"><b>${esc(t.it.name||'Sans nom')}</b><span class="st">${esc(T.label)}${t.col==='cyb'||isWeapon(t.it)||t.it.itemType==='armor'?` · ${esc(zones)}`:''}</span>
        ${canRoll?`<span class="dd">${svgI('dice')}${d.stat} ${d.base}${d.bonus?` + ${d.bonus}`:''} = <b>${d.total} dés</b>${t.col==='inv'&&t.it.bastosCost&&t.it.bastosCost!=='-'?` · ${esc(t.it.bastosCost)} ₿ par tir`:''}</span>`:''}
        ${t.col==='inv'&&t.it.itemType==='armor'?`<span class="dd">${svgI('shield')}${+t.it.armorPoints||0} PP${t.it.stat&&+t.it.diceBonus?` · <b>${t.it.stat} ${+t.it.diceBonus>0?'+':''}${+t.it.diceBonus} D</b>`:''}</span>`:''}
        ${ds?`<span class="ds">${esc(ds)}</span>`:''}
        <span class="bt">${t.it.cat==='book'?`<span class="mini" role="button" tabindex="0" data-tagread>Lire</span>`:''}${isEat(t.it)?`<span class="mini" role="button" tabindex="0" data-tageat>Consommer</span>`:''}${canRoll?`<span class="mini" role="button" tabindex="0" data-tagroll>Utiliser</span>`:''}<span class="mini ghost" role="button" tabindex="0" data-tagx>Déséquiper</span></span></div></button></div>`; }).join('');
  placeItems();
}
function placeItems(){ const box=$('iorbit'), fig=$('figure'); if(!box||!fig) return;
  const sc=fig.clientWidth/910, bs=[...box.children];
  const groups={L:bs.filter(x=>x.dataset.side==='L'), R:bs.filter(x=>x.dataset.side==='R')};
  ['L','R'].forEach(k=>{ const [a0,a1]=IORB[k], g=groups[k], n=g.length; if(!n) return;
    // chaque pastille prend une part égale de l'arc (le titre garde le bas) ; elles rétrécissent si la place manque
    const span=(a1-a0)*.64, step=span/n, R=IORB.r*sc, chord=2*R*Math.sin(Math.abs(step)*Math.PI/360), size=Math.max(18,Math.min(36,chord*.9));
    g.forEach((sl,i)=>{ const a=(a0+step*(i+.5))*Math.PI/180, x=(IORB.cx+IORB.r*Math.cos(a))*sc, y=(IORB.cy-IORB.r*Math.sin(a))*sc;
      sl.style.transform=`translate(${x}px,${y}px)`; sl.style.setProperty('--is',size+'px'); sl.firstElementChild.classList.toggle('tip-l',k==='L'); }); }); }
window.addEventListener('resize',placeItems);
// clic sur une icône : infobulle (et bouton Utiliser) ; l'orbite s'arrête tant qu'elle est ouverte
function closeItemTips(){ document.querySelectorAll('.iic.open').forEach(x=>x.classList.remove('open')); $('iorbit').classList.remove('paused'); $('itip').hidden=true; }
// l'infobulle est affichée hors de la silhouette et gardée dans l'écran (téléphone compris)
function showItemTip(ic){ const tp=$('itip'), src=ic.querySelector('.iic-tip');
  tp.innerHTML=src.innerHTML; tp.dataset.id=ic.dataset.id; tp.dataset.col=ic.dataset.col; tp.style.setProperty('--c',ic.style.getPropertyValue('--c')); tp.hidden=false;
  const r=ic.getBoundingClientRect(), w=tp.offsetWidth, h=tp.offsetHeight, gap=12, band=44, top0=(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar'))||56)+8;
  const left=ic.closest('.islot').dataset.side==='L';
  let x=left?r.left-gap-w:r.right+gap;
  if(x<8||x+w>innerWidth-band){ x=left?r.right+gap:r.left-gap-w; }                     // pas la place : de l'autre côté
  if(x<8||x+w>innerWidth-band){ x=Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-band-w); }   // toujours pas : centrée, sous l'icône
  let y=x>=r.right||x+w<=r.left?r.top+r.height/2-h/2:r.bottom+gap;
  y=Math.min(Math.max(top0,y),innerHeight-8-h);
  tp.style.left=x+'px'; tp.style.top=y+'px'; }
window.addEventListener('resize',()=>{ if(!$('itip').hidden) closeItemTips(); });
window.addEventListener('scroll',()=>{ if(!$('itip').hidden) closeItemTips(); },{passive:true});
document.addEventListener('click',e=>{
  const ic=e.target.closest('.iic');
  if(ic&&!e.target.closest('.iic-tip')){ const was=ic.classList.contains('open'); closeItemTips(); if(!was){ ic.classList.add('open'); $('iorbit').classList.add('paused'); showItemTip(ic); } return; }
  if(!e.target.closest('.iic-tip')) closeItemTips(); });
document.addEventListener('pointerover',e=>{ if(e.target.closest&&e.target.closest('.iic')) $('iorbit').classList.add('paused'); else if(!document.querySelector('.iic.open')) $('iorbit').classList.remove('paused'); });
// les étiquettes se déplacent librement autour de la silhouette et restent reliées
let tagDrag=null;
document.addEventListener('pointerdown',e=>{ const tg=e.target.closest('.tagp'); if(!tg||e.button>0||e.target.closest('button')) return;
  if(getComputedStyle($('leads')).display==='none') return;
  tagDrag={tg,x0:e.clientX,y0:e.clientY,l:tg.offsetLeft,t:tg.offsetTop,moved:false}; tg.setPointerCapture(e.pointerId); });
document.addEventListener('pointermove',e=>{ if(!tagDrag) return; const d=tagDrag, dx=e.clientX-d.x0, dy=e.clientY-d.y0;
  if(!d.moved&&Math.hypot(dx,dy)<4) return; d.moved=true; d.tg.classList.add('moving');
  const Fr=$('figure').getBoundingClientRect(), W=$('figwrap').getBoundingClientRect(), ox=Fr.left-W.left, oy=Fr.top-W.top;
  const x=Math.min(Math.max(0,d.l+dx),W.width-d.tg.offsetWidth), y=Math.min(Math.max(0,d.t+dy),W.height-d.tg.offsetHeight);
  const t=tagList()[+d.tg.dataset.i]; if(!t) return;
  C.tagPos[tagKey(t)]=[(x-ox)/Fr.width,(y-oy)/Fr.width]; renderTagsLive(); });
document.addEventListener('pointerup',()=>{ if(!tagDrag) return; const d=tagDrag; tagDrag=null; if(d.moved){ markDirty(); renderTags(); } });
