const DGP={};
function dgInfo(v){ if(!v) return null; if(v===1||v===true) v=(S.dg&&S.dg.th)||'pierre'; let o=DGP[v]; if(o) return o; const a=String(v).split('|'); const th=DG_TH[a[0]]?a[0]:'pierre'; return DGP[v]={th,sky:a.includes('s'),iw:a.includes('i'),wat:!!DG_TH[th].water}; }
const dgH=()=>0;   /* relief abandonné : sol plat */
let FRC=null;   /* cache d'une image 3D : chaque case n'est lue qu'une fois par image */
const dgAt=(i,j)=>{ if(FRC){ const k=(i+4096)*8192+j+4096; let v=FRC.at.get(k); if(v===undefined){ v=S.dg&&S.dg.c?dgInfo(S.dg.c[i+','+j]):null; FRC.at.set(k,v); } return v; } return S.dg&&S.dg.c?dgInfo(S.dg.c[i+','+j]):null; };
const dgBrushTh=()=>DG.th||(S.dg&&S.dg.th)||'pierre';
const dgStyle=()=>dgBrushTh()+(DG.sky?'|s':'')+(DG.iw?'|i':'');
const dgOn=()=>!!(S.dg&&S.dg.on);
const dgK=(i,j)=>i+','+j;
/* MUR : blocs posés sur une case (texture + hauteur) ; {no:1} = pas de mur (bord invisible) */
/* supports (bar, table) : de vrais volumes bas sur lesquels on pose des objets ; ils bloquent le passage comme un bloc */
const SUP={bois:'Bois',cyber:'Cyber',jungle:'Jungle',gothique:'Gothique',saloon:'Saloon'}, SUPH={bar:.5,table:.42}, SUPB=new WeakMap();
const dgSup=(i,j)=>S.dg&&S.dg.sup?S.dg.sup[i+','+j]||null:null;
const dgSupH=(i,j)=>{ const o=dgSup(i,j); return o?SUPH[o.k]||.5:0; };
const dgWB=(i,j)=>{ const w=S.dg&&S.dg.w&&S.dg.w[i+','+j]; if(w&&!w.no) return w; const o=dgSup(i,j); if(!o) return null; let b=SUPB.get(o); if(!b){ const f=dgAt(i,j); b={t:(f&&f.th)||(S.dg&&S.dg.th)||'pierre',h:SUPH[o.k]||.5,sup:o}; SUPB.set(o,b); } return b; };
/* MUR tracé sur l'arête entre deux cases : {t:texture,h:hauteur} ; sans mur tracé, le bord est invisible (on voit au loin sans pouvoir y aller) */
const dgEWk=k=>S.dg&&S.dg.ew?S.dg.ew[k]:null;
const dgEW=(i,j,ni,nj)=>dgEWk(dgEK(i,j,ni,nj));
const dgWNo=(i,j)=>{ const w=S.dg&&S.dg.w&&S.dg.w[i+','+j]; return !!(w&&w.no); };
const dgOpen=(i,j)=>!!(S.dg&&S.dg.c&&S.dg.c[dgK(i,j)])&&!dgWB(i,j);
/* CIEL : plafond d'une case (texture + hauteur), {no:1} = ciel ouvert ; sinon le style de la case décide */
/* dehors : pas de plafond, ou un plafond de feuillage (jungle, prairie) */
function dgOpenSky(i,j){ const c=dgCeil(i,j); return !c||c.t==='jungle'||c.t==='prairie'; }
function dgCeil(i,j){ if(FRC){ const k=(i+4096)*8192+j+4096; let v=FRC.cl.get(k); if(v===undefined){ const o=S.dg&&S.dg.cl&&S.dg.cl[i+','+j]; v=o&&!o.no?o:null; FRC.cl.set(k,v); } return v; } const o=S.dg&&S.dg.cl&&S.dg.cl[i+','+j]; return o&&!o.no?o:null; }   /* pas de plafond sans plafond posé */
/* hauteur des murs de part et d'autre d'une porte (le linteau monte jusque-là ; la porte reste 1 × 1) */
function dgFlank(i,j,ni,nj){ const k=dgEK(i,j,ni,nj).split(','), a=+k[0], b=+k[1], L=k[2]==='v'?[k.join(','),`${a},${b-1},v`,`${a},${b+1},v`]:[k.join(','),`${a-1},${b},h`,`${a+1},${b},h`]; let h=0, t=null;
  const sa=i<ni||j<nj; L.forEach(e=>{ const w=dgEWk(e); if(w&&(+w.h||1)>h){ h=+w.h||1; t=(sa?w.ta:w.tb)||w.t; } }); return {h,t}; }   /* la face peinte du côté d'où l'on regarde */
const dgCell=(wx,wy)=>[Math.floor(wx/CELL),Math.floor(wy/CELL)];
const dgTheme=()=>DG_TH[(S.dg&&S.dg.th)||'pierre']||DG_TH.pierre;
/* portes : posées sur l'arête entre deux cases ; clé « i,j,h » (bord haut de la case) ou « i,j,v » (bord gauche) */
const EKS=new Map();   /* clés d'arête mémorisées : pas de nouvelle chaîne à chaque pas du rendu */
const dgEK=(i,j,ni,nj)=>{ const h=ni===i, a=h?i:Math.max(i,ni), b=h?Math.max(j,nj):j, n=((a+4096)*8192+(b+4096))*2+(h?0:1); let k=EKS.get(n); if(k===undefined){ if(EKS.size>300000) EKS.clear(); k=h?`${a},${b},h`:`${a},${b},v`; EKS.set(n,k); } return k; };
const dgDoor=(i,j,ni,nj)=>S.dg&&S.dg.d?S.dg.d[dgEK(i,j,ni,nj)]:null;
const dgHid=o=>!!o&&(o.w||(o.s&&!o.f));                    /* porte cachée pas encore trouvée : un mur comme les autres */
const dgNormDoor=o=>{ if(o&&o.tp){ o.tpTo=o.to||''; delete o.tp; delete o.to; } return o; };   /* ancienne « porte TP » : devient une porte qui téléporte */
const dgShut=o=>!!o&&(o.w||!o.open);
/* passage déclenché en allant de (pi,pj) à (i,j) : porte TP franchie, sinon le passage posé sur la case d'arrivée */
function dgPassAt(pi,pj,i,j){ if(pi!=null&&Math.abs(pi-i)+Math.abs(pj-j)===1){ const d=dgNormDoor(S.dg&&S.dg.d&&S.dg.d[dgEK(pi,pj,i,j)]); if(d&&d.tpTo) return {k:'tp',to:d.tpTo,code:'',door:1}; }   /* porte réglée en téléportation : la franchir emmène ailleurs */ return dgMk(i,j); }
/* ---------- végétation : sprites croisés en X (deux plans à 45°, façon N64), un par case ---------- */
const VEG_BIO={foret:'Forêt',marais:'Marais',alien:'Alien',desert:'Désert',glace:'Glace',plage:'Plage'}, VEG_K={arbre:'Arbre',buisson:'Buisson',herbe:'Herbes'};
const VEG_H={arbre:2.6,buisson:.95,herbe:.6};
const vegAt=(i,j)=>S.dg&&S.dg.veg?S.dg.veg[i+','+j]:null;
const vegBlocks=(i,j)=>{ const v=vegAt(i,j); return !!v&&v.endsWith('-arbre'); };
const VEGIM={};
function vegImg(k){ let o=VEGIM[k]; if(!o){ o=VEGIM[k]={im:new Image(),px:null}; o.im.onload=()=>{ const c=document.createElement('canvas'); c.width=o.im.naturalWidth; c.height=o.im.naturalHeight; const x=c.getContext('2d'); x.drawImage(o.im,0,0); o.px=new Uint32Array(x.getImageData(0,0,c.width,c.height).data.buffer.slice(0)); o.w=c.width; o.h=c.height; drawDgLater(); fpsLater(); }; o.im.src='res/vege/'+k+'.png'; } return o; }
function vegClick(wx,wy){ const [i,j]=dgCell(wx,wy); if(!dgOpen(i,j)){ toast('La végétation se pose sur une case creusée',true); return; } const D=dgEnsure(); D.veg=D.veg||{}; const k=dgK(i,j);
  if(D.veg[k]===DG.vk) delete D.veg[k]; else D.veg[k]=DG.vk; drawDgLater(); fpsLater(); markDirty(); sync(); }
