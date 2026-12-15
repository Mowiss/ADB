/* ===== Effets actifs dessinés (vue minimale) : aplats animés, sans emoji, à l'échelle de chaque pastille =====
   Calque de 72 × 72 (taille de référence), mis à l'échelle par --fk. Repère SVG : la pastille a un rayon d'environ 37. */
const FXD_STAR='M0-10C1-3 3-1 10 0C3 1 1 3 0 10C-1 3-3 1-10 0C-3-1-1-3 0-10Z';
const FXD_FLAME='<path d="M0 0C-9-6-10-17-4-27C-3-21 0-19 1-17C1-25 5-31 9-36C9-27 14-22 13-12C13-6 8-1 0 0Z" fill="#f2541b"/><path d="M0 0C-5-3-6-10-2-16C-1-12 1-11 2-10C3-15 5-18 7-21C7-14 9-11 8-6C8-3 5 0 0 0Z" fill="#ffad2a"/><path d="M0 0C-2-1-3-5-1-8C0-6 1-6 2-6C2-8 3-10 4-11C4-7 5-5 4-3C4-1 2 0 0 0Z" fill="#fff1a6"/>';
const fxdDrop=c=>`<path d="M0-7C2-3 4-1 4 2A4 4 0 0 1-4 2C-4-1-2-3 0-7Z" fill="${c}"/>`;
const fxdSvg=h=>`<svg class="fxd" viewBox="-67 -67 134 134" aria-hidden="true">${h}</svg>`;
function fxdChain(rot,dy){ let o=''; for(let i=0;i<11;i++){ const x=i*10-50; o+=i%2===0?`<g transform="rotate(${rot}) translate(${x} ${dy})"><rect x="-7" y="-4" width="14" height="8" rx="4" fill="none" stroke="#5d626c" stroke-width="3.4"/><rect x="-7" y="-4" width="14" height="8" rx="4" fill="none" stroke="#c3c8d1" stroke-width="2"/></g>`:`<g transform="rotate(${rot}) translate(${x} ${dy})"><rect x="-7" y="-1.6" width="14" height="3.2" rx="1.6" fill="#c3c8d1" stroke="#5d626c" stroke-width="1"/></g>`; } return o; }
/* fractures : une grosse fissure de base, puis une de plus par membre cassé (6 au maximum) ; éclats et morceau manquant à la fin */
const FXD_CRACKS=['M-24-28l9 13-6 7 11 11-5 10 10 16M-10-8l10-4M1 7l11 2','M33-16l-10 6 3 7-9 5-6-2','M-35 5l11 2 4 8 8 1','M18 28l-4-9 6-6-3-8','M-5-36l3 9-6 6 4 7','M35 12l-9-2-4 7-8-1 -3 6'];
function fxdFrac(n){ n=Math.max(1,Math.min(6,n)); let h='';
  for(let i=0;i<n;i++){ const d=FXD_CRACKS[i], w=i?1:1.35; h+=`<g class="fxd-crk${i===n-1?' nw':''}"><path d="${d}" fill="none" stroke="#1b1612" stroke-width="${(3*w).toFixed(1)}" stroke-linejoin="round" stroke-linecap="round" pathLength="1"/><path d="${d}" fill="none" stroke="#f3eadb" stroke-width="${(1.15*w).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round" pathLength="1"/></g>`; }
  if(n>=4) h+='<path d="M-15-15l5 2-3 4z M4 1l6-1-2 5z M-9 15l4-1 0 5z" fill="#1b1612"/>';
  if(n>=6) h+='<path d="M8-30l10 4-3 9-9-2z" fill="#120e0b" stroke="#f3eadb" stroke-width="1"/>';
  return `<g class="fxd-frac f${n}">${h}</g>`; }
