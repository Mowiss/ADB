const MAP_EMOJI={"Mobilier": ["🗿", "⚰️", "🎁", "🪤", "🚪", "🕯️", "🛏️", "📺", "🛢️", "🪜", "🌳", "🏺"], "Items": ["🗡️", "🔫", "🛡️", "📚", "🗺️", "🔑", "🪖", "💽", "🏹", "🪙", "📜", "🔨"], "Nourriture": ["🍽️", "🍕", "🍎", "🥩", "🥦", "🥑", "🌸", "🧀", "🍷", "💊", "🍄", "💩"], "PNJ": ["👨‍💼", "👨‍🍳", "🦹🏼", "🧙‍♂️", "🧝‍♂️", "🕵️‍♂️", "🧞", "🧑🏼‍🎨", "🤹🏽", "👸", "👩🏻‍🔬", "👩🏽‍⚖️"], "Pin's": ["💥", "🔥", "📍", "⚠️", "☢️", "⚓", "💀", "🚨", "🔎", "❓", "⛔", "⚡"], "Animaux": ["🐀", "🦂", "🐍", "🐊", "🐎", "🦤", "🦍", "🐕", "🐆", "🦅", "🪳", "🕷️"], "Monstres": ["👻", "🦇", "🐉", "🧌", "🧟‍♀️", "🐦‍🔥", "🧚", "🦖", "🧜", "🦑", "👽", "🦄"]};

/* =========================================================
   Volet DESSIN (à gauche) : les outils de l'Éditeur de Donjon sur le plateau
   ========================================================= */
const MAP_TOOLS={"text": {"svg": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 6V4h14v2M12 4v16M9 20h6\"/></svg>", "n": "Texte", "h": "cliquer pour écrire"}, "arrow": {"svg": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 17L17 7M9 7h8v8\"/></svg>", "n": "Flèche", "h": "clic la pointe, puis clic la queue"}, "pencil": {"svg": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20l3.5-1L18 8.5 15.5 6 5 16.5 4 20z\"/><path d=\"M14 7.5l2.5 2.5\"/></svg>", "n": "Crayon", "h": "dessin libre à main levée"}, "corridor": {"svg": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 5h11a5 5 0 0 1 5 5v11\"/><path d=\"M3 11h8a2 2 0 0 1 2 2v8\"/></svg>", "n": "Chemin", "h": "clic-glisser · couloir, salle"}, "river": {"svg": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 8q3-3 6 0t6 0 3-1.2\"/><path d=\"M3 13q3-3 6 0t6 0 3-1.2\"/><path d=\"M3 18q3-3 6 0t6 0 3-1.2\"/></svg>", "n": "Eau", "h": "clic-glisser · rivière, lac"}, "foliage": {"svg": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"8.5\" cy=\"9.5\" r=\"3.2\"/><circle cx=\"15\" cy=\"9\" r=\"3.2\"/><circle cx=\"11.5\" cy=\"13\" r=\"3.6\"/><path d=\"M11.5 16.5V21\"/></svg>", "n": "Feuillage", "h": "clic-glisser · bosquet, forêt"}, "meadow": {"svg": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 20h18\"/><path d=\"M5.5 20c0-3.5-.8-6-2.3-8\"/><path d=\"M9 20c0-5 .9-8.5 3-11.5\"/><path d=\"M12.5 20c0-3.6-.9-6-2.6-7.8\"/><path d=\"M16 20c0-5 1-8.3 3.2-10.8\"/><path d=\"M19.5 20c0-2.6.6-4.4 1.7-5.6\"/></svg>", "n": "Prairie", "h": "peindre · herbes hautes"}, "desert": {"svg": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2 17c3-4.5 6-6 9-6 2.6 0 4.3 1.6 5.2 3.4\"/><path d=\"M11 20c2.6-3 5.2-4.3 7.5-4.3 1.3 0 2.5.4 3.5 1.2\"/><path d=\"M8.4 12.6l1 2.4M10.8 12.2l.7 2.2\"/><circle cx=\"17.5\" cy=\"6\" r=\"2\"/></svg>", "n": "Désert", "h": "peindre · étendue de sable"}, "wood": {"svg": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"1\"/><path d=\"M3 9.3h18M3 14.7h18M9 4v5.3M15 9.3v5.4M7 14.7V20\"/></svg>", "n": "Plancher", "h": "peindre · lames de bois"}, "wall": {"svg": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 6h18v12H3z\"/><path d=\"M3 12h18M9 6v6M15 12v6\"/></svg>", "n": "Mur", "h": "clic, clic… · double-clic = fin"}, "door": {"svg": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 21V4a1 1 0 0 1 1.2-1l8 1.6A1 1 0 0 1 16 5.6V21\"/><path d=\"M4 21h16\"/><circle cx=\"13\" cy=\"12\" r=\"1\" fill=\"currentColor\" stroke=\"none\"/></svg>", "n": "Porte", "h": "glisser en travers du passage"}, "secret": {"svg": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 3v18M18 3v18\"/><rect x=\"9\" y=\"6\" width=\"6\" height=\"12\" stroke-dasharray=\"2.2 2.2\"/><path d=\"M11 11.5a1 1 0 1 1 1.6.8c-.4.3-.6.5-.6 1.1\" stroke-width=\"1.6\"/><circle cx=\"12\" cy=\"15.3\" r=\".55\" fill=\"currentColor\" stroke=\"none\"/></svg>", "n": "Porte secrète", "h": "glisser en travers du passage"}, "stairs": {"svg": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20h4v-4h4v-4h4v-4h4\"/></svg>", "n": "Escalier", "h": "clic-glisser · volée de marches"}, "eraser": {"svg": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 14.5l6.5-6.5 6 6-5.5 5.5H8z\"/><path d=\"M8.5 19.5H19\"/><path d=\"M9.5 9l6 6\"/></svg>", "n": "Gomme", "h": "cliquer ou glisser sur un élément"}};
MAP_TOOLS.corridor.n='Chemin libre'; MAP_TOOLS.corridor.h='clic-glisser · tracé à main levée';
MAP_TOOLS.bridge={n:'Pont',h:'glisser d\'une rive à l\'autre · largeur réglable',svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h18M3 16h18"/><path d="M7 8v8M11 8v8M15 8v8M19 8v8" stroke-width="1.2"/><path d="M3 6v4M21 6v4M3 14v4M21 14v4"/></svg>'};
MAP_TOOLS.pathline={n:'Chemin droit',h:'clic, clic… · double-clic ou Entrée = fin · Maj = angles à 45°',svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19l6-9h8"/><circle cx="4" cy="19" r="1.6" fill="currentColor"/><circle cx="10" cy="10" r="1.6" fill="currentColor"/><circle cx="18" cy="10" r="1.6" fill="currentColor"/></svg>'};
const MT=Object.assign({tool:'corridor',dens:1,width:40,emoji:'💀',svg:'maison',ink:'#241a12'},(()=>{ try{ return JSON.parse(localStorage.getItem('aldebaran.mj.map')||'{}'); }catch(e){ return {}; } })());
if(MT.tool==='icon') MT.tool='corridor';
const saveMT=()=>{ try{ localStorage.setItem('aldebaran.mj.map',JSON.stringify(MT)); }catch(e){} };
const MAP_INKS=[['#241a12','Encre'],['#ffffff','Blanc'],['#e3262b','Rouge'],['#2b79bd','Bleu'],['#33964d','Vert'],['#7556c2','Violet'],['#d19c00','Or']];
let mapLive=null, mapPrev=null, wallDraft=null, wallHover=null, wallEnd=null, wallShift=false, arrowTip=null, mapRaf=0;
const legacyPen=d=>{ const n=String(d.d).match(/-?[\d.]+/g)||[], pts=[]; for(let i=0;i+1<n.length;i+=2) pts.push({x:+n[i],y:+n[i+1]}); return {id:d.id,type:'pencil',points:pts,c:d.c,w:d.w}; };
function renderDrawings(){ mapVer++; if((S.drawings||[]).some(d=>!d.type&&typeof d.d==='string')) S.drawings=S.drawings.map(d=>!d.type&&typeof d.d==='string'?legacyPen(d):d); drawMapLater(); }
function drawMapLater(){ drawDgLater(); if(!mapRaf) mapRaf=requestAnimationFrame(()=>{ mapRaf=0; drawMap(); }); }
/* rendu mis en cache : les tracés posés sont dessinés une fois dans une image ; pendant un déplacement de la vue
   ou un tracé en cours, on ne fait que recaler cette image et dessiner le trait en cours par-dessus */
let mapVer=0, mapCache=null, mapViewT=0, mapIdle=0;
function drawMap(){ const cv=$('dmap'); if(!cv) return; const r=board.getBoundingClientRect(), committed=S.drawings||[];
  if(!r.width||(!committed.length&&!mapLive&&!mapPrev)||V.z<.02){ cv.hidden=true; return; } cv.hidden=false;
  const dpr=Math.min(2,devicePixelRatio||1), W=Math.round(r.width*dpr), H=Math.round(r.height*dpr);
  if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; }
  Object.assign(cv.style,{left:(-V.x/V.z)+'px',top:(-V.y/V.z)+'px',width:(r.width/V.z)+'px',height:(r.height/V.z)+'px'});
  const key=mapVer+'|'+committed.length+'|'+W+'x'+H, same=mapCache&&mapCache.key===key, exact=same&&mapCache.x===V.x&&mapCache.y===V.y&&mapCache.z===V.z;
  const moving=performance.now()-mapViewT<200;
  if(!exact&&!(same&&moving)){
    if(!mapCache) mapCache={cv:document.createElement('canvas')}; const k=mapCache.cv; if(k.width!==W||k.height!==H){ k.width=W; k.height=H; }
    const x=k.getContext('2d'); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,W,H); x.setTransform(dpr*V.z,0,0,dpr*V.z,dpr*V.x,dpr*V.y);
    try{ MAP.renderAll(x,committed); }catch(e){} x.setTransform(1,0,0,1,0,0); Object.assign(mapCache,{key,x:V.x,y:V.y,z:V.z}); }
  else if(!exact){ clearTimeout(mapIdle); mapIdle=setTimeout(drawMapLater,220); }
  const c=cv.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,W,H);
  const kz=V.z/mapCache.z; c.setTransform(kz,0,0,kz,dpr*(V.x-mapCache.x*kz),dpr*(V.y-mapCache.y*kz)); c.drawImage(mapCache.cv,0,0);
  c.setTransform(dpr*V.z,0,0,dpr*V.z,dpr*V.x,dpr*V.y);
  try{ if(mapLive) MAP.renderAll(c,[mapLive]); if(mapPrev) MAP.paintActive(c,mapPrev);
    if(wallDraft){ const l=wallDraft.points[wallDraft.points.length-1]; c.beginPath(); c.arc(l.x,l.y,4/V.z,0,Math.PI*2); c.fillStyle='#e3262b'; c.fill(); } }catch(e){}
  c.setTransform(1,0,0,1,0,0); }
