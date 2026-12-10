const PAL_LBL={wall:{trottoir:'Façade Cité 17',flamingo:'Façade Flamingo',crypte:'Crypte'},ceil:{trottoir:'Cité 17',planches:'Planches sombres',solarint:'Flamingo, racines'}};
const palLbl=(k,part)=>(PAL_LBL[part]&&PAL_LBL[part][k])||(DG_TH[k]&&DG_TH[k].lbl)||k;
/* baie de fenêtre sur 1 à 3 cases : l'arête choisie est l'ancre, les suivantes (vers la droite / le bas) en font partie */
const winNext=(k,n)=>{ const p=k.split(','), a=+p[0], b=+p[1]; return p[2]==='h'?`${a+n},${b},h`:`${a},${b+n},v`; };
function winGrpSet(k,n,h){ const E=S.dg.ew||(S.dg.ew={}), A=E[k]; if(!A) return; const old=A.wg?A.wg.n:1;
  for(let i=1;i<Math.max(old,3);i++){ const m=E[winNext(k,i)]; if(m&&m.wg&&m.wg.a===k){ delete m.wg; delete m.win; delete m.ws; delete m.view; delete m.vz; } }
  if(n<=1&&h<=1){ delete A.wg; return; }
  for(let i=0;i<n;i++){ const kk=winNext(k,i); let m=E[kk]; if(!m){ if(S.dg.d&&S.dg.d[kk]) continue; m=E[kk]={t:A.t,h:A.h}; if(A.ta) m.ta=A.ta; if(A.tb) m.tb=A.tb; } m.win=1; m.wg={n,i,h,a:k}; if((+m.h||1)<h) m.h=h; }
  winGrpSync(k); }
function winGrpSync(k){ const E=S.dg.ew||{}, A=E[k]; if(!A||!A.wg) return; for(let i=1;i<A.wg.n;i++){ const m=E[winNext(k,i)]; if(!m||!m.wg||m.wg.a!==k) continue; ['ws','view','vz'].forEach(f=>{ if(A[f]!=null) m[f]=A[f]; else delete m[f]; }); } }
function dgImgSet(k,part){ if(k==='blanc') return true; if(part==='floor') return !!FLIMG[k]&&k!=='solarint'; if(part==='wall') return !!WLIMG[k]||k==='trottoir'; if(part==='ceil') return !!CLIMG[k]; return true; }
/* un seul type de porte : styles du décor, grille et porte cachée (le mur lui-même, qui s'ouvre) */
const dgDefDoor=()=>{ const t=S.dg&&S.dg.th; return t&&DOORIMG[t]&&dgDoorStyles().some(x=>x[0]===t)?t:'crypte'; };
const dgDoorCur=o=>o.s?'cachee':o.gr?'grille':(o.st||'');
function dgDoorSet(o,v){ if(v==='grille'){ o.gr=1; o.st='crypte'; delete o.s; delete o.f; } else if(v==='cachee'){ delete o.gr; o.s=1; o.f=0; o.open=false; delete o.lk; } else { delete o.gr; delete o.s; delete o.f; o.st=v; } }
function dgDoorPick(cur,attr){ const wt=dgPM&&dgPM()||(S.dg&&S.dg.th)||'crypte';
  return `<div class="vegpick dg-styl">${dgDoorStyles().map(([k,l])=>`<button type="button" class="vegb${cur===k?' on':''}" data-${attr}="${k}" title="${esc(l)}"><img src="${dgThumb(k,'door')}" alt=""><small>${esc(l)}</small></button>`).join('')}<button type="button" class="vegb${cur==='grille'?' on':''}" data-${attr}="grille" title="Grille"><img src="${DOORG.crypte.src}" alt=""><small>Grille</small></button><button type="button" class="vegb${cur==='cachee'?' on':''}" data-${attr}="cachee" title="Cachée : le mur s'ouvre"><img src="${dgThumb(wt,'wall')}" alt=""><small>Cachée</small></button></div>`; }
function dgDoorStyles(){ const seen=new Set(), L=[]; Object.entries(DG_TH).forEach(([k,t])=>{ if(['mer','mermut','mermag','bitume','ruelle','hub'].includes(k)||!DOORIMG[k]) return; const src=DOORIMG[k]||''; if(src&&seen.has(src)) return; if(src) seen.add(src); L.push([k,DOORIMG[k]?({flamingo:'Simple',ferraille:'Tartaros',crypte:'Crypte',trottoir:'Sas Cité 17',interieur:'Sas Cité 17'}[k]||t.lbl):t.lbl]); }); return L; }
function dgWinStyles(){ return [['simple','Simple'],['cyber','Cité 17'],['tartaros','Tartaros'],['crypte','Crypte']]; }
const winThumb=k=>WINPOM[k]?WINPOM[k].src:WINIMG[k]?WINIMG[k].src:dgThumb(k,'wall');
function dgThumb(k,part){ const id=k+'|'+part; if(DGTHUMB[id]) return DGTHUMB[id]; if(part==='floor'&&FLIMG[k]) return FLIMG[k].src; if(part==='door'&&DOORIMG[k]) return DOORIMG[k]; if(part==='wall'&&(k==='trottoir'||k==='bitume'||k==='ruelle')) return 'res/themes/ruelle/facade.webp'; if(part==='ceil'&&CLIMG[k]) return CLIMG[k].src; if(part==='wall'&&WLIMG[k]) return WLIMG[k].src; const T=fpsTextures(k), N=T.N, a=T[part]||T.floor, c=document.createElement('canvas'); c.width=c.height=N;
  const im=c.getContext('2d').createImageData(N,N); new Uint32Array(im.data.buffer).set(a.subarray(0,N*N)); c.getContext('2d').putImageData(im,0,0);
  const o=document.createElement('canvas'); o.width=o.height=40; const x=o.getContext('2d'); x.imageSmoothingEnabled=false; x.drawImage(c,0,0,N/2,N/2,0,0,40,40); return DGTHUMB[id]=o.toDataURL(); }
/* plafond de feuillage : touffes de feuilles avec des trous (on voit le ciel à travers) */
function leafCeil(x,N,rnd,h0,h1,l0,l1){ for(let i=0;i<55;i++){ const cx=rnd()*N, cy=rnd()*N, r=4+rnd()*7; for(let k=0;k<9;k++){ const a=rnd()*6.28, d=rnd()*r; x.fillStyle=`hsl(${h0+rnd()*(h1-h0)},${45+rnd()*25}%,${l0+rnd()*(l1-l0)}%)`;
    x.beginPath(); x.ellipse((cx+Math.cos(a)*d+N)%N,(cy+Math.sin(a)*d+N)%N,2+rnd()*3,1+rnd()*1.5,rnd()*3,0,7); x.fill(); } }
  x.fillStyle='rgba(60,40,20,.9)'; for(let i=0;i<3;i++){ let a=rnd()*N, b=rnd()*N; x.fillRect(a|0,b|0,1,1); for(let k=0;k<10;k++){ a+=rnd()*4-2; b+=2; x.fillRect((a+N)%N|0,(b+N)%N|0,1,2); } } }
/* sols en image (trottoir, route cyberpunk) : grandes dalles qui couvrent plusieurs cases, sans répétition à chaque mètre */
const FLIMG={herbe:{src:'res/themes/herbe/herbe.webp',cw:2.5,ch:2.8},herbnoc:{src:'res/themes/herbe/herbe-noctile.webp',cw:2.5,ch:2.8},mer:{src:'res/themes/mer/mer.webp',cw:4,ch:2.23,anim:1},mermut:{src:'res/themes/mer/mer-mutant.webp',cw:4,ch:2.23,anim:1},mermag:{src:'res/themes/mer/mer-magique.webp',cw:4,ch:2.23,anim:1},flamingo:{src:'res/themes/flamingo/sol.webp',cw:5,ch:5},trottoir:{src:'res/themes/ruelle/trottoir.webp',cw:3,ch:2.234},bitume:{src:'res/themes/ruelle/route.webp',cw:4,ch:4},crypte:{src:'res/themes/crypte/sol.webp',cw:4,ch:2.23},interieur:{src:'res/themes/ruelle/sol-interieur.webp',cw:4,ch:3},planches:{src:'res/themes/planches/sol.webp',cw:3,ch:1.636},desert:{src:'res/themes/desert/sable.webp',cw:4,ch:2.234},neige:{src:'res/themes/neige/neige.webp',cw:4,ch:2.234},ferraille:{src:'res/themes/ferraille/sol.webp',cw:4,ch:2.234},naraka:{src:'res/themes/naraka/sol.webp',cw:4,ch:2.234}}; FLIMG.solarint=FLIMG.planches;   /* ancien sol Solarpunk : même plancher, retiré de la palette */
/* fenêtre en image (cyberpunk) : cadre en relief, vitre transparente (alpha 128 dans l'image) */
const WINIMG={simple:{src:'res/themes/simple/fenetre.png'},tartaros:{src:'res/themes/ferraille/fenetre.png'},cyber:{src:'res/themes/ruelle/fenetre.png'},crypte:{src:'res/themes/crypte/fenetre.png'}}, WIN_OF={ferraille:'tartaros',tartint:'tartaros',flamingo:'simple',crypte:'crypte',trottoir:'cyber',bitume:'cyber',ruelle:'cyber',interieur:'cyber'};
/* fenêtres « en relief » : image + carte de hauteur (fronton, pilastres, jardinière, touffes très en avant), vitres transparentes (alpha 60-200) */
const WINPOM={};
function winPomLoad(k){ const o=WINPOM[k]; if(o.im) return o.px&&o.rl?o:null; const ld=(src,f)=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0); f(x.getImageData(0,0,c.width,c.height).data,c.width,c.height); fpsLater(); }; im.src=src; return im; };
  o.im=ld(o.src,(d,w,h)=>{ o.px=new Uint32Array(d.buffer.slice(0)); o.w=w; o.h=h; }); ld(o.rel,d=>{ const r=new Float32Array(d.length/4); for(let i=0;i<r.length;i++) r[i]=d[i*4]/255*o.hm; o.rl=r; }); return null; }