/* la mouche : trajet irrégulier autour de la pastille (deux boucles de durées différentes, jamais deux fois pareil) */
const FXD_FLY='<g class="fxd-fly"><g class="fxd-fly2"><g transform="scale(1.9)"><circle r="2.3" fill="#262626"/><ellipse class="fxd-wg" cx="-1.7" cy="-2.4" rx="1.9" ry="1.1" fill="#e4ebf3"/><ellipse class="fxd-wg" cx="1.7" cy="-2.4" rx="1.9" ry="1.1" fill="#e4ebf3"/></g></g></g>';
function fxHTML(t){ const L=typeof effSt==='function'?effSt(t):[]; if(!L.length) return ''; const on=k=>L.includes(k); let s='', d='';   /* s : dans le SVG, d : en HTML */
  if(on('brulure')){ [[-34,42,1.15,.42],[-14,49,.8,.35],[26,46,1.3,.5],[42,30,.75,.38],[-44,18,.6,.45]].forEach(([x,y,k,du])=>{ s+=`<g transform="translate(${x} ${y})"><g class="fxd-fl" style="--s:${k};--d:${du}s">${FXD_FLAME}</g></g>`; });
    [[-30,30,1.6,-6,1.6,0],[-10,40,1.2,4,1.9,.5],[20,34,1.8,8,1.5,.9],[36,20,1.3,-3,2.1,1.2],[4,44,1.1,-8,1.7,.3]].forEach(([x,y,r,dx,du,dl])=>{ s+=`<circle class="fxd-em" cx="${x}" cy="${y}" r="${r}" fill="#ffad2a" style="--x:${dx}px;--d:${du}s;animation-delay:-${dl}s"/>`; }); }
  if(on('saignement')){ s+='<ellipse class="fxd-pool" cx="2" cy="47" rx="16" ry="3.2" fill="#7a0709" opacity=".85"/>'; [[-12,1.5,0],[4,1.8,.7],[16,1.6,1.1]].forEach(([x,du,dl])=>{ s+=`<g transform="translate(${x} 30)"><g class="fxd-fall" style="--d:${du}s;animation-delay:-${dl}s">${fxdDrop('#a10c10')}</g></g>`; }); }
  if(on('etourdi')) d+=`<span class="fxd-orb">${[0,.6,1.2].map(t=>`<em class="fxd-st" style="--t:-${t}s"><svg viewBox="-11 -11 22 22"><path d="${FXD_STAR}" fill="#ffd23f" stroke="#a87a00" stroke-width="1.2" stroke-linejoin="round"/></svg></em>`).join('')}</span>`;
  if(on('hypostasie')) s+=`<g>${[[-10,-14,26,5,0],[12,4,30,6,2],[-6,20,22,5.5,1]].map(([x,y,rx,du,dl])=>`<ellipse class="fxd-fog" cx="${x}" cy="${y}" rx="${rx}" ry="5" fill="#cfd3dc" opacity=".55" style="--d:${du}s;animation-delay:-${dl}s"/>`).join('')}</g>`;
  if(on('pastop')) [[36,-26,20,2.2,0],[42,-12,25,2.2,1.1]].forEach(([x,y,r,du,dl])=>{ s+=`<g transform="translate(${x} ${y}) rotate(${r})"><g class="fxd-sweat" style="--d:${du}s;animation-delay:-${dl}s">${fxdDrop('#3d8fd0')}<path d="M-1.5-3C-.5-4 0-4.5 0-5" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round"/></g></g>`; });
  if(on('entrave')) s+=`<g class="fxd-tug">${fxdChain(-28,0)}${fxdChain(28,6)}</g>`;
  if(on('maladie')) [[-20,4,-6,2.4,0],[-2,3,4,2.1,.8],[16,5,6,2.6,1.4],[6,2.5,-4,2.2,1.9],[-12,3.4,2,2.8,1.1]].forEach(([x,r,dx,du,dl])=>{ s+=`<circle class="fxd-bub" cx="${x}" cy="20" r="${r}" fill="#7cc243" stroke="#4d8a22" stroke-width="1" style="--x:${dx}px;--d:${du}s;animation-delay:-${dl}s"/>`; });
  if(on('frenesie')) d+=`<svg class="fxd-ang" viewBox="-12 -12 24 24"><g fill="none" stroke="#e3262c" stroke-width="3.2" stroke-linecap="round"><path d="M-9-3C-4-3-3-4-3-9"/><path d="M3-9C3-4 4-3 9-3"/><path d="M9 3C4 3 3 4 3 9"/><path d="M-3 9C-3 4-4 3-9 3"/></g></svg><span class="fxd-stm l">${[[-30,-14,0],[-24,-26,.45],[-34,-4,.9]].map(([x,y,t])=>`<i style="--x:${x}px;--y:${y}px;--t:-${t}s"></i>`).join('')}</span><span class="fxd-stm r">${[[30,-14,.2],[24,-26,.65],[34,-4,1.1]].map(([x,y,t])=>`<i style="--x:${x}px;--y:${y}px;--t:-${t}s"></i>`).join('')}</span>`;
  const dr=on('eclate')?3:on('pinte')?2:on('pompette')?1:0;
  if(dr){ [[22,4,6,2.6,0],[30,3,-4,2.2,1],[14,5,8,2.9,1.7]].slice(0,dr).forEach(([x,r,dx,du,dl])=>{ s+=`<circle class="fxd-bub" cx="${x}" cy="-30" r="${r}" fill="none" stroke="#e46aa8" stroke-width="2" style="--x:${dx}px;--d:${du}s;animation-delay:-${dl}s"/>`; });
    if(dr===3) s+=`<g class="fxd-spin">${[0,120,240].map(a=>`<g transform="rotate(${a}) translate(0 -44)"><path d="${FXD_STAR}" transform="scale(.45)" fill="#e46aa8"/></g>`).join('')}</g>`; }
  if(on('crado')){ [[-14,2,0],[0,2.3,.7],[14,2.1,1.3]].forEach(([x,du,dl])=>{ s+=`<path class="fxd-stink" d="M${x} -34c-4-4 4-8 0-12s4-8 0-12" fill="none" stroke="#7a6526" stroke-width="2.4" stroke-linecap="round" style="--d:${du}s;animation-delay:-${dl}s"/>`; }); s+=FXD_FLY; }
  if(on('terrifie')) s+=`<g class="fxd-gloom">${[[-24,22],[-16,28],[-8,32],[0,34],[8,32],[16,28],[24,22]].map(([x,h])=>`<rect x="${x}" y="-37" width="2.2" height="${h}" fill="#5d79c9" opacity=".85"/>`).join('')}</g>`;
  /* piteux : dégradé violet sur la pastille / la silhouette (classe fxf-pit) */
  if(on('encombre')) s+='<g class="fxd-crate"><g transform="translate(0 -48)"><rect x="-14" y="-10" width="28" height="20" rx="2" fill="#a77a43"/><path d="M-14-10l28 20M14-10l-28 20" stroke="#7a5428" stroke-width="2"/><rect x="-14" y="-10" width="28" height="20" rx="2" fill="none" stroke="#5e3e1a" stroke-width="2"/></g></g>';
  if(on('trempe')){ [[-18,1.2,0],[-4,1.1,.5],[10,1.3,.2],[22,1.15,.8]].forEach(([x,du,dl])=>{ s+=`<g transform="translate(${x} -44)"><g class="fxd-rainf" style="--d:${du}s;animation-delay:-${dl}s">${fxdDrop('#3f9be0')}</g></g>`; }); [[-8,1.7,.3],[10,1.9,1]].forEach(([x,du,dl])=>{ s+=`<g transform="translate(${x} 36)"><g class="fxd-fall" style="--d:${du}s;animation-delay:-${dl}s">${fxdDrop('#3f9be0')}</g></g>`; }); }
  if(on('fracture')) s+=fxdFrac(typeof fracOf==='function'?fracOf(t).length:1);
  return (s?fxdSvg(s):'')+d; }