const r1=v=>Math.round(v*10)/10;
function mapCommit(o){ o=JSON.parse(JSON.stringify(o,(k,v)=>typeof v==='number'?r1(v):v)); o.id=nid(); S.drawings.push(o); mapVer++; mapLive=null; mapPrev=null; drawMap(); markDirty(); sync(); }
function mapErase(p){ if(eraseBlood(p)) return true; for(let i=S.drawings.length-1;i>=0;i--){ let hit=false; try{ hit=MAP.hitObject(S.drawings[i],p); }catch(e){} if(hit){ S.drawings.splice(i,1); mapVer++; drawMap(); markDirty(); sync(); return true; } } return false; }
function mapUndo(){ if(wallDraft){ wallDraft.points.pop(); if(!wallDraft.points.length){ wallDraft=null; mapLive=null; } else mapLive={type:'wall',width:wallDraft.width,points:wallDraft.points.slice()}; drawMapLater(); return; }
  if(S.drawings.length){ S.drawings.pop(); mapVer++; drawMap(); markDirty(); sync(); } }
function wallSnap(p){ if(!wallDraft||!wallShift) return p; const a=wallDraft.points[wallDraft.points.length-1], dx=p.x-a.x, dy=p.y-a.y, ang=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*(Math.PI/4), L=Math.hypot(dx,dy); return {x:a.x+Math.cos(ang)*L,y:a.y+Math.sin(ang)*L}; }
function finishWall(){ if(!wallDraft) return; const w=wallDraft; wallDraft=null; wallHover=null; mapLive=null; const lp=w.points[w.points.length-1]; wallEnd={x:lp.x,y:lp.y,t:performance.now()}; if(w.points.length>=2) mapCommit(w); else drawMapLater(); }
function mapReset(){ if(wallDraft) finishWall(); arrowTip=null; mapPrev=null; mapLive=null; removeMapText(); drawMapLater(); }
let mapTextEl=null;
function removeMapText(){ if(mapTextEl){ const el=mapTextEl; mapTextEl=null; el.remove(); } }
function openMapText(e,wp){ removeMapText(); const r=board.getBoundingClientRect(), inp=document.createElement('textarea'); inp.className='map-text-input'; inp.rows=1; inp.wrap='off';
  inp.style.left=(e.clientX-r.left)+'px'; inp.style.top=(e.clientY-r.top)+'px'; inp.style.fontSize=Math.max(9,18*V.z)+'px'; board.appendChild(inp); mapTextEl=inp;
  const grow=()=>{ inp.style.height='auto'; inp.style.height=inp.scrollHeight+'px'; inp.style.width='auto'; inp.style.width=(inp.scrollWidth+4)+'px'; };
  setTimeout(()=>{ try{ inp.focus(); }catch(err){} grow(); },0); let done=false;
  const commit=()=>{ if(done) return; done=true; const v=inp.value.trim(); removeMapText(); if(v) mapCommit({type:'text',x:wp.x,y:wp.y,text:v}); };
  inp.addEventListener('input',grow); inp.addEventListener('pointerdown',ev=>ev.stopPropagation());
  inp.addEventListener('keydown',ev=>{ ev.stopPropagation(); if(ev.key==='Enter'&&!ev.shiftKey){ ev.preventDefault(); commit(); } else if(ev.key==='Escape'){ done=true; removeMapText(); } });
  inp.addEventListener('blur',commit); }
