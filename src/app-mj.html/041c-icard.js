/* Fiche objet téléchargeable (PNG) : photo carrée à bords ronds, stats, effets, filigrane du commerce qui la vend */
const ICARD_LOGO={blast:'res/marques/blast-corp.png',mamy:'res/marques/mamy-traillette.png',geron:'res/marques/fort-geron.png',laser:'res/marques/laser-lab.png',victim:'res/marques/vic-tim.png',pharma:'res/marques/pharma-fun.png',cirius:'res/marques/cirius.png',tasty:'res/marques/tasty-fuel.png',ourse:'res/marques/petite-ourse.png',prospector:'res/marques/prospector.png'};
const ICARD_NAME={blast:'Blast Corp',mamy:'Mamy Traillette',geron:'Le Fort Geron',laser:'Laser Lab',victim:'Vic&Tim',pharma:'Pharma Fun',cirius:'Cybernétique de Cirius',tasty:'Tasty Fuel',ourse:'Éditions de la Petite Ourse',prospector:'Le Prospector'};
function icardBrand(M){ const g=M.g||'', d=M.data||{}; if(g==='book'||d.cat==='book') return 'ourse'; try{ return hubBrandKey(M); }catch(e){ return 'prospector'; } }
const icardImg=src=>new Promise(ok=>{ if(!src) return ok(null); const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>ok(null); i.src=src; });
function icardRows(M){ const d=M.data||{}, g=M.g||objGroup(d), r=rarOf(d,g,d.name), pr=priceOf(d,d.name), W=d.itemType==='weapon'||+d.hands>0, R=[];
  const add=(k,v)=>{ if(v!==''&&v!=null) R.push([k,String(v)]); };
  add('Catégorie',(OBJ_GL[g]||'Objet')+(d.sub?` · ${d.sub}`:'')); if(W) add('Mains',d.hands==2?'2 mains':'1 main'); if(d.stat) add('Statistique',d.stat);
  if(+d.diceBonus) add('Bonus de dés',`${+d.diceBonus>0?'+':''}${d.diceBonus} dé${Math.abs(+d.diceBonus)>1?'s':''}`); if(W||+d.successThreshold!==8) add('Seuil',`${d.successThreshold||8}+`);
  if(d.weight!=null) add('Encombrement',`${d.weight} PC`); if(+d.armorPoints) add('Protection',`${d.armorPoints} PP`); if(d.bastosCost&&d.bastosCost!=='-') add('Coût par tir',`${d.bastosCost} ₿`);
  if(d.loc) add('Emplacement',d.loc+(d.locN?` (${d.locN})`:'')); if(d.biotope) add('Biotope',d.biotope); if(pr) add('Prix',`${pr.toLocaleString('fr-FR')} ₿`);
  return {R,r,g,d}; }
