
(function(){
  window.__ADB=true;
  window.__ADB_APPS=window.__ADB_APPS||{};
  window.adbApp=k=>window.__ADB_APPS[k]?Promise.resolve(window.__ADB_APPS[k]):(window.__ADB_APPS['_'+k]=window.__ADB_APPS['_'+k]||fetch('app-'+k+'.html',{cache:'no-cache'}).then(r=>{ if(!r.ok) throw new Error(r.status); return r.text(); }).then(h=>(window.__ADB_APPS[k]=h)).catch(e=>{ delete window.__ADB_APPS['_'+k]; throw e; }));
  /* hors ligne / installation : le service worker est enregistré après l'animation, pour ne pas la gêner.
     Pas de rechargement automatique : la page vient toujours du réseau d'abord (sw.js), la dernière version est déjà là. */
  if('serviceWorker' in navigator&&location.protocol.startsWith('http'))
    setTimeout(()=>navigator.serviceWorker.register('sw.js').then(r=>{ r.update().catch(()=>{}); }).catch(()=>{}),4000);
  window.__adbInstall=null;
  window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); window.__adbInstall=e; });
  const q=new URLSearchParams(location.search);
  let last=null; try{ last=localStorage.getItem('aldebaran.role'); }catch(e){}
  let gone=false;

  /* Ouvre l'appli choisie dans cette même page */
  function launch(k){
    if(gone) return; gone=true; window.__adbGone=true;
    try{ localStorage.setItem('aldebaran.role',k); }catch(e){}
    window.removeEventListener('keydown',onKey);
    /* chaque appli est un fichier à part : on la télécharge pendant l'animation de sortie (le service worker la garde pour le hors ligne) */
    const got=window.adbApp(k); setTimeout(()=>window.adbApp(k==='mj'?'ply':'mj').catch(()=>{}),6000);   /* l'autre appli suit en arrière-plan (plateau du joueur, fiche vue par le MJ) */
    const go=()=>got.then(html=>setTimeout(()=>{ document.open(); document.write(html); document.close(); },0)).catch(()=>{ gone=false; window.__adbGone=false; document.body.insertAdjacentHTML('beforeend','<p style="position:fixed;left:0;right:0;bottom:24px;text-align:center;font:600 15px sans-serif;color:#c33">Impossible de charger l\'application : vérifiez la connexion internet puis rechargez la page.</p>'); });
    if(document.documentElement.classList.contains('choosing')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){ document.documentElement.classList.add('leaving'); setTimeout(go,330); } else go();
  }
  function onKey(e){
    if(!document.documentElement.classList.contains('choosing')) return;
    const r=[...document.querySelectorAll('.role')];
    if(e.key==='1') launch('ply'); else if(e.key==='2') launch('mj');
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp') r[0].focus(); else if(e.key==='ArrowRight'||e.key==='ArrowDown') r[1].focus();
  }

  /* Le choix apparaît sous le logo */
  function choose(){
    const h=document.documentElement; $('choice').hidden=false;
    document.querySelectorAll('.role').forEach(b=>{ b.onclick=()=>launch(b.dataset.k); });
    const rb=$('rbook'); if(rb) rb.onclick=()=>{ let pr=null; try{ pr=localStorage.getItem('aldebaran.role'); }catch(e){} window.__adbRegles=1; launch('mj'); try{ pr==null?localStorage.removeItem('aldebaran.role'):localStorage.setItem('aldebaran.role',pr); }catch(e){} };   /* livre de règles : liseuse seule (le dernier rôle choisi n'est pas modifié) */
    requestAnimationFrame(()=>requestAnimationFrame(()=>h.classList.add('choosing')));
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('.role').forEach((b,k)=>{ const t=b.textContent; b.innerHTML=[...t].map(ch=>`<span>${ch===' '?'&#160;':ch}</span>`).join('');
      [...b.children].forEach((sp,i)=>{ if(still||!sp.animate){ sp.style.opacity=1; return; }
        sp.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{delay:250+k*420+i*45,duration:420,fill:'forwards',easing:'ease-out'}); }); });
    window.addEventListener('keydown',onKey);
    setTimeout(()=>{ const f=document.querySelector(`.role[data-k="${last||'ply'}"]`); if(f) f.focus({preventScroll:true}); },900);
  }
  const $=id=>document.getElementById(id);

  /* Fichier .adb ouvert depuis le système (appli installée) : on va droit à la bonne appli */
  if('launchQueue' in window) launchQueue.setConsumer(async p=>{ if(!p.files||!p.files.length) return;
    try{ const f=await p.files[0].getFile(), t=await f.text(); let o=null; try{ o=JSON.parse(t); }catch(e){}
      window.__adbLaunch={text:t,name:f.name}; launch(o&&o.kind==='mj'?'mj':'ply'); }catch(e){} });

  const Logo=(function(){