/* ce que l'effet fait à la pastille elle-même (teinte, tremblement, roulis, écrasement) */
/* ===== silhouettes des aventuriers : calque à leur échelle (repère 400 × 340 : tête en haut au centre, épaules vers 200, bas de l'écran à 340) ===== */
const fxpG=(x,y,k,h,cls)=>`<g transform="translate(${x} ${y}) scale(${k})"${cls?` class="${cls}"`:''}>${h}</g>`;
function fxHTMLP(t){ const L=typeof effSt==='function'?effSt(t):[]; if(!L.length) return ''; const on=k=>L.includes(k); let s='', sb='', tint='';   /* s : calé sur la silhouette (haut) ; sb : calé sur le bas de l'écran */
  if(on('brulure')){ [[70,1.9,.42],[115,2.6,.35],[160,1.8,.5],[205,2.9,.38],[250,2,.45],[292,2.5,.4],[335,1.7,.47]].forEach(([x,k,du])=>{ sb+=fxpG(x,340,k,`<g class="fxd-fl" style="--s:1;--d:${du}s">${FXD_FLAME}</g>`); });   /* à ras du bord de l'écran */
    [[90,4,1.8,0],[150,-6,2.1,.5],[210,6,1.7,.9],[270,-4,2.3,1.2],[320,5,1.9,.3],[120,-3,2.2,1.5]].forEach(([x,dx,du,dl])=>{ sb+=fxpG(x,300,2.4,`<circle class="fxd-em" r="1.4" fill="#ffad2a" style="--x:${dx}px;--d:${du}s;animation-delay:-${dl}s"/>`); }); }
  if(on('saignement')) [[118,232,1.7,0],[284,236,1.9,.6],[200,262,1.6,1.1],[150,290,1.8,.3],[258,288,1.5,.9]].forEach(([x,y,du,dl])=>{ s+=fxpG(x,y,2.2,`<g class="fxd-fall" style="--d:${du}s;animation-delay:-${dl}s">${fxdDrop('#a10c10')}</g>`); });   /* pas de flaque : le sang gicle sur l'écran (gore) */
  if(on('etourdi')) s+=fxpG(200,34,2.4,[0,.6,1.2].map(d=>`<g class="fxp-orb" style="animation-delay:-${d}s"><path d="${FXD_STAR}" transform="scale(.75)" fill="#ffd23f" stroke="#a87a00" stroke-width="1.2" stroke-linejoin="round"/></g>`).join(''));
  if(on('hypostasie')){ tint+='<i class="fxp-t fxp-hypo"></i>'; [[200,70,2.2,5,0],[200,120,2.6,6,2],[200,170,2.2,5.5,1]].forEach(([x,y,k,du,dl])=>{ s+=fxpG(x,y,k,`<ellipse class="fxd-fog" rx="28" ry="5" fill="#cfd3dc" opacity=".55" style="--d:${du}s;animation-delay:-${dl}s"/>`); }); }
  if(on('pastop')) [[150,72,-20,2.2,0],[252,66,20,2.2,.7],[246,112,25,2.4,1.4],[156,118,-25,2.4,1.1]].forEach(([x,y,r,du,dl])=>{ s+=`<g transform="translate(${x} ${y}) rotate(${r}) scale(3)"><g class="fxd-sweat" style="--d:${du}s;animation-delay:-${dl}s">${fxdDrop('#3d8fd0')}<path d="M-1.5-3C-.5-4 0-4.5 0-5" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round"/></g></g>`; });
  if(on('entrave')) s+=fxpG(200,262,2.3,`<g class="fxd-tug">${fxdChain(-18,0)}${fxdChain(18,4)}</g>`);   /* sur le corps, sous le nom */
  if(on('maladie')){ tint+='<i class="fxp-t fxp-sick"></i>'; [[150,-6,2.4,0],[190,4,2.1,.8],[230,6,2.6,1.4],[262,-4,2.2,1.9],[175,2,2.8,1.1]].forEach(([x,dx,du,dl])=>{ s+=fxpG(x,200,2.4,`<circle class="fxd-bub" r="3.4" fill="#7cc243" stroke="#4d8a22" stroke-width="1" style="--x:${dx}px;--d:${du}s;animation-delay:-${dl}s"/>`); }); }
  if(on('frenesie')){ s+=fxpG(262,44,2.3,'<g class="fxp-beat"><g fill="none" stroke="#e3262c" stroke-width="3.2" stroke-linecap="round"><path d="M-9-3C-4-3-3-4-3-9"/><path d="M3-9C3-4 4-3 9-3"/><path d="M9 3C4 3 3 4 3 9"/><path d="M-3 9C-3 4-4 3-9 3"/></g></g>');
    [[150,100,-26,-12,0],[150,100,-20,-26,.45],[150,100,-30,-2,.9],[250,100,26,-12,.2],[250,100,20,-26,.65],[250,100,30,-2,1.1]].forEach(([x,y,dx,dy,dl])=>{ s+=fxpG(x,y,2.6,`<circle class="fxp-stm" r="6" fill="#e9e6ee" style="--x:${dx}px;--y:${dy}px;animation-delay:-${dl}s"/>`); }); }
  const dr=on('eclate')?3:on('pinte')?2:on('pompette')?1:0;
  if(dr){ [[248,40,6,2.6,0],[268,60,-4,2.2,1],[232,52,8,2.9,1.7]].slice(0,dr).forEach(([x,y,dx,du,dl])=>{ s+=fxpG(x,y,2.6,`<circle class="fxd-bub" r="4" fill="none" stroke="#e46aa8" stroke-width="2" style="--x:${dx}px;--d:${du}s;animation-delay:-${dl}s"/>`); });
    if(dr===3) s+=fxpG(200,100,2.4,`<g class="fxd-spin">${[0,120,240].map(a=>`<g transform="rotate(${a}) translate(0 -44)"><path d="${FXD_STAR}" transform="scale(.45)" fill="#e46aa8"/></g>`).join('')}</g>`); }
  if(on('crado')){ tint+='<i class="fxp-t fxp-crado"></i>'; [[176,2,0],[200,2.3,.7],[224,2.1,1.3]].forEach(([x,du,dl])=>{ s+=fxpG(x,40,2.4,`<path class="fxd-stink" d="M0 0c-4-4 4-8 0-12s4-8 0-12" fill="none" stroke="#7a6526" stroke-width="2.4" stroke-linecap="round" style="--d:${du}s;animation-delay:-${dl}s"/>`); }); s+=fxpG(200,110,2.6,FXD_FLY); }
  if(on('terrifie')) s+=fxpG(200,78,2.6,`<g class="fxd-gloom">${[[-24,22],[-16,28],[-8,32],[0,34],[8,32],[16,28],[24,22]].map(([x,h])=>`<rect x="${x}" y="-37" width="2.2" height="${h}" fill="#5d79c9" opacity=".85"/>`).join('')}</g>`);
  if(on('piteux')) tint+='<i class="fxp-t fxp-pit"></i>';
  if(on('encombre')) s+=fxpG(200,182,3.4,'<g class="fxd-crate"><rect x="-14" y="-10" width="28" height="20" rx="2" fill="#a77a43"/><path d="M-14-10l28 20M14-10l-28 20" stroke="#7a5428" stroke-width="2"/><rect x="-14" y="-10" width="28" height="20" rx="2" fill="none" stroke="#5e3e1a" stroke-width="2"/></g>');   /* la caisse pèse sur les épaules */
  if(on('trempe')){ tint+='<i class="fxp-t fxp-wet"></i>'; [[166,86],[236,92],[150,150],[250,150],[108,214],[292,214],[86,262],[316,262],[200,240],[130,300],[272,300]].forEach(([x,y],i)=>{ const du=1.3+((i*37)%9)/10, dl=((i*53)%17)/10; s+=fxpG(x,y,2.2,`<g class="fxp-wet" style="--y:${(340-y)/2.2}px;--d:${du}s;animation-delay:-${dl}s">${fxdDrop('#3f9be0')}</g>`); });
    sb+='<ellipse class="fxp-pud" cx="200" cy="336" rx="150" ry="10" fill="#3f9be0" opacity=".55"/>'; }   /* ça ruisselle de partout et remplit une flaque à ses pieds */
  if(on('fracture')) s+=fxpG(200,250,3,fxdFrac(typeof fracOf==='function'?fracOf(t).length:1));
  return (s||sb||tint)?`<div class="tp-fxp" aria-hidden="true">${tint}${s?`<svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMin slice">${s}</svg>`:''}${sb?`<svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMax slice">${sb}</svg>`:''}</div>`:''; }