/* ---------- sources de lumière : candélabres posés par case ; ils éclairent le décor autour d'eux (couleur, portée) ---------- */
const LUM={cyber:{l:'Borne néon',h:3.41,R:4.5,c:[.55,.65,1],I:.95},lanterne:{l:'Réverbère',h:3.11,R:4,c:[1,.78,.45],I:.9},candelabre:{l:'Candélabre',h:3.14,R:4,c:[1,.72,.38],I:.9,fl:1},
  bricole:{l:'Lampe bricolée',h:3.15,R:3.5,c:[1,.92,.65],I:.8},brasero:{l:'Brasero',h:2.83,R:5,c:[1,.55,.2],I:1.1,fl:1},moderne:{l:'Lampadaire',h:2.95,R:6,c:[.92,.96,1],I:.85},
  /* lampes à poser (petits objets : aussi sur un bar ou une table) */
  tcyber:{l:'Lampe cyber',h:.8,R:2.6,c:[1,.62,.4],I:.7,p:1},tjungle:{l:'Lampe sous globe',h:.75,R:2.6,c:[1,.86,.5],I:.7,p:1},tgothique:{l:'Lanterne gothique',h:.95,R:2.4,c:[1,.32,.25],I:.65,fl:1,p:1},tabatjour:{l:'Lampe abat-jour',h:.8,R:2.8,c:[1,.88,.66],I:.7,p:1},tdoree:{l:'Lampe dorée',h:.85,R:2.8,c:[1,.85,.6],I:.7,p:1}};
/* objets de décor posés par case (poubelles…) : sprite 3D, on ne les traverse pas */
const OBJ={poubelle:{l:'Poubelle',h:.62},benne:{l:'Benne',h:.78},conteneur:{l:'Conteneur',h:.74},
  /* petite déco (bar, table…) */
  biere:{l:'Bouteille de bière',h:.4},chope:{l:'Chope',h:.3},bouteille:{l:"Bouteille d'eau",h:.4},verre:{l:"Verre d'eau",h:.22},flasque:{l:'Flasque néon',h:.42},verrecyber:{l:'Verre néon',h:.22},
  cruche:{l:'Cruche',h:.42},gobelet:{l:'Gobelet',h:.24},vin:{l:'Bouteille de vin',h:.46},calice:{l:'Calice',h:.3},gourde:{l:'Gourde',h:.4},canette:{l:'Canette',h:.22},
  vase_pastel:{l:'Vase fleuri',h:.55},vase_tulipe:{l:'Soliflore',h:.55},vase_cyber:{l:'Fleur néon',h:.57},vase_tournesol:{l:'Tournesol en pot',h:.56},vase_rose:{l:'Rose noire',h:.55},vase_fane:{l:'Fleur fanée',h:.55}};
/* taille des objets : les gros se posent au sol ; les petits (caisse enregistreuse…) aussi sur un bar ou une table */
const OBJ_SZ={commerce:'p',baril:'g',biere:'p',chope:'p',bouteille:'p',verre:'p',flasque:'p',verrecyber:'p',cruche:'p',gobelet:'p',vin:'p',calice:'p',gourde:'p',canette:'p',vase_pastel:'p',vase_tulipe:'p',vase_cyber:'p',vase_tournesol:'p',vase_rose:'p',vase_fane:'p'}, objSz=k=>OBJ_SZ[k]||'g', SZ_L={p:'Petit objet',g:'Gros objet'};
const obAt=(i,j)=>S.dg&&S.dg.ob?S.dg.ob[i+','+j]:null;
const OBIM={};
function obImg(k){ let o=OBIM[k]; if(!o){ o=OBIM[k]={im:new Image(),cv:null}; o.im.onload=()=>{ const c=document.createElement('canvas'); c.width=o.im.naturalWidth; c.height=o.im.naturalHeight; c.getContext('2d').drawImage(o.im,0,0); c._k='ob_'+k; c._hf=(OBJ[k]||{h:.6}).h; o.cv=c; drawDgLater(); fpsLater(); }; o.im.src='res/sprites/'+k+'.png'; } return o; }
function obClick(wx,wy){ const [i,j]=dgCell(wx,wy); if(dgSup(i,j)&&objSz(DG.ok)!=='p'){ toast('Seuls les petits objets se posent sur un bar ou une table',true); return; } if(!dgOpen(i,j)&&!dgSup(i,j)){ toast('Un objet se pose sur une case de sol',true); return; } const D=dgEnsure(); D.ob=D.ob||{}; const k=dgK(i,j);
  if(D.ob[k]===DG.ok) delete D.ob[k]; else D.ob[k]=DG.ok; drawDgLater(); fpsLater(); markDirty(); sync(); }