function winImgLoad(k){ const o=WINIMG[k]; if(o.im) return o.px?o:null; o.im=new Image(); o.im.onload=()=>{ const c=document.createElement('canvas'); c.width=o.im.naturalWidth; c.height=o.im.naturalHeight; c.getContext('2d').drawImage(o.im,0,0);
  o.px=new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer.slice(0)); o.w=c.width; o.h=c.height; fpsLater(); }; o.im.src=o.src; return null; }
/* portes en image : remplacent la texture de porte du set (le battant coulisse comme les autres) */
const DOORIMG={flamingo:'res/themes/simple/porte.png',ferraille:'res/themes/ferraille/porte.png',tartint:'res/themes/ferraille/porte.png',crypte:'res/themes/crypte/porte.png',trottoir:'res/themes/ruelle/porte.webp',bitume:'res/themes/ruelle/porte.webp',interieur:'res/themes/ruelle/porte.webp',ruelle:'res/themes/ruelle/porte.webp'};
const DOORREL={trottoir:'res/themes/ruelle/porte-relief.png'}; DOORREL.bitume=DOORREL.ruelle=DOORREL.interieur=DOORREL.trottoir; DOORREL.crypte='res/themes/crypte/porte-relief.png'; DOORREL.ferraille=DOORREL.tartint='res/themes/ferraille/porte-relief.png'; DOORREL.flamingo='res/themes/simple/porte-relief.png';   /* style « flamingo » = porte Simple */
/* portes « en relief » : carte de hauteur jusqu'à 25 cm (fronton, chambranle, imposte en retrait, végétation très en avant) — rendu en parallaxe, le fond prend la texture du mur */
const DOORPOM={};
const DOORG={crypte:{src:'res/themes/crypte/grille.png',rel:'res/themes/crypte/grille-relief.png'}};   /* porte à grille (évidée) */
const wlX=(WI,u)=>((((u/WI.cw)%1)+1)%1*WI.w)|0, wlY=(WI,z)=>{ const TP=WI.top; if(TP&&z>=WI.ch) z=TP[0]+((z-WI.ch)%(TP[1]-TP[0])); return ((1-(((z/WI.ch)%1)+1)%1)*WI.h|0)%WI.h; };
function doorImg(k,T){ const P=DOORPOM[k]; if(P){ const pd=T.pd={N:P.N,hm:P.hm,wk:k}, ldP=(src,f)=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=c.height=P.N; const x=c.getContext('2d'); x.drawImage(im,0,0,P.N,P.N); f(x.getImageData(0,0,P.N,P.N).data); fpsLater(); }; im.src=src; };
    ldP(P.src,d=>{ pd.door=new Uint32Array(d.buffer.slice(0)); }); ldP(P.rel,d=>{ const r=new Float32Array(P.N*P.N); for(let i=0;i<r.length;i++) r[i]=d[i*4]/255*P.hm; pd.drel=r; }); if(WLIMG[k]) flLoad(k,WLIMG); }
  const N=T.N, ld=(src,f)=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=c.height=N; const x=c.getContext('2d'); x.drawImage(im,0,0,N,N); f(x.getImageData(0,0,N,N).data); fpsLater(); }; im.src=src; };
  const rl=d=>{ const r=new Float32Array(N*N); for(let i=0;i<r.length;i++) r[i]=d[i*4]/255*.07; return r; };
  ld(DOORIMG[k],d=>{ T.door=new Uint32Array(d.buffer.slice(0)); }); if(DOORREL[k]) ld(DOORREL[k],d=>{ T.drel=rl(d); });
  if(DOORG[k]){ T.grille={N}; ld(DOORG[k].src,d=>{ T.grille.door=new Uint32Array(d.buffer.slice(0)); }); ld(DOORG[k].rel,d=>{ T.grille.drel=rl(d); }); } }
/* plafonds en image */
const CLIMG={trottoir:{src:'res/themes/ruelle/plafond.webp',cw:4,ch:2.23},crypte:{src:'res/themes/crypte/plafond.webp',cw:4,ch:2.23},solarint:{src:'res/themes/solarint/plafond.webp',cw:3,ch:1.636},planches:{src:'res/themes/planches/plafond.webp',cw:3,ch:1.636},naraka:{src:'res/themes/naraka/plafond.webp',cw:4,ch:2.234}};   /* planches : bois sombre, sans lianes */ CLIMG.bitume=CLIMG.ruelle=CLIMG.interieur=CLIMG.trottoir;
/* murs en image : continus le long du mur (cw cases de large, ch de haut) */
/* Flamingo : maisons victoriennes (3 façades, 8 m × 6,4 m) ; escaliers au rez-de-chaussée, étages répétés au-dessus ; relief + parallaxe */
const WLIMG={flamingo:{src:'res/themes/flamingo/mur.webp',mask:'res/themes/flamingo/mur-masque.png',cw:8,ch:6.4,dep:0,top:[3.83,6.4]},crypte:{src:'res/themes/crypte/mur.webp',rel:'res/themes/crypte/mur-relief.png',cw:3.6,ch:1.96,dep:.07,fit:1},interieur:{src:'res/themes/ruelle/mur-interieur.webp',rel:'res/themes/ruelle/mur-interieur-relief.png',cw:2.67,ch:2,dep:.035,fit:1},pise:{src:'res/themes/pise/mur.webp',cw:30.705,ch:2,fit:1},ferraille:{src:'res/themes/ferraille/mur.webp',cw:3.582,ch:2,fit:1},tartint:{src:'res/themes/tartint/mur.webp',cw:3.582,ch:2,fit:1},naraka:{src:'res/themes/naraka/mur.webp',cw:3.582,ch:2,fit:1},   /* pisé : uni, avec un fossile de temps en temps */
  solarint:{src:'res/themes/solarint/mur.webp',cw:32.243,ch:2,fit:1}   /* jardinières et fresques en alternance irrégulière */};
/* fit : l'image prend toute la hauteur du mur (sa largeur suit, proportions gardées) */
function wlFit(WI,H){ if(!WI.fit||!(H>0)||Math.abs(H-WI.ch)<.01) return WI; const c=WI._f||(WI._f={}), k=Math.round(H*100); let o=c[k]; if(!o){ o=c[k]=Object.create(WI); o.ch=H; o.cw=WI.cw*H/WI.ch; } else if(o.px!==WI.px){ o.px=WI.px; o.rl=WI.rl; o.w=WI.w; o.h=WI.h; } return o; }
function flLoad(k,T){ const o=(T||FLIMG)[k]; if(o.im) return; o.im=new Image(); o.im.onload=()=>{ const c=document.createElement('canvas'); c.width=o.im.naturalWidth; c.height=o.im.naturalHeight; c.getContext('2d').drawImage(o.im,0,0);
  o.px=new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer.slice(0)); o.w=c.width; o.h=c.height; fpsLater(); drawDgLater(); }; o.im.src=o.src;
  if(o.mask){ const r=new Image(); r.onload=()=>{ const c=document.createElement('canvas'); c.width=r.naturalWidth; c.height=r.naturalHeight; const x=c.getContext('2d'); x.drawImage(r,0,0); const d=x.getImageData(0,0,c.width,c.height).data, M=new Uint8Array(c.width*c.height); for(let i=0;i<M.length;i++){ const v=d[i*4]; M[i]=v>190?2:v>60?1:0; } o.mk=M; fpsLater(); }; r.src=o.mask; }
  if(o.rel){ const r=new Image(); r.onload=()=>{ const c=document.createElement('canvas'); c.width=r.naturalWidth; c.height=r.naturalHeight; const x=c.getContext('2d'); x.drawImage(r,0,0); const d=x.getImageData(0,0,c.width,c.height).data, R=new Float32Array(c.width*c.height); for(let i=0;i<R.length;i++) R[i]=d[i*4]/255; o.rl=R; o.rw=c.width; o.rh=c.height; if(o.layers){ o.lm=o.layers; const st=new Set(); for(let i=0;i<R.length;i++) if(R[i]>0) st.add(Math.round(R[i]*o.layers*1000)/1000); o.lay=[...st].sort((a,b)=>b-a); } fpsLater(); }; r.src=o.rel; } }