/* pictos lumineux : halo coloré, scintillement, faisceau tournant du phare ; ils éclairent la nuit */
const LIGHTS={candelabre:{r:180,c:'warm',fx:'flick'},bougies:{r:120,c:'warm',fx:'flick'},torche:{r:180,c:'warm',fx:'flick'},brasero:{r:280,c:'warm',fx:'flick'},feu_camp:{r:320,c:'warm',fx:'flick'},
  lanterne:{r:200,c:'warm',fx:'flick'},lustre:{r:280,c:'warm',fx:'flick'},lampadaire:{r:240,c:'warm'},reverbere:{r:300,c:'cool'},projecteur:{r:440,c:'cool'},enseigne:{r:170,c:'neon',fx:'neon'},
  feu_tricolore:{r:90,c:'red',fx:'traffic'},lampion:{r:200,c:'warm'},guirlande:{r:220,c:'warm'},lanterne_pierre:{r:180,c:'warm',fx:'flick'},lucioles:{r:120,c:'lime',fx:'blink'},cristal:{r:240,c:'cool'},balise:{r:150,c:'red',fx:'blink'},phare:{r:560,c:'warm',fx:'beam'}};
const BEAM_MS=8000;
const SWAY={sapin:1.6,arbre:2,palmier:2.6,buisson:1.2,buissons:1.2,arbre_mort:.8,champignons:.6,cactus:.4};
const EMBERS={brasero:[50,36],feu_camp:[50,52],candelabre:[50,22]};
const hashStr=s=>{ let h=0; for(const c of String(s)) h=(h*31+c.charCodeAt(0))>>>0; return h; };
function emberHTML(t){ const E=t.stamp&&EMBERS[t.stamp]; if(!E||!lightOf(t)||t.stamp==='candelabre') return ''; const h=hashStr(t.id);
  return `<div class="embers" style="left:${E[0]}%;top:${E[1]}%">${Array.from({length:7},(_,i)=>`<i style="--x:${(((h>>i)%23)-11)}px;--d:${(1.6+((h>>(i+3))%10)/8).toFixed(2)}s;--t:-${(((h>>(i+5))%20)/10).toFixed(1)}s"></i>`).join('')}</div>`; }
const lightState=t=>t.ls||(t.lit===false?'off':'on');
const lightOf=t=>t&&t.stamp&&LIGHTS[t.stamp]&&lightState(t)!=='off'?LIGHTS[t.stamp]:null;
const lightR=t=>{ const L=lightOf(t); if(!L) return 0; const r=t.lr||Math.round(L.r*(t.s||1)); return lightState(t)==='broken'?Math.round(r*.6):r; };
/* halo / faisceau d'un picto lumineux (dans le jeton, donc à diviser par sa taille) */
function lightHTML(t){ const L=lightOf(t); if(!L) return ''; const s=t.s||1, d=Math.round((t.lr||L.r*s)/s*2), br=lightState(t)==='broken';
  const h=t.lh, col=h==null?null:[`hsla(${h},100%,76%,.85)`,`hsla(${h},100%,62%,.4)`,`hsla(${h},100%,55%,0)`];
  if(L.fx==='beam'){ const c=h==null?'rgba(255,238,170,.8)':`hsla(${h},100%,78%,.8)`, z=h==null?'rgba(255,238,170,0)':`hsla(${h},100%,78%,0)`;
    return `<div class="beam${br?' fx-broken':''}" style="width:${d}px;height:${d}px;animation-delay:-${((performance.now()%BEAM_MS)/1000).toFixed(2)}s;background:conic-gradient(from 0deg,${c} 0deg,${z} 24deg,transparent 180deg,${c} 180deg,${z} 204deg,transparent 360deg)"></div>`; }
  return `<div class="glow g-${L.c} fx-${br?'broken':(L.fx||'n')}" style="width:${d}px;height:${d}px${col?`;background:radial-gradient(circle,${col[0]} 0,${col[1]} 28%,${col[2]} 70%)`:''}"></div>`; }
const decoTok=(key,x,y,size)=>({type:'prop',kind:'deco',stamp:key,name:'',ico:'box',img:null,note:'',x:Math.round(x),y:Math.round(y),s:clamp(Math.round((size||72)/72*10)/10,.5,5)});
/* anciens pictos dessinés sur la carte : ils deviennent des jetons */
function decoMigrate(){ if(isPlayer||!Array.isArray(S.drawings)) return; const L=S.drawings.filter(d=>d&&d.type==='svg'); if(!L.length) return;
  S.drawings=S.drawings.filter(d=>!(d&&d.type==='svg')); L.forEach(d=>S.tokens.push(Object.assign(decoTok(d.key,d.x,d.y,d.size),{id:nid()}))); if(typeof mapVer!=='undefined') mapVer++; }