/* luminaire posé : type seul (texte) ou réglé {k, c (couleur #rrggbb), p (puissance), st : on / off / broken} */
const lumK=v=>typeof v==='string'?v:v&&v.k;
function lumProps(v,now){ const k=lumK(v), d=LUM[k]; if(!d) return null; const o=typeof v==='object'&&v?v:{}, st=o.st||'on', p=o.p!=null?Math.max(.1,+o.p):1;
  const c=o.c&&/^#[0-9a-f]{6}$/i.test(o.c)?[parseInt(o.c.slice(1,3),16)/255,parseInt(o.c.slice(3,5),16)/255,parseInt(o.c.slice(5,7),16)/255]:d.c;
  let I=st==='off'?0:d.I*Math.min(2,p);
  if(st==='broken'&&now!=null){ const t=now*1.7+k.length, b=Math.sin(t*9.1)*Math.sin(t*3.7+1.3)+Math.sin(t*23)*.4; I*=b>.55?0:b>.2?.35:1; }   /* cassé : grésille et s'éteint par à-coups */
  return {k,d,c,p,st,I,R:d.R*Math.sqrt(Math.min(2.5,p))}; }
const lumAt=(i,j)=>S.dg&&S.dg.lum?S.dg.lum[i+','+j]:null;
const LUMIM={};
/* lumières à flamme : la flamme du dessin est retirée, puis rejouée en effet animé quand la lumière est allumée (elle naît et s'éteint en douceur) */
const LUMF={}, LUMT={}, LUMC={};
function lumElec(k,o){ const W=o.cv.width, H=o.cv.height, D=o.cv.getContext('2d').getImageData(0,0,W,H), d=D.data, base=new ImageData(new Uint8ClampedArray(d),W,H), b=base.data, em=new ImageData(W,H), e=em.data; let n=0;
  for(let i=0;i<W*H;i++){ const r=d[i*4], g=d[i*4+1], bl=d[i*4+2], a=d[i*4+3], mx=Math.max(r,g,bl), mn=Math.min(r,g,bl); if(a<100||!((mx>=175&&!(mx-mn<25&&mx<230))||(mx>=130&&mx-mn>=55&&r>=bl))) continue;   /* verre, néon, abat-jour éclairé */
    n++; e[i*4]=r; e[i*4+1]=g; e[i*4+2]=bl; e[i*4+3]=a; const f=.28; b[i*4]=r*f; b[i*4+1]=g*f; b[i*4+2]=bl*f*1.1; }
  if(!n) return null; const mk=I=>{ const c=document.createElement('canvas'); c.width=W; c.height=H; c.getContext('2d').putImageData(I,0,0); return c; };
  return {el:1,W,H,base:mk(base),em:mk(em),neon:/cyber|moderne/.test(k)}; }
function lumFire(k){ if(LUMF[k]!==undefined) return LUMF[k]; const o=lumImg(k); if(!o.cv) return null; if(!(LUM[k]||{}).fl) return LUMF[k]=lumElec(k,o);
  const W=o.cv.width, H=o.cv.height, D=o.cv.getContext('2d').getImageData(0,0,W,H), d=D.data, fl=new Uint8Array(W*H);
  for(let i=0;i<W*H;i++){ const r=d[i*4], g=d[i*4+1], b=d[i*4+2], a=d[i*4+3]; if(a>100&&((r>190&&r>=g&&g>70&&b<150&&r-b>90)||(r>225&&g>170&&r-b>45&&b<200))) fl[i]=1; }   /* flamme : oranges, jaunes, cœur blanc-jaune */
  for(let it=0;it<3;it++){ const add=[]; for(let i=0;i<W*H;i++){ if(fl[i]) continue; const r=d[i*4], g=d[i*4+1], b=d[i*4+2], a=d[i*4+3]; if(a<60||!(r>110&&r>g*1.15&&b<110&&r-b>60)) continue;   /* bords de flamme plus sombres (rouges, oranges) */
    const x=i%W; if((x>0&&fl[i-1])||(x<W-1&&fl[i+1])||(i>=W&&fl[i-W])||(i+W<W*H&&fl[i+W])) add.push(i); } add.forEach(i=>fl[i]=1); if(!add.length) break; }
  const comp=new Int32Array(W*H).fill(-1), C=[]; for(let i=0;i<W*H;i++){ if(!fl[i]||comp[i]>=0) continue; const id=C.length, st=[i]; let y0=H, y1=0; comp[i]=id; const px=[];
    while(st.length){ const p=st.pop(), x=p%W, y=(p/W)|0; px.push(p); if(y<y0) y0=y; if(y>y1) y1=y; for(const q of [p-1,p+1,p-W,p+W]){ if(q<0||q>=W*H||comp[q]>=0||!fl[q]||Math.abs((q%W)-x)>1) continue; comp[q]=id; st.push(q); } }
    C.push({y0,y1,px}); }
  const base=new ImageData(new Uint8ClampedArray(d),W,H), b=base.data, P=[];
  C.forEach(c=>c.px.forEach(p=>{ const x=p%W, y=(p/W)|0; let inside=false; for(let yy=y-1;yy>=Math.max(0,y-40);yy--){ const q=yy*W+x; if(!fl[q]&&d[q*4+3]>100){ inside=true; break; } }   /* flamme sous un toit (lanterne) : le verre devient sombre ; à l'air libre : rien */
    if(inside){ b[p*4]=28; b[p*4+1]=22; b[p*4+2]=20; } else b[p*4+3]=0; P.push([x,y,(c.y1-y)/Math.max(1,c.y1-c.y0+1),d[p*4],d[p*4+1],d[p*4+2]]); }));
  const tips=P.filter(([x,y])=>!fl[(y-1)*W+x]); const bc=document.createElement('canvas'); bc.width=W; bc.height=H; bc.getContext('2d').putImageData(base,0,0);
  return LUMF[k]={W,H,base:bc,P,tips:tips.length?tips:P}; }