const SUPI={};
/* vues derrière les fenêtres : un décor lointain, en parallaxe, qui éclaire la pièce */
/* l'image suit la scène : jour, nuit, ou temps gris (pluie, orage…) avec un filtre de pluie */
const WVT={cyber:{l:'Cité 17',v:{jour:'cyber-jour',nuit:'cyber-nuit',gris:'cyber-smog'}},solar:{l:'Flamingo',v:{jour:'solar-jour',nuit:'solar-nuit',gris:'solar-gris'}}};
const WVL={jour:{c:[.85,.93,1],I:.85},gris:{c:[.8,.85,.92],I:.5},nuit:{c:[.7,.6,1],I:.35}};
const WVRAIN={rain:1,storm:1,acid:1,demo:1};
const wvTheme=v=>v&&(WVT[v]?v:/^c/.test(v)?'cyber':null);   /* anciennes valeurs (cjour, cnuit…) : cyberpunk */
function wvState(){ const day=typeof dgDay==='function'?dgDay(dgHour())>=.35:S.light!==false, rain=!!WVRAIN[S.weather||'']; return {v:!day?'nuit':rain?'gris':'jour',rain}; }
const WVIEW={}; Object.entries(WVT).forEach(([t,T])=>Object.entries(T.v).forEach(([v,f])=>WVIEW[f]={src:'res/vues/'+f+'.webp'}));
const WVI={};
function wvImg(k){ const V=WVIEW[k]; if(!V) return null; let o=WVI[k]; if(!o){ o=WVI[k]={}; const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0); o.px=new Uint32Array(x.getImageData(0,0,c.width,c.height).data.buffer); o.w=c.width; o.h=c.height; fpsLater(); }; im.src=V.src; } return o.px?o:null; }
const wvZ=EW=>{ const T=WVT[wvTheme(EW.view)]; if(!T) return null; const st=wvState(), I=wvImg(T.v[st.v]); return I?Object.assign(Object.create(I),{vz:+EW.vz||0,rain:false}):null; };
/* interrupteurs : fixés sur un mur, côté d'une case ; reliés par câble à des lumières, portes, barils… */
const SWS=[['cyber1','Cyber'],['cyber2','Cyber (boîtier)'],['jungle1','Jungle'],['jungle2','Jungle (globe)'],['gothique1','Gothique (levier)'],['gothique2','Gothique (serrure)'],['moderne1','Moderne'],['moderne2','Moderne (molette)'],['ancien1','Ancien'],['ancien2','Ancien (cadre)']];
const SWL={lum:'Lumière',door:'Porte',bomb:'Baril',scr:'Écran'};
/* cadres dorés (ceux des succès) : accrochés au mur, côté d'une case ; ils montrent une image compressée */
const PICF={c:{n:'cadre',l:'Carré',ins:[.159,.142,.16,.149],cl:'rect'},r:{n:'rond',l:'Rond',ins:[.158,.168,.159,.169],cl:'ell'},t:{n:'tri',l:'Triangle',ins:[.174,.167,.199,.168],cl:'tri'},h:{n:'hexa',l:'Hexagone',ins:[.162,.148,.157,.149],cl:'hex'}};
const PICB={}, PICI={}, PICC={};
const ldImg=(cache,src)=>{ let o=cache[src]; if(!o){ o=cache[src]={im:new Image()}; o.im.onload=()=>{ for(const k in PICC) delete PICC[k]; drawDgLater(); fpsLater(); }; o.im.src=src; } return o.im.complete&&o.im.naturalWidth?o.im:null; };
function picCanvas(o){ const F=PICF[o.f]||PICF.c, B=ldImg(PICB,'res/fame/'+F.n+'.png'); if(!B) return null; const IM=o.img?ldImg(PICI,o.img):null, key=o.f+'|'+(o.img?o.img.length+o.img.slice(-24):'');
  if(PICC[key]) return PICC[key]; const H=170, W=Math.round(H*B.naturalWidth/B.naturalHeight), c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
  const L=F.ins[0]*W, R=W-F.ins[1]*W, T=F.ins[2]*H, Bo=H-F.ins[3]*H, w=R-L, h=Bo-T; x.save(); x.beginPath();
  if(F.cl==='ell') x.ellipse(L+w/2,T+h/2,w/2,h/2,0,0,7); else if(F.cl==='tri'){ x.moveTo(L+w/2,T); x.lineTo(R,Bo); x.lineTo(L,Bo); } else if(F.cl==='hex'){ x.moveTo(L+w/2,T); x.lineTo(R,T+h*.24); x.lineTo(R,T+h*.76); x.lineTo(L+w/2,Bo); x.lineTo(L,T+h*.76); x.lineTo(L,T+h*.24); } else x.rect(L,T,w,h);
  x.closePath(); x.clip(); x.fillStyle='#1b1712'; x.fillRect(L,T,w,h); if(IM){ const r=Math.max(w/IM.naturalWidth,h/IM.naturalHeight); x.drawImage(IM,L+(w-IM.naturalWidth*r)/2,T+(h-IM.naturalHeight*r)/2,IM.naturalWidth*r,IM.naturalHeight*r); } x.restore();
  x.drawImage(B,0,0,W,H); const px=new Uint32Array(x.getImageData(0,0,W,H).data.buffer); return PICC[key]={px,w:W,h:H,im:c}; }
/* case contre un mur : le mur le plus proche du clic, côté de cette case (sans porte) */
/* fenêtre sous le clic (arête proche) */
function winAt(wx,wy){ const D=S.dg||{}, e=dgEdgeAt(wx,wy), fx=wx/CELL, fy=wy/CELL; return Math.min(Math.abs(fy-Math.round(fy)),Math.abs(fx-Math.round(fx)))<.34&&D.ew&&D.ew[e.k]&&D.ew[e.k].win?e.k:null; }
function wallSlot(wx,wy){ const [i,j]=dgCell(wx,wy), fx=wx/CELL-i, fy=wy/CELL-j, C=[[i,j-1,fy],[i,j+1,1-fy],[i-1,j,fx],[i+1,j,1-fx]].sort((a,b)=>a[2]-b[2]);
  const E=C.map(([a,b])=>dgEK(i,j,a,b)).find(ek=>{ const w=dgEWk(ek); return w&&!w.inv&&!(S.dg.d&&S.dg.d[ek]); }); return dgAt(i,j)&&E?E+'|'+swSide(E,i,j):null; }
function picAt(wx,wy){ const P=S.dg&&S.dg.pic; if(!P) return null; const [i,j]=dgCell(wx,wy), fx=wx/CELL-i, fy=wy/CELL-j;
  for(const [ek,d] of [[dgEK(i,j,i,j-1),fy],[dgEK(i,j,i,j+1),1-fy],[dgEK(i,j,i-1,j),fx],[dgEK(i,j,i+1,j),1-fx]]){ const k=ek+'|'+swSide(ek,i,j); if(P[k]&&d<.42) return k; } return null; }
async function picCompress(file){ const u=URL.createObjectURL(file), im=new Image(); await new Promise((ok,ko)=>{ im.onload=ok; im.onerror=ko; im.src=u; }); const M=200, r=Math.min(1,M/Math.max(im.naturalWidth,im.naturalHeight)), c=document.createElement('canvas'); c.width=Math.max(1,Math.round(im.naturalWidth*r)); c.height=Math.max(1,Math.round(im.naturalHeight*r)); c.getContext('2d').drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(u); let d=c.toDataURL('image/webp',.6); if(!d.startsWith('data:image/webp')) d=c.toDataURL('image/jpeg',.65); return d; }
function picEdit(key){ const D=S.dg||{}, o=D.pic&&D.pic[key]; if(!o) return; DG.glowE=key.split('|')[0]; DG.glow=null; DG.picSel=key; drawDgLater(); const done=()=>{ drawDgLater(); fpsLater(); markDirty(); sync(); };
  openDialog(`<div class="dphead"><h3>Cadre</h3><button class="ib" type="button" id="pic-del" title="Décrocher le cadre">${IB('bin')}</button></div>
    <span class="cap" style="display:block">Forme</span><div class="vegpick">${Object.entries(PICF).map(([k,F])=>`<button type="button" class="vegb${o.f===k?' on':''}" data-picf="${k}" title="${F.l}"><img src="res/fame/${F.n}.png" alt=""><small>${F.l}</small></button>`).join('')}</div>
    <span class="cap" style="display:block;margin-top:10px">Image</span><div class="wxrow"><button class="btn ghost" type="button" id="pic-img">${IB('plus')}${o.img?'Remplacer l\'image':'Importer une image'}</button>${o.img?`<button class="btn ghost" type="button" id="pic-noimg">Retirer</button>`:''}</div>`);
  document.querySelectorAll('[data-picf]').forEach(b=>b.onclick=()=>{ o.f=b.dataset.picf; done(); document.querySelectorAll('[data-picf]').forEach(x=>x.classList.toggle('on',x===b)); });
  $('pic-del').onclick=()=>{ delete D.pic[key]; DG.glowE=null; DG.picSel=null; done(); if(typeof dlg!=='undefined'&&dlg.open) dlg.close(); if(typeof renderDgPanel==='function') renderDgPanel(); };
  if($('pic-noimg')) $('pic-noimg').onclick=()=>{ delete o.img; done(); if(typeof dlg!=='undefined'&&dlg.open) picEdit(key); };
  $('pic-img').onclick=()=>{ const inp=document.createElement('input'); inp.type='file'; inp.accept='image/*'; inp.onchange=async()=>{ const f=inp.files[0]; if(!f) return; try{ o.img=await picCompress(f); done(); toast(`Image accrochée (${Math.round(o.img.length/1024)} Ko)`); if(typeof dlg!=='undefined'&&dlg.open) picEdit(key); else if(typeof renderDgPanel==='function') renderDgPanel(); }catch(e){ toast('Image illisible',true); } }; inp.click(); }; }
