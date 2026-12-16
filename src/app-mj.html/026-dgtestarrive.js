



/* ---------- volet du MJ ---------- */
/* ---------- sélection dans le volet : ce qui a des réglages s'y configure (porte, fenêtre, mur, décor, lumière, jeton) ---------- */



/* jeton (joueur, PNJ, mob) : sa fiche se range dans le volet tant que la construction est ouverte */



/* ---------- outils communs : type de scène, heure, taille de pinceau ---------- */
/* taille unique : pinceau du donjon (n × n cases) et gomme du brouillard (n m) */

/* scène 2D (vue du dessus, outils de dessin) ou 3D (donjon, vue à la première personne) */
   /* la 2D est retirée : toutes les scènes sont des donjons 3D */
/* ---------- DEX lock : chaque aventurier se déplace de DEX × 2 cases par tour ---------- */
function dexMax(t){ const P=t.owner&&typeof PL!=='undefined'?PL.get(t.owner):null, d=+((P&&P.sheet&&P.sheet.stats&&P.sheet.stats.DEX)??(t.stats&&t.stats.DEX)??0); return Math.max(1,d*2); }
/* zone de la phase : toutes les cases à DEX × 2 pas (ou moins) de la case de départ du tour ; on s'y promène librement */



/* ---------- combats lancés par un joueur : PA, attaque, bandeau FIGHT ---------- */

const paMax=t=>t.dxm!=null?Math.max(0,+t.dxm):Math.max(0,dexMax(t)-(t.paU||0));   /* PA du tour (DEX × 2) moins les attaques déjà portées */
function paLeft(t){ return t?paMax(t):0; }
const atkTarget=t=>!!t&&!t.hidden&&!t.inveh&&(((t.type==='mob'||t.type==='npc')&&ALIVE(t))||t.kind==='bomb');
const myTok=()=>S.tokens.find(t=>t.type==='player'&&!t.inveh&&((typeof ME!=='undefined'&&ME&&t.owner===ME)))||null;
const myTurn=()=>{ const me=myTok(), c=S.fight&&fightCur(); return !!(me&&c&&c.id===me.id); };
function atkAsk(id){ return false; if(!isPlayer||!S.atkOn) return false; const t=tok(id), me=myTok(); if(!atkTarget(t)||!me) return false;
  if(S.fight&&!myTurn()){ toast('Ce n\'est pas votre tour'); return true; }
  if(S.fight&&paLeft(me)<1){ toast('Plus de PA : cliquez sur Fini'); return true; }
  const contact=Math.hypot(t.x-me.x,t.y-me.y)/CELL<=1.6;
  let w=$('atksheet'); if(!w){ w=document.createElement('div'); w.id='atksheet'; document.body.appendChild(w); }
  w.innerHTML=`<span class="as-f">${faceHTML(t,'sm')}</span><b>${esc(t.name||(t.kind==='bomb'?'Baril':'Cible'))}</b><button type="button" class="as-go">${IB('sword',1.8)}Attaquer</button><button type="button" class="as-x" title="Fermer">${IB('x',2)}</button>`; w.hidden=false;
  w.querySelector('.as-go').onclick=()=>{ w.hidden=true; up({t:'atkpick',tid:t.id,name:t.name||'',contact:contact?1:0}); };
  w.querySelector('.as-x').onclick=()=>{ w.hidden=true; }; return true; }
/* tap en vue 2D (joueur) : la cible la plus proche du doigt */
function atkTapWorld(wx,wy){ if(!isPlayer||!S.atkOn) return false; const h=S.tokens.filter(t=>atkTarget(t)&&Math.hypot(t.x-wx,t.y-wy)<38*(t.s||1)+8).sort((a,b)=>Math.hypot(a.x-wx,a.y-wy)-Math.hypot(b.x-wx,b.y-wy))[0]; return h?atkAsk(h.id):false; }
/* PA restants et bouton Fini, pendant mon tour */
function atkHud(){ if(!isPlayer) return; let h=$('atkhud'); const on=!!(S.fight&&myTurn());
  if(!on){ if(h) h.hidden=true; return; } if(!h){ h=document.createElement('div'); h.id='atkhud'; document.body.appendChild(h); h.addEventListener('click',e=>{ if(e.target.closest('.ah-end')){ up({t:'endturn'}); h.hidden=true; toast('Tour terminé'); } }); }
  if(!h.dataset.k){ h.dataset.k='1'; h.innerHTML=`<button type="button" class="ah-end">Fini</button>`; } h.hidden=false; }   /* plus de décompte de PA : juste « Fini » */