function lumFrame(id,k,st,now,still){ const o=lumImg(k), F=lumFire(k); if(!F) return o.cv; const on=st==='on', T=LUMT[id]||(LUMT[id]={on,t:-1e9});
  if(T.on!==on){ T.on=on; T.t=now; } const g=still?(on?1:0):on?Math.min(1,(now-T.t)/550):Math.max(0,1-(now-T.t)/380), live=on||g>0, key=still?(on?'still':'off'):live?Math.floor(now/70)+':'+g.toFixed(2):'off'; if(still) now=0;   /* plan 2D : image fixe, pas de redessin en continu */
  let c=LUMC[id]; if(!c){ c=LUMC[id]=document.createElement('canvas'); c.width=F.W; c.height=F.H; } c._k='lum_'+k; c._hf=LUM[k].h;
  if(F.el){ const dt=now-T.t; let a=g; if(on&&F.neon&&dt<700) a=(dt<90||(dt>170&&dt<240)||(dt>330&&dt<380))?.15:g;   /* néon : il hésite avant de s'allumer */
    c._live=(on?g<1:g>0)||(on&&F.neon&&dt<700); const k2='e'+a.toFixed(2); if(c._key===k2) return c; c._key=k2; c._px=null; const x=c.getContext('2d'); x.clearRect(0,0,F.W,F.H); x.drawImage(F.base,0,0); if(a>0){ x.globalAlpha=a; x.drawImage(F.em,0,0); x.globalAlpha=1; } return c; }
  c._live=on||g>0; if(c._key===key) return c; c._key=key; c._px=null;
  const x=c.getContext('2d'); x.clearRect(0,0,F.W,F.H); x.drawImage(F.base,0,0); if(!live) return c;
  const sd=(id.length*131+id.charCodeAt(id.length-1)*17)%100, t=now/1000, I=x.getImageData(0,0,F.W,F.H), d=I.data;
  F.P.forEach(([px,py,rel,r,gg,b])=>{ if(rel>g*1.05) return; const sw=Math.round(Math.sin(t*9+py*.45+sd)*rel*2.2+Math.sin(t*14.7+sd)*rel), nx=px+sw, ny=py+Math.round((1-g)*3); if(nx<0||nx>=F.W||ny<0||ny>=F.H) return;
    const fk=.86+.18*Math.sin(t*11+py*.7+sd*2)+.08*Math.sin(t*23+px), q=(ny*F.W+nx)*4; d[q]=Math.min(255,r*fk+8); d[q+1]=Math.min(255,gg*fk*(1-rel*.15)); d[q+2]=Math.min(255,b*fk); d[q+3]=255; });
  x.putImageData(I,0,0);
  if(g>.5) for(let s2=0;s2<5;s2++){ const ph=((t*.9+s2/5+sd/100)%1), tp=F.tips[(s2*37+Math.floor(t*.9+s2/5+sd/100)*11)%F.tips.length], sx=Math.round(tp[0]+Math.sin(t*5+s2)*2), sy=Math.round(tp[1]-2-ph*22);   /* étincelles */
    if(sy<0) continue; x.fillStyle=`rgba(255,${170+Math.round(60*(1-ph))},70,${(1-ph)*g})`; x.fillRect(sx,sy,1+(s2&1),1+(s2&1)); }
  return c; }
function lumImg(k){ let o=LUMIM[k]; if(!o){ o=LUMIM[k]={im:new Image(),cv:null}; o.im.onload=()=>{ const c=document.createElement('canvas'); c.width=o.im.naturalWidth; c.height=o.im.naturalHeight; c.getContext('2d').drawImage(o.im,0,0); c._k='lum_'+k; c._hf=LUM[k].h; o.cv=c; drawDgLater(); fpsLater(); }; o.im.src='res/lum/'+k+'.png'; } return o; }
function lumEdit(k){ const D=S.dg; if(!D||!D.lum||!D.lum[k]) return; let v=D.lum[k]; if(typeof v==='string') v=D.lum[k]={k:v}; const P=lumProps(v), hex=c=>'#'+c.map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('');
  const SW=[['Chaude','#ffb860'],['Bougie','#ff8a3a'],['Blanche','#fff4e0'],['Froide','#a8c8ff'],['Néon bleu','#4aa8ff'],['Vert','#5dff8a'],['Rouge','#ff4040'],['Violet','#b46bff']];
  const done=()=>{ FPS.sprites.clear(); drawDgLater(); fpsLater(); markDirty(); syncLater(); };
  openDialog(`<h3>${esc(P.d.l)}</h3>
    <span class="cap">État</span><div class="wxrow dpseg">${[['on','Allumée'],['off','Éteinte'],['broken','Cassée']].map(([s2,l])=>`<button type="button" class="wxb${P.st===s2?' on':''}" data-lst="${s2}"><span>${l}</span></button>`).join('')}</div>
    <span class="cap" style="margin-top:10px;display:block">Spectre</span><div class="lumsw">${SW.map(([l,c])=>`<button type="button" title="${l}" data-lc="${c}" style="background:${c}"${hex(P.c)===c?' class="on"':''}></button>`).join('')}<input type="color" id="lum-c" value="${hex(P.c)}" title="Couleur libre"></div>
    <div class="crange" style="margin-top:10px"><span class="cap">Puissance</span><input type="range" min="0.2" max="2" step="0.1" value="${P.p}" id="lum-p"><b id="lum-pv">${Math.round(P.p*100)} %</b></div>
    <div class="actions"><button class="btn danger" type="button" id="lum-del">${IB('bin')}Supprimer</button><span style="flex:1"></span><button class="btn" type="button" data-close>OK</button></div>`);
  if(!document.getElementById('lumsw-css')){ const st=document.createElement('style'); st.id='lumsw-css'; st.textContent='.lumsw{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.lumsw button{width:28px;height:28px;border-radius:50%;border:2px solid var(--rule);cursor:pointer}.lumsw button.on{border-color:var(--ink);box-shadow:0 0 0 2px var(--paper) inset}.lumsw input{width:34px;height:30px;border:0;background:none;padding:0;cursor:pointer}'; document.head.appendChild(st); }
  document.querySelectorAll('[data-lst]').forEach(b=>b.onclick=()=>{ v.st=b.dataset.lst; document.querySelectorAll('[data-lst]').forEach(x=>x.classList.toggle('on',x===b)); done(); });
  document.querySelectorAll('[data-lc]').forEach(b=>b.onclick=()=>{ v.c=b.dataset.lc; $('lum-c').value=v.c; document.querySelectorAll('[data-lc]').forEach(x=>x.classList.toggle('on',x===b)); done(); });
  $('lum-c').oninput=e=>{ v.c=e.target.value; document.querySelectorAll('[data-lc]').forEach(x=>x.classList.remove('on')); done(); };
  $('lum-p').oninput=e=>{ v.p=+e.target.value; $('lum-pv').textContent=Math.round(v.p*100)+' %'; done(); };
  $('lum-del').onclick=()=>{ delete D.lum[k]; dlg.close(); done(); }; }
function lumClick(wx,wy){ const [i,j]=dgCell(wx,wy); if(dgSup(i,j)&&!(LUM[DG.lk]||{}).p){ toast('Seuls les petits objets se posent sur un bar ou une table',true); return; } if(!dgOpen(i,j)&&!dgSup(i,j)){ toast('Une lumière se pose sur une case creusée',true); return; } const D=dgEnsure(); D.lum=D.lum||{}; const k=dgK(i,j);
  if(lumK(D.lum[k])===DG.lk) delete D.lum[k]; else D.lum[k]=DG.lk; drawDgLater(); fpsLater(); markDirty(); sync(); }