/* écrans : petits objets ; éteint = noir, allumé = neige, ou un GIF importé (compressé en planche d'images) */
const SCR={tv:{l:'Télé',r:[.28,.33,.76,.83]},plat:{l:'Écran plat',r:[.05,.06,.95,.8]},cyber:{l:'Écran cyber',r:[.15,.17,.93,.78]},jungle:{l:'Écran jungle',r:[.24,.27,.87,.77]},gothique:{l:'Écran gothique',r:[.21,.24,.83,.85]}};
const SCRB={}, SCRG={}, SCRC={};
function scrBase(s2){ let o=SCRB[s2]; if(!o){ o=SCRB[s2]={im:new Image()}; o.im.onload=()=>{ drawDgLater(); fpsLater(); }; o.im.src='res/inter/scr-'+s2+'.png'; } return o.im.complete&&o.im.naturalWidth?o.im:null; }
function scrGif(g){ if(!g||!g.src) return null; let o=SCRG[g.src.length+':'+g.src.slice(-40)]; if(!o){ o=SCRG[g.src.length+':'+g.src.slice(-40)]={im:new Image()}; o.im.onload=()=>{ drawDgLater(); fpsLater(); }; o.im.src=g.src; } return o.im.complete&&o.im.naturalWidth?o.im:null; }
/* le sprite de l'écran, avec ce qu'il affiche à cet instant */
function scrCanvas(k,o,now){ const B=scrBase(o.s); if(!B) return null; const R=(SCR[o.s]||SCR.plat).r, W=B.naturalWidth, H=B.naturalHeight;
  let c=SCRC[k]; if(!c){ c=SCRC[k]=document.createElement('canvas'); c.width=W; c.height=H; }
  const G=o.on&&o.gif&&scrGif(o.gif); let fr=-1; if(G){ const D=o.gif.d||[], tot=D.reduce((a,b)=>a+b,0)||1; let t=now%tot; fr=0; while(fr<D.length-1&&t>=D[fr]){ t-=D[fr]; fr++; } }
  const key=o.s+'|'+(o.on?1:0)+'|'+(G?'g'+fr:o.on?Math.floor(now/90):'0'); if(c._key===key) return c; c._key=key; c._px=null;
  if(c.width!==W||c.height!==H){ c.width=W; c.height=H; } const x=c.getContext('2d'); x.clearRect(0,0,W,H); x.imageSmoothingEnabled=false; x.drawImage(B,0,0);
  const X=Math.round(R[0]*W), Y=Math.round(R[1]*H), w=Math.round((R[2]-R[0])*W), h=Math.round((R[3]-R[1])*H);
  if(!o.on){ x.fillStyle='#07080b'; x.fillRect(X,Y,w,h); x.fillStyle='rgba(255,255,255,.06)'; x.fillRect(X+2,Y+2,Math.max(1,w*.35|0),2); }
  else if(G){ x.fillStyle='#07080b'; x.fillRect(X,Y,w,h); x.drawImage(G,fr*o.gif.w,0,o.gif.w,o.gif.h,X,Y,w,h); }
  else { const n=x.createImageData(w,h), d=n.data; for(let i=0;i<d.length;i+=4){ const v=Math.random()*235|0; d[i]=d[i+1]=d[i+2]=v; d[i+3]=255; } x.putImageData(n,X,Y); }   /* neige */
  c._k='scr_'+o.s; c._hf=.45; return c; }
function scrEdit(k){ const D=S.dg||{}, o=D.scr&&D.scr[k]; if(!o) return; DG.glow=k.split(',').map(Number); DG.glowE=null; drawDgLater();
  const done=()=>{ FPS.sprites.clear(); drawDgLater(); fpsLater(); markDirty(); sync(); };
  openDialog(`<div class="dphead"><h3>${(SCR[o.s]||{}).l||'Écran'}</h3><button class="ib" type="button" id="scr-del" title="Retirer l'écran">${IB('bin')}</button></div>
    <div class="wxrow dpseg"><button type="button" class="wxb${o.on?' on':''}" data-scon="1"><span>Allumé</span></button><button type="button" class="wxb${!o.on?' on':''}" data-scon="0"><span>Éteint</span></button></div>
    <span class="cap" style="display:block;margin-top:10px">Image affichée</span><div class="wxrow"><button class="btn ghost" type="button" id="scr-gif">${IB('plus')}${o.gif?'Remplacer le GIF':'Importer un GIF'}</button>${o.gif?`<button class="btn ghost" type="button" id="scr-nogif">Neige</button>`:''}</div>
    <span class="cap" style="display:block;margin-top:10px">Style</span><div class="vegpick">${Object.entries(SCR).map(([k2,d])=>`<button type="button" class="vegb${o.s===k2?' on':''}" data-scs="${k2}" title="${d.l}"><img src="res/inter/scr-${k2}.png" alt=""></button>`).join('')}</div>`);
  document.querySelectorAll('[data-scon]').forEach(b=>b.onclick=()=>{ o.on=b.dataset.scon==='1'; done(); document.querySelectorAll('[data-scon]').forEach(x=>x.classList.toggle('on',x===b)); });
  document.querySelectorAll('[data-scs]').forEach(b=>b.onclick=()=>{ o.s=b.dataset.scs; delete SCRC[k]; done(); document.querySelectorAll('[data-scs]').forEach(x=>x.classList.toggle('on',x===b)); });
  $('scr-del').onclick=()=>{ delete D.scr[k]; DG.glow=null; done(); if(typeof dlg!=='undefined'&&dlg.open) dlg.close(); if(typeof renderDgPanel==='function') renderDgPanel(); };
  if($('scr-nogif')) $('scr-nogif').onclick=()=>{ delete o.gif; done(); if(typeof dlg!=='undefined'&&dlg.open) scrEdit(k); };
  $('scr-gif').onclick=()=>{ const inp=document.createElement('input'); inp.type='file'; inp.accept='image/gif,image/webp,image/png'; inp.onchange=async()=>{ const f=inp.files[0]; if(!f) return; toast('Compression du GIF…');
    try{ o.gif=await gifSheet(f); o.on=true; done(); toast(`GIF importé : ${o.gif.n} image${o.gif.n>1?'s':''}, ${Math.round(o.gif.src.length/1024)} Ko`); if(typeof dlg!=='undefined'&&dlg.open) scrEdit(k); else if(typeof renderDgPanel==='function') renderDgPanel(); }catch(e){ console.warn(e); toast('GIF illisible',true); } }; inp.click(); }; }
/* GIF → planche horizontale de petites images (64×48), 40 images au plus, en WebP compressé */
async function gifSheet(file){ const W=64, H=48, MAXF=40, cv=document.createElement('canvas'), x=cv.getContext('2d'); let frames=[], d=[];
  const fit=(src,sw,sh)=>{ const c=document.createElement('canvas'); c.width=W; c.height=H; const y=c.getContext('2d'), r=Math.max(W/sw,H/sh); y.imageSmoothingQuality='high'; y.drawImage(src,(W-sw*r)/2,(H-sh*r)/2,sw*r,sh*r); return c; };
  if('ImageDecoder' in window){ const dec=new ImageDecoder({data:await file.arrayBuffer(),type:file.type||'image/gif'}); await dec.tracks.ready; const N=dec.tracks.selectedTrack.frameCount||1, st=Math.max(1,Math.ceil(N/MAXF));
    for(let i=0;i<N;i++){ const {image}=await dec.decode({frameIndex:i}); if(i%st===0){ frames.push(fit(image,image.displayWidth,image.displayHeight)); d.push(0); } d[d.length-1]+=Math.max(20,(image.duration||100000)/1000); image.close(); } }
  else { const u=URL.createObjectURL(file), im=new Image(); await new Promise((ok,ko)=>{ im.onload=ok; im.onerror=ko; im.src=u; }); frames=[fit(im,im.naturalWidth,im.naturalHeight)]; d=[1000]; URL.revokeObjectURL(u); }
  cv.width=W*frames.length; cv.height=H; frames.forEach((c,i)=>x.drawImage(c,i*W,0)); let src=cv.toDataURL('image/webp',.55); if(!src.startsWith('data:image/webp')) src=cv.toDataURL('image/jpeg',.6);
  return {src,n:frames.length,w:W,h:H,d:d.map(v=>Math.round(v))}; }
const swSide=(ek,i,j)=>{ const [a,b,o]=ek.split(','), x=+a, y=+b; return (o==='h'?(i===x&&j===y-1):(i===x-1&&j===y))?'a':'b'; };   /* a : case haut/gauche de l'arête */
const swCell=key=>{ const [ek,sd]=key.split('|'), [a,b,o]=ek.split(','), x=+a, y=+b; return sd==='a'?(o==='h'?[x,y-1]:[x-1,y]):[x,y]; };
const swPos=key=>{ const [ek]=key.split('|'), [ax,ay,bx,by]=dgEdgeSeg(ek), [ci,cj]=swCell(key), mx=(ax+bx)/2, my=(ay+by)/2, cx=(ci+.5)*CELL, cy=(cj+.5)*CELL; return [mx+(cx-mx)*.14,my+(cy-my)*.14]; };
function swAt(wx,wy){ const SW=S.dg&&S.dg.sw; if(!SW) return null; const [i,j]=dgCell(wx,wy), fx=wx/CELL-i, fy=wy/CELL-j;
  for(const [ek,d] of [[dgEK(i,j,i,j-1),fy],[dgEK(i,j,i,j+1),1-fy],[dgEK(i,j,i-1,j),fx],[dgEK(i,j,i+1,j),1-fx]]){ const k=ek+'|'+swSide(ek,i,j); if(SW[k]&&d<.42) return k; } return null; }