function mapDown(e,wx,wy){ const wp={x:wx,y:wy}, T=MT.tool; e.preventDefault();
  if(mapTextEl) return;
  if(T==='eraser'){ gesture={k:'map'}; mapErase(wp); return; }
  if(T==='text'){ openMapText(e,wp); return; }
  if(T==='icon'){ mapCommit({type:'icon',x:wx,y:wy,emoji:MT.emoji}); return; }
  if(T==='svg'){ addToken(decoTok(MT.svg,wx,wy,MT.width)); return; }
  if(T==='arrow'){ if(!arrowTip) arrowTip=wp; else { mapCommit({type:'arrow',tip:arrowTip,tail:wp}); arrowTip=null; } return; }
  if(T==='wall'||T==='pathline'){ wallShift=!!e.shiftKey; const ty=T==='wall'?'wall':'corridor';
    if(!wallDraft){ if(wallEnd&&performance.now()-wallEnd.t<450&&Math.hypot(wx-wallEnd.x,wy-wallEnd.y)<10/V.z) return;
      wallDraft={type:ty,width:mtW(),points:[wp]}; wallHover=null; mapLive={type:ty,width:mtW(),points:[wp]}; drawMapLater(); return; }
    const sp=wallSnap(wp), lp=wallDraft.points[wallDraft.points.length-1];
    if(Math.hypot(sp.x-lp.x,sp.y-lp.y)<8/V.z){ finishWall(); return; }
    wallDraft.points.push(sp); wallHover=null; mapLive={type:wallDraft.type,width:wallDraft.width,points:wallDraft.points.slice()}; drawMapLater(); return; }
  if(T==='door'||T==='secret'||T==='stairs'||T==='bridge'){ gesture={k:'map',a:wp}; return; }
  const st={type:T,points:[wp],width:mtW()}; if(T==='pencil') st.c=MT.ink; if(T==='meadow') st.dens=MT.dens;
  gesture={k:'map',stroke:st}; mapLive=st; drawMapLater(); }
function mapMove(e){ const [wx,wy]=toWorld(e.clientX,e.clientY), wp={x:wx,y:wy}, T=MT.tool;
  if(T==='arrow'&&arrowTip){ mapPrev={type:'arrow',tip:arrowTip,tail:wp}; drawMapLater(); return; }
  if((T==='wall'||T==='pathline')&&wallDraft){ wallShift=!!e.shiftKey; wallHover=wallSnap(wp); mapLive={type:wallDraft.type,width:wallDraft.width,points:wallDraft.points.concat([wallHover])}; drawMapLater(); return; }
  if(!gesture||gesture.k!=='map') return;
  if(T==='eraser'){ mapErase(wp); return; }
  if(gesture.a){ mapPrev={type:T,a:gesture.a,b:wp,width:mtW()}; drawMapLater(); return; }
  const st=gesture.stroke; if(!st) return; const l=st.points[st.points.length-1];
  if(Math.hypot(wx-l.x,wy-l.y)>(st.type==='pencil'?1.5:5)/V.z){ st.points.push(wp); drawMapLater(); } }
function mapUp(e,g){ const T=MT.tool; if(T==='eraser') return;
  if(g.a){ const [wx,wy]=toWorld(e.clientX,e.clientY); mapPrev=null; mapCommit({type:T,a:g.a,b:{x:wx,y:wy},width:mtW()}); return; }
  const st=g.stroke; if(!st) return;
  if(st.points.length>=2||(['foliage','pencil','meadow','desert','wood'].includes(st.type)&&st.points.length)) mapCommit(st); else { mapLive=null; drawMapLater(); } }
function scaleDrawing(o,fx,fy){ const P=p=>{ if(p){ p.x=r1(p.x*fx); p.y=r1(p.y*fy); } };
  (o.points||[]).forEach(P); P(o.a); P(o.b); P(o.tip); P(o.tail); if(o.x!=null){ o.x=r1(o.x*fx); o.y=r1(o.y*fy); } }
/* choisir un outil */
/* un chemin fait au moins 1 m de large */
const PATHW=()=>MT.tool==='corridor'||MT.tool==='pathline'||MT.tool==='bridge', mtW=()=>PATHW()?clamp(MT.width,PX_M,PX_M*5):MT.width;
const mtWLabel=()=>fmtMm(mtW()/PX_M);
function pickMapTool(k){ if(wallDraft&&k!==MT.tool) finishWall(); arrowTip=null; mapPrev=null; removeMapText();
  if(k==='measure'){ if(tool!=='measure') setTool('measure'); }
  else if(k==='scale'){ if(tool!=='scale') setTool('scale'); toast('Échelle : tracez sur la carte une distance dont vous connaissez la longueur'); }
  else if(k==='none'){ if(tool) setTool(tool); } else { MT.tool=k; saveMT(); if(tool!=='map') setTool('map'); }
  renderDrawPanel(); drawMapLater(); }