const dgPass=(i,j,ni,nj)=>dgOpen(ni,nj)&&!(dgEW(i,j,ni,nj)&&!dgDoor(i,j,ni,nj))&&!dgShut(dgDoor(i,j,ni,nj))&&!vegBlocks(ni,nj)&&!obAt(ni,nj)&&!(dgAt(ni,nj)||{}).wat;
function dgEdgeAt(wx,wy){ const fx=wx/CELL, fy=wy/CELL, dh=Math.abs(fy-Math.round(fy)), dv=Math.abs(fx-Math.round(fx));
  if(dh<dv){ const i=Math.floor(fx), j=Math.round(fy); return {k:`${i},${j},h`,a:[i,j-1],b:[i,j]}; }
  const i=Math.round(fx), j=Math.floor(fy); return {k:`${i},${j},v`,a:[i-1,j],b:[i,j]}; }
const dgEdgeSeg=k=>{ const [i,j,o]=k.split(','), X=+i*CELL, Y=+j*CELL; return o==='h'?[X,Y,X+CELL,Y]:[X,Y,X,Y+CELL]; };
function dgPub(){ if(!S.dg) return null; const d={}; for(const k in (S.dg.d||{})){ const o=S.dg.d[k]; dgNormDoor(o); d[k]=dgHid(o)?{w:1}:{open:!!o.open,lk:o.lk?1:0,gr:o.gr?1:0,tpTo:o.tpTo||''}; } return {maq:S.dg.maq||null,on:!!S.dg.on,hub:!!S.dg.hub,tbl:S.dg.tbl||null,solk:S.dg.solk||null,tbb:S.dg.tbb||null,sl:S.dg.sl||null,th:S.dg.th,c:S.dg.c,m:S.dg.m||null,veg:S.dg.veg||null,lum:S.dg.lum||null,ob:S.dg.ob||null,w:S.dg.w||null,sup:S.dg.sup||null,sw:S.dg.sw||null,pic:S.dg.pic||null,scr:S.dg.scr||null,ew:S.dg.ew||null,v2:!!S.dg.v2,cl:S.dg.cl||null,d}; }
function dgDoorClick(wx,wy){ const e=dgEdgeAt(wx,wy); if(!dgOpen(...e.a)&&!dgOpen(...e.b)){ toast('Une porte se place au bord d\'une case de sol',true); return; }   /* contre un mur, même sans rien derrière : elle ne s'ouvrira pas */
  const D=dgEnsure(); D.d=D.d||{}; const o=D.d[e.k];
  if(DG.tool==='door'){ if(!o){ D.d[e.k]={open:false}; dgDoorSet(D.d[e.k],DG.ds||dgDefDoor()); } else { dgDoorEdit(e.k); return; } }
  else { if(!o) D.d[e.k]={s:1,open:false}; else if(!o.s){ o.s=1; o.f=0; o.open=false; } else if(!o.f){ o.f=1; toast('Porte cachée découverte'); } else delete D.d[e.k]; }
  drawDgLater(); fpsLater(); markDirty(); sync(); }
function dgHover(wx,wy){ DG.hw=[wx,wy]; if(DG.poly) drawDgLater(); if(['door','secret','tpdoor','wall','unwall','win','iwall'].includes(DG.tool)){ const e=dgEdgeAt(wx,wy); if(DG.hover!==e.k){ DG.hover=e.k; drawDgLater(); } return; }
  const c=dgCell(wx,wy); if(!Array.isArray(DG.hover)||DG.hover[0]!==c[0]||DG.hover[1]!==c[1]){ DG.hover=c; drawDgLater(); } }
/* réglages d'une porte : ouverte / fermée, verrouillée ou non */
function dgDoorEdit(k){ const o=S.dg&&S.dg.d&&S.dg.d[k]; if(!o) return; DG.glowE=k; DG.glow=null; drawDgLater();
  dgNormDoor(o); if(!o.code){ o.code=dgNewCode(); markDirty(); } const st=o.lk?'lk':o.open?'open':'shut';
  const opt=(v,ico,l)=>`<button type="button" class="wxb${st===v?' on':''}" data-dp="${v}">${ico}<span>${l}</span></button>`;
  openDialog(`<div class="dphead"><h3>Porte</h3><button class="ib" type="button" id="dp-del" title="Supprimer la porte">${IB('bin')}</button></div>
    <div class="wxrow dpseg">${opt('open',dgI('iwall',1.7),'Ouverte')}${opt('shut',dgI('door',1.7),'Fermée')}${opt('lk','<i class="dplk">🔒</i>','Verrouillée')}</div>
    ${o.s?`<div class="wxrow dpseg" style="margin-top:8px"><button type="button" class="wxb${!o.f?' on':''}" data-dsf="0"><span>Cachée</span></button><button type="button" class="wxb${o.f?' on':''}" data-dsf="1"><span>Découverte</span></button></div>`:''}
    <span class="cap" style="display:block;margin-top:10px">Style</span>${dgDoorPick(dgDoorCur(o),'dst')}
    <div class="field" style="margin-top:12px"><label class="cap" for="dp-code">Nom de la porte (pour y arriver par TP)</label><input class="line-in" id="dp-code" value="${esc(o.code)}" maxlength="12" autocomplete="off"></div>
    <span class="cap" style="display:block;margin-top:12px">En la franchissant</span>
    <div class="wxrow dpseg"><button type="button" class="wxb${o.tpTo==null?' on':''}" data-dtp="0"><span>On passe</span></button><button type="button" class="wxb${o.tpTo!=null?' on':''}" data-dtp="1"><span>Téléportation</span></button></div>
    ${o.tpTo!=null?`<div class="field" style="margin-top:8px"><label class="cap" for="dp-to">Mène à</label><select class="line-in" id="dp-to"><option value="">— nulle part —</option>${dgCodes().filter(c=>!(c.dk===k&&c.si===S.scene)).map(c=>`<option value="${esc(c.code)}" ${c.code===o.tpTo?'selected':''}>${esc(c.code)} · ${esc(MK_LBL[c.kind]||'')} · ${esc(c.title)}</option>`).join('')}</select></div>`:''}`);
  document.querySelectorAll('[data-dtp]').forEach(b=>b.onclick=()=>{ if(b.dataset.dtp==='1'){ if(o.tpTo==null) o.tpTo=''; } else delete o.tpTo; drawDgLater(); fpsLater(); markDirty(); sync(); dgDoorEdit(k); });
  document.querySelectorAll('[data-dst]').forEach(b=>b.onclick=()=>{ const was=!!o.s; dgDoorSet(o,b.dataset.dst); FPS.sprites.clear(); drawDgLater(); fpsLater(); markDirty(); sync(); if(was!==!!o.s) dgDoorEdit(k); else document.querySelectorAll('[data-dst]').forEach(x=>x.classList.toggle('on',x===b)); });
  document.querySelectorAll('[data-dsf]').forEach(b=>b.onclick=()=>{ o.f=+b.dataset.dsf; drawDgLater(); fpsLater(); markDirty(); sync(); dgDoorEdit(k); });
  if($('dp-to')) $('dp-to').onchange=e=>{ o.tpTo=e.target.value; drawDgLater(); markDirty(); sync(); };
  $('dp-code').onchange=e=>{ const v=e.target.value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g,''); if(!v||v===o.code){ e.target.value=o.code; return; } if(dgCodes().some(c=>c.code===v)){ toast('Ce nom existe déjà',true); e.target.value=o.code; return; }
    const old=o.code; o.code=v; const fix=dg=>{ if(!dg) return; for(const kk in (dg.d||{})) if(dg.d[kk]&&dg.d[kk].tpTo===old) dg.d[kk].tpTo=v; for(const kk in (dg.m||{})) if(dg.m[kk].to===old) dg.m[kk].to=v; }; fix(S.dg); (S.scenes||[]).forEach(sc=>fix(sc.dg));   /* les passages qui y mènent suivent le nouveau nom */
    e.target.value=v; drawDgLater(); markDirty(); sync(); };
  document.querySelectorAll('[data-dp]').forEach(b=>b.onclick=()=>{ const v=b.dataset.dp; o.open=v==='open'; o.lk=v==='lk'; if(!o.lk) delete o.lk; dlg.close(); drawDgLater(); fpsLater(); markDirty(); sync(); });
  $('dp-del').onclick=()=>{ delete S.dg.d[k]; dlg.close(); drawDgLater(); fpsLater(); markDirty(); sync(); }; }