function swTarget(wx,wy){ const D=S.dg||{}, e=dgEdgeAt(wx,wy), fx=wx/CELL, fy=wy/CELL, near=Math.min(Math.abs(fy-Math.round(fy)),Math.abs(fx-Math.round(fx)))<.22;
  const b=S.tokens.find(t=>t.kind==='bomb'&&Math.hypot(t.x-wx,t.y-wy)<CELL*.45); if(b) return {t:'bomb',id:b.id};
  if(near&&D.d&&D.d[e.k]) return {t:'door',k:e.k}; const k=dgK(...dgCell(wx,wy)); if(D.scr&&D.scr[k]) return {t:'scr',k}; if(D.lum&&D.lum[k]) return {t:'lum',k}; return null; }
function swLinkPos(L){ const D=S.dg||{}; if(L.t==='scr'){ const [i,j]=L.k.split(',').map(Number); return D.scr&&D.scr[L.k]?[(i+.5)*CELL,(j+.5)*CELL]:null; } if(L.t==='lum'){ const [i,j]=L.k.split(',').map(Number); return D.lum&&D.lum[L.k]?[(i+.5)*CELL,(j+.5)*CELL]:null; }
  if(L.t==='door'){ if(!D.d||!D.d[L.k]) return null; const [ax,ay,bx,by]=dgEdgeSeg(L.k); return [(ax+bx)/2,(ay+by)/2]; }
  if(L.t==='bomb'){ const b=typeof tok==='function'&&tok(L.id); return b?[b.x,b.y]:null; } return null; }
function swToggle(key){ const D=S.dg||{}, o=D.sw&&D.sw[key]; if(!o) return; o.on=!o.on;
  (o.links||[]).forEach(L=>{ if(L.t==='lum'&&D.lum&&D.lum[L.k]){ let v=D.lum[L.k]; if(typeof v==='string') v=D.lum[L.k]={k:v}; if(v.st!=='broken') v.st=(v.st||'on')==='off'?'on':'off'; }
    else if(L.t==='scr'&&D.scr&&D.scr[L.k]) D.scr[L.k].on=!D.scr[L.k].on;
    else if(L.t==='door'&&D.d&&D.d[L.k]){ const d=dgNormDoor(D.d[L.k]); d.open=!d.open; if(d.open) delete d.lk; }
    else if(L.t==='bomb'){ const b=typeof tok==='function'&&tok(L.id); if(b&&b.bomb){ if(+b.bomb.sec>0&&!b.bomb.end) b.bomb.end=Date.now()+b.bomb.sec*1000; else if(typeof bombBoom==='function') bombBoom(b.id); } } });
  FPS.sprites.clear(); drawDgLater(); fpsLater(); if(!isPlayer){ markDirty(); sync(); } }
function swEdit(key){ const D=S.dg||{}, o=D.sw&&D.sw[key]; if(!o) return; DG.glowE=key.split('|')[0]; DG.glow=null; DG.swSel=key; drawDgLater();
  const lab=L=>L.t==='scr'?`${(SCR[(D.scr&&D.scr[L.k]||{}).s]||{}).l||'Écran'} · ${L.k.replace(',',' · ')}`:L.t==='bomb'?'Baril explosif':L.t==='lum'?((LUM[lumK(D.lum&&D.lum[L.k])]||{}).l||'Lumière')+` · ${L.k.replace(',',' · ')}`:`Porte · ${L.k.split(',').slice(0,2).join(' · ')}`;
  openDialog(`<div class="dphead"><h3>Interrupteur</h3><button class="ib" type="button" id="sw-del" title="Retirer l'interrupteur">${IB('bin')}</button></div>
    <div class="wxrow"><button class="btn" type="button" id="sw-act">${o.on?'Actionné':'Au repos'} · Actionner</button></div>
    <span class="cap" style="display:block;margin-top:10px">Câbles</span><div class="selist">${(o.links||[]).length?o.links.map((L,n)=>`<div class="selrow"><i>${IB(L.t==='door'?'door':L.t==='bomb'?'bin':'sun')}</i><span>${esc(lab(L))}</span><button class="ib" type="button" data-swu="${n}" title="Couper le câble">${IB('x')}</button></div>`).join(''):'<div class="meta" style="text-align:left">Aucun élément relié.</div>'}</div>
    <button class="btn ghost wide" type="button" id="sw-link">${IB('plus')}Tirer un câble</button>
    <span class="cap" style="display:block;margin-top:10px">Style</span><div class="vegpick">${SWS.map(([k,l])=>`<button type="button" class="vegb${o.s===k?' on':''}" data-sws="${k}" title="${l}"><img src="res/inter/sw-${k}.png" alt=""></button>`).join('')}</div>`);
  const done=()=>{ FPS.sprites.clear(); drawDgLater(); fpsLater(); markDirty(); sync(); };
  $('sw-act').onclick=()=>{ swToggle(key); if(typeof dlg!=='undefined'&&dlg.open) swEdit(key); };
  $('sw-link').onclick=()=>{ DG.linkSw=key; toast('Cliquez sur une lumière, une porte ou un baril à relier (Échap pour annuler)'); if(typeof dlg!=='undefined'&&dlg.open) dlg.close(); drawDgLater(); };
  $('sw-del').onclick=()=>{ delete D.sw[key]; DG.glowE=null; DG.swSel=null; done(); if(typeof dlg!=='undefined'&&dlg.open) dlg.close(); if(typeof renderDgPanel==='function') renderDgPanel(); };
  document.querySelectorAll('[data-swu]').forEach(b=>b.onclick=()=>{ o.links.splice(+b.dataset.swu,1); done(); if(typeof dlg!=='undefined'&&dlg.open) swEdit(key); });
  document.querySelectorAll('[data-sws]').forEach(b=>b.onclick=()=>{ o.s=b.dataset.sws; done(); document.querySelectorAll('[data-sws]').forEach(x=>x.classList.toggle('on',x===b)); }); }
/* câble : le clic suivant choisit l'élément relié */
function swLinkClick(wx,wy){ const key=DG.linkSw; DG.linkSw=null; const o=S.dg&&S.dg.sw&&S.dg.sw[key]; if(!o) return; const T=swTarget(wx,wy);
  if(!T){ toast('Rien à relier ici : câble annulé'); drawDgLater(); return; } o.links=o.links||[]; const n=o.links.findIndex(L=>L.t===T.t&&(L.k||L.id)===(T.k||T.id));
  if(n>=0){ o.links.splice(n,1); toast('Câble coupé'); } else { o.links.push(T); toast(`Câble tiré vers : ${SWL[T.t]}`); }
  FPS.sprites.clear(); drawDgLater(); markDirty(); sync(); if(dgDocked()) dgDock(()=>swEdit(key)); else swEdit(key); }
function supImg(name){ let o=SUPI[name]; if(!o){ o=SUPI[name]={}; const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0); o.px=new Uint32Array(x.getImageData(0,0,c.width,c.height).data.buffer); o.w=c.width; o.h=c.height; o.im=im; FPS.texs&&Object.keys(FPS.texs).forEach(k=>{ if(k.startsWith('sup:')) delete FPS.texs[k]; }); drawDgLater(); fpsLater(); }; im.src='res/sup/'+name+'.png'; } return o.px?o:null; }
function supTex(sp,th){ const key='sup:'+sp.s+':'+th; FPS.texs=FPS.texs||{}; if(FPS.texs[key]) return FPS.texs[key]; const B=fpsTextures(th), I=supImg(sp.s+'-top'); if(!I) return B;
  const N=B.N, fl=new Uint32Array(N*N); for(let y=0;y<N;y++) for(let x=0;x<N;x++) fl[y*N+x]=I.px[((y*I.h/N)|0)*I.w+((x*I.w/N)|0)]|0xff000000;
  return FPS.texs[key]=Object.assign({},B,{floor:fl,img:null}); }