function renderDrawPanel(){ const box=$('ldraw-body'); if(!box) return; const on=k=>tool==='map'&&MT.tool===k&&k!=='measure';
  const tb=k=>{ const T=MAP_TOOLS[k]; return `<button type="button" class="wxb${on(k)?' on':''}" data-mt="${k}" title="${esc(T.n)} — ${esc(T.h)}">${T.svg}<span>${esc(T.n)}</span></button>`; };
  const stamps=Object.keys(MAP.STAMPS), scat=[...new Set(stamps.map(k=>MAP.STAMPS[k].cat||'Divers'))];
  box.innerHTML=`<div class="subttl">Outils</div><div class="wxrow">
      <button type="button" class="wxb${!tool?' on':''}" data-mt="none" title="Ne plus dessiner : déplacer les jetons et la vue">${IB('grab')}<span>Main</span></button>
      ${tb('eraser')}
      <button type="button" class="wxb${tool==='measure'?' on':''}" data-mt="measure" title="Mesurer une distance (M)">${IB('ruler')}<span>Mesure</span></button>
      <button type="button" class="wxb${tool==='scale'?' on':''}" data-mt="scale" title="Mettre le fond à l'échelle : tracer une distance connue">${IB('target')}<span>Échelle</span></button></div>
    <div class="subttl">Taille</div><div class="bgscale"><input type="range" id="md-w" min="${PATHW()?PX_M:20}" max="${PATHW()?PX_M*5:150}" step="${PATHW()?PX_M/4:2}" value="${mtW()}" aria-label="Largeur"><b id="md-wv" style="min-width:48px">${mtWLabel()}</b></div>
    <div class="subttl">Annotations</div><div class="mtgrid">${tb('pencil')}${['text','arrow'].map(tb).join('')}<button type="button" class="wxb" id="md-undo" title="Retirer le dernier tracé">${IB('undo')}<span>Annuler</span></button></div>
    ${MT.tool==='pencil'?`<div class="swatches md-inks">${MAP_INKS.map(([c,n])=>`<button type="button" style="--c:${c}" data-ink="${c}" title="${n}" class="${MT.ink===c?'on':''}"></button>`).join('')}</div>`:''}
    <div class="subttl">Terrain</div><div class="mtgrid">${['corridor','pathline','river','foliage','meadow','desert','wood','wall'].map(tb).join('')}</div>
    ${MT.tool==='meadow'?`<div class="subttl">Densité de l'herbe</div><div class="bgscale"><input type="range" id="md-d" min="0.3" max="3" step="0.1" value="${MT.dens}" aria-label="Densité de l'herbe"><b id="md-dv" style="min-width:40px">${fmtMm(MT.dens)}</b></div>`:''}
    <div class="subttl">Ouvertures</div><div class="mtgrid">${['door','secret','stairs','bridge'].map(tb).join('')}</div>
    <div class="subttl">Pictogrammes</div>${scat.map(c=>`<div class="mcat">${esc(c)}</div><div class="stgrid">${stamps.filter(k=>(MAP.STAMPS[k].cat||'Divers')===c).map(k=>`<button type="button" class="stb${tool==='map'&&MT.tool==='svg'&&MT.svg===k?' on':''}" data-st="${k}" title="${esc(MAP.STAMPS[k].title||k)}">${MAP.stampMarkup(k)}</button>`).join('')}</div>`).join('')}

    <button class="btn ghost wide" type="button" id="md-clear">${IB('bin')}Effacer tous les tracés</button>`;
  box.querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>pickMapTool(b.dataset.mt));
  box.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{ MT.svg=b.dataset.st; pickMapTool('svg'); });
  box.querySelectorAll('[data-ink]').forEach(b=>b.onclick=()=>{ MT.ink=b.dataset.ink; saveMT(); renderDrawPanel(); });
  $('md-w').oninput=e=>{ MT.width=+e.target.value; $('md-wv').textContent=mtWLabel(); saveMT(); };
  if($('md-d')) $('md-d').oninput=e=>{ MT.dens=+e.target.value; $('md-dv').textContent=fmtMm(MT.dens); saveMT(); };
  $('md-clear').onclick=clearDrawings; $('md-undo').onclick=mapUndo;
  $('rb-draw').classList.toggle('on-tool',tool==='map'); }

/* =========================================================
   Volets de gauche : Dessin, Bestiaire
   ========================================================= */
function closeLeft(){ if(typeof drawDgLater==='function') setTimeout(drawDgLater,0); if(typeof jetStamp==='function') jetStamp(false); document.querySelectorAll('.ldrawer.open').forEach(d=>{ d.classList.remove('open'); if(d.id==='ldraw'&&(tool==='map'||tool==='measure')) setTool(tool); if(d.id==='dgdrw'&&tool==='dgn') setTool('dgn'); }); document.querySelectorAll('[data-left]').forEach(b=>b.setAttribute('aria-pressed','false')); }
function openLeft(id,force){ if(typeof MAP_OFF!=='undefined'&&MAP_OFF&&['fond','ldraw','dgdrw'].includes(id)) return; if(cardId&&!force) closeCard(); if(typeof sheetPid!=='undefined'&&sheetPid&&typeof closeSheet==='function') closeSheet();   /* un seul volet à la fois, fiche d'un jeton comprise */ const was=$(id).classList.contains('open'); if(was&&force) return; closeLeft(); if(typeof drawDgLater==='function') setTimeout(drawDgLater,0); if(was) return;
  $(id).classList.add('open'); document.querySelectorAll(`[data-left="${id}"]`).forEach(b=>b.setAttribute('aria-pressed','true')); drawerOpened(id);
  if(id==='ldraw'){ if(tool!=='map') setTool('map'); renderDrawPanel(); } else if(id==='lbest') renderBestPanel(); else if(id==='ljet'){ renderJetPanel(); } else if(id==='litem'){ renderItemPanel(); } else if(id==='lpnj'){ renderNpcPanel(); } else if(id==='ltable'){ renderTablePanel(); } else if(id==='fond') renderFond(); else if(id==='taro') renderTaro(); else if(id==='forge') renderForge(); else if(id==='nara') naraOpen(); else if(id==='famed') renderFame(); else if(id==='dgdrw'){ if(tool!=='dgn'&&!(S.dg&&S.dg.hub)) setTool('dgn'); renderDgPanel(); } }
function bestRows(q){ q=normTxt(q); const L=S.bestiary.map((m,i)=>({m,i})).filter(x=>!q||normTxt(x.m.name).includes(q));
  const row=x=>{ const m=x.m; return `<div class="brow" data-i="${x.i}" title="Glisser sur le plateau · cliquer pour ouvrir"><span class="bface">${faceHTML({...m,type:'mob'},'sm')}</span><b>${esc(m.name)}</b><span class="bv">${m.hpMax}</span><span class="bv">${m.pp||0}</span><span class="bss">${STATS.map(s=>`<i style="--sc:${STAT_INFO[s].col}" title="${s}">${m.stats&&m.stats[s]!=null?m.stats[s]:0}</i>`).join('')}</span>${m.cat?'<span class="nodel"></span>':`<button class="ib del" type="button" data-del="${x.i}" title="Retirer du bestiaire">${IB('bin')}</button>`}</div>`; };
  const cats=[...BEST_CATS,...new Set(L.map(x=>x.m.cat).filter(c=>c&&!BEST_CATS.includes(c)))], mine=L.filter(x=>!x.m.cat);
  let h=mine.length?bgrp('best','perso','MOBs perso',mine.length,mine.map(row).join(''),q):'';
  cats.forEach(c=>{ const g=L.filter(x=>x.m.cat===c); if(g.length) h+=bgrp('best',c,c,g.length,g.map(row).join(''),q); });
  const head=`<div class="bhead"><span></span><span></span><span class="bv" title="Points de vie">❤️</span><span class="bv" title="Points de protection (armure)">💙</span><span class="bss">${STATS.map(s=>`<i style="--sc:${STAT_INFO[s].col}" title="${STAT_INFO[s].name}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${STAT_INFO[s].ico}</svg></i>`).join('')}</span><span></span></div>`;
  return h?head+h:`<p class="meta" style="text-align:left;padding:10px 4px">${S.bestiary.length?'Aucun MOB ne correspond.':'Le bestiaire est vide : importez les créatures du livre, ou enregistrez vos propres MOBs depuis « Nouveau MOB ».'}</p>`; }
function bindBestList(list,onPick,drag){ { const bh=list.querySelector('.bhead'); if(bh) list.style.setProperty('--bh',bh.offsetHeight+'px'); }
  list.querySelectorAll('.brow').forEach(r=>{ const m=()=>S.bestiary[+r.dataset.i];
    const dl=r.querySelector('[data-del]'); if(dl) dl.onclick=e=>{ e.stopPropagation(); const x=m(); S.bestiary.splice(+r.dataset.i,1); markDirty(); toast(`« ${x.name} » retiré du bestiaire`); onPick(null); };
    if(!drag){ r.onclick=e=>{ if(!e.target.closest('[data-del]')) onPick(m()); }; return; }
    r.querySelectorAll('img').forEach(i=>i.draggable=false);
    r.onpointerdown=e=>{ if(e.button!==0||e.target.closest('[data-del]')) return; if(e.pointerType==='mouse') e.preventDefault();   /* sinon le navigateur glisse l'image et la pastille ne se pose jamais */ const M=m(), sx=e.clientX, sy=e.clientY; let gh=null;
      const mv=ev=>{ if(!gh){ if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<6) return; gh=document.createElement('div'); gh.className='bghost'; gh.innerHTML=faceHTML({...M,type:'mob'}); document.body.appendChild(gh); }
        ev.preventDefault(); gh.style.left=ev.clientX+'px'; gh.style.top=ev.clientY+'px'; const ob=document.elementFromPoint(ev.clientX,ev.clientY); gh.classList.toggle('ok',!!(ob&&ob.closest('#board,#tmin'))); };
      const up=ev=>{ document.removeEventListener('pointermove',mv); document.removeEventListener('pointerup',up); document.removeEventListener('pointercancel',up);
        if(!gh){ if(ev.type==='pointerup') onPick(M); return; } gh.remove(); if(ev.type!=='pointerup') return;
        const ob=document.elementFromPoint(ev.clientX,ev.clientY);
        if(ob&&ob.closest('#board,#tmin')){ const [wx,wy]=toWorld(ev.clientX,ev.clientY), t=Object.assign(clone(M),{type:'mob',hp:M.hpMax,x:Math.round(wx),y:Math.round(wy)}); delete t.cat; addToken(t); } };
      document.addEventListener('pointermove',mv,{passive:false}); document.addEventListener('pointerup',up); document.addEventListener('pointercancel',up); }; }); }
/* Volet JETONS : créer (cliquer, ou glisser sur le plateau) et retrouver les jetons de la scène */
/* =========================================================
   Volet JETONS : trois onglets fixes (MOB · Mobilier · Lumière).
   Le jeton configuré agit comme un TAMPON : chaque clic sur le plateau en pose un.
   ========================================================= */
const JET_NEW=[['mob','MOB'],['prop','Mobilier'],['light','Lumière']];
const JP={view:'home',edit:null,cfg:null,secBoard:true,secCreate:false,secBest:false,secProp:false,secLight:false,newMob:null,prop:null,light:null};
let jetRead=null, jetStampOn=false;
function openJet(o){ Object.assign(JP,{view:'home',edit:null},o||{}); const P=$('ljet');
  if(!P.classList.contains('open')){ closeLeft(); P.classList.add('open'); document.querySelector('.rb[data-left="ljet"]').setAttribute('aria-pressed','true'); }
  renderJetPanel(); $('ljet-body').scrollTop=0; }
function newTokenAt(k,x,y){ const pos=x!=null?{x:Math.round(x),y:Math.round(y)}:{};
  if(k==='light') addToken(Object.assign({type:'light',name:'',ico:'bulb',r:200},pos)); else if(k==='prop') addToken(Object.assign({type:'prop',name:'',ico:'box',note:''},pos)); else addToken(Object.assign(mobBase(),pos)); }
function dragOut(btn,face,onDrop,onClick){ btn.querySelectorAll('img').forEach(i=>i.draggable=false); btn.onpointerdown=e=>{ if(e.button!==0) return; if(e.pointerType==='mouse') e.preventDefault(); const sx=e.clientX, sy=e.clientY; let gh=null;
  const mv=ev=>{ if(!gh){ if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<6) return; gh=document.createElement('div'); gh.className='bghost'; gh.innerHTML=face(); document.body.appendChild(gh); }
    ev.preventDefault(); gh.style.left=ev.clientX+'px'; gh.style.top=ev.clientY+'px'; const ob=document.elementFromPoint(ev.clientX,ev.clientY); gh.classList.toggle('ok',!!(ob&&ob.closest('#board,#tmin'))); };
  const up=ev=>{ document.removeEventListener('pointermove',mv); document.removeEventListener('pointerup',up); document.removeEventListener('pointercancel',up);
    if(!gh){ if(ev.type==='pointerup') onClick(); return; } gh.remove(); if(ev.type!=='pointerup') return; const ob=document.elementFromPoint(ev.clientX,ev.clientY);
    if(ob&&ob.closest('#board,#tmin')){ const pt=ob.closest('[data-pt]'); window.DROP_PT=pt?pt.dataset.pt:null; const [wx,wy]=toWorld(ev.clientX,ev.clientY); try{ onDrop(wx,wy); } finally{ window.DROP_PT=null; } } };
  document.addEventListener('pointermove',mv,{passive:false}); document.addEventListener('pointerup',up); document.addEventListener('pointercancel',up); }; }
/* tampon : actif tant qu'un jeton est configuré dans le volet (pas en modification d'un jeton posé) */
function jetStamp(on){ jetStampOn=!!on; board.classList.toggle('stamping',jetStampOn); if(!jetStampOn) stampGhost(null); else stampGhost(); }
function stampGhost(ev){ let g=$('stampgh'); if(!jetStampOn||ev===null){ if(g) g.hidden=true; return; }
  if(!g){ g=document.createElement('div'); g.id='stampgh'; g.className='bghost ok'; board.appendChild(g); }
  const r=jetRead&&jetRead(); if(!r) return; g.style.setProperty('--gc',TYPES[r.type].col); const key=JSON.stringify([r.type,r.ico,r.emo,(r.img||'').length,r.name]); if(g.dataset.k!==key){ g.dataset.k=key; g.innerHTML=faceHTML(r); }
  g.style.transform=`scale(${((r.type==='light'?52/72:(r.s||1))*V.z*72/64).toFixed(3)})`;
  if(ev&&ev.clientX!=null){ const b=board.getBoundingClientRect(); g.hidden=false; g.style.left=(ev.clientX-b.left)+'px'; g.style.top=(ev.clientY-b.top)+'px'; } }
function jetStampAt(wx,wy){ const r=jetRead&&jetRead(); if(!r) return; const t=clone(r); delete t.id; delete t.cat; delete t.scene; t.x=Math.round(wx); t.y=Math.round(wy);
  if(t.type==='mob'||t.type==='npc') t.hp=t.hpMax;
  if(t.name){ const same=S.tokens.filter(x=>x.name===t.name||(x.name||'').startsWith(t.name+' ')).length; if(same) t.name=t.name+' '+(same+1); }
  addToken(t); }
function jetSection(key,title,inner){ return `<details class="jsec" data-sec="${key}" ${JP[key]?'open':''}><summary>${title}</summary><div class="jsec-in">${inner}</div></details>`; }
function propForm(box,t,o){ const T=TYPES[t.type], light=t.type==='light', P=o.pid||'p', $p=id=>$(P+'-'+id), item=t.kind==='item', ICS=item?OBJ_G.map(g=>'o_'+g[0]):T.icons;
  box.innerHTML=`<div class="mform">${o.top||''}
    <div class="who"><button class="portrait ${light?'':'sq'}" type="button" id="${P}-face" title="${light?'':'Image depuis l\'ordinateur'}"></button>
      <div style="display:flex;flex-direction:column;gap:10px;min-width:0"><div class="field"><label class="cap" for="${P}-name">Nom</label><input id="${P}-name" class="line-in name-in" placeholder="${light?'Torche, lampe…':item?'Pistolet, medkit…':'Caisse, porte…'}" value="${esc(t.name||'')}" autocomplete="off"></div>
      ${light||item&&o.noIcons?'':`<div class="picks sq" id="${P}-icons" style="--c:${item?'var(--brown)':T.col}">${ICS.map(k=>`<button type="button" data-ico="${k}" class="${!t.img&&t.ico===k?'on':''}" title="${item?OBJ_GL[k.slice(2)]:k}">${IB(k,1.8)}</button>`).join('')}<button type="button" class="up" data-ico="upload" title="Image depuis l'ordinateur">${IB('upload',1.8)}</button></div>`}</div></div>
    ${light?`<div class="subttl">Portée de la lumière</div><div class="bgscale"><input type="range" id="${P}-r" min="40" max="900" step="10" value="${t.r||200}" aria-label="Portée"><b id="${P}-rv" style="min-width:64px"></b></div>`
      :(typeof MAP_OFF!=='undefined'&&MAP_OFF)?'':`<div class="subttl">Taille du jeton</div><div class="bgscale"><input type="range" id="${P}-s" min="0.5" max="5" step="0.1" value="${t.s||1}" aria-label="Taille du jeton"><b id="${P}-sv" style="min-width:40px">${fmtMm(t.s||1)}</b></div>
      <label class="field"><span class="cap">${item?(t.g==='book'?'Texte du livre':'Description'):'Note secrète (MJ)'}</span><textarea class="cnote${t.g==='book'?' booktx':''}" id="${P}-note" placeholder="${item?(t.g==='book'?'Le texte que les joueurs liront… (l\'image est la couverture)':'Effets, dégâts, poids, prix…'):'Ce que cache ce mobilier…'}">${esc(t.note||'')}</textarea></label>`}
    ${o.edit?`<div class="actions"><button class="btn ghost" type="button" id="${P}-cancel">Annuler</button><button class="btn" type="button" id="${P}-ok" style="background:${T.col};border-color:${T.col}">Valider</button></div>`
      :(o.save?`${item?boxChk(t,P+'-box'):''}<div class="actions jstamp"><button class="btn ghost" type="button" id="${P}-save">${IB('chest')}Enregistrer à l'inventaire</button></div>`:'')}</div>`;
  const face=()=>{ $p('face').innerHTML=faceHTML({...t,name:$p('name').value||t.name}); };
  const rv=()=>{ if($p('r')) $p('rv').textContent=`${(t.r/PX_M).toFixed(1).replace('.',',')} m`; };
  const read=()=>{ t.name=$p('name').value.trim(); if($p('s')){ t.s=+$p('s').value; $p('sv').textContent=fmtMm(t.s); } if($p('note')) t.note=$p('note').value; if($p('r')) t.r=+$p('r').value; if(item&&/^o_/.test(t.ico||'')) t.g=t.ico.slice(2); if($p('box')){ t.inbox=$p('box').checked; $p('box').parentNode.classList.toggle('on',t.inbox); } return t; };
  const upl=()=>{ imgTarget=img=>{ t.img=img; box.querySelectorAll('#'+P+'-icons [data-ico]').forEach(b=>b.classList.remove('on')); face(); o.onChange&&o.onChange(); }; $('file-img').click(); };
  if(!light){ $p('face').onclick=upl; box.querySelectorAll('#'+P+'-icons [data-ico]').forEach(b=>b.onclick=()=>{ if(b.dataset.ico==='upload'){ upl(); return; } t.img=null; t.ico=b.dataset.ico; if(item&&$p('note')){ const bk=t.ico==='o_book', cap=$p('note').previousElementSibling; if(cap) cap.textContent=bk?'Texte du livre':'Description'; $p('note').classList.toggle('booktx',bk); } box.querySelectorAll('#'+P+'-icons [data-ico]').forEach(x=>x.classList.toggle('on',x===b)); face(); o.onChange&&o.onChange(); }); }
  box.oninput=()=>{ read(); rv(); face(); o.onChange&&o.onChange(); };
  if($p('cancel')) $p('cancel').onclick=()=>o.onBack();
  if($p('ok')) $p('ok').onclick=()=>{ Object.assign(o.edit,read()); tokenEl(o.edit); renderTracker(); renderFoW(); if(cardId===o.edit.id) renderCard(); markDirty(); sync(); o.onBack(); };
  if($p('save')) $p('save').onclick=()=>o.save(read());
  face(); rv(); return read; }
function renderJetPanel(){ const box=$('ljet-body'); if(!box) return; jetRead=null; document.onpaste=null; $('ljet').style.setProperty('--tc','var(--danger)');
  const back=()=>{ JP.view='home'; JP.edit=null; JP.cfg=null; renderJetPanel(); }, onChange=()=>stampGhost();
  const top=title=>`<div class="jback"><button class="btn ghost" type="button" id="jt-back">${IB('left')}Retour</button><b>${title}</b></div>`;
  /* modification d'un jeton posé : le volet entier lui est consacré */
  if(JP.view==='config'&&JP.edit){ const t=clone(JP.edit), tab=t.type;
    box.innerHTML='<div id="jt-main"></div>'; $('ljet').style.setProperty('--tc',TYPES[tab].col);
    if(tab==='mob'){ STATS.forEach(s=>{ if(!t.stats) t.stats={}; if(t.stats[s]==null) t.stats[s]=TYPES.mob.stat; }); mobForm($('jt-main'),t,{edit:JP.edit,top:top('Modifier ce MOB'),onBack:back}); }
    else propForm($('jt-main'),t,{edit:JP.edit,top:top('Modifier'),onBack:back});
    $('jt-back').onclick=back; jetStamp(false); return; }
  /* boutons en tête de volet : un seul contenu affiché à la fois ; recliquer le bouton actif replie tout */
  const SECS=typeof MAP_OFF!=='undefined'&&MAP_OFF?[['secBest','Bestiaire','book','var(--danger)'],['secCreate','Créer un MOB','plus','var(--danger)']]:[['secBoard','Sur le plateau','target','var(--ink-strong)'],['secCreate','Créer un MOB','plus','var(--danger)'],['secBest','Bestiaire','book','var(--danger)']];
  if(typeof MAP_OFF!=='undefined'&&MAP_OFF&&JP.secBoard){ JP.secBoard=false; if(!JP.secCreate) JP.secBest=true; }   /* à la table, le bestiaire d'abord */
  const cur=SECS.find(x=>JP[x[0]]);
  const MO1=typeof MAP_OFF!=='undefined'&&MAP_OFF;   /* à la table : pas d'onglets, le bestiaire directement ; « + » à côté de la recherche pour créer */
  box.innerHTML=`${MO1?(cur&&cur[0]==='secCreate'?top('Créer un MOB'):''):`<div class="jtabs">${SECS.map(([k,l,ic,col])=>`<button type="button" class="wxb${JP[k]?' on':''}" data-sec="${k}" style="--tc:${col}" aria-pressed="${JP[k]?'true':'false'}">${IB(ic,1.7)}<span>${l}</span></button>`).join('')}</div>`}
    <div class="jbody" id="jt-body">${!cur?''
      :cur[0]==='secBoard'?`<div class="bsearch"><input class="line-in" id="lj-q" placeholder="Rechercher un jeton…" autocomplete="off"></div><div class="jlist" id="lj-list"></div>`
      :cur[0]==='secCreate'?'<div id="jt-create"></div>':cur[0]==='secBest'?'<div id="jt-best"></div>'
      :`<div id="jt-prop"></div><details class="jsec sub" data-sub="secLight" ${JP.secLight?'open':''} style="--sc:var(--gold)"><summary>${IB('bulb',1.7)}<span>Lumière</span></summary><div class="jsec-in"><div id="jt-light"></div></div></details>`}</div>`;
  if(cur) $('ljet').style.setProperty('--tc',cur[3]);
  box.querySelectorAll('.jtabs [data-sec]').forEach(b=>b.onclick=()=>{ const k=b.dataset.sec, was=JP[k]; SECS.forEach(x=>JP[x[0]]=false); JP[k]=!was; renderJetPanel(); });
  const FORMS=['secCreate','secBest','secProp'], readers={};
  if(JP.secCreate){ if(!JP.newMob) JP.newMob=mobBase(); readers.secCreate=mobForm($('jt-create'),JP.newMob,{look:true,onChange}); }
  if(MO1&&JP.secCreate&&$('jt-back')) $('jt-back').onclick=()=>{ JP.secCreate=false; JP.secBest=true; renderJetPanel(); };
  if(JP.secBest){ const host=$('jt-best');
    if(JP.cfg){ readers.secBest=mobForm(host,JP.cfg,{top:top(esc(JP.cfg.name||'MOB')),onChange}); $('jt-back').onclick=()=>{ JP.cfg=null; renderJetPanel(); }; }
    else { importBook(); host.innerHTML=`<div class="bsearch"><input class="line-in" id="lb-q" placeholder="Rechercher un MOB…" autocomplete="off"><button type="button" class="ib lb-new" id="lb-new" aria-label="Créer un MOB">${IB('plus',2)}</button></div><div class="blist" id="lb-list"></div>`;
      $('lb-new').onclick=()=>{ SECS.forEach(x=>JP[x[0]]=false); JP.secCreate=true; renderJetPanel(); };
      const draw=()=>{ const l=$('lb-list'); l.innerHTML=bestRows($('lb-q').value); bindBestList(l,m=>{ if(m){ JP.cfg=Object.assign(mobBase(),clone(m),{type:'mob',hp:m.hpMax}); delete JP.cfg.cat; renderJetPanel(); } else draw(); },true); };
      $('lb-q').oninput=draw; draw(); } }
  if(JP.secProp){ if(!JP.prop) JP.prop={type:'prop',name:'',ico:'box',img:null,note:''}; readers.secProp=propForm($('jt-prop'),JP.prop,{pid:'pp',onChange});
    if(JP.secLight){ if(!JP.light) JP.light={type:'light',name:'',ico:'bulb',img:null,r:200}; readers.secLight=propForm($('jt-light'),JP.light,{pid:'pl',onChange}); }
    box.querySelector('[data-sub="secLight"]').addEventListener('toggle',e=>{ if(JP.secLight===e.target.open) return; JP.secLight=e.target.open; renderJetPanel(); }); }
  { const jt=box.querySelector('.jtabs'); if(jt) box.style.setProperty('--jt',jt.offsetHeight+'px'); }
  const act=JP.secProp&&JP.secLight?'secLight':FORMS.find(k=>JP[k]&&readers[k]);
  jetRead=act?readers[act]:null;
  if(!JP.secBoard){ JP.drawB=null; jetStamp(stampWanted()); return; }
  const drawB=()=>{ const qq=normTxt($('lj-q').value), order=['player','npc','mob','prop','light'], GL={player:'Joueurs',npc:'PNJ',mob:'MOBs',prop:'Mobilier',light:'Lumières'};
    const L=S.tokens.filter(t=>(JP.kinds||['player','npc','mob']).includes(t.type)&&(!qq||normTxt(t.name||TYPES[t.type].label).includes(qq))).sort((a,b)=>(a.name||'').localeCompare(b.name||'','fr'));
    const row=t=>`<div class="jrow${t.hidden?' hid':''}" data-id="${t.id}" style="--c:${TYPES[t.type].col}" title="Centrer la vue sur ce jeton"><span class="bface">${faceHTML(t,'sm')}</span><b>${esc(t.name||TYPES[t.type].label)}</b><span class="jhp">${t.type==='player'||t.type==='mob'||t.type==='npc'?`❤️ ${t.hp}/${t.hpMax}`:''}</span>
      ${t.type!=='player'?`<button class="ib" type="button" data-hide title="${t.hidden?'Montrer aux joueurs':'Cacher aux joueurs'}">${IB(t.hidden?'eyeoff':'eye')}</button><button class="ib del" type="button" data-rm title="Retirer du plateau">${IB('bin')}</button>`:'<span></span><span></span>'}</div>`;
    $('lj-list').innerHTML=L.length?order.map(k=>{ const g=L.filter(t=>t.type===k); return g.length?bgrp('jb',k,GL[k],g.length,g.map(row).join(''),qq):''; }).join('')
      :`<p class="meta" style="text-align:left;padding:6px 2px">${S.tokens.length?'Aucun jeton ne correspond.':'Aucun jeton dans cette scène.'}</p>`;
    $('lj-list').querySelectorAll('.jrow').forEach(r=>{ const t=tok(r.dataset.id); if(!t) return;
      r.onclick=e=>{ const h=e.target.closest('[data-hide]'), d=e.target.closest('[data-rm]');
        if(h){ t.hidden=!t.hidden; tokenEl(t); renderTracker(); renderFoW(); markDirty(); sync(); drawB(); return; }
        if(d){ removeToken(t.id); drawB(); return; }
        centerOn(t.x,t.y); const el=document.querySelector(`.tk[data-id="${t.id}"]`); if(el){ el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); } }; }); };
  $('lj-q').oninput=drawB; drawB(); JP.drawB=drawB;
  jetStamp(stampWanted()); }