function fxFaceCls(t){ const L=typeof effSt==='function'?effSt(t):[], on=k=>L.includes(k); let c='';
  if(on('hypostasie')) c+=' fxf-hypo'; if(on('maladie')) c+=' fxf-sick'; if(on('frenesie')) c+=' fxf-frz'; if(on('terrifie')) c+=' fxf-scared'; if(on('encombre')) c+=' fxf-heavy'; if(on('trempe')) c+=' fxf-wet'; if(on('piteux')) c+=' fxf-pit';
  c+=on('eclate')?' fxf-sw3':on('pinte')?' fxf-sw2':on('pompette')?' fxf-sw1':''; return c; }

(()=>{ const st=document.createElement('style'); st.textContent=`
#tmin .tp-fx .fxd{position:absolute;left:-40%;top:-40%;width:180%;height:180%;overflow:visible;pointer-events:none}
#tmin .tp-fx .fxd [class]{transform-box:fill-box}
.fxd-fl{transform-origin:50% 100%;animation:fxdFl var(--d) ease-in-out infinite alternate}
@keyframes fxdFl{0%{transform:scale(var(--s)) scaleY(.9) skewX(-5deg)}50%{transform:scale(var(--s)) scaleY(1.12) skewX(3deg)}100%{transform:scale(var(--s)) scaleY(.96) skewX(6deg)}}
.fxd-em{animation:fxdEm var(--d) linear infinite;opacity:0}@keyframes fxdEm{0%{transform:translate(0,0);opacity:0}15%{opacity:1}100%{transform:translate(var(--x),-46px);opacity:0}}
.fxd-fall{transform-origin:50% 0;animation:fxdFall var(--d) cubic-bezier(.55,0,1,.6) infinite}@keyframes fxdFall{0%{transform:translateY(0) scale(.2,.4);opacity:0}25%{transform:translateY(0) scale(1,1.1);opacity:1}100%{transform:translateY(26px) scale(.8,1.5);opacity:0}}
.fxd-pool{transform-origin:50% 50%;animation:fxdPool 3s ease-in-out infinite alternate}@keyframes fxdPool{to{transform:scaleX(1.25)}}
#tmin .tp-fx .fxd-orb{position:absolute;left:50%;top:-6%;width:0;height:0}
#tmin .tp-fx .fxd-orb .fxd-st{display:block;max-width:none;overflow:visible;position:absolute;left:0;top:0;animation:fxdOrb 1.8s linear infinite;animation-delay:var(--t)}
#tmin .tp-fx .fxd-orb svg{display:block;width:19px;height:19px;transform:translate(-50%,-50%)}
@keyframes fxdOrb{0%{transform:translate(0,7px) scale(1)}12.5%{transform:translate(23px,4px) scale(.92)}25%{transform:translate(33px,0) scale(.8)}37.5%{transform:translate(23px,-4px) scale(.68)}50%{transform:translate(0,-7px) scale(.6);opacity:.55}62.5%{transform:translate(-23px,-4px) scale(.68)}75%{transform:translate(-33px,0) scale(.8)}87.5%{transform:translate(-23px,4px) scale(.92)}100%{transform:translate(0,7px) scale(1)}}
.fxd-fog{animation:fxdFog var(--d) ease-in-out infinite alternate}@keyframes fxdFog{0%{transform:translateX(-14px)}100%{transform:translateX(14px)}}
.fxd-sweat{animation:fxdSweat var(--d) ease-in infinite}@keyframes fxdSweat{0%{transform:translateY(-4px) scale(.3);opacity:0}25%{transform:translateY(0) scale(1);opacity:1}100%{transform:translateY(16px) scale(.9);opacity:0}}
.fxd-tug{transform-box:view-box!important;transform-origin:50% 50%;animation:fxdTug 1.6s ease-in-out infinite}@keyframes fxdTug{0%,100%{transform:scale(1)}50%{transform:scale(.96)}}
.fxd-bub{animation:fxdBub var(--d) ease-out infinite;opacity:0}@keyframes fxdBub{0%{transform:translate(0,0) scale(.4);opacity:0}20%{opacity:1}100%{transform:translate(var(--x),-58px) scale(1.1);opacity:0}}
#tmin .tp-fx .fxd-ang{position:absolute;right:-12%;top:-12%;width:44%;height:44%;animation:fxdBeat .7s ease-in-out infinite}@keyframes fxdBeat{0%,100%{transform:scale(.85)}40%{transform:scale(1.15)}}
#tmin .tp-fx .fxd-stm{position:absolute;top:30%;width:0;height:0}#tmin .tp-fx .fxd-stm.l{left:4%}#tmin .tp-fx .fxd-stm.r{right:4%}
#tmin .tp-fx .fxd-stm i{position:absolute;width:12px;height:12px;margin:-6px;border-radius:50%;background:#e9e6ee;animation:fxdSteam 1.4s ease-out infinite;animation-delay:var(--t);opacity:0}
@keyframes fxdSteam{0%{transform:translate(0,0) scale(.3);opacity:0}15%{opacity:.95}100%{transform:translate(var(--x),var(--y)) scale(1.6);opacity:0}}
.fxd-spin{transform-box:view-box!important;transform-origin:50% 50%;animation:fxdSpin 2.4s linear infinite}@keyframes fxdSpin{to{transform:rotate(360deg)}}
.fxd-stink{animation:fxdStink var(--d) ease-in-out infinite;opacity:0}@keyframes fxdStink{0%{transform:translateY(6px);opacity:0}30%{opacity:.9}100%{transform:translateY(-12px);opacity:0}}
.fxd-fly{transform-box:view-box!important;transform-origin:50% 50%;animation:fxdFly 5.3s linear infinite}
@keyframes fxdFly{0%{transform:translate(44px,-6px)}9%{transform:translate(30px,-38px)}17%{transform:translate(-6px,-50px)}24%{transform:translate(-16px,-30px)}31%{transform:translate(-46px,-20px)}40%{transform:translate(-40px,14px)}47%{transform:translate(-20px,10px)}55%{transform:translate(-30px,44px)}63%{transform:translate(4px,48px)}70%{transform:translate(12px,30px)}78%{transform:translate(42px,38px)}86%{transform:translate(50px,10px)}93%{transform:translate(36px,0)}100%{transform:translate(44px,-6px)}}
.fxd-fly2{animation:fxdFly2 1.7s ease-in-out infinite}@keyframes fxdFly2{0%,100%{transform:translate(0,0)}25%{transform:translate(5px,-4px)}50%{transform:translate(-3px,3px)}75%{transform:translate(4px,5px)}}
.fxd-wg{transform-origin:50% 100%;animation:fxdWg .08s linear infinite alternate}@keyframes fxdWg{to{transform:scaleY(.3)}}
.fxd-gloom{animation:fxdGloom 2s ease-in-out infinite alternate}@keyframes fxdGloom{from{opacity:.5}to{opacity:1}}
.fxd-cloud{animation:fxdCloud 3s ease-in-out infinite alternate}@keyframes fxdCloud{to{transform:translateX(6px)}}
.fxd-rain{animation:fxdRain var(--d) linear infinite}@keyframes fxdRain{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(16px);opacity:0}}
.fxd-crate{animation:fxdPress 1.6s ease-in-out infinite}@keyframes fxdPress{50%{transform:translateY(4px)}}
.fxd-rainf{animation:fxdRainF var(--d) linear infinite}@keyframes fxdRainF{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(30px);opacity:0}}
.fxd-frac{transform-box:view-box!important;animation:fxdJolt 3s ease-in-out infinite}@keyframes fxdJolt{0%,90%,100%{transform:none}93%{transform:translate(-1.5px,1px)}96%{transform:translate(1.5px,-1px)}}
.fxd-crk.nw path{stroke-dasharray:1;stroke-dashoffset:1;animation:fxdCrack .35s cubic-bezier(.2,.8,.3,1) forwards}@keyframes fxdCrack{to{stroke-dashoffset:0}}
.fxd-frac.f3,.fxd-frac.f4{animation-duration:2s}.fxd-frac.f5,.fxd-frac.f6{animation-duration:1.2s}
/* sur la pastille / la silhouette elle-même */
#tmin .tp-fa{position:relative}
#tmin .fxf-pit .tp-fa::after{content:'';position:absolute;inset:0;border-radius:50%;background:linear-gradient(180deg,rgba(122,63,168,.9),rgba(122,63,168,.35) 45%,rgba(122,63,168,0) 80%);animation:fxfPit 3s ease-in-out infinite alternate;pointer-events:none}
@keyframes fxfPit{from{opacity:.75}to{opacity:1}}
#tmin .fxf-hypo .tp-fa{filter:grayscale(.8) blur(.6px) brightness(.85)}
#tmin .fxf-sick .tp-fa{animation:fxfSick 2.4s ease-in-out infinite}@keyframes fxfSick{50%{filter:sepia(.6) hue-rotate(40deg) saturate(1.6) brightness(.9)}}
#tmin .fxf-frz .tp-fa,#tmin .fxf-frz>img:not(.tp-gore){animation:fxfShake .25s linear infinite}@keyframes fxfShake{25%{translate:-1.5px .5px}75%{translate:1.5px -.5px}}
#tmin .fxf-scared .tp-fa{animation:fxfShiver .12s linear infinite;filter:saturate(.5) brightness(.85)}#tmin .fxf-scared>img:not(.tp-gore){animation:fxfShiver .12s linear infinite}@keyframes fxfShiver{50%{translate:1px 0}}
#tmin .fxf-heavy .tp-fa,#tmin .fxf-heavy>img:not(.tp-gore){transform-origin:50% 100%;animation:fxfSquash 1.6s ease-in-out infinite}@keyframes fxfSquash{50%{scale:1.04 .94}}
#tmin .fxf-wet .tp-fa{box-shadow:0 6px 18px rgba(0,0,0,.5),inset 0 -22px 18px -10px rgba(63,155,224,.55)}
#tmin .fxf-sw1 .tp-fa,#tmin .fxf-sw1>img:not(.tp-gore){animation:fxfSway 2.4s ease-in-out infinite;--a:4deg}#tmin .fxf-sw2 .tp-fa,#tmin .fxf-sw2>img:not(.tp-gore){animation:fxfSway 1.8s ease-in-out infinite;--a:8deg}#tmin .fxf-sw3 .tp-fa,#tmin .fxf-sw3>img:not(.tp-gore){animation:fxfSway 1.3s ease-in-out infinite;--a:13deg}
#tmin .tp-p.fxf-sw1>img:not(.tp-gore){transform-origin:50% 100%;--a:3deg}#tmin .tp-p.fxf-sw2>img:not(.tp-gore){transform-origin:50% 100%;--a:6deg}#tmin .tp-p.fxf-sw3>img:not(.tp-gore){transform-origin:50% 100%;--a:10deg}
#tmin .tp-p{overflow:visible!important}#tmin .tp-p>img:not(.tp-gore){height:140%;max-height:none;object-fit:cover;object-position:50% 0}   /* surlongueur cachée sous le bord de l'écran : quand ça tangue, le bas ne se décolle jamais */
#tmin .tp-fxp{position:absolute;inset:0;z-index:1;pointer-events:none}#tmin .tp-p .tp-lab{z-index:2}#tmin .tp-fxp svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#tmin .tp-fxp svg [class]{transform-box:fill-box}#tmin .tp-fxp .fxd-spin,#tmin .tp-fxp .fxd-tug{transform-origin:0 0!important}
#tmin .tp-fxp .fxp-t{position:absolute;inset:0;-webkit-mask:var(--sil) 50% 0/100% auto no-repeat;mask:var(--sil) 50% 0/100% auto no-repeat}
#tmin .fxp-pit{background:linear-gradient(180deg,rgba(150,80,205,.95),rgba(122,63,168,.4) 40%,rgba(122,63,168,0) 75%);animation:fxfPit 3s ease-in-out infinite alternate}
#tmin .fxp-sick{background:linear-gradient(180deg,rgba(124,194,67,.85),rgba(94,156,42,.35) 50%,rgba(94,156,42,0) 85%);animation:fxfPit 2.4s ease-in-out infinite alternate}
#tmin .fxp-hypo{background:linear-gradient(180deg,rgba(207,211,220,.8),rgba(207,211,220,.25) 55%,rgba(207,211,220,0) 85%)}
#tmin .fxp-wet{background:linear-gradient(0deg,rgba(63,155,224,.8),rgba(63,155,224,.3) 45%,rgba(63,155,224,0) 75%)}
#tmin .fxp-crado{background:radial-gradient(5% 4% at 30% 70%,rgba(104,78,32,.92) 70%,transparent 100%),radial-gradient(4% 3.4% at 64% 58%,rgba(104,78,32,.92) 70%,transparent 100%),radial-gradient(6% 5% at 46% 84%,rgba(104,78,32,.92) 70%,transparent 100%),radial-gradient(3% 2.6% at 52% 30%,rgba(104,78,32,.92) 70%,transparent 100%),radial-gradient(4.5% 3.8% at 74% 80%,rgba(104,78,32,.92) 70%,transparent 100%),radial-gradient(3% 2.6% at 24% 46%,rgba(104,78,32,.92) 70%,transparent 100%),radial-gradient(2.4% 2% at 38% 60%,rgba(104,78,32,.92) 70%,transparent 100%),radial-gradient(2.6% 2.2% at 60% 40%,rgba(104,78,32,.92) 70%,transparent 100%)}
.fxp-orb{animation:fxpOrb 1.8s linear infinite}
@keyframes fxpOrb{0%{transform:translate(0,7px) scale(1)}12.5%{transform:translate(21px,5px) scale(.92)}25%{transform:translate(30px,0) scale(.8)}37.5%{transform:translate(21px,-5px) scale(.68)}50%{transform:translate(0,-7px) scale(.6);opacity:.55}62.5%{transform:translate(-21px,-5px) scale(.68)}75%{transform:translate(-30px,0) scale(.8)}87.5%{transform:translate(-21px,5px) scale(.92)}100%{transform:translate(0,7px) scale(1)}}
.fxp-beat{transform-origin:50% 50%;animation:fxdBeat .7s ease-in-out infinite}
.fxp-stm{opacity:0;animation:fxpStm 1.4s ease-out infinite}@keyframes fxpStm{0%{transform:translate(0,0) scale(.3);opacity:0}15%{opacity:.95}100%{transform:translate(var(--x),var(--y)) scale(1.6);opacity:0}}
.fxp-wet{opacity:0;animation:fxpWet var(--d) cubic-bezier(.55,0,1,.6) infinite}@keyframes fxpWet{0%{transform:translateY(0) scale(.3,.5);opacity:0}20%{transform:translateY(0) scale(1);opacity:1}100%{transform:translateY(var(--y)) scale(.8,1.4);opacity:.2}}
.fxp-pud{transform-origin:50% 50%;animation:fxpPud 14s ease-out forwards}@keyframes fxpPud{from{transform:scale(.05,.4);opacity:.2}to{transform:scale(1,1);opacity:.55}}
@keyframes fxfSway{0%,100%{rotate:calc(var(--a) * -1)}50%{rotate:var(--a)}}
`; document.head.appendChild(st); })();
