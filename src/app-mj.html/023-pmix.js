const pmix=(f,c)=>{ const a=(c>>>24)/255, b=1-a; return (0xff000000|((((f>>16)&255)*b+((c>>16)&255)*a)<<16)|((((f>>8)&255)*b+((c>>8)&255)*a)<<8)|(((f&255)*b+(c&255)*a)|0))>>>0; };
function pathCanvas(pm){ if(pm.cv) return pm.cv; const c=document.createElement('canvas'); c.width=pm.W; c.height=pm.H; const x=c.getContext('2d'), id=x.createImageData(pm.W,pm.H); new Uint32Array(id.data.buffer).set(pm.C); x.putImageData(id,0,0); return pm.cv=c; }
function drawDgLater(){ if(!DG.raf) DG.raf=requestAnimationFrame(()=>{ DG.raf=0; drawDg(); }); }
function drawDg(){ const cv=$('dgn'); if(!cv) return; const r=board.getBoundingClientRect();
  if(!dgOn()||!r.width){ cv.hidden=true; return; } cv.hidden=false;
  const dpr=typeof NETVIEW!=='undefined'&&NETVIEW?1:Math.min(2,devicePixelRatio||1), W=Math.round(r.width*dpr), H=Math.round(r.height*dpr);
  if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; }
  Object.assign(cv.style,{left:(-V.x/V.z)+'px',top:(-V.y/V.z)+'px',width:(r.width/V.z)+'px',height:(r.height/V.z)+'px'});
  const x=cv.getContext('2d'), T=dgTheme(); x.setTransform(1,0,0,1,0,0); x.fillStyle=T.rock; x.fillRect(0,0,W,H);
  x.setTransform(dpr*V.z,0,0,dpr*V.z,dpr*V.x,dpr*V.y);
  const i0=Math.floor(-V.x/V.z/CELL)-1, j0=Math.floor(-V.y/V.z/CELL)-1, i1=i0+Math.ceil(r.width/V.z/CELL)+2, j1=j0+Math.ceil(r.height/V.z/CELL)+2;
  /* roche : hachures discrètes */
  x.strokeStyle='rgba(255,255,255,.035)'; x.lineWidth=2/V.z; x.beginPath();
  for(let k=i0+j0;k<i1+j1;k+=1){ x.moveTo(k*CELL-j0*CELL,j0*CELL); x.lineTo(k*CELL-j1*CELL,j1*CELL); } x.stroke();
  const C=S.dg.c, cells=[]; for(const k in C){ const p=k.indexOf(','), i=+k.slice(0,p), j=+k.slice(p+1); if(i>=i0&&i<=i1&&j>=j0&&j<=j1) cells.push([i,j]); }
  cells.forEach(([i,j])=>{ const f=dgAt(i,j); x.fillStyle=dgPlanPat(f.th,x)||DG_TH[f.th].floor2d; x.fillRect(i*CELL-.5,j*CELL-.5,CELL+1,CELL+1); });
  { const pm=pathMask(); if(pm){ x.save(); x.imageSmoothingEnabled=false; x.drawImage(pathCanvas(pm),pm.x0*CELL,pm.y0*CELL,pm.W/PATH_R*CELL,pm.H/PATH_R*CELL); x.restore(); } }   /* sentiers */
  /* plafonds posés (CIEL) : cadre pointillé et hauteur */
  { const CL=S.dg.cl||{}; x.save(); x.fillStyle='rgba(0,0,0,.2)';
    for(const k in CL){ const o=CL[k]; if(o.no) continue; const p=k.indexOf(','), i=+k.slice(0,p), j=+k.slice(p+1); if(i<i0||i>i1||j<j0||j>j1) continue; x.fillRect(i*CELL,j*CELL,CELL,CELL); } x.restore(); }
  /* relief : plus clair en hauteur, plus sombre en creux ; falaises (plus de 50 cm) en trait roux */
  const HH={}, hk=[]; for(const k in HH){ const p=k.indexOf(','), i=+k.slice(0,p), j=+k.slice(p+1); if(i<i0||i>i1||j<j0||j>j1) continue; const v=+HH[k]; hk.push([i,j,v]);
    x.fillStyle=v>0?`rgba(255,255,255,${Math.min(.55,.08+v*.09)})`:`rgba(0,0,0,${Math.min(.6,.08-v*.12)})`; x.fillRect(i*CELL,j*CELL,CELL,CELL); }
  x.strokeStyle='#c0612e'; x.lineWidth=Math.max(3,2.5/V.z); x.lineCap='round'; x.beginPath();
  cells.forEach(([i,j])=>{ const h=dgH(i,j); if(dgOpen(i+1,j)&&Math.abs(dgH(i+1,j)-h)>.5001){ x.moveTo((i+1)*CELL,j*CELL+4); x.lineTo((i+1)*CELL,(j+1)*CELL-4); } if(dgOpen(i,j+1)&&Math.abs(dgH(i,j+1)-h)>.5001){ x.moveTo(i*CELL+4,(j+1)*CELL); x.lineTo((i+1)*CELL-4,(j+1)*CELL); } });
  x.stroke();
  if(DGED()&&V.z*CELL>=34&&hk.length){ x.font='700 13px Bastos,Quicksand,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; hk.forEach(([i,j,v])=>{ x.fillStyle=dgOpen(i,j)?'rgba(20,20,30,.62)':'rgba(255,255,255,.5)'; x.fillText((v>0?'+':'')+String(v).replace('.',','),(i+.5)*CELL,(j+.5)*CELL); }); }
  if(S.grid!==false){ x.strokeStyle='rgba(0,0,0,.13)'; x.lineWidth=1.2/V.z; x.beginPath(); cells.forEach(([i,j])=>{ x.rect(i*CELL,j*CELL,CELL,CELL); }); x.stroke(); }
  x.lineCap='square';
  [false,true].forEach(inv=>{ x.strokeStyle=inv?'rgba(255,255,255,.55)':T.wall2d; x.lineWidth=inv?2/V.z+1:Math.max(5,3/V.z); x.setLineDash(inv?[7,6]:[]); x.beginPath();
    cells.forEach(([i,j])=>{ if(dgWB(i,j)) return; const f=dgAt(i,j); const X=i*CELL, Y=j*CELL, ed=(a,b)=>!dgOpen(a,b)&&!dgWB(a,b)&&!dgEW(i,j,a,b)&&true===inv;
      if(ed(i,j-1)){ x.moveTo(X,Y); x.lineTo(X+CELL,Y); } if(ed(i,j+1)){ x.moveTo(X,Y+CELL); x.lineTo(X+CELL,Y+CELL); }
      if(ed(i-1,j)){ x.moveTo(X,Y); x.lineTo(X,Y+CELL); } if(ed(i+1,j)){ x.moveTo(X+CELL,Y); x.lineTo(X+CELL,Y+CELL); } });
    x.stroke(); }); x.setLineDash([]);
  /* MURS tracés sur les arêtes */
  { const EE=S.dg.ew||{}; x.save(); x.lineCap='round';
    for(const pass of [0,1]) for(const k in EE){ const o=EE[k], [ax,ay,bx,by]=dgEdgeSeg(k);
      if(o.inv){ if(pass){ x.setLineDash([6/V.z+3,5/V.z+3]); x.strokeStyle='rgba(255,255,255,.9)'; x.lineWidth=Math.max(3,2/V.z)+1; x.beginPath(); x.moveTo(ax,ay); x.lineTo(bx,by); x.stroke(); x.setLineDash([]); } continue; } if(Math.max(ax,bx)<i0*CELL||Math.min(ax,bx)>(i1+1)*CELL||Math.max(ay,by)<j0*CELL||Math.min(ay,by)>(j1+1)*CELL) continue; const th=DG_TH[o.t]||DG_TH.pierre;
      x.strokeStyle=pass?th.sw:'rgba(0,0,0,.7)'; x.lineWidth=pass?Math.max(5,3/V.z)+2:Math.max(5,3/V.z)+6; x.beginPath(); x.moveTo(ax,ay); x.lineTo(bx,by); x.stroke();
      if(pass&&o.win){ const mx=(ax+bx)/2, my=(ay+by)/2, hx=(bx-ax)*.3, hy=(by-ay)*.3; x.strokeStyle='#bfe8ff'; x.lineWidth=Math.max(2,1.5/V.z)+1; x.beginPath(); x.moveTo(mx-hx,my-hy); x.lineTo(mx+hx,my+hy); x.stroke(); } }
    if(DGED()&&V.z*CELL>=80){ x.font='800 11px Bastos,Quicksand,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; for(const k in EE){ if(EE[k].inv) continue; const [ax,ay,bx,by]=dgEdgeSeg(k); x.fillStyle='rgba(20,20,30,.8)'; x.fillText(String(EE[k].h).replace('.',','),(ax+bx)/2+(ax===bx?9:0),(ay+by)/2+(ay===by?-9:0)); } }
    x.restore(); }
  /* blocs de MUR : pleins, couleur de leur texture, hauteur */
  { const WW=S.dg.w||{}; x.font='800 13px Bastos,Quicksand,sans-serif'; x.textAlign='center'; x.textBaseline='middle';
    for(const k in WW){ const o=WW[k]; if(o.no) continue; const p=k.indexOf(','), i=+k.slice(0,p), j=+k.slice(p+1); if(i<i0||i>i1||j<j0||j>j1) continue; const th=DG_TH[o.t]||DG_TH.pierre;
      x.fillStyle=th.sw; x.fillRect(i*CELL-.5,j*CELL-.5,CELL+1,CELL+1); x.fillStyle='rgba(0,0,0,.28)'; x.fillRect(i*CELL+4,j*CELL+4,CELL-8,CELL-8);
      if(DGED()&&V.z*CELL>=30){ x.fillStyle='rgba(255,255,255,.85)'; x.fillText(String(o.h).replace('.',','),(i+.5)*CELL,(j+.5)*CELL); } } }
  /* supports : le dessus du bar ou de la table */
  { const SP=S.dg.sup||{}, SG=!isPlayer&&DG.glow&&SP[DG.glow[0]+','+DG.glow[1]]?new Set(supGroup(DG.glow[0]+','+DG.glow[1])):null; for(const k in SP){ const p=k.indexOf(','), i=+k.slice(0,p), j=+k.slice(p+1); if(i<i0||i>i1||j<j0||j>j1) continue; const o=SP[k], I=supImg(o.s+'-top'), sm=(a,b)=>{ const q=dgSup(a,b); return q&&q.k===o.k&&q.s===o.s; };
    const m=o.k==='table'?6:2, X=i*CELL+(sm(i-1,j)?0:m), Y=j*CELL+(sm(i,j-1)?0:m), X2=(i+1)*CELL-(sm(i+1,j)?0:m), Y2=(j+1)*CELL-(sm(i,j+1)?0:m);
    x.save(); if(SG&&SG.has(k)){ x.shadowColor='#ffd84a'; x.shadowBlur=Math.max(10,16*V.z); x.fillStyle='#ffd84a'; x.fillRect(X,Y,X2-X,Y2-Y); } x.restore(); x.fillStyle='rgba(0,0,0,.35)'; x.fillRect(X+3,Y+4,X2-X,Y2-Y); if(I&&I.im){ x.imageSmoothingEnabled=false; x.drawImage(I.im,X,Y,X2-X,Y2-Y); } else { x.fillStyle='#6b4a2c'; x.fillRect(X,Y,X2-X,Y2-Y); }
    x.save(); if(SG&&SG.has(k)){ x.shadowColor='#ffd84a'; x.shadowBlur=Math.max(10,16*V.z); x.strokeStyle='#ffd84a'; x.lineWidth=3; } else { x.strokeStyle='rgba(20,12,6,.8)'; x.lineWidth=1.5; } x.beginPath(); if(!sm(i-1,j)){ x.moveTo(X,Y); x.lineTo(X,Y2); } if(!sm(i+1,j)){ x.moveTo(X2,Y); x.lineTo(X2,Y2); } if(!sm(i,j-1)){ x.moveTo(X,Y); x.lineTo(X2,Y); } if(!sm(i,j+1)){ x.moveTo(X,Y2); x.lineTo(X2,Y2); } x.stroke(); x.restore(); } }
  /* écrans */
  { const SC=S.dg.scr||{}, now=performance.now(); let anim=false; for(const k in SC){ const p=k.indexOf(','), i=+k.slice(0,p), j=+k.slice(p+1); if(i<i0||i>i1||j<j0||j>j1) continue; const cv=scrCanvas('2d'+k,SC[k],0); if(!cv) continue;
      const r=cv.width/cv.height, w=CELL*.62, h=w/r; x.save(); x.imageSmoothingEnabled=false; if(!isPlayer&&DG.glow&&DG.glow[0]===i&&DG.glow[1]===j){ x.shadowColor='#ffd84a'; x.shadowBlur=Math.max(10,16*V.z); x.drawImage(cv,(i+.5)*CELL-w/2,(j+.5)*CELL+CELL*.3-h,w,h); } x.drawImage(cv,(i+.5)*CELL-w/2,(j+.5)*CELL+CELL*.3-h,w,h); x.restore(); }
    if(anim&&!DG.scrT){ DG.scrT=setTimeout(()=>{ DG.scrT=0; drawDgLater(); },120); } }
  /* cadres accrochés */
  { const P=S.dg.pic||{}; for(const k in P){ const C=picCanvas(P[k]); if(!C) continue; const [ek]=k.split('|'), [ax,ay,bx,by]=dgEdgeSeg(ek), [ci,cj]=swCell(k), mx=(ax+bx)/2, my=(ay+by)/2, px=mx+((ci+.5)*CELL-mx)*.2, py=my+((cj+.5)*CELL-my)*.2, h=CELL*.6, w=h*C.w/C.h;
    x.save(); x.imageSmoothingEnabled=false; if(!isPlayer&&DG.picSel===k){ x.shadowColor='#ffd84a'; x.shadowBlur=14; } x.drawImage(C.im,px-w/2,py-h/2,w,h); x.restore(); } }
  /* interrupteurs et leurs câbles */
  { const SW=S.dg.sw||{}, CBL=!isPlayer&&(tool==='dgn'||DG.linkSw||DG.swSel);
    for(const k in SW){ const o=SW[k], [px,py]=swPos(k), I=supImg('../inter/sw-'+o.s); if(CBL) (o.links||[]).forEach(L=>{ const q=swLinkPos(L); if(!q) return; x.save(); x.strokeStyle=DG.swSel===k?'#ffb020':'rgba(255,176,32,.55)'; x.lineWidth=(DG.swSel===k?3:2)/Math.max(.5,V.z)+.5; x.setLineDash([6,5]); x.beginPath(); x.moveTo(px,py); x.quadraticCurveTo((px+q[0])/2,Math.max(py,q[1])+CELL*.4,q[0],q[1]); x.stroke(); x.restore(); });
      if(I&&I.im){ const h=CELL*.36, w=h*I.w/I.h; x.save(); x.imageSmoothingEnabled=false; if(DG.swSel===k&&!isPlayer){ x.shadowColor='#ffd84a'; x.shadowBlur=14; } x.drawImage(I.im,px-w/2,py-h/2,w,h); x.restore(); } } }
  /* sélection : l'objet luit autour de sa silhouette */
  const GS=!isPlayer&&DG.glow, glw=(i,j)=>GS&&GS[0]===i&&GS[1]===j, glo=()=>{ x.shadowColor='#ffd84a'; x.shadowBlur=Math.max(10,16*V.z); x.shadowOffsetX=0; x.shadowOffsetY=0; };
  /* végétation */
  const VV=S.dg.veg||{}; for(const k in VV){ const p=k.indexOf(','), i=+k.slice(0,p), j=+k.slice(p+1); if(i<i0||i>i1||j<j0||j>j1) continue; const o=vegImg(VV[k]); if(!o.px) continue;
    const big=VV[k].endsWith('-arbre'), sz=CELL*(big?1.25:.85), r=o.w/o.h, w=r>1?sz:sz*r, h=r>1?sz/r:sz; x.save(); x.imageSmoothingEnabled=false; x.globalAlpha=.95; if(glw(i,j)){ glo(); x.globalAlpha=1; x.drawImage(o.im,(i+.5)*CELL-w/2,(j+.5)*CELL+CELL*.42-h,w,h); } x.drawImage(o.im,(i+.5)*CELL-w/2,(j+.5)*CELL+CELL*.42-h,w,h); x.restore(); }
  /* objets de décor */
  const OO=S.dg.ob||{}; for(const k in OO){ const p=k.indexOf(','), i=+k.slice(0,p), j=+k.slice(p+1); if(i<i0||i>i1||j<j0||j>j1) continue; const o=obImg(OO[k]); if(!o.cv) continue; const r=o.cv.width/o.cv.height, h=CELL*.9, w=Math.min(CELL*.95,h*r), hh=w/r;
    x.save(); x.imageSmoothingEnabled=false; if(glw(i,j)){ glo(); x.drawImage(o.cv,(i+.5)*CELL-w/2,(j+.5)*CELL+CELL*.45-hh,w,hh); } x.drawImage(o.cv,(i+.5)*CELL-w/2,(j+.5)*CELL+CELL*.45-hh,w,hh); x.restore(); }
  /* lumières : halo coloré + icône */
  const LL=S.dg.lum||{}; for(const k in LL){ const p=k.indexOf(','), i=+k.slice(0,p), j=+k.slice(p+1); const Ld=lumProps(LL[k]); if(!Ld) continue; if(i<i0-6||i>i1+6||j<j0-6||j>j1+6) continue;
    const cx=(i+.5)*CELL, cy=(j+.5)*CELL, rr=Ld.R*CELL, g=x.createRadialGradient(cx,cy,0,cx,cy,rr), cc=Ld.c.map(v=>Math.round(v*255)).join(',');
    if(Ld.st!=='off'){ const nu=S.light===false, A=(nu?.85:.6)*Math.min(1.4,Math.max(.35,Ld.p))*(Ld.st==='broken'?.45:1); g.addColorStop(0,`rgba(${cc},${A})`); g.addColorStop(.18,`rgba(${cc},${A*.75})`); g.addColorStop(.55,`rgba(${cc},${A*.3})`); g.addColorStop(1,`rgba(${cc},0)`);
      x.save(); x.globalCompositeOperation='screen'; x.fillStyle=g;
      if(typeof sightRay==='function'){ const lx=i+.5, ly=j+.5; x.beginPath(); for(let n=0;n<180;n++){ const t=n/180*Math.PI*2, dx=Math.cos(t), dy=Math.sin(t), d=sightRay(lx,ly,dx,dy,Ld.R)+.06; n?x.lineTo((lx+dx*d)*CELL,(ly+dy*d)*CELL):x.moveTo((lx+dx*d)*CELL,(ly+dy*d)*CELL); } x.closePath(); x.fill(); }   /* la lumière s'arrête aux murs */
      else x.fillRect(cx-rr,cy-rr,rr*2,rr*2); x.restore(); }   /* halo bien visible sur le plan (plus fort la nuit) */
    const o={cv:lumFrame('2d'+k,lumK(LL[k]),Ld.st,performance.now(),1)}; if(o.cv){ const h=CELL*1.15, w=h*o.cv.width/o.cv.height; x.save(); x.imageSmoothingEnabled=false; if(glw(i,j)){ glo(); x.drawImage(o.cv,cx-w/2,cy+CELL*.42-h,w,h); } x.drawImage(o.cv,cx-w/2,cy+CELL*.42-h,w,h); x.restore(); } }
  /* passages */
  const MM=S.dg.m||{}; for(const k in MM){ const m=MM[k], p=k.indexOf(','), i=+k.slice(0,p), j=+k.slice(p+1); if(i<i0||i>i1||j<j0||j>j1) continue; const X=i*CELL, Y=j*CELL, c=m.k==='tp'?'#18b8d8':'#7a5a2c';
    x.save(); x.translate(X,Y);
    if(m.k==='sign'){ x.fillStyle='rgba(150,100,50,.22)'; x.fillRect(2,2,CELL-4,CELL-4); x.drawImage(mkSprite('sign'),CELL*.2,CELL*.05,CELL*.6,CELL*.9); }
    else if(m.k==='tp'){ x.fillStyle='rgba(71,228,255,.25)'; x.fillRect(2,2,CELL-4,CELL-4); x.strokeStyle=c; x.lineWidth=3; x.beginPath(); x.ellipse(CELL/2,CELL/2,CELL*.32,CELL*.32,0,0,7); x.stroke(); x.beginPath(); x.ellipse(CELL/2,CELL/2,CELL*.18,CELL*.18,0,0,7); x.stroke(); }
    else { x.fillStyle='rgba(240,217,168,.55)'; x.fillRect(2,2,CELL-4,CELL-4); x.strokeStyle=c; x.lineWidth=3; x.beginPath(); for(let s2=0;s2<4;s2++){ const yy=m.k==='up'?CELL-12-s2*14:12+s2*14; x.moveTo(10+s2*6,yy); x.lineTo(CELL-10-s2*6,yy); } x.stroke();
      x.fillStyle=c; x.beginPath(); if(m.k==='up'){ x.moveTo(CELL/2,6); x.lineTo(CELL/2-7,16); x.lineTo(CELL/2+7,16); } else { x.moveTo(CELL/2,CELL-6); x.lineTo(CELL/2-7,CELL-16); x.lineTo(CELL/2+7,CELL-16); } x.fill(); }
    if(m.a!=null){ x.save(); x.translate(CELL/2,CELL/2); x.rotate(m.a*Math.PI/4); x.fillStyle='#ff5a3c'; x.strokeStyle='#fff'; x.lineWidth=2; x.beginPath(); x.moveTo(0,-CELL*.46); x.lineTo(-7,-CELL*.3); x.lineTo(7,-CELL*.3); x.closePath(); x.stroke(); x.fill(); x.restore(); }
    x.font='800 11px Bastos,Quicksand,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle='rgba(20,22,30,.85)'; x.fillText(m.code||'',CELL/2,CELL/2-(m.to?7:0)); if(m.to){ x.font='700 10px Bastos,Quicksand,sans-serif'; x.fillText('→ '+m.to,CELL/2,CELL/2+8); }
    x.restore(); }
  const DD=S.dg.d||{}, TGT=new Set(); { const tg=dg=>{ for(const kk in (dg&&dg.d||{})) if(dg.d[kk]&&dg.d[kk].tpTo) TGT.add(dg.d[kk].tpTo); for(const kk in (dg&&dg.m||{})) if(dg.m[kk].to) TGT.add(dg.m[kk].to); }; tg(S.dg); (S.scenes||[]).forEach(sc=>tg(sc.dg)); }   /* portes visées par un TP : leur nom s'affiche */
  for(const k in DD){ const o=DD[k], [ax,ay,bx,by]=dgEdgeSeg(k); if(Math.max(ax,bx)<i0*CELL||Math.min(ax,bx)>i1*CELL||Math.max(ay,by)<j0*CELL||Math.min(ay,by)>j1*CELL) continue;
    const hz=ay===by, L=CELL*.78, m=(CELL-L)/2, sec=o.s, hid=sec&&!o.f, ink=sec?'#8e5bd6':'#2b1a0e';
    x.lineCap='butt';
    dgNormDoor(o); const isT=o.code&&TGT.has(o.code); if((o.tpTo!=null||isT)&&!hid){ x.save(); x.fillStyle='#c79600'; x.font='800 10px Bastos,Quicksand,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(o.tpTo!=null?(isT?o.code+' · ':'')+(o.tpTo?'TP → '+o.tpTo:'TP'):o.code,(ax+bx)/2+(hz?0:18),(ay+by)/2+(hz?-14:0)); x.restore(); }
    if(hid){ x.strokeStyle=T.wall2d; x.lineWidth=Math.max(5,3/V.z); x.beginPath(); x.moveTo(ax,ay); x.lineTo(bx,by); x.stroke();
      x.setLineDash([6,5]); x.strokeStyle=ink; x.lineWidth=3; x.beginPath(); x.moveTo(ax+(hz?m:0),ay+(hz?0:m)); x.lineTo(bx-(hz?m:0),by-(hz?0:m)); x.stroke(); x.setLineDash([]);
      x.fillStyle=ink; x.font='700 15px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('S',(ax+bx)/2+(hz?0:13),(ay+by)/2+(hz?-13:0)); continue; }
    /* chambranle */
    x.fillStyle=T.wall2d; if(hz){ x.fillRect(ax,ay-5,m,10); x.fillRect(bx-m,by-5,m,10); } else { x.fillRect(ax-5,ay,10,m); x.fillRect(bx-5,by-m,10,m); }
    x.fillStyle='#a06a36'; x.strokeStyle=ink; x.lineWidth=2;
    if(!o.open){ if(hz){ x.fillRect(ax+m,ay-5,L,10); x.strokeRect(ax+m,ay-5,L,10); } else { x.fillRect(ax-5,ay+m,10,L); x.strokeRect(ax-5,ay+m,10,L); } }
    else { if(hz){ x.fillRect(ax+m,ay,6,L*.92); x.strokeRect(ax+m,ay,6,L*.92); } else { x.fillRect(ax,ay+m,L*.92,6); x.strokeRect(ax,ay+m,L*.92,6); }
      x.setLineDash([3,4]); x.strokeStyle='rgba(43,26,14,.5)'; x.lineWidth=1.5; x.beginPath(); if(hz) x.arc(ax+m,ay,L,0,Math.PI/2); else x.arc(ax,ay+m,L,0,Math.PI/2); x.stroke(); x.setLineDash([]); }
    if(o.lk){ x.font='14px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('🔒',(ax+bx)/2+(hz?0:14),(ay+by)/2+(hz?-14:0)); } }
  if(S.fight&&S.fight.c){ const F=S.fight.c; x.save(); x.fillStyle=isPlayer?'#000':'rgba(0,0,0,.72)';   /* hors de la zone de combat : noir */ x.beginPath(); x.rect(i0*CELL,j0*CELL,(i1-i0)*CELL,(j1-j0)*CELL); x.moveTo((F.x+F.r)*CELL,F.y*CELL); x.arc(F.x*CELL,F.y*CELL,F.r*CELL,0,Math.PI*2,true); x.closePath(); x.fill('evenodd');   /* moveTo : plus de trait parasite (la « pointe ») entre le coin et le cercle */
    x.strokeStyle='#e04b3a'; x.lineWidth=3/V.z+1; x.setLineDash([12/V.z,8/V.z]); x.beginPath(); x.arc(F.x*CELL,F.y*CELL,F.r*CELL,0,Math.PI*2); x.stroke(); x.restore();
    const cu=fightCur(); if(cu&&(!isPlayer||myTurn())){ const n=paLeft(cu); x.save(); x.beginPath(); x.arc(F.x*CELL,F.y*CELL,F.r*CELL,0,Math.PI*2); x.clip(); x.strokeStyle='#ffd23a'; x.lineWidth=1.5/V.z+.5; for(let k=1;k<=n;k++){ x.globalAlpha=Math.max(.18,.85-k*.07); x.beginPath(); x.arc(cu.x,cu.y,k*CELL,0,7); x.stroke(); } x.restore(); } }   /* un cercle par case franchissable avec les PA restants */
  if(DG.lasso&&DG.lasso.length>1){ x.save(); x.strokeStyle='#ff6b5a'; x.lineWidth=3/V.z+1; x.lineJoin='round'; x.beginPath(); DG.lasso.forEach((p,k)=>k?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke(); x.restore(); }
  if(!isPlayer&&tool==='dgn'&&DG.wline){ const L=DG.wline; x.save(); x.lineCap='round'; x.strokeStyle=DG.tool==='unwall'?'#ff6b5a':DG.tool==='iwall'?'#ffffff':DG.tool==='win'?'#7fd0ff':'#e0a96a'; x.lineWidth=Math.max(5,3/V.z)+4; x.globalAlpha=.85; x.beginPath(); x.moveTo(L.a[0]*CELL,L.a[1]*CELL); x.lineTo(L.b[0]*CELL,L.b[1]*CELL); x.stroke();
    x.globalAlpha=1; x.fillStyle='#fff'; [L.a,L.b].forEach(p=>{ x.beginPath(); x.arc(p[0]*CELL,p[1]*CELL,4/V.z+3,0,7); x.fill(); }); x.restore(); }
  if(!isPlayer&&tool==='dgn'&&typeof DG.hover==='string'){ const [ax,ay,bx,by]=dgEdgeSeg(DG.hover); x.strokeStyle=DG.tool==='secret'?'#b88cff':DG.tool==='win'?'#7fd0ff':DG.tool==='wall'?'#e0a96a':DG.tool==='unwall'?'#ff6b5a':'#ffd34d'; x.lineWidth=5/V.z+4; x.lineCap='round'; x.globalAlpha=.8; x.beginPath(); x.moveTo(ax,ay); x.lineTo(bx,by); x.stroke(); x.globalAlpha=1; }
  /* joueur en vue 2D : ce qu'il ne voit pas est dans l'ombre */
  if(isPlayer&&typeof NETVIEW!=='undefined'&&NETVIEW&&document.documentElement.classList.contains('fps2d')&&FPS.cam&&typeof sightPoly==='function'){ const me=S.tokens.find(t=>t.id===FPS.self); if(me){ const P={x:FPS.cam.x*CELL,y:FPS.cam.y*CELL,stats:me.stats}, pts=sightPoly(P);
    x.save(); x.fillStyle='rgba(4,5,10,.74)'; x.beginPath(); x.rect((i0-2)*CELL,(j0-2)*CELL,(i1-i0+4)*CELL,(j1-j0+4)*CELL); pts.forEach(([a,b],n)=>n?x.lineTo(a*CELL,b*CELL):x.moveTo(a*CELL,b*CELL)); x.closePath(); x.fill('evenodd'); x.restore();
    const now=performance.now(); if(!DG.seenT||now-DG.seenT>150){ DG.seenT=now; document.querySelectorAll('#tokens .tk').forEach(el=>{ const t=S.tokens.find(o=>String(o.id)===el.dataset.id); el.classList.toggle('unseen',!!t&&t!==me&&(t.type==='mob'||t.type==='npc')&&!sees(P,t)); }); } } }
  if(!isPlayer&&tool==='dgn'&&DG.tool==='sel'){ const H=Array.isArray(DG.hover)?DG.hover:null; x.save(); x.setLineDash([]); if(H){ x.lineWidth=2/V.z; x.strokeStyle='rgba(120,220,255,.7)'; x.strokeRect(H[0]*CELL,H[1]*CELL,CELL,CELL); } if(DG.sel){ x.lineWidth=4/V.z+1; x.strokeStyle='#47e4ff'; x.fillStyle='rgba(71,228,255,.14)'; x.fillRect(DG.sel[0]*CELL,DG.sel[1]*CELL,CELL,CELL); x.strokeRect(DG.sel[0]*CELL,DG.sel[1]*CELL,CELL,CELL); } x.restore(); }
  if(!isPlayer&&tool==='dgn'&&DG.rect){ const r=DG.rect, a0=Math.min(r.a[0],r.b[0]), b0=Math.min(r.a[1],r.b[1]), w=Math.abs(r.a[0]-r.b[0])+1, h=Math.abs(r.a[1]-r.b[1])+1; x.save(); const er=r.all||r.sub; x.fillStyle=er?'rgba(255,70,70,.16)':'rgba(255,180,60,.14)'; if(r.sh==='circ'&&DG.prev){ x.fillStyle=er?'rgba(255,70,70,.3)':'rgba(255,180,60,.3)'; DG.prev.forEach(k=>{ const [i,j]=k.split(',').map(Number); x.fillRect(i*CELL,j*CELL,CELL,CELL); }); } else x.fillRect(a0*CELL,b0*CELL,w*CELL,h*CELL); x.setLineDash([10/V.z,6/V.z]); x.lineWidth=3/V.z+1; x.strokeStyle=er?'#ff5a4a':'#ffb43c'; x.strokeRect(a0*CELL,b0*CELL,w*CELL,h*CELL); x.restore(); }
  if(!isPlayer&&tool==='dgn'&&DG.poly&&DG.poly.length){ const P=DG.poly, sub=dgSubMode(); x.save(); x.lineWidth=3/V.z+1; x.strokeStyle=sub?'#ff5a4a':'#ffb43c'; x.fillStyle=sub?'rgba(255,70,70,.12)':'rgba(255,180,60,.12)'; x.beginPath(); P.forEach((p,k)=>k?x.lineTo(p[0]*CELL,p[1]*CELL):x.moveTo(p[0]*CELL,p[1]*CELL));
    if(DG.hw) x.lineTo(Math.round(DG.hw[0]/CELL)*CELL,Math.round(DG.hw[1]/CELL)*CELL); x.closePath(); x.fill(); x.setLineDash([10/V.z,6/V.z]); x.stroke(); x.setLineDash([]); x.fillStyle='#fff';
    P.forEach((p,k)=>{ x.beginPath(); x.arc(p[0]*CELL,p[1]*CELL,(k?4:7)/V.z+2,0,7); x.fill(); }); x.restore(); }
  if(!isPlayer&&tool==='dgn'&&DG.tool==='sel'&&DG.zone){ const z=DG.zone, o=DG.zoff||[0,0]; x.save(); x.lineWidth=3/V.z+1; x.setLineDash([10/V.z,6/V.z]); x.strokeStyle='#47e4ff'; x.fillStyle='rgba(71,228,255,.12)'; x.fillRect(z.a0*CELL,z.b0*CELL,(z.a1-z.a0+1)*CELL,(z.b1-z.b0+1)*CELL); x.strokeRect(z.a0*CELL,z.b0*CELL,(z.a1-z.a0+1)*CELL,(z.b1-z.b0+1)*CELL);
    if(o[0]||o[1]){ x.strokeStyle='#ffd34d'; x.fillStyle='rgba(255,211,77,.14)'; x.fillRect((z.a0+o[0])*CELL,(z.b0+o[1])*CELL,(z.a1-z.a0+1)*CELL,(z.b1-z.b0+1)*CELL); x.strokeRect((z.a0+o[0])*CELL,(z.b0+o[1])*CELL,(z.a1-z.a0+1)*CELL,(z.b1-z.b0+1)*CELL); } x.restore(); }
  if(!isPlayer&&tool==='dgn'&&DG.tool==='tpl'&&Array.isArray(DG.hover)){ const o=DG_TPLC[DG.tk]||(DG_TPLC[DG.tk]=dgTplBuild(DG.tk)), [i,j]=DG.hover; x.save(); x.setLineDash([10/V.z,6/V.z]); x.lineWidth=3/V.z+1; x.strokeStyle='#ffb43c'; x.fillStyle='rgba(255,180,60,.14)';
    for(const r in (o.cells.c||{})){ const [a,b]=r.split(',').map(Number); x.fillRect((i+a)*CELL,(j+b)*CELL,CELL,CELL); } x.strokeRect(i*CELL,j*CELL,o.w*CELL,o.h*CELL); x.restore(); }
  if(!isPlayer&&DG.glowE){ const [ax,ay,bx,by]=dgEdgeSeg(DG.glowE); x.save(); x.shadowColor='#ffd84a'; x.shadowBlur=Math.max(10,18*V.z); x.strokeStyle='rgba(255,216,74,.9)'; x.lineWidth=6/V.z+5; x.lineCap='round'; x.beginPath(); x.moveTo(ax,ay); x.lineTo(bx,by); x.stroke(); x.restore(); }
  if(!isPlayer&&tool==='dgn'&&DG.tool==='sel'&&DG.edgeSel){ const [ax,ay,bx,by]=dgEdgeSeg(DG.edgeSel); x.save(); x.strokeStyle='#47e4ff'; x.lineWidth=7/V.z+4; x.lineCap='round'; x.beginPath(); x.moveTo(ax,ay); x.lineTo(bx,by); x.stroke(); x.restore(); }
  if(!isPlayer&&tool==='dgn'&&Array.isArray(DG.hover)&&['carve','ceilp','fill','paint','brush','sup','sdown','tp','sign','ceil','unceil'].includes(DG.tool)){ const [a,b]=dgBrush(DG.hover[0],DG.hover[1]); x.setLineDash([8/V.z,6/V.z]); x.lineWidth=2.5/V.z; x.strokeStyle=DG.tool==='brush'?'#7fd0ff':DG.tool==='wall'?'#e0a96a':DG.tool==='ceil'?'#b9b0ff':DG.tool==='unwall'||DG.tool==='unceil'?'#ff6b5a':DG.tool==='carve'?'#ffd34d':DG.tool==='paint'?'#7fd0ff':DG.tool==='tp'?'#47e4ff':DG.tool==='sup'||DG.tool==='sdown'?'#f0d9a8':'#ff6b5a'; const nb=['sup','sdown','tp','sign'].includes(DG.tool)?1:DG.n; x.strokeRect(a*CELL,b*CELL,nb*CELL,nb*CELL); x.setLineDash([]); }
  if(!isPlayer&&FPS.mode==='prev'&&FPS.el&&FPS.cam){ const cx=FPS.cam.x*CELL, cy=FPS.cam.y*CELL, a=FPS.cam.a, r=CELL*.32, fv=.6, L=CELL*2.6;   /* caméra de l'aperçu 3D : son champ de vision et son jeton */
    x.save(); x.setLineDash([]); const g=x.createRadialGradient(cx,cy,r,cx,cy,L); g.addColorStop(0,'rgba(122,79,196,.5)'); g.addColorStop(1,'rgba(122,79,196,0)'); x.fillStyle=g; x.beginPath(); x.moveTo(cx,cy); x.arc(cx,cy,L,a-Math.PI/2-fv,a-Math.PI/2+fv); x.closePath(); x.fill();
    x.fillStyle='#7a4fc4'; x.strokeStyle='#fff'; x.lineWidth=Math.max(2,2/V.z); x.beginPath(); x.arc(cx,cy,r,0,7); x.fill(); x.stroke();
    x.translate(cx,cy); x.rotate(a-Math.PI/2); const k=r/12; x.fillStyle='#fff'; x.fillRect(-7*k,-3*k,10*k,8*k); x.beginPath(); x.moveTo(3*k,-1*k); x.lineTo(8*k,-4*k); x.lineTo(8*k,6*k); x.lineTo(3*k,3*k); x.closePath(); x.fill(); x.restore();
    if(FPS.lvl){ x.save(); x.fillStyle='#7a4fc4'; x.font=`800 ${Math.max(10,11/V.z)}px Bastos,Quicksand,sans-serif`; x.textAlign='center'; x.fillText('▲'+FPS.lvl,cx,cy-r-4); x.restore(); } }
}
const dgBrush=(ci,cj)=>['sup','sdown','tp','sign','rect'].includes(DG.tool)?[ci,cj]:[ci-Math.floor((DG.n-1)/2),cj-Math.floor((DG.n-1)/2)];
/* relief : monter / descendre ; en « pente », les cases voisines suivent marche par marche */
function dgRelief(ci,cj){ const D=dgEnsure(); D.h=D.h||{}; const [a,b]=dgBrush(ci,cj), g=DG._g||{}, vis=g.vis||(g.vis=new Set()), sgn=DG.tool==='up'?1:-1, st=DG.step;
  const get=k=>+D.h[k]||0, set=(k,v)=>{ v=Math.round(v*4)/4; if(Math.abs(v)<.001) delete D.h[k]; else D.h[k]=v; };
  const seeds=[]; for(let i=a;i<a+DG.n;i++) for(let j=b;j<b+DG.n;j++){ const k=dgK(i,j); if(vis.has(k)) continue; vis.add(k); set(k,get(k)+sgn*st); seeds.push([i,j]); }
  if(DG.rmode==='pente'){ const Q=seeds.slice(); let c=0; while(Q.length&&c++<6000){ const [i,j]=Q.shift(), hv=get(dgK(i,j));
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([u,v])=>{ const k=dgK(i+u,j+v), hn=get(k); if(sgn>0?hn<hv-st-1e-6:hn>hv+st+1e-6){ set(k,hv-sgn*st); Q.push([i+u,j+v]); } }); } }
  return seeds.length; }
function dgStamp(ci,cj,carve){ if(DG.tool==='up'||DG.tool==='down') return dgRelief(ci,cj); const [a,b]=dgBrush(ci,cj), D=dgEnsure(), C=D.c, st=DG.tool==='carve'?'blanc':dgStyle(); let n=0;
  if(['ceil','unceil'].includes(DG.tool)){ const W=D.w=D.w||{}, CL=D.cl=D.cl||{}, T=DG.tool;
    for(let i=a;i<a+DG.n;i++) for(let j=b;j<b+DG.n;j++){ const k=dgK(i,j);
      if(T==='wall'){ W[k]={t:DG.wt||dgBrushTh(),h:DG.wh||2}; ['m','veg','lum','ob'].forEach(z=>{ if(D[z]) delete D[z][k]; }); }
      else if(T==='unwall'){ if(W[k]&&!W[k].no) delete W[k]; else if(!C[k]) W[k]={no:1}; }
      else if(T==='ceil') CL[k]={t:dgBrushTh(),h:DG.ch||2};
      else CL[k]={no:1}; n++; }
    FPS.sprites.clear(); fpsLater(); return n; }
  for(let i=a;i<a+DG.n;i++) for(let j=b;j<b+DG.n;j++){ const k=dgK(i,j); if(DG.tool==='paint'){ if(C[k]&&C[k]!==st){ C[k]=st; n++; } } else if(carve){ if(C[k]!==st){ C[k]=st; n++; } } else if(C[k]){ delete C[k]; n++; if(S.dg.d) [dgEK(i,j,i,j-1),dgEK(i,j,i,j+1),dgEK(i,j,i-1,j),dgEK(i,j,i+1,j)].forEach(e=>delete S.dg.d[e]); if(S.dg.m) delete S.dg.m[k]; if(S.dg.veg) delete S.dg.veg[k]; if(S.dg.ob) delete S.dg.ob[k]; if(S.dg.lum) delete S.dg.lum[k]; } } return n; }
/* peindre les faces de mur vues depuis une case */
function dgPaintFaces(i,j,t){ const E=S.dg&&S.dg.ew; if(!E) return 0; let n=0; [[1,0],[-1,0],[0,1],[0,-1]].forEach(([u,v])=>{ const ni=i+u, nj=j+v, k=dgEK(i,j,ni,nj), w=E[k]; if(!w||w.inv) return; const a=(i<ni||j<nj);
    if(a) w.ta=t; else w.tb=t; if(!w.t) w.t=t; n++; }); return n; }
function dgPaintCell(i,j,P){ const D=dgEnsure(), k=dgK(i,j); let n=0;
  if(P.sol){ D.c[k]=P.sol; n++; }
  if(P.cl&&(D.c[k]||P.sol)){ D.cl=D.cl||{}; if(P.cl==='-') D.cl[k]={no:1}; else D.cl[k]={t:P.cl,h:P.ch||DG.ch||2}; n++; }
  if(P.mur) n+=dgPaintFaces(i,j,P.mur); return n; }
/* =========================================================
   Construction v2 : formes qui fusionnent, creuser en refermant, zones (déplacer, copier, tourner, supprimer)
   ========================================================= */
const DGZ_MAPS=['c','cl','w','veg','ob','lum','m','h','sup','scr'];
const dgNb=(i,j)=>[[dgEK(i,j,i,j-1),i,j-1],[dgEK(i,j,i,j+1),i,j+1],[dgEK(i,j,i-1,j),i-1,j],[dgEK(i,j,i+1,j),i+1,j]];
const dgHasC=k=>!!(S.dg&&S.dg.c&&S.dg.c[k]);
/* textures des pièces : le thème de la scène s'il a ses images, sinon la crypte (sol, murs et plafond texturés) */
function dgDefTex(part){ const th=(S.dg&&S.dg.th)||'pierre'; if(th!=='blanc'&&dgImgSet(th,part)&&(part!=='wall'||WLIMG[th])) return th; return part==='floor'?'crypte':part==='wall'?'crypte':'crypte'; }
const dgPS=()=>DG.pS==null?dgDefTex('floor'):DG.pS, dgPM=()=>DG.pM==null?dgDefTex('wall'):DG.pM, dgPC=()=>DG.pC==null?(DG_TH[(S.dg&&S.dg.th)||'pierre']||{}).sky?'':dgDefTex('ceil'):DG.pC;
/* texture d'un mur proche, pour refermer une pièce dans le même style */
function dgNearWall(i,j){ const E=S.dg.ew||{}; for(const [k,ni,nj] of dgNb(i,j)){ const w=E[k]; if(w&&!w.inv&&!w.win){ const a=(i<ni||j<nj); return {t:(a?w.ta:w.tb)||w.t,h:+w.h||2}; } }
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]]) for(const [k] of dgNb(i+u,j+v)){ const w=E[k]; if(w&&!w.inv&&!w.win) return {t:w.t,h:+w.h||2}; } return null; }
/* cellules d'une forme : rectangle, ellipse (dans le cadre tiré) ou polygone (sommets aux coins de cases) */
function dgShapeCells(sh,a,b,poly){ const Q=new Set();
  if(sh==='poly'){ if(!poly||poly.length<3) return Q; const xs=poly.map(p=>p[0]), ys=poly.map(p=>p[1]);
    for(let i=Math.min(...xs);i<Math.max(...xs);i++) for(let j=Math.min(...ys);j<Math.max(...ys);j++){ const px=i+.5, py=j+.5; let ins=false;
      for(let k=0,l=poly.length-1;k<poly.length;l=k++){ const [xk,yk]=poly[k], [xl,yl]=poly[l]; if((yk>py)!==(yl>py)&&px<(xl-xk)*(py-yk)/(yl-yk)+xk) ins=!ins; } if(ins) Q.add(i+','+j); } return Q; }
  const a0=Math.min(a[0],b[0]), a1=Math.max(a[0],b[0]), b0=Math.min(a[1],b[1]), b1=Math.max(a[1],b[1]);
  if(sh==='circ'){ const cx=(a0+a1+1)/2, cy=(b0+b1+1)/2, rx=(a1-a0+1)/2, ry=(b1-b0+1)/2;
    for(let i=a0;i<=a1;i++) for(let j=b0;j<=b1;j++){ const dx=(i+.5-cx)/rx, dy=(j+.5-cy)/ry; if(dx*dx+dy*dy<=1.0001) Q.add(i+','+j); } if(!Q.size) Q.add(a0+','+b0); return Q; }
  for(let i=a0;i<=a1;i++) for(let j=b0;j<=b1;j++) Q.add(i+','+j); return Q; }
/* AJOUTER : sol (+ plafond) ; les murs suivent le contour. Si la forme mord sur une pièce existante, les deux fusionnent (plus de murs entre elles) ;
   si elle la touche seulement, le mur commun reste (ses deux faces peuvent différer) */
function dgRoomAdd(Q,P){ const D=dgEnsure(), E=D.ew=D.ew||{}, had=new Set(Object.keys(D.c)), over=[...Q].some(k=>had.has(k)), seen=new Set(), H=P.h||DG.wh||2;
  Q.forEach(k=>{ const [i,j]=k.split(',').map(Number); dgPaintCell(i,j,{sol:P.sol,cl:P.cl,ch:P.ch}); });
  Q.forEach(k=>{ const [i,j]=k.split(',').map(Number); dgNb(i,j).forEach(([ek,ni,nj])=>{ if(seen.has(ek)) return; seen.add(ek); const nk=ni+','+nj;
    if(Q.has(nk)||(over&&had.has(nk))){ const w=E[ek]; if(w&&!w.inv) delete E[ek]; if(D.d) delete D.d[ek]; return; }   /* intérieur de la pièce fusionnée */
    if(!P.mur) return; const w=E[ek], a=(i<ni||j<nj);
    if(w&&!w.inv){ if(a) w.ta=P.mur; else w.tb=P.mur; if(!had.has(nk)){ w.t=P.mur; } w.h=Math.max(+w.h||1,H); }
    else E[ek]=had.has(nk)?Object.assign({t:P.mur,h:H},a?{ta:P.mur}:{tb:P.mur}):{t:P.mur,h:H}; }); }); }
/* CREUSER / EFFACER : tout ce qui est dans la forme disparaît ; si c'était bâti (des murs), les pièces voisines sont refermées par un mur */
/* une pièce est « bâtie » si on trouve un mur visible en parcourant ses cases (sinon c'est un extérieur ouvert : on ne referme pas) */
function dgBuilt(i,j,ex){ const D=S.dg, E=D.ew||{}, seen=new Set([i+','+j]), q=[[i,j]]; let n=0;
  while(q.length&&n++<900){ const [a,b]=q.shift(); for(const [ek,ni,nj] of dgNb(a,b)){ const w=E[ek]; if(w&&!w.inv&&!w.win) return {t:(((a<ni||b<nj)?w.ta:w.tb)||w.t),h:+w.h||2}; const nk=ni+','+nj; if(!seen.has(nk)&&D.c[nk]&&!(ex&&ex.has(nk))){ seen.add(nk); q.push([ni,nj]); } } } return null; }
function dgRoomSub(Q,noClose){ const D=dgEnsure(), E=D.ew=D.ew||{}; let built=false;
  Q.forEach(k=>{ const [i,j]=k.split(',').map(Number); dgNb(i,j).forEach(([ek])=>{ const w=E[ek]; if(w&&!w.inv) built=true; }); });
  const BC={}, bAt=(i,j)=>{ const k=i+','+j; if(!(k in BC)) BC[k]=dgBuilt(i,j,Q); return BC[k]; };
  if(D.paths){ const n=D.paths.length; D.paths=D.paths.filter(P=>!P.p.some(([x,y])=>Q.has(Math.floor(x)+','+Math.floor(y)))); if(D.paths.length!==n) D.pv=(D.pv||0)+1; }
  Q.forEach(k=>DGZ_MAPS.forEach(z=>{ if(D[z]) delete D[z][k]; }));
  Q.forEach(k=>{ const [i,j]=k.split(',').map(Number); dgNb(i,j).forEach(([ek,ni,nj])=>{ const nk=ni+','+nj;
    if(Q.has(nk)||!D.c[nk]){ delete E[ek]; if(D.d) delete D.d[ek]; return; }
    if(D.d) delete D.d[ek];   /* une porte qui donnait sur le vide */
    const bt=noClose?null:(built?(dgNearWall(ni,nj)||bAt(ni,nj)):bAt(ni,nj));
    if(bt){ const w=E[ek]; if(!w||w.inv) E[ek]={t:bt.t||dgPM()||'blanc',h:bt.h||DG.wh||2}; else delete w.win; } else if(E[ek]&&!E[ek].inv) delete E[ek]; }); }); }
function dgChanged(){ FPS.sprites.clear(); FPS.capK=null; drawDgLater(); fpsLater(); markDirty(); sync(); }
/* ---------- zones : extraire, vider, poser, tourner ---------- */
const dgZN=z=>({a0:Math.min(z.a[0],z.b[0]),a1:Math.max(z.a[0],z.b[0]),b0:Math.min(z.a[1],z.b[1]),b1:Math.max(z.a[1],z.b[1])});
const dgEdgeIn=(k,z)=>{ const [x,y,o]=k.split(','), i=+x, j=+y; return o==='h'?(i>=z.a0&&i<=z.a1&&j>=z.b0&&j<=z.b1+1):(i>=z.a0&&i<=z.a1+1&&j>=z.b0&&j<=z.b1); };
function dgZoneGet(z,D0){ const D=D0||S.dg||{}, o={w:z.a1-z.a0+1,h:z.b1-z.b0+1,cells:{},ew:{},d:{},paths:[]};
  for(let i=z.a0;i<=z.a1;i++) for(let j=z.b0;j<=z.b1;j++){ const k=dgK(i,j), r=(i-z.a0)+','+(j-z.b0); DGZ_MAPS.forEach(m=>{ if(D[m]&&D[m][k]!=null) (o.cells[m]=o.cells[m]||{})[r]=clone(D[m][k]); }); }
  ['ew','d'].forEach(m=>{ const E=D[m]||{}; for(const k in E) if(dgEdgeIn(k,z)){ const [x,y,t]=k.split(','); o[m][`${x-z.a0},${y-z.b0},${t}`]=clone(E[k]); } });
  (D.paths||[]).forEach(P=>{ if(P.p.every(([x,y])=>x>=z.a0&&x<=z.a1+1&&y>=z.b0&&y<=z.b1+1)) o.paths.push({w:P.w,s:P.s,p:P.p.map(([x,y])=>[x-z.a0,y-z.b0])}); });
  return o; }
function dgZoneClear(z){ const D=dgEnsure(); for(let i=z.a0;i<=z.a1;i++) for(let j=z.b0;j<=z.b1;j++){ const k=dgK(i,j); DGZ_MAPS.forEach(m=>{ if(D[m]) delete D[m][k]; }); }
  ['ew','d'].forEach(m=>{ const E=D[m]; if(E) for(const k in E) if(dgEdgeIn(k,z)) delete E[k]; });
  if(D.paths){ D.paths=D.paths.filter(P=>!P.p.every(([x,y])=>x>=z.a0&&x<=z.a1+1&&y>=z.b0&&y<=z.b1+1)); D.pv=(D.pv||0)+1; } }
function dgZonePut(o,ox,oy,fresh){ const D=dgEnsure();
  for(const m in o.cells){ D[m]=D[m]||{}; for(const r in o.cells[m]){ const [x,y]=r.split(',').map(Number), v=clone(o.cells[m][r]); if(m==='m'&&fresh&&v){ v.code=dgNewCode(); v.to=''; } D[m][dgK(x+ox,y+oy)]=v; } }
  ['ew','d'].forEach(m=>{ D[m]=D[m]||{}; for(const r in o[m]){ const [x,y,t]=r.split(','); D[m][`${+x+ox},${+y+oy},${t}`]=clone(o[m][r]); } });
  if(o.paths.length){ D.paths=D.paths||[]; o.paths.forEach(P=>D.paths.push({w:P.w,s:P.s,p:P.p.map(([x,y])=>[x+ox,y+oy])})); D.pv=(D.pv||0)+1; } }
function dgZoneRot(o){ const H=o.h, n={w:o.h,h:o.w,cells:{},ew:{},d:{},paths:[]};   /* quart de tour horaire : (x,y) → (H-1-y, x) */
  for(const m in o.cells){ n.cells[m]={}; for(const r in o.cells[m]){ const [x,y]=r.split(',').map(Number); n.cells[m][(H-1-y)+','+x]=o.cells[m][r]; } }
  ['ew','d'].forEach(m=>{ for(const r in o[m]){ const [xs,ys,t]=r.split(','), x=+xs, y=+ys, v=clone(o[m][r]);
    if(t==='h'){ if(m==='ew'&&v&&(v.ta||v.tb)){ const a=v.ta; v.ta=v.tb; v.tb=a; if(v.ta==null) delete v.ta; if(v.tb==null) delete v.tb; } n[m][`${H-y},${x},v`]=v; }
    else n[m][`${H-1-y},${x},h`]=v; } });
  n.paths=o.paths.map(P=>({w:P.w,s:P.s,p:P.p.map(([x,y])=>[H-y,x])})); return n; }
/* bords d'une zone : là où un côté est vide et l'autre une pièce bâtie, on referme */
function dgSeal(z){ const D=dgEnsure(), E=D.ew=D.ew||{}; const f=(i,j,ni,nj)=>{ const ek=dgEK(i,j,ni,nj), a=D.c[dgK(i,j)], b=D.c[dgK(ni,nj)]; if(!!a===!!b){ if(!a){ delete E[ek]; if(D.d) delete D.d[ek]; } return; }
    const [oi,oj]=a?[i,j]:[ni,nj]; if(E[ek]&&!E[ek].inv) return; const t=dgNearWall(oi,oj); if(t) E[ek]={t:t.t,h:t.h}; if(D.d) delete D.d[ek]; };
  for(let i=z.a0;i<=z.a1;i++){ f(i,z.b0-1,i,z.b0); f(i,z.b1,i,z.b1+1); } for(let j=z.b0;j<=z.b1;j++){ f(z.a0-1,j,z.a0,j); f(z.a1,j,z.a1+1,j); } }
function dgZoneMove(dx,dy){ const z=DG.zone; if(!z||(!dx&&!dy)) return; const o=dgZoneGet(z); dgZoneClear(z); dgSeal(z); dgZonePut(o,z.a0+dx,z.b0+dy);
  DG.zone={a0:z.a0+dx,a1:z.a1+dx,b0:z.b0+dy,b1:z.b1+dy}; dgSeal(DG.zone); dgChanged(); renderDgPanel(); }
function dgZoneDel(){ const z=DG.zone; if(!z) return; const Q=new Set(); for(let i=z.a0;i<=z.a1;i++) for(let j=z.b0;j<=z.b1;j++) Q.add(i+','+j); dgRoomSub(Q); ['ew','d'].forEach(m=>{ const E=S.dg[m]; if(E) for(const k in E){ const [x,y,t]=k.split(','), i=+x, j=+y; if(t==='h'?(i>=z.a0&&i<=z.a1&&j>z.b0&&j<=z.b1):(j>=z.b0&&j<=z.b1&&i>z.a0&&i<=z.a1)) delete E[k]; } }); DG.zone=null; dgChanged(); renderDgPanel(); }
function dgZoneCopy(cut){ if(!DG.zone) return; DG.clip=dgZoneGet(DG.zone); toast(cut?'Zone coupée':'Zone copiée'); if(cut) dgZoneDel(); else renderDgPanel(); }
function dgZonePaste(at,o0){ const o=o0||DG.clip; if(!o) return; const c=at||(Array.isArray(DG.hover)?DG.hover:DG.zone?[DG.zone.a0+1,DG.zone.b0+1]:[0,0]);
  const z={a0:c[0],b0:c[1],a1:c[0]+o.w-1,b1:c[1]+o.h-1}; dgZoneClear(z); dgZonePut(o,z.a0,z.b0,true); dgSeal(z); DG.zone=z; dgChanged(); renderDgPanel(); }
function dgZoneRotate(){ const z=DG.zone; if(!z) return; const o=dgZoneRot(dgZoneGet(z)); dgZoneClear(z); dgSeal(z); const n={a0:z.a0,b0:z.b0,a1:z.a0+o.w-1,b1:z.b0+o.h-1}; dgZoneClear(n); dgZonePut(o,n.a0,n.b0); dgSeal(n); DG.zone=n; dgChanged(); }
/* ---------- modèles de pièces : posés d'un clic (coin haut-gauche) ---------- */
function dgTplBuild(k){ const S0=S.dg; const tmp={on:true,th:(S0&&S0.th)||'pierre',c:{},ew:{},d:{},cl:{}}; S.dg=tmp; const P={sol:dgPS(),mur:dgPM(),cl:dgPC(),ch:DG.pch||DG.wh||2,h:DG.wh||2}, R=(sh,a,b,poly)=>dgRoomAdd(dgShapeCells(sh,a,b,poly),P), door=(k2)=>{ tmp.d[k2]={open:false}; }; 
  try{ if(k==='couloir') R('rect',[0,0],[7,0]);
    else if(k==='salle'){ R('rect',[0,0],[4,4]); door('2,0,h'); door('2,5,h'); }
    else if(k==='croix'){ R('rect',[0,3],[8,5]); R('rect',[3,0],[5,8]); }
    else if(k==='ronde'){ R('circ',[0,0],[6,6]); door('3,7,h'); }
    else if(k==='enfilade'){ R('rect',[0,0],[3,3]); R('rect',[4,0],[7,3]); R('rect',[8,0],[11,3]); door('4,1,v'); door('8,2,v'); }
    else if(k==='taverne'){ R('rect',[0,0],[7,5]); R('rect',[8,1],[10,4]); door('3,6,h'); door('8,2,v'); tmp.lum={'1,1':'candelabre','6,4':'candelabre'}; }
  } finally { S.dg=S0; }
  const ks=Object.keys(tmp.c).map(k=>k.split(',').map(Number)), w=Math.max(...ks.map(p=>p[0]))+1, h=Math.max(...ks.map(p=>p[1]))+1; tmp.lum&&Object.keys(tmp.lum).forEach(k=>{ if(typeof LUM==='undefined'||!LUM[tmp.lum[k]]) delete tmp.lum[k]; });
  return dgZoneGet({a0:0,b0:0,a1:w-1,b1:h-1},tmp); }
const DG_TPLC={};   /* modèles construits (vidés quand les textures choisies changent) */
const DG_TPL=[['couloir','Couloir'],['salle','Salle 5 × 5'],['croix','Croisement'],['enfilade','Enfilade'],['taverne','Taverne']];

const dgSubMode=()=>(DG.pmode==='sub')!==!!DG.shiftDown;
const dgPP=()=>({sol:dgPS(),mur:dgPM(),cl:dgPC(),ch:DG.pch||DG.wh||2,h:DG.wh||2});