function fpsTextures(k){ k=k||(S.dg&&S.dg.th)||'pierre'; if(WLIMG[k]&&!WLIMG[k].im&&!FLIMG[k]) flLoad(k,WLIMG); FPS.texs=FPS.texs||{}; if(FPS.tex===null) FPS.texs={}; FPS.tex=1; if(FPS.texs[k]) return FPS.texs[k]; if(CLIMG[k]) flLoad(k,CLIMG); if(FLIMG[k]&&!FPS.inTx){ FPS.inTx=1; const b=fpsTextures(k==='crypte'?'crypte~':k==='planches'||k==='solarint'?'planches~':k==='desert'?'desert~':k==='ferraille'?'ferraille~':k==='naraka'?'naraka~':k==='interieur'?'station':DG_TH[k]&&DG_TH[k].water?'mer~':'ruelle'); FPS.inTx=0; flLoad(k); if(WLIMG[k]) flLoad(k,WLIMG); const T2=FPS.texs[k]=Object.assign({},b,{img:k}); if(DOORIMG[k]) doorImg(k,T2); return T2; } const k0=k; if(k==='crypte~') k='crypte'; if(k==='mer~') k='mer'; if(k==='planches~') k='planches'; if(k==='desert~') k='desert'; if(k==='ferraille~') k='ferraille'; if(k==='naraka~') k='naraka';   /* k0 : la version « ~ » garde sa propre place en cache */
  const N=64, NT=128, buf=c=>{ const o=document.createElement('canvas'); o.width=o.height=NT; const x=o.getContext('2d'); x.imageSmoothingEnabled=false; x.drawImage(c,0,0,NT,NT); return new Uint32Array(x.getImageData(0,0,NT,NT).data.buffer.slice(0)); };
  const mk=draw=>{ const c=document.createElement('canvas'); c.width=c.height=N; const x=c.getContext('2d'); draw(x); return c; };
  let sd=DG_TH[k].seed*9301; const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;
  const noise=(x,a,b,n)=>{ for(let i=0;i<n;i++){ x.fillStyle=`rgba(${a},${rnd()*b})`; x.fillRect(rnd()*N|0,rnd()*N|0,1+rnd()*2|0,1+rnd()*2|0); } };
  let wall,floor,ceil,door,side;
  if(k==='ruelle'){
    /* béton sombre, fenêtres éclairées, enseignes néon, câbles */
    wall=mk(x=>{ x.fillStyle='#211c2c'; x.fillRect(0,0,N,N); x.fillStyle='#2a2438'; x.fillRect(2,2,28,60); x.fillRect(34,2,28,60); noise(x,'0,0,0',.35,300);
      for(let i=0;i<5;i++){ const wx=4+(rnd()*52|0), wy=4+(rnd()*44|0), on=rnd()<.6; x.fillStyle=on?(rnd()<.5?'#ffcf6a':'#7af8ff'):'#120e18'; x.fillRect(wx,wy,7,9); x.fillStyle='rgba(0,0,0,.4)'; x.fillRect(wx,wy+4,7,1); }
      if(rnd()<.8){ const c=rnd()<.5?'#ff3cac':'#2de2ff', ny=10+(rnd()*40|0); x.fillStyle=c; x.fillRect(6,ny,52,3); x.fillStyle=c.replace('#','#')+''; x.globalAlpha=.25; x.fillRect(4,ny-3,56,9); x.globalAlpha=1; }
      x.strokeStyle='#0a0810'; x.lineWidth=1; x.beginPath(); x.moveTo(0,rnd()*N); x.quadraticCurveTo(32,30+rnd()*20,64,rnd()*N); x.stroke(); });
    floor=mk(x=>{ x.fillStyle='#1d1b26'; x.fillRect(0,0,N,N); noise(x,'255,255,255',.06,300); for(let i=0;i<6;i++){ x.fillStyle=rnd()<.5?'rgba(255,60,172,.28)':'rgba(45,226,255,.25)'; x.beginPath(); x.ellipse(rnd()*N,rnd()*N,4+rnd()*8,2+rnd()*3,0,0,7); x.fill(); } x.fillStyle='rgba(255,210,80,.35)'; x.fillRect(30,0,3,N); });
    ceil=mk(x=>{ x.fillStyle='#0d0a14'; x.fillRect(0,0,N,N); });
    door=mk(x=>{ x.fillStyle='#4a4f58'; x.fillRect(0,0,N,N); for(let y=2;y<62;y+=5){ x.fillStyle='#5d636d'; x.fillRect(2,y,60,3); x.fillStyle='#2f333a'; x.fillRect(2,y+3,60,1); } x.fillStyle='#ffd34d'; for(let i=0;i<8;i++){ x.fillRect(i*8,58,4,6); } x.fillStyle='#ff3cac'; x.fillRect(26,6,12,3); noise(x,'0,0,0',.25,150); }); }
  else if(k==='ruines'){
    wall=mk(x=>{ x.fillStyle='#8a8378'; x.fillRect(0,0,N,N); for(let i=0;i<600;i++){ const l=38+rnd()*25; x.fillStyle=`hsl(35,7%,${l}%)`; x.fillRect(rnd()*N|0,rnd()*N|0,2,2); }
      x.fillStyle='#2b2722'; for(let i=0;i<3;i++){ const cx=rnd()*N, cy=rnd()*N; x.beginPath(); for(let k=0;k<7;k++){ const a=k/7*6.28, r=4+rnd()*7; x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r); } x.fill(); }
      x.strokeStyle='#8a4b22'; x.lineWidth=1.5; for(let i=0;i<4;i++){ const a=rnd()*N; x.beginPath(); x.moveTo(a,rnd()*20+40); x.lineTo(a+rnd()*6-3,64); x.stroke(); }
      x.strokeStyle='rgba(20,18,15,.7)'; x.lineWidth=1; for(let i=0;i<4;i++){ let a=rnd()*N,b=0; x.beginPath(); x.moveTo(a,b); for(let k=0;k<8;k++){ a+=rnd()*8-4; b+=8; x.lineTo(a,b); } x.stroke(); }
      x.fillStyle='rgba(60,80,40,.5)'; for(let i=0;i<50;i++) x.fillRect(rnd()*N|0,(50+rnd()*14)|0,1,2); });
    floor=mk(x=>{ x.fillStyle='#6b6255'; x.fillRect(0,0,N,N); for(let i=0;i<70;i++){ const l=25+rnd()*35; x.fillStyle=`hsl(30,9%,${l}%)`; x.fillRect(rnd()*N|0,rnd()*N|0,2+(rnd()*4|0),2+(rnd()*3|0)); } x.fillStyle='rgba(120,140,70,.5)'; for(let i=0;i<40;i++) x.fillRect(rnd()*N|0,rnd()*N|0,1,2); });
    ceil=mk(x=>{ x.fillStyle='#2b2722'; x.fillRect(0,0,N,N); noise(x,'0,0,0',.4,200); });
    door=mk(x=>{ x.fillStyle='#6b3a1d'; x.fillRect(0,0,N,N); for(let i=0;i<500;i++){ x.fillStyle=`hsl(${18+rnd()*15},${45+rnd()*20}%,${18+rnd()*22}%)`; x.fillRect(rnd()*N|0,rnd()*N|0,2,2); } x.fillStyle='#3a2414'; x.fillRect(0,20,N,3); x.fillRect(0,44,N,3); x.fillStyle='#1a1008'; x.beginPath(); x.ellipse(44,14,6,4,0,0,7); x.fill(); }); }
  else if(k==='desert'){
    wall=mk(x=>{ for(let y=0;y<N;y++){ const v=Math.sin(y*.35+rnd()*.6)*6+Math.sin(y*.11)*5; x.fillStyle=`hsl(${28+v*.4},${52+v}%,${50+v}%)`; x.fillRect(0,y,N,1); } for(let i=0;i<400;i++){ x.fillStyle=`rgba(${rnd()<.5?'90,50,20':'255,230,180'},.25)`; x.fillRect(rnd()*N|0,rnd()*N|0,2,1); }
      x.strokeStyle='rgba(90,50,20,.45)'; for(let i=0;i<3;i++){ const y=rnd()*N; x.beginPath(); x.moveTo(0,y); x.bezierCurveTo(20,y+4,40,y-4,64,y+2); x.stroke(); } });
    floor=mk(x=>{ x.fillStyle='#d9b878'; x.fillRect(0,0,N,N); for(let y=0;y<N;y+=6){ x.strokeStyle='rgba(160,110,50,.35)'; x.beginPath(); x.moveTo(0,y); for(let xx=0;xx<=N;xx+=8) x.lineTo(xx,y+Math.sin(xx*.2+y)*2); x.stroke(); } for(let i=0;i<300;i++){ x.fillStyle=`rgba(${rnd()<.5?'255,240,200':'150,100,50'},.3)`; x.fillRect(rnd()*N|0,rnd()*N|0,1,1); } });
    ceil=mk(x=>{ x.fillStyle='#8a5a2a'; x.fillRect(0,0,N,N); });
    door=mk(x=>{ x.fillStyle='#b5874a'; x.fillRect(0,0,N,N); for(let i=0;i<5;i++){ const v=(rnd()*20)|0; x.fillStyle=`hsl(30,40%,${32+v/2}%)`; x.fillRect(4+i*12,2,10,60); } x.fillStyle='#4a3420'; x.fillRect(2,14,60,4); x.fillRect(2,46,60,4); x.fillStyle='#d9c08a'; x.fillRect(30,0,4,6); }); }
  else if(k==='blanc'){
    /* espace blanc « construct » : dalles blanches à fin quadrillage */
    floor=mk(x=>{ x.fillStyle='#f3f3f1'; x.fillRect(0,0,N,N); x.fillStyle='#d6d8dc'; x.fillRect(0,0,N,1); x.fillRect(0,0,1,N); });
    wall=mk(x=>{ x.fillStyle='#f6f6f4'; x.fillRect(0,0,N,N); x.fillStyle='#e2e3e6'; x.fillRect(0,0,N,1); x.fillRect(0,0,1,N); });
    ceil=mk(x=>{ x.fillStyle='#fafaf8'; x.fillRect(0,0,N,N); x.fillStyle='#e4e5e8'; x.fillRect(0,0,N,1); x.fillRect(0,0,1,N); });
    door=mk(x=>{ x.fillStyle='#eceef0'; x.fillRect(0,0,N,N); x.strokeStyle='#b9bcc2'; x.lineWidth=2; x.strokeRect(5,3,54,60); x.fillStyle='#9aa0a8'; x.fillRect(50,30,4,6); }); }
  else if(k==='rondins'){
    /* palissade de troncs d'arbre naturels : verticaux, écorce crevassée, largeurs inégales */
    wall=mk(x=>{ x.fillStyle='#120b05'; x.fillRect(0,0,N,N); let p=0; const T=[]; while(p<N){ const w=Math.min(N-p,11+(rnd()*8|0)); T.push([p,w]); p+=w; } if(T.length>1&&T[T.length-1][1]<8){ const l=T.pop(); T[T.length-1][1]+=l[1]; }
      T.forEach(([x0,w])=>{ const hue=22+rnd()*10, sat=22+rnd()*14, b0=14+rnd()*8;
        for(let xx=1;xx<w-1;xx++){ const u=(xx+.5)/w, l=Math.pow(Math.sin(u*Math.PI),.7); for(let y=0;y<N;y++){ const n=Math.sin(y*.9+x0*1.7+xx*.3)*1.5; x.fillStyle=`hsl(${hue},${sat}%,${b0+l*20+n}%)`; x.fillRect(x0+xx,y,1,1); } }
        for(let i=0;i<w*2;i++){ const cx=x0+1+rnd()*(w-2)|0, cy=rnd()*N|0, ln=4+(rnd()*12|0); x.fillStyle=`rgba(15,8,3,${.45+rnd()*.35})`; x.fillRect(cx,cy,1,ln); x.fillStyle='rgba(190,150,110,.18)'; x.fillRect(cx+1,cy,1,ln-1); }
        if(rnd()<.6){ const ky=8+rnd()*48|0, kx=x0+w/2; x.fillStyle='rgba(20,10,4,.85)'; x.beginPath(); x.ellipse(kx,ky,2.5,3.5,0,0,7); x.fill(); x.strokeStyle='rgba(120,85,50,.6)'; x.beginPath(); x.ellipse(kx,ky,4,5.5,0,0,7); x.stroke(); }
        if(rnd()<.5){ x.fillStyle=`rgba(70,110,40,${.25+rnd()*.25})`; for(let i=0;i<14;i++) x.fillRect(x0+1+rnd()*(w-2)|0,40+rnd()*24|0,1+(rnd()*2|0),1); } }); });
    floor=mk(x=>{ x.fillStyle='#5a4630'; x.fillRect(0,0,N,N); noise(x,'0,0,0',.35,500); for(let i=0;i<40;i++){ x.fillStyle=`hsl(${70+rnd()*30},30%,${20+rnd()*15}%)`; x.fillRect(rnd()*N|0,rnd()*N|0,2,1); } });
    ceil=mk(x=>{ x.fillStyle='#3a2512'; x.fillRect(0,0,N,N); for(let i=0;i<4;i++){ for(let xx=0;xx<16;xx++){ const l=Math.sin((xx+.5)/16*Math.PI); x.fillStyle=`hsl(26,40%,${8+l*22}%)`; x.fillRect(i*16+xx,0,1,N); } } noise(x,'0,0,0',.3,200); });
    door=mk(x=>{ x.fillStyle='#4a3018'; x.fillRect(0,0,N,N); for(let i=0;i<5;i++){ for(let xx=0;xx<12;xx++){ const l=Math.sin((xx+.5)/12*Math.PI); x.fillStyle=`hsl(28,40%,${12+l*24}%)`; x.fillRect(2+i*12+xx,0,1,N); } } x.fillStyle='#2a1a0c'; x.fillRect(0,14,N,4); x.fillRect(0,46,N,4); x.fillStyle='#111'; x.fillRect(50,30,4,6); }); }
  else if(k==='planches'){
    /* planches clouées */
    const board=(x,vert,base)=>{ const W=vert?10:12; for(let p=0;p*W<N;p++){ const hue=26+rnd()*8, L=base+rnd()*12; x.fillStyle=`hsl(${hue},45%,${L}%)`; if(vert) x.fillRect(p*W,0,W,N); else x.fillRect(0,p*W,N,W);
        for(let i=0;i<26;i++){ x.fillStyle=`hsla(${hue},40%,${L-10+rnd()*20}%,.6)`; if(vert) x.fillRect(p*W+1+rnd()*(W-2)|0,rnd()*N|0,1,4+(rnd()*10|0)); else x.fillRect(rnd()*N|0,p*W+1+rnd()*(W-2)|0,4+(rnd()*10|0),1); }
        x.fillStyle='rgba(30,18,8,.85)'; if(vert) x.fillRect(p*W,0,1,N); else x.fillRect(0,p*W,N,1);
        x.fillStyle='#2b2b2b'; if(vert){ x.fillRect(p*W+2,6,2,2); x.fillRect(p*W+W-4,6,2,2); x.fillRect(p*W+2,56,2,2); x.fillRect(p*W+W-4,56,2,2); } else { const o=(p*17)%40+6; x.fillRect(o,p*W+2,2,2); x.fillRect(o,p*W+W-4,2,2); } } };
    wall=mk(x=>{ board(x,true,32); x.fillStyle='rgba(40,25,10,.9)'; x.fillRect(0,8,N,4); x.fillRect(0,52,N,4); });
    floor=mk(x=>board(x,false,30)); ceil=mk(x=>board(x,false,22));
    door=mk(x=>{ board(x,true,40); x.fillStyle='#3a2410'; x.fillRect(4,14,56,5); x.fillRect(4,46,56,5); x.save(); x.translate(8,46); x.rotate(-.55); x.fillRect(0,0,58,5); x.restore(); x.fillStyle='#111'; x.fillRect(50,30,4,5); }); }
  else if(k==='plage'){
    floor=mk(x=>{ x.fillStyle='#ead39b'; x.fillRect(0,0,N,N); for(let i=0;i<700;i++){ x.fillStyle=`rgba(${rnd()<.55?'255,248,220':'170,130,70'},${.25+rnd()*.35})`; x.fillRect(rnd()*N|0,rnd()*N|0,1,1); }
      x.strokeStyle='rgba(190,150,90,.35)'; for(let y=8;y<N;y+=14){ x.beginPath(); x.moveTo(0,y); for(let xx=0;xx<=N;xx+=8) x.lineTo(xx,y+Math.sin(xx*.18+y)*1.5); x.stroke(); }
      for(let i=0;i<4;i++){ x.fillStyle='rgba(250,245,235,.9)'; x.fillRect(rnd()*N|0,rnd()*N|0,2,1); } });
    wall=mk(x=>{ for(let i=0;i<8;i++){ const l=30+rnd()*14; x.fillStyle=`hsl(${28+rnd()*8},38%,${l}%)`; x.fillRect(i*8,0,8,N); x.fillStyle='rgba(40,25,10,.55)'; x.fillRect(i*8,0,1,N); }
      for(let i=0;i<260;i++){ x.fillStyle=`rgba(${rnd()<.5?'60,40,20':'230,210,170'},.25)`; x.fillRect(rnd()*N|0,rnd()*N|0,1,2+(rnd()*4|0)); } x.fillStyle='#5a4228'; x.fillRect(0,10,N,3); x.fillRect(0,50,N,3); });
    ceil=mk(x=>{ x.fillStyle='#c9a35e'; x.fillRect(0,0,N,N); for(let i=0;i<500;i++){ x.fillStyle=`hsl(${38+rnd()*10},${45+rnd()*15}%,${40+rnd()*25}%)`; x.fillRect(rnd()*N|0,rnd()*N|0,1,3+(rnd()*5|0)); } });
    door=mk(x=>{ x.fillStyle='#8a6a3e'; x.fillRect(0,0,N,N); for(let i=0;i<6;i++){ x.fillStyle=`hsl(40,${35+rnd()*10}%,${45+rnd()*12}%)`; x.fillRect(3+i*10,2,8,60); x.fillStyle='rgba(60,40,20,.5)'; for(let y=8;y<60;y+=13) x.fillRect(3+i*10,y,8,2); } x.fillStyle='#4a3420'; x.fillRect(2,18,60,3); x.fillRect(2,44,60,3); }); }
  else if(k==='mer'){
    const wv=(x,b)=>{ x.fillStyle=b; x.fillRect(0,0,N,N); for(let y=0;y<N;y+=4){ for(let xx=0;xx<N;xx+=2){ const v=Math.sin(xx*.2+y*.5)+Math.sin(xx*.07-y*.3); x.fillStyle=`rgba(${v>1.1?'220,245,255,.55':v>.4?'120,200,240,.35':v<-1.1?'5,40,80,.45':'20,90,150,.2'})`; x.fillRect(xx,y,2,2); } }
      for(let i=0;i<14;i++){ x.fillStyle='rgba(255,255,255,.75)'; x.fillRect(rnd()*N|0,rnd()*N|0,2+(rnd()*3|0),1); } };
    floor=mk(x=>wv(x,'#2d7fb5')); wall=mk(x=>wv(x,'#22679a')); ceil=mk(x=>wv(x,'#2d7fb5')); door=wall; }
  else if(k==='jungle'){
    wall=mk(x=>{ x.fillStyle='#0f2a12'; x.fillRect(0,0,N,N); for(let i=0;i<140;i++){ const cx=rnd()*N, cy=rnd()*N, r=3+rnd()*6, l=18+rnd()*30; x.fillStyle=`hsl(${95+rnd()*35},${45+rnd()*25}%,${l}%)`; x.beginPath(); x.ellipse(cx,cy,r,r*.45,rnd()*3,0,7); x.fill(); }
      x.strokeStyle='#4a3a1c'; x.lineWidth=2; for(let i=0;i<2;i++){ const a=rnd()*N; x.beginPath(); x.moveTo(a,0); x.bezierCurveTo(a+8,20,a-8,40,a+4,64); x.stroke(); }
      for(let i=0;i<6;i++){ x.fillStyle=rnd()<.5?'#ff5a8a':'#ffd34d'; x.fillRect(rnd()*N|0,rnd()*N|0,2,2); } });
    floor=mk(x=>{ x.fillStyle='#2e2416'; x.fillRect(0,0,N,N); for(let i=0;i<60;i++){ x.fillStyle=`hsl(${90+rnd()*40},40%,${15+rnd()*20}%)`; x.beginPath(); x.ellipse(rnd()*N,rnd()*N,2+rnd()*4,1+rnd()*2,rnd()*3,0,7); x.fill(); } noise(x,'0,0,0',.3,200); });
    ceil=mk(x=>leafCeil(x,N,rnd,95,140,10,30));
    door=mk(x=>{ x.fillStyle='rgba(0,0,0,0)'; x.fillStyle='#0f2a12'; x.fillRect(0,0,N,N); for(let i=0;i<12;i++){ const a=i*5.4+2; x.strokeStyle=`hsl(${100+rnd()*30},50%,${22+rnd()*20}%)`; x.lineWidth=2; x.beginPath(); x.moveTo(a,0); for(let y=0;y<=N;y+=8) x.lineTo(a+Math.sin(y*.3+i)*2,y); x.stroke(); for(let y=4;y<N;y+=9){ x.fillStyle=`hsl(${100+rnd()*30},55%,${28+rnd()*15}%)`; x.fillRect(a-2,y,4,3); } } }); }
  else if(k==='hub'){
    /* béton brut : taches, fissures, éclats */
    floor=mk(x=>{ x.fillStyle='#86837c'; x.fillRect(0,0,N,N); for(let i=0;i<900;i++){ const l=40+rnd()*22; x.fillStyle=`hsl(40,4%,${l}%)`; x.fillRect(rnd()*N|0,rnd()*N|0,1+(rnd()*2|0),1); }
      for(let i=0;i<7;i++){ x.fillStyle=`rgba(30,28,25,${.08+rnd()*.15})`; x.beginPath(); x.ellipse(rnd()*N,rnd()*N,3+rnd()*9,2+rnd()*6,rnd()*3,0,7); x.fill(); }
      x.strokeStyle='rgba(25,24,22,.55)'; x.lineWidth=1; for(let i=0;i<3;i++){ let a=rnd()*N, b=rnd()*N; x.beginPath(); x.moveTo(a,b); for(let k=0;k<6;k++){ a+=rnd()*10-5; b+=rnd()*10-3; x.lineTo(a,b); } x.stroke(); }
      x.fillStyle='rgba(255,255,255,.18)'; for(let i=0;i<30;i++) x.fillRect(rnd()*N|0,rnd()*N|0,1,1); });
    wall=mk(x=>{ x.fillStyle='#4a4844'; x.fillRect(0,0,N,N); noise(x,'0,0,0',.3,400); });
    ceil=mk(x=>{ x.fillStyle='#000'; x.fillRect(0,0,N,N); });
    door=wall; }
  else if(k==='prairie'){
    const g2=x=>{ for(let i=0;i<N;i++){ const h=3+(rnd()*6|0); x.fillStyle=`hsl(${90+rnd()*25},50%,${28+rnd()*18}%)`; x.fillRect(i,0,1,h); } };
    const g=(x,b,n,lo,hi)=>{ x.fillStyle=b; x.fillRect(0,0,N,N); for(let i=0;i<n;i++){ const L=lo+rnd()*(hi-lo); x.fillStyle=`hsl(${85+rnd()*30},${45+rnd()*20}%,${L}%)`; x.fillRect(rnd()*N|0,rnd()*N|0,1+(rnd()*2|0),2+(rnd()*3|0)); } };
    wall=mk(x=>{ g(x,'#2f4f22',900,14,38); for(let i=0;i<26;i++){ x.fillStyle=`rgba(${rnd()<.5?'255,240,140':'255,170,200'},.9)`; x.fillRect(rnd()*N|0,rnd()*N|0,2,2); } x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(0,58,N,6); });
    floor=mk(x=>{ g(x,'#5f8a36',700,30,52); x.fillStyle='rgba(120,90,50,.25)'; for(let i=0;i<10;i++) x.fillRect(rnd()*N|0,rnd()*N|0,3,2); });
    ceil=mk(x=>leafCeil(x,N,rnd,85,120,20,42));
    side=mk(x=>{ x.fillStyle='#6b4a2e'; x.fillRect(0,0,N,N); for(let i=0;i<500;i++){ x.fillStyle=`hsl(${25+rnd()*12},${30+rnd()*15}%,${18+rnd()*18}%)`; x.fillRect(rnd()*N|0,rnd()*N|0,1+(rnd()*2|0),1+(rnd()*2|0)); }
      x.fillStyle='#8a8478'; for(let i=0;i<8;i++){ x.fillRect(rnd()*N|0,10+rnd()*50|0,3+(rnd()*3|0),2+(rnd()*2|0)); } g2(x); });
    door=mk(x=>{ x.fillStyle='#2f4f22'; x.fillRect(0,0,N,N); x.fillStyle='#8a6638'; for(let i=0;i<5;i++) x.fillRect(6+i*12,8,6,56); x.fillRect(4,16,56,5); x.fillRect(4,44,56,5); x.save(); x.translate(6,44); x.rotate(-.5); x.fillRect(0,0,64,5); x.restore(); noise(x,'0,0,0',.25,140); }); }
  else if(k==='station'){
    wall=mk(x=>{ x.fillStyle='#5e6f7a'; x.fillRect(0,0,N,N); x.fillStyle='#6d808c'; x.fillRect(2,2,28,60); x.fillRect(34,2,28,60); x.fillStyle='#46545e'; x.fillRect(0,30,N,4); x.fillStyle='#2fd4e8'; x.fillRect(4,31,56,2);
      x.fillStyle='#3a464e'; [[5,5],[27,5],[5,58],[27,58],[37,5],[59,5],[37,58],[59,58]].forEach(([a,b])=>x.fillRect(a-1,b-1,2,2)); noise(x,'0,0,0',.25,220); });
    floor=mk(x=>{ x.fillStyle='#3d464c'; x.fillRect(0,0,N,N); x.fillStyle='#2a3136'; for(let i=0;i<N;i+=8){ x.fillRect(i,0,2,N); x.fillRect(0,i,N,2); } noise(x,'255,255,255',.08,160); });
    door=mk(x=>{ x.fillStyle='#4f5b63'; x.fillRect(0,0,N,N); x.fillStyle='#6b7a84'; x.fillRect(6,4,52,58); x.fillStyle='#e8b52a'; for(let i=-N;i<N;i+=10){ x.save(); x.beginPath(); x.rect(6,48,52,10); x.clip(); x.beginPath(); x.moveTo(i,58); x.lineTo(i+10,48); x.lineTo(i+15,48); x.lineTo(i+5,58); x.fill(); x.restore(); }
      x.fillStyle='#2b343a'; x.fillRect(31,4,2,44); x.fillStyle='#ff5a4a'; x.fillRect(48,22,4,6); noise(x,'0,0,0',.2,120); });
    ceil=mk(x=>{ x.fillStyle='#262d33'; x.fillRect(0,0,N,N); x.fillStyle='#1b2025'; x.fillRect(0,0,N,3); x.fillRect(0,0,3,N); x.fillStyle='#7fe8f5'; x.fillRect(26,26,12,12); noise(x,'0,0,0',.3,120); }); }
  else {
    const crypt=k==='crypte', base=crypt?'#6b5242':'#7c7a74', mortar=crypt?'#2e231c':'#3c3b38';
    wall=mk(x=>{ x.fillStyle=mortar; x.fillRect(0,0,N,N); for(let r=0;r<4;r++){ const off=r%2?16:0; for(let c=-1;c<3;c++){ const v=(rnd()*24-12)|0; x.fillStyle=`hsl(${crypt?22:40},${crypt?24:5}%,${(crypt?36:46)+v/2}%)`; x.fillRect(c*32+off+1,r*16+1,30,14); } }
      noise(x,'0,0,0',.35,300); noise(x,'255,255,255',.12,120); if(crypt){ x.fillStyle='rgba(70,110,50,.55)'; for(let i=0;i<40;i++) x.fillRect(rnd()*N|0,(48+rnd()*16)|0,2,2); } });
    floor=mk(x=>{ x.fillStyle=crypt?'#3d3128':'#57554f'; x.fillRect(0,0,N,N); x.strokeStyle=crypt?'#271e18':'#3a3935'; x.lineWidth=2; for(let i=0;i<2;i++) for(let j=0;j<2;j++) x.strokeRect(i*32+1,j*32+1,30,30); noise(x,'0,0,0',.3,260); noise(x,'255,255,255',.08,90); });
    door=mk(x=>{ x.fillStyle=mortar; x.fillRect(0,0,N,N); for(let i=0;i<6;i++){ const v=(rnd()*14-7)|0; x.fillStyle=`hsl(26,${crypt?30:38}%,${(crypt?22:28)+v/2}%)`; x.fillRect(6+i*9,3,8,61); }
      noise(x,'0,0,0',.3,200); x.fillStyle='#2a2a2c'; x.fillRect(6,12,53,5); x.fillRect(6,46,53,5); x.fillStyle='#55555a'; [[10,14],[54,14],[10,48],[54,48]].forEach(([a,b])=>x.fillRect(a,b,2,2));
      x.strokeStyle='#b8a46a'; x.lineWidth=2; x.beginPath(); x.arc(48,33,4,0,Math.PI*2); x.stroke(); });
    ceil=mk(x=>{ x.fillStyle=crypt?'#231b16':'#2f2e2b'; x.fillRect(0,0,N,N); noise(x,'0,0,0',.4,260); noise(x,'255,255,255',.05,60); }); }
    const T={wall,floor,ceil,door,N:NT}; for(const f in THF){ const im=thImg(k,THF[f]); T[f]=buf(im||T[f]); } { const im=thImg(k,'flanc'); T.side=im||side?buf(im||side):T.wall; } if(DOORIMG[k]&&!FLIMG[k]) doorImg(k,T); return FPS.texs[k0]=T; }
/* heure du jour (molette du MJ) : soleil, coucher, lune et étoiles */
