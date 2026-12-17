/* palette déportée : la 2e fenêtre partage le document de l'appli — les recherches d'éléments et les écouteurs globaux voient les deux fenêtres */
(function(){ const D=document, gi=D.getElementById.bind(D), qs=D.querySelector.bind(D), qsa=D.querySelectorAll.bind(D), efp=D.elementFromPoint.bind(D), ael=D.addEventListener.bind(D), rel=D.removeEventListener.bind(D), L=[];
  const PAL=window.PAL={doc:null,win:null,last:D,L,qsa};
  D.getElementById=id=>gi(id)||(PAL.doc&&PAL.doc.getElementById(id))||null;
  D.querySelector=s=>qs(s)||(PAL.doc&&PAL.doc.querySelector(s))||null;
  D.querySelectorAll=s=>{ const a=qsa(s); if(!PAL.doc) return a; const b=PAL.doc.querySelectorAll(s); return b.length?[...a,...b]:a; };
  D.elementFromPoint=(x,y)=>PAL.doc&&PAL.last===PAL.doc?PAL.doc.elementFromPoint(x,y):efp(x,y);
  D.addEventListener=(t,f,o)=>{ ael(t,f,o); L.push([t,f,o]); if(PAL.doc) PAL.doc.addEventListener(t,f,o); };
  D.removeEventListener=(t,f,o)=>{ rel(t,f,o); const i=L.findIndex(x=>x[0]===t&&x[1]===f); if(i>=0) L.splice(i,1); if(PAL.doc) PAL.doc.removeEventListener(t,f,o); };
  ael('pointerdown',()=>{ PAL.last=D; },true); ael('pointermove',()=>{ PAL.last=D; },true); })();
/* image qui ne charge pas (réseau capricieux) : on réessaie deux fois, puis on la masque — jamais d'icône d'image cassée */addEventListener('error',e=>{const i=e.target;if(!i||i.tagName!=='IMG')return;const s=i.getAttribute('src')||'';const n=+(i.dataset.rt||0);if(!s||/^(data|blob):/.test(s)||n>=2){i.style.visibility='hidden';if(s&&!/^(data|blob):/.test(s))console.warn('[ADB] image introuvable',s);return;}i.dataset.rt=n+1;setTimeout(()=>{if(!i.isConnected||i.getAttribute('src')!==s)return;const u=s.replace(/[?&]rt=\d+$/,'');i.src=u+(u.includes('?')?'&':'?')+'rt='+(n+1);},700*(n+1));},true);addEventListener('load',e=>{const i=e.target;if(i&&i.tagName==='IMG'&&i.dataset.rt)i.style.visibility='';},true);