/* bandeau : deux bandes noires se referment, FIGHT !!! en impact */
let FB_prev=null;
function fightWatch(){ const on=!!(S.fight&&S.fight.c); if(FB_prev===null){ FB_prev=on; return; } if(on&&!FB_prev&&!hubNow()) fightBanner(); FB_prev=on; atkHud(); }
function fightBanner(){ const o=document.createElement('div'); o.className='fightban'; o.innerHTML='<i class="fb-t"></i><i class="fb-b"></i><b>FIGHT !!!</b>'; document.body.appendChild(o); try{ navigator.vibrate&&navigator.vibrate([60,40,120]); }catch(e){} setTimeout(()=>o.remove(),2300); }




function sceneMode(){ if(!isPlayer&&S.scene>=0&&!dgOn()&&!S.combat) dgEnsure().on=true; hubPaint(); }
/* heure du jour : pilote le ciel 3D, la lumière et le brouillard de la carte 2D (remplace Jour / Nuit) */
const hhmm=h=>{ let m=Math.round(((h%24)+24)%24*60)%1440; return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); };
function setHour(h,fine){ S.hour=fine?((Math.round(h*60)/60)%24+24)%24:((Math.round(h*4)/4)%24+24)%24; { const e=document.getElementById('tb-hr'); if(e) e.textContent=hhmm(S.hour); } const was=S.light; S.light=dgDay(S.hour)>=.35;   if(was!==S.light){ fondHold=true; try{ renderBoard(); renderTracker(); } finally{ fondHold=false; } } markDirty(); syncLater(); }
function clockHTML(){ return `<div class="dgclock"><svg id="dg-clk" viewBox="0 0 120 120" aria-label="Heure du jour (glisser ou molette)"><defs><linearGradient id="dgclkg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0f5"/><stop offset=".5" stop-color="#f6c58c"/><stop offset="1" stop-color="#1a2244"/></linearGradient></defs>
      <circle cx="60" cy="60" r="54" fill="url(#dgclkg)" stroke="var(--rule)"/>${Array.from({length:24},(_,i)=>{ const a=i/24*2*Math.PI, r1=i%6?49:45; return `<line x1="${60-Math.sin(a)*r1}" y1="${60+Math.cos(a)*r1}" x2="${60-Math.sin(a)*53}" y2="${60+Math.cos(a)*53}" stroke="rgba(0,0,0,.35)" stroke-width="${i%6?1:2}"/>`; }).join('')}
      <circle cx="60" cy="60" r="30" fill="var(--paper)"/><g id="dg-clkh"></g><text id="dg-clkt" x="60" y="66" text-anchor="middle"></text></svg></div>`; }
function clockWire(){ const ck=$('dg-clk'); if(!ck) return; 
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


/* aventuriers vus par les autres : sprite en pied selon la race et le sexe (res/persos/<race>-<h|f>.png) */
/* véhicules vus en 3D : sprite par facteur (res/vehicules/facteur<n>.png) + pastille du nombre de passagers */


const PERSOS=['humain-h','humain-f','troll-h','troll-f','droide-h','droide-f','demon-h','demon-f','trifide-h','trifide-f','elfe-h','elfe-f'], PERSO_ALIAS={};
function persoKey(t){ if(t.type!=='player') return null; const r=PERSO_ALIAS[t.race]||t.race||'humain', k=r+'-'+(t.sexe==='f'?'f':'h'); return PERSOS.includes(k)?k:null; }


/* aventurier : à 0 PV il est à terre (couché), à −1 PV il devient un tas de chair ; MOB et PNJ meurent à 0 PV */




/* textures dessinées par le MJ : res/themes/<thème>/mur.png, sol.png, plafond.png, porte.png (sinon texture générée) */


/* vignette d'une texture (sol, mur ou plafond) pour la palette */

/* styles de portes et de fenêtres proposés au dessin ('' = selon le décor) */
/* seules les textures dessinées (images) sont proposées ; « blanc » (le construct) et la mer restent */
/* nom affiché d'une texture selon l'usage (un même thème peut être un sol et une façade) */
