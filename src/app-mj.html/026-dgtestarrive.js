

/* scène 2D (vue du dessus, outils de dessin) ou 3D (donjon, vue à la première personne) */
   /* la 2D est retirée : toutes les scènes sont des donjons 3D */
/* ---------- DEX lock : chaque aventurier se déplace de DEX × 2 cases par tour ---------- */


   /* PA du tour (DEX × 2) moins les attaques déjà portées */





/* tap en vue 2D (joueur) : la cible la plus proche du doigt */

/* PA restants et bouton Fini, pendant mon tour */
   /* plus de décompte de PA : juste « Fini » */
/* bandeau : deux bandes noires se referment, FIGHT !!! en impact */




function sceneMode(){ if(!isPlayer&&S.scene>=0&&!dgOn()&&!S.combat) dgEnsure().on=true; hubPaint(); }
/* heure du jour : pilote le ciel 3D, la lumière et le brouillard de la carte 2D (remplace Jour / Nuit) */
const hhmm=h=>{ let m=Math.round(((h%24)+24)%24*60)%1440; return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); };
function setHour(h,fine){ S.hour=fine?((Math.round(h*60)/60)%24+24)%24:((Math.round(h*4)/4)%24+24)%24; { const e=document.getElementById('tb-hr'); if(e) e.textContent=hhmm(S.hour); } const was=S.light; S.light=dgDay(S.hour)>=.35; dgClockPaint(); if(was!==S.light){ fondHold=true; try{ renderBoard(); renderTracker(); } finally{ fondHold=false; } } markDirty(); syncLater(); }
function clockHTML(){ return `<div class="dgclock"><svg id="dg-clk" viewBox="0 0 120 120" aria-label="Heure du jour (glisser ou molette)"><defs><linearGradient id="dgclkg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0f5"/><stop offset=".5" stop-color="#f6c58c"/><stop offset="1" stop-color="#1a2244"/></linearGradient></defs>
      <circle cx="60" cy="60" r="54" fill="url(#dgclkg)" stroke="var(--rule)"/>${Array.from({length:24},(_,i)=>{ const a=i/24*2*Math.PI, r1=i%6?49:45; return `<line x1="${60-Math.sin(a)*r1}" y1="${60+Math.cos(a)*r1}" x2="${60-Math.sin(a)*53}" y2="${60+Math.cos(a)*53}" stroke="rgba(0,0,0,.35)" stroke-width="${i%6?1:2}"/>`; }).join('')}
      <circle cx="60" cy="60" r="30" fill="var(--paper)"/><g id="dg-clkh"></g><text id="dg-clkt" x="60" y="66" text-anchor="middle"></text></svg></div>`; }
function dgClockPaint(){ const g=$('dg-clkh'), t=$('dg-clkt'); if(!g) return; const h=dgHour(), a=h/24*2*Math.PI, day=dgDay(h), px=60-Math.sin(a)*42, py=60+Math.cos(a)*42;
  g.innerHTML=`<line x1="${60-Math.sin(a)*31}" y1="${60+Math.cos(a)*31}" x2="${px}" y2="${py}" stroke="var(--ink)" stroke-width="2"/>`+(day>.35?`<circle cx="${px}" cy="${py}" r="8" fill="#ffd34d" stroke="#e39b1d" stroke-width="2"/>`:`<circle cx="${px}" cy="${py}" r="7.5" fill="#ecebdc" stroke="#8b8fa8" stroke-width="1.5"/><circle cx="${px+3.5}" cy="${py-2}" r="6" fill="#1a2244"/>`);
  t.textContent=hhmm(h); }
function clockWire(){ const ck=$('dg-clk'); if(!ck) return; dgClockPaint();
  const at=e=>{ const r=ck.getBoundingClientRect(), dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2); let a=Math.atan2(-dx,dy); if(a<0) a+=2*Math.PI; setHour(a/(2*Math.PI)*24); };
  ck.onpointerdown=e=>{ e.preventDefault(); ck.setPointerCapture(e.pointerId); at(e); ck.onpointermove=at; };
  ck.onpointerup=ck.onpointercancel=()=>{ ck.onpointermove=null; };
  ck.addEventListener('wheel',e=>{ e.preventDefault(); setHour(dgHour()+(e.deltaY>0?.25:-.25)); },{passive:false}); }

/* ---------- vue à la première personne ---------- */
   /* hauteur de la base du pouce dans l'image des mains (0 = haut) : le bord de la table s'y aligne sur PC */
const DGSPR={"coffre": "res/sprites/coffre.png", "caisse": "res/sprites/caisse.png", "tech": "res/sprites/tech.png", "jarre": "res/sprites/jarre.png", "viande": "res/sprites/viande.png", "epave": "res/sprites/epave.png", "commerce": "res/sprites/commerce.png", "baril": "res/sprites/baril.png"};
const HAND_WRIST={troll:.5};   /* hauteur de la base du pouce dans l'image des mains (0 = haut) : le bord de la table s'y aligne sur PC */
const HANDS={"humain": "res/mains/humain.webp", "troll": "res/mains/troll.webp", "demon": "res/mains/demon.webp", "trifide": "res/mains/trifide.webp", "droide": "res/mains/droide.webp"};HANDS.elfe=HANDS.humain;
/* contenants (choisis par le MJ) et dépouille : images vues en 3D */

const CONT={coffre:'Coffre',caisse:'Caisse',tech:'Caisse tech',jarre:'Jarre',viande:'Tas de chair',epave:'Épave'};