/* une porte ouverte au clic se referme seule au bout de 3 s (pas si quelqu'un est dans l'encadrement) */
function dgAutoClose(k){ clearTimeout((FPS.dct=FPS.dct||{})[k]); FPS.dct[k]=setTimeout(function tick(){ const o=S.dg&&S.dg.d&&S.dg.d[k]; if(!o||!o.open) return;
    const [a,b,ori]=k.split(','), i=+a, j=+b, near=(x,y)=>ori==='h'?Math.abs(y-j)<.45&&x>i-.1&&x<i+1.1:Math.abs(x-i)<.45&&y>j-.1&&y<j+1.1;
    const busy=S.tokens.some(t=>['player','mob','npc'].includes(t.type)&&!t.inveh&&near(t.x/CELL,t.y/CELL))||(FPS.cam&&FPS.mode==='play'&&near(FPS.cam.x,FPS.cam.y));
    if(busy){ FPS.dct[k]=setTimeout(tick,800); return; }
    o.open=false; drawDgLater(); fpsLater(); if(!isPlayer){ markDirty(); sync(); } },3000); }
const dgDoorBlind=k=>{ const [i,j,o]=k.split(','), a=+i, b=+j; return o==='h'?!(dgOpen(a,b-1)&&dgOpen(a,b)):!(dgOpen(a-1,b)&&dgOpen(a,b)); };   /* porte plaquée contre un mur : rien derrière */
function dgToggleDoor(k){ const o=dgNormDoor(S.dg&&S.dg.d&&S.dg.d[k]); if(!o||dgHid(o)||o.lk) return false; if(dgDoorBlind(k)){ if(!o.open){ toast('La porte ne s\'ouvre pas'); return false; } } o.open=!o.open; if(o.open) dgAutoClose(k); drawDgLater(); fpsLater(); markDirty(); sync(); return true; }
/* murs tracés tout autour d'une zone (carte de test) : texture et hauteur du style de chaque case */
function dgAutoWalls(D){ const E=D.ew=D.ew||{}; for(const k in D.c){ const f=dgInfo(D.c[k]); if(f.iw) continue; const [i,j]=k.split(',').map(Number);
  [[0,-1],[1,0],[0,1],[-1,0]].forEach(([u,v])=>{ if(D.c[(i+u)+','+(j+v)]) return; const e=dgEK(i,j,i+u,j+v); if(!E[e]) E[e]={t:f.th,h:f.sky?(DG_TH[f.th].wh||1):1}; }); }
  const CL=D.cl=D.cl||{}; for(const k in D.c){ const f=dgInfo(D.c[k]); if(!f.sky&&!CL[k]) CL[k]={t:f.th,h:1}; } }
/* recentrer : toute la zone construite à l'écran */
function dgFit(){ const C=S.dg&&S.dg.c||{}, K=Object.keys(C); if(!K.length){ fitBoard(); return; } let a=1e9,b=1e9,c=-1e9,d=-1e9;
  K.forEach(k=>{ const p=k.indexOf(','), i=+k.slice(0,p), j=+k.slice(p+1); a=Math.min(a,i); b=Math.min(b,j); c=Math.max(c,i+1); d=Math.max(d,j+1); });
  const r=board.getBoundingClientRect(), dw=document.querySelector('.ldrawer.open'), off=dw?Math.max(0,Math.min(r.width*.6,dw.getBoundingClientRect().right-r.left)):0, aw=r.width-off;
  const w=(c-a)*CELL, h=(d-b)*CELL; V.z=Math.max(.15,Math.min(1.5,Math.min((aw-60)/w,(r.height-60)/h))); V.x=off+aw/2-(a+c)/2*CELL*V.z; V.y=r.height/2-(b+d)/2*CELL*V.z; applyView(); drawDgLater(); }