async function itemCardPNG(M){ const {R,r,g,d}=icardRows(M), col=r!=null?RARS[r][1]:'#c9cdd8', bk=icardBrand(M), name=String(d.name||M.name||'Objet');
  const eff=String(d.specialAbility||d.ability||'').replace(/\s+/g,' ').trim(), ex=itemTraits(eff), desc=(g==='book'||d.cat==='book')?'':String(d.description||'').replace(/\s+/g,' ').trim();
  const [ph,logo]=await Promise.all([icardImg(M.img||d.photo||d.cover||objImg(name)),icardImg(ICARD_LOGO[bk])]);
  try{ await Promise.all(['600 54px Bastos','400 30px Bastos','600 30px Bastos'].map(f=>document.fonts.load(f))); }catch(e){}
  const W=1000, P=70, FT='Bastos,"Josefin Sans","Century Gothic",sans-serif', FB='Bastos,Quicksand,Nunito,"Segoe UI",sans-serif';
  const cv=document.createElement('canvas'), g2=cv.getContext('2d');
  const wrap=(t,font,maxW)=>{ g2.font=font; const out=[]; let line=''; String(t).split(' ').forEach(w=>{ const tr=line?line+' '+w:w; if(g2.measureText(tr).width>maxW&&line){ out.push(line); line=w; } else line=tr; }); if(line) out.push(line); return out; };
  const spaced=(t,sp)=>Array.from(t).join(String.fromCharCode(8202).repeat(sp));
  /* mise en page (passe 1 : hauteurs) */
  const fName=`600 54px ${FT}`, nameL=wrap(spaced(name.toUpperCase(),2),fName,W-2*P), fRow=`400 30px ${FB}`, fRowB=`600 30px ${FB}`, fTxt=`400 29px ${FB}`, fCap=`600 22px ${FT}`;
  const blocks=[]; if(eff){ const lines=[]; if(ex.length){ ex.forEach(([n,e])=>wrap(`${n} : ${e}`,fTxt,W-2*P-30).forEach((l,i)=>lines.push([l,i===0]))); if(ex.rest) wrap(ex.rest,fTxt,W-2*P).forEach(l=>lines.push([l,false])); } else wrap(eff,fTxt,W-2*P).forEach(l=>lines.push([l,false])); blocks.push(['EFFETS & CAPACITÉS',lines,!!ex.length]); }
  if(desc) blocks.push(['DESCRIPTION',wrap(desc,fTxt,W-2*P).map(l=>[l,false]),false]);
  const S=560, yPh=P, yName=yPh+S+70, yRar=yName+nameL.length*64-10, yRows=yRar+(r!=null?56:10)+10, rowH=48;
  let H=yRows+R.length*rowH+24; blocks.forEach(([,L])=>{ H+=60+L.length*42+10; }); H+=110;
  cv.width=W; cv.height=H;
  /* fond */
  const bg=g2.createLinearGradient(0,0,0,H); bg.addColorStop(0,'#1a1f2c'); bg.addColorStop(1,'#0b0d13'); g2.fillStyle=bg; g2.beginPath(); g2.roundRect(0,0,W,H,48); g2.fill();
  /* filigrane du commerce */
  if(logo){ const lw=W*.86, lh=lw*logo.height/logo.width, t=document.createElement('canvas'); t.width=Math.round(lw); t.height=Math.round(lh); const tg=t.getContext('2d'); tg.drawImage(logo,0,0,t.width,t.height); tg.globalCompositeOperation='source-in'; tg.fillStyle='#fff'; tg.fillRect(0,0,t.width,t.height);   /* logo passé en blanc : lisible en filigrane quelle que soit sa couleur */
    g2.save(); g2.globalAlpha=.06; g2.translate(W/2,H*.62); g2.rotate(-.18); g2.drawImage(t,-lw/2,-lh/2); g2.restore(); }
  g2.lineWidth=6; g2.strokeStyle=col; g2.beginPath(); g2.roundRect(3,3,W-6,H-6,46); g2.stroke();
  /* photo carrée, bords ronds */
  const x0=(W-S)/2; g2.save(); g2.beginPath(); g2.roundRect(x0,yPh,S,S,44); g2.clip(); g2.fillStyle='#0f121a'; g2.fillRect(x0,yPh,S,S);
  if(ph){ const k=Math.max(S/ph.width,S/ph.height), w=ph.width*k, h=ph.height*k; g2.drawImage(ph,x0+(S-w)/2,yPh+(S-h)/2,w,h); } g2.restore();
  g2.lineWidth=4; g2.strokeStyle=col; g2.beginPath(); g2.roundRect(x0,yPh,S,S,44); g2.stroke();
  /* nom + rareté */
  g2.textAlign='center'; g2.textBaseline='alphabetic'; g2.fillStyle=col; g2.font=fName; nameL.forEach((l,i)=>g2.fillText(l,W/2,yName+i*64));
  if(r!=null){ g2.font=`600 24px ${FT}`; g2.fillStyle=col; g2.globalAlpha=.85; g2.fillText(spaced(RARS[r][0].toUpperCase(),4),W/2,yRar+34); g2.globalAlpha=1; }
  /* stats */
  let y=yRows; g2.textAlign='left'; R.forEach(([k,v],i)=>{ if(i) { g2.strokeStyle='rgba(255,255,255,.09)'; g2.lineWidth=1; g2.beginPath(); g2.moveTo(P,y-rowH+12); g2.lineTo(W-P,y-rowH+12); g2.stroke(); }
    g2.font=fRow; g2.fillStyle='rgba(225,229,238,.62)'; g2.textAlign='left'; g2.fillText(k,P,y+22); g2.font=fRowB; g2.fillStyle='#f2f4f8'; g2.textAlign='right'; g2.fillText(v,W-P,y+22); y+=rowH; });
  y+=24; g2.textAlign='left';
  blocks.forEach(([cap,L,bul])=>{ y+=18; g2.font=fCap; g2.fillStyle=col; g2.fillText(spaced(cap,3),P,y+20); y+=42;
    L.forEach(([l,first])=>{ g2.font=fTxt; g2.fillStyle='#e6e9f0'; const ind=bul&&ex.length?30:0; if(bul&&first){ g2.beginPath(); g2.arc(P+8,y+20,5,0,7); g2.fill(); } g2.fillText(l,P+ind,y+30); y+=42; }); y+=10; });
  /* pied : qui le vend */
  g2.textAlign='center'; g2.font=`400 22px ${FT}`; g2.fillStyle='rgba(225,229,238,.5)'; g2.fillText(spaced(('Vendu par '+ICARD_NAME[bk]).toUpperCase(),3),W/2,H-48);
  return cv; }
async function itemCardDownload(M){ try{ const cv=await itemCardPNG(M), name=String((M.data&&M.data.name)||M.name||'objet');
    const slug=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()||'objet';
    cv.toBlob(b=>{ if(!b){ toast('Impossible de créer l\'image'); return; } const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=`fiche-${slug}.png`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); toast(`Fiche « ${name} » téléchargée`); },'image/png');
  }catch(e){ console.error(e); toast('Impossible de créer la fiche'); } }
if(typeof IC==='object'&&IC&&!IC.dlcard) IC.dlcard='<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19.5h14"/>';
