/* Réglettes : le navigateur gère mal le glisser des curseurs dans une page ouverte par l'accueil (document.write).
   On le prend en charge nous-mêmes : clic ou glisser n'importe où sur la réglette. */
(function(){
  const set=(r,x)=>{ const b=r.getBoundingClientRect(), min=r.min===''?0:+r.min, max=r.max===''?100:+r.max, st=r.step==='any'?0:(r.step===''?1:+r.step);
    if(!b.width) return; const th=Math.min(16,b.height||16); let k=(x-b.left-th/2)/Math.max(1,b.width-th); k=Math.min(1,Math.max(0,k));
    let v=min+k*(max-min); if(st) v=Math.round((v-min)/st)*st+min; v=Math.min(max,Math.max(min,v)); const s=String(+v.toFixed(6));
    if(r.value!==s){ r.value=s; r.dispatchEvent(new Event('input',{bubbles:true})); } };
  document.addEventListener('pointerdown',e=>{ const r=e.target;
    if(!(r instanceof HTMLInputElement)||r.type!=='range'||r.disabled||(e.pointerType==='mouse'&&e.button!==0)) return;
    e.preventDefault(); try{ r.focus({preventScroll:true}); }catch(err){} set(r,e.clientX); let moved=false;
    const mv=ev=>{ if(ev.pointerId!==e.pointerId) return; ev.preventDefault(); moved=true; set(r,ev.clientX); };
    const up=ev=>{ if(ev.pointerId!==e.pointerId) return; window.removeEventListener('pointermove',mv,true); window.removeEventListener('pointerup',up,true); window.removeEventListener('pointercancel',up,true); r.dispatchEvent(new Event('change',{bubbles:true})); };
    window.addEventListener('pointermove',mv,{capture:true,passive:false}); window.addEventListener('pointerup',up,true); window.addEventListener('pointercancel',up,true); },true);
  const st=document.createElement('style'); st.textContent='input[type=range]{touch-action:none}'; (document.head||document.documentElement).appendChild(st);
})();