function dgEnsure(){ if(!S.dg) S.dg={on:false,th:'pierre',c:{}}; if(!S.dg.c) S.dg.c={}; return S.dg; }
const DG_ICO={
  dgn:'<rect x="3" y="4" width="18" height="16" rx="1.5"/><rect x="8.5" y="9" width="7" height="6"/><path d="M3 4l5.5 5M21 4l-5.5 5M3 20l5.5-5M21 20l-5.5-5"/>',
  door:'<path d="M5 21V4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5V21M3 21h18"/><circle cx="15" cy="12.5" r="1"/>',
  winw:'<rect x="4" y="5" width="16" height="14" rx="1"/><path d="M12 5v14M4 12h16M3 19h18"/>',
  grille:'<path d="M5 21V8a7 7 0 0 1 14 0v13"/><path d="M9.5 3.5V21M14.5 3.5V21M5 11h14M5 16h14M3 21h18"/>',
  pathw:'<path d="M7 21c0-4 3-5 3-9s-2-5-2-9M17 21c0-4-3-5-3-9s2-5 2-9"/><path d="M11 17.5h.01M12.6 13h.01M11.2 8.5h.01"/>',
  tpdoor:'<path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/><path d="M3 21h18"/><path d="M12 8.2c-2.2 0-3.6 1.6-3.4 3.4.2 1.5 1.5 2.4 2.8 2.2 1.1-.2 1.8-1.1 1.6-2.1-.1-.8-.8-1.3-1.5-1.2"/><path d="M15.6 15.6l.01.01M8 17.2l.01.01M16 7l.01.01"/>',
  floor:'<path d="M3 17.5L8 7h8l5 10.5z"/><path d="M9.6 7L7.8 17.5M14.4 7l1.8 10.5M5.2 12.5h13.6"/>',
  ceilt:'<path d="M3 4.5h18v3.5H3z"/><path d="M7 4.5l-2.5 3.5M11 4.5l-2.5 3.5M15 4.5l-2.5 3.5M19 4.5l-2.5 3.5"/><path d="M5.5 8v12M18.5 8v12M3 20h18"/>',
  sdoor:'<path d="M5 21V4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5V21" stroke-dasharray="2.5 2.5"/><path d="M3 21h18"/><path d="M10 9.5a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.2V13M12 16h.01"/>',
  sup:'<path d="M3 20h4v-4h4v-4h4V8h4V4"/><path d="M6 9l4-4M10 5H6v4"/>',
  sdown:'<path d="M3 4h4v4h4v4h4v4h4v4"/><path d="M15 6l4 4M19 6v4h-4"/>',
  fit:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><circle cx="12" cy="12" r="2.5"/>',
  sign:'<path d="M10 21V4"/><path d="M4 6h12l3 2.5-3 2.5H4z"/><path d="M16 13H6l-2.5 2L6 17h10z" opacity=".7"/>',
  tp:'<ellipse cx="12" cy="18" rx="8" ry="3"/><path d="M6 17V8M18 17V8M12 15V4M9 12V6M15 12V7"/>',
  up:'<path d="M2 20l7-10 4 5 3-3 6 8z"/><path d="M17 3v6M14.5 5.5 17 3l2.5 2.5"/>',
  down:'<path d="M2 20l7-10 4 5 3-3 6 8z"/><path d="M17 3v6M14.5 6.5 17 9l2.5-2.5"/>',
  one:'<path d="M3 19h18"/><rect x="9" y="9" width="6" height="10"/>',
  slope:'<path d="M3 19h18M5 19v-3h3v-3h3v-3h3v3h3v3h3v3"/>',
  paint:'<path d="M4 4h13v5H4z"/><path d="M17 6.5h3V12h-8v3"/><path d="M11 15h2v6h-2z"/>',
  ceil:'<path d="M3 5h18M5 5v4M19 5v4M3 20h18"/><path d="M8 9h8" stroke-dasharray="2 2"/>',
  sky:'<path d="M7 18h10a4 4 0 0 0 .5-8A5.5 5.5 0 0 0 7 9.5 4.3 4.3 0 0 0 7 18z"/><path d="M17 3v2M21 6.5l-1.5 1"/>',
  wall:'<path d="M3 5h18v14H3zM3 9.7h18M3 14.3h18M9 5v4.7M15 5v4.7M6 9.7v4.6M12 9.7v4.6M18 9.7v4.6M9 14.3V19M15 14.3V19"/>',
  win:'<path d="M3 4h18v16H3z"/><path d="M7 8h10v7H7z"/><path d="M12 8v7M7 11.5h10"/>',
  nowall:'<path d="M3 5h18v14H3z" opacity=".35"/><path d="M8 8l8 8M16 8l-8 8"/>',
  iwall:'<path d="M3 5h18v14H3z" stroke-dasharray="2.5 2.5"/><path d="M8 12h8M12 8v8" opacity=".5"/>',
  fw:'<path d="M12 19V5M6 11l6-6 6 6"/>', bk:'<path d="M12 5v14M6 13l6 6 6-6"/>',
  sl:'<path d="M19 12H5M11 6l-6 6 6 6"/>', sr:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  tl:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', tr:'<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>'};
const dgI=(k,sw)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw||2}" stroke-linecap="round" stroke-linejoin="round">${DG_ICO[k]}</svg>`;

/* ---------- vue du dessus (MJ, écran de projection) ---------- */
/* sol du plan : la texture du set en version simplifiée (petite, adoucie, teintée de sa couleur de plan) */
const DGPAT={};
function dgPlanPat(th,x){ const o=DGPAT[th]; if(o) return o.ctx===x?o.pat:(o.pat=x.createPattern(o.cv,'repeat'),o.pat.setTransform(new DOMMatrix().scale(o.k)),o.ctx=x,o.pat);
  const R=16, FI=FLIMG[th], T=DG_TH[th]; if(!T) return null; let cv=null, k=CELL/R;
  if(FI){ flLoad(th); if(!FI.im||!FI.im.complete||!FI.im.naturalWidth) return null; cv=document.createElement('canvas'); cv.width=Math.max(4,Math.round(FI.cw*R)); cv.height=Math.max(4,Math.round(FI.ch*R)); const g=cv.getContext('2d'); g.imageSmoothingEnabled=true; g.drawImage(FI.im,0,0,cv.width,cv.height); }
  else { const TX=fpsTextures(th); if(!TX||!TX.floor) return null; const N=TX.N, a=document.createElement('canvas'); a.width=a.height=N; const id=a.getContext('2d').createImageData(N,N); new Uint32Array(id.data.buffer).set(TX.floor.subarray(0,N*N)); a.getContext('2d').putImageData(id,0,0); cv=document.createElement('canvas'); cv.width=cv.height=R; const g=cv.getContext('2d'); g.imageSmoothingEnabled=true; g.drawImage(a,0,0,R,R); }
  const g=cv.getContext('2d'); g.globalAlpha=.35; g.fillStyle=T.floor2d; g.fillRect(0,0,cv.width,cv.height); g.globalAlpha=1;
  const pat=x.createPattern(cv,'repeat'); pat.setTransform(new DOMMatrix().scale(k)); DGPAT[th]={cv,pat,ctx:x,k}; return pat; }
/* chiffres de hauteur : seulement en édition, volet Donjon ouvert */
const DGED=()=>!isPlayer&&!!$('dgdrw')&&$('dgdrw').classList.contains('open');
/* sentiers : tracés à main levée, peints sur le sol avec une texture de terre fixe (calée sur la grille, pas sur le tracé) et des bords en fondu */
const PATHIMG={src:'res/themes/sentier/terre.png'}, PATH_R=16, PATH_K=.8;
function pathImg(){ const o=PATHIMG; if(!o.im){ o.im=new Image(); o.im.onload=()=>{ const c=document.createElement('canvas'); c.width=o.im.naturalWidth; c.height=o.im.naturalHeight; const x=c.getContext('2d'); x.drawImage(o.im,0,0); o.px=new Uint32Array(x.getImageData(0,0,c.width,c.height).data.buffer); o.w=c.width; o.h=c.height;
    /* variantes : terre noire (humus) et terre claire (sable) tirées de la même texture */ const tf=f=>o.px.map(v=>{ const r=v&255, g=(v>>8)&255, b=(v>>16)&255, q=f(r,g,b); return ((v>>>24)<<24|q[2]<<16|q[1]<<8|q[0])>>>0; }); o.noire=tf((r,g,b)=>{ const l=(r+g+b)/3; return [r*.32+l*.08,g*.3+l*.08,b*.3+l*.07].map(z=>Math.min(255,z|0)); }); o.claire=tf((r,g,b)=>[r*.45+130,g*.45+112,b*.45+84].map(z=>Math.min(255,z|0))); FPS.pm=null; drawDgLater(); fpsLater(); }; o.im.src=o.src; } return o.px?o:null; }
const pathSmooth=P=>{ let p=P; for(let k=0;k<2;k++){ if(p.length<3) break; const q=[p[0]]; for(let i=0;i<p.length-1;i++){ const a=p[i], b=p[i+1]; q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]); } q.push(p[p.length-1]); p=q; } return p; };
const pathHash=(x,y)=>{ let h=(x*374761393+y*668265263)|0; h=(h^(h>>>13))*1274126177|0; return ((h^(h>>>16))>>>0)/4294967296; };
function pathMask(){ const L=(S.dg&&S.dg.paths)||[], key=JSON.stringify(L).length+':'+L.length+':'+(L[L.length-1]?L[L.length-1].p.length:0)+':'+(S.dg&&S.dg.pv||0)+':'+Object.keys(S.dg&&S.dg.ew||{}).length+':'+Object.keys(S.dg&&S.dg.d||{}).length; if(FPS.pm&&FPS.pm.key===key) return FPS.pm.has?FPS.pm:null;
  const I=pathImg(); if(!L.length||!I){ FPS.pm={key,has:false}; return null; } let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; L.forEach(P=>{ const sp=P.w*PATH_K+.2; P.p.forEach(([a,b])=>{ x0=Math.min(x0,a-sp); y0=Math.min(y0,b-sp); x1=Math.max(x1,a+sp); y1=Math.max(y1,b+sp); }); });
  x0=Math.floor(x0); y0=Math.floor(y0); const W=Math.ceil((x1-x0)*PATH_R)+1, H=Math.ceil((y1-y0)*PATH_R)+1; if(W*H>9e6){ FPS.pm={key,has:false}; return null; }
  const A=new Float32Array(W*H), SI=new Uint8Array(W*H), PS=[I.px,I.noire||I.px,I.claire||I.px];   /* opacité de terre par pixel (0 → 1) et sa terre */
  L.forEach(P=>{ const si=P.s==='noire'?1:P.s==='claire'?2:0, p=pathSmooth(P.p), half=P.w*PATH_K, RG=pathRegion(P.p[0]), inR=(x,y)=>RG.has(Math.floor(x)+','+Math.floor(y));
    for(let i=0;i<Math.max(1,p.length-1);i++){ const [ax,ay]=p[i], [bx,by]=p[Math.min(i+1,p.length-1)], dx=bx-ax, dy=by-ay, sl2=dx*dx+dy*dy||1e-9;
      const gx0=Math.max(0,Math.floor((Math.min(ax,bx)-half-x0)*PATH_R)), gx1=Math.min(W-1,Math.ceil((Math.max(ax,bx)+half-x0)*PATH_R)), gy0=Math.max(0,Math.floor((Math.min(ay,by)-half-y0)*PATH_R)), gy1=Math.min(H-1,Math.ceil((Math.max(ay,by)+half-y0)*PATH_R));
      for(let gy=gy0;gy<=gy1;gy++) for(let gx=gx0;gx<=gx1;gx++){ const wx=x0+(gx+.5)/PATH_R, wy=y0+(gy+.5)/PATH_R, t=Math.max(0,Math.min(1,((wx-ax)*dx+(wy-ay)*dy)/sl2)), e=Math.hypot(ax+dx*t-wx,ay+dy*t-wy)/half; if(e>=1) continue;
        const a=e<.45?1:1-(e-.45)/.55, k=gy*W+gx; if(a>A[k]&&inR(wx,wy)&&inR(ax+dx*t,ay+dy*t)&&pathClear(ax+dx*t,ay+dy*t,wx,wy)){ A[k]=a; SI[k]=si; } } } });
  const C=new Uint32Array(W*H);
  for(let gy=0;gy<H;gy++) for(let gx=0;gx<W;gx++){ const k=gy*W+gx; let a=A[k]; if(a<=0) continue; const X=gx+Math.round(x0*PATH_R), Y=gy+Math.round(y0*PATH_R);
    if(!dgAt(Math.floor(X/PATH_R),Math.floor(Y/PATH_R))) continue;
    a=a*a*(3-2*a); a=a+(pathHash(X>>1,Y>>1)-.5)*.35*(a<1?1:0); if(a<=.04) continue; if(a>1) a=1;   /* fondu doux, un peu grenu */
    const c=PS[SI[k]][(((Y%I.h)+I.h)%I.h)*I.w+(((X%I.w)+I.w)%I.w)]; C[k]=(c&0xffffff)|(Math.round(a*255)<<24)>>>0; }
  return (FPS.pm={key,has:true,x0,y0,W,H,C,cv:null}); }
/* le sentier ne passe pas un mur ni une porte : du point du tracé jusqu'au pixel, aucun bord bâti traversé */
/* le sentier reste dans la pièce où il commence : cases reliées sans franchir de mur ni de porte */
const dgEdgeShut=(i,j,ni,nj)=>{ const w=dgEW(i,j,ni,nj); return w&&!w.inv||!!dgDoor(i,j,ni,nj); };
function pathRegion(p0){ const R=new Set(); if(!p0) return R; const s=[[Math.floor(p0[0]),Math.floor(p0[1])]]; if(!dgAt(...s[0])) return R; R.add(s[0].join(','));
  while(s.length&&R.size<40000){ const [i,j]=s.pop(); for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){ const ni=i+u, nj=j+v, k=ni+','+nj; if(R.has(k)||!dgAt(ni,nj)||dgEdgeShut(i,j,ni,nj)) continue; R.add(k); s.push([ni,nj]); } }
  return R; }
function pathClear(x0,y0,x1,y1){ let i=Math.floor(x0), j=Math.floor(y0); const ti=Math.floor(x1), tj=Math.floor(y1); if(i===ti&&j===tj) return true;
  const dx=x1-x0, dy=y1-y0, si=Math.sign(dx), sj=Math.sign(dy); let tx=si?((si>0?i+1:i)-x0)/dx:1e9, ty=sj?((sj>0?j+1:j)-y0)/dy:1e9; const ddx=si?si/dx:1e9, ddy=sj?sj/dy:1e9;
  for(let n=0;n<8&&(i!==ti||j!==tj);n++){ let ni=i, nj=j; if(tx<ty){ ni+=si; tx+=ddx; } else { nj+=sj; ty+=ddy; } if(dgEdgeShut(i,j,ni,nj)) return false; i=ni; j=nj; }
  return true; }
