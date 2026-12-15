/* Tests automatiques ALDEBARAN — à lancer avant chaque mise en ligne :  node tests/run.js
   Sert le dossier du dépôt, ouvre l'appli MJ et la fiche joueur dans Chromium, et rejoue les parcours clés.
   Chaque test échoue s'il y a une erreur JavaScript sur la page ou si un résultat attendu manque. */
const http=require('http'), fs=require('fs'), path=require('path'), {chromium,devices}=require('playwright');
const ROOT=path.resolve(__dirname,'..'), TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.json':'application/json','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff':'font/woff'};
const srv=http.createServer((q,r)=>{ let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0])); if(f.endsWith('/')) f+='index.html'; fs.readFile(f,(e,b)=>{ if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'}); r.end(b); }); });
const T=[]; const test=(name,fn)=>T.push({name,fn});
const ok=(c,msg)=>{ if(!c) throw new Error(msg); };

async function page(b,mode,dev){ const ctx=await b.newContext(dev?devices[dev]:{viewport:{width:1300,height:850}}); await ctx.addInitScript(()=>{ try{ if(!sessionStorage.getItem('__t')){ localStorage.clear(); indexedDB.deleteDatabase&&0; sessionStorage.setItem('__t','1'); } }catch(e){} });
  const p=await ctx.newPage(); p.errs=[]; p.on('pageerror',e=>p.errs.push(e.message)); await p.goto(`http://localhost:${PORT}/index.html?mode=${mode}`); await p.waitForTimeout(2500); return p; }
const noErr=p=>ok(!p.errs.length,'erreur JS : '+p.errs.join(' | '));
const mob=`addToken({type:'mob',name:'Gob',hp:5,hpMax:5,x:0,y:0,stats:{FOR:2,RES:1,CHA:0,SAV:0,DEX:2,PER:1}})`;

/* ---------- MJ ---------- */
test('MJ : chargement sans erreur',async b=>{ const p=await page(b,'mj'); ok(await p.evaluate(()=>typeof hubRender==='function'&&!!document.querySelector('.hubt')),'table absente'); noErr(p); });
test('MJ : décor, MOB, état, mort, chronologie',async b=>{ const p=await page(b,'mj');
  await p.evaluate(m=>{ const d=TB_DECOR.plaine; S.dg=S.dg||hubDg(); S.dg.tbl={k:'plaine',deco:d.deco,sol:'',ar:d.ar||2}; eval(m); hubRender(true); },mob); await p.waitForTimeout(1300);
  await p.evaluate(()=>{ const t=S.tokens.find(x=>x.name==='Gob'); toggleSt(t,'terrifie'); t.hp=0; hubRender(true); }); await p.waitForTimeout(1400);
  const r=await p.evaluate(()=>({dead:!!document.querySelector('.hubt .hs.dead'),ch:(S.chrono||[]).map(e=>e.text).join('|')}));
  ok(r.dead,'MOB mort non affiché'); ok(/état : Terrifié/.test(r.ch),'état absent de la chronologie'); ok(/meurt/.test(r.ch),'mort absente de la chronologie'); noErr(p); });
test('MJ : objet donné à un MOB, utilisé',async b=>{ const p=await page(b,'mj');
  const r=await p.evaluate(m=>{ eval(m); const g=S.tokens.find(x=>x.name==='Gob'), c=OBJ_BOOK.find(x=>x.g==='care'); addToken({type:'prop',kind:'item',name:c.data.name,ico:'o_care',g:'care',data:c.data,x:0,y:0,hx:.1,hy:.1}); hubRender(true);
    const it=S.tokens.find(x=>x.kind==='item'); hubGiveReq(it.id,g.id); return {inv:(g.inv||[]).length,left:S.tokens.some(x=>x.kind==='item')}; },mob);
  ok(r.inv===1&&!r.left,'objet non transféré au MOB'); noErr(p); });
test('MJ : boutique cachée par défaut, achat réseau',async b=>{ const p=await page(b,'mj');
  const r=await p.evaluate(()=>{ shopDialog(); document.querySelector('#dlg-body [data-br="pharma"]').click(); const sh=S.tokens.find(t=>t.kind==='shop');
    const pub0=publicState().tokens.find(t=>t.id===sh.id).shop.stock.length; const x=sh.shop.stock[0]; x.on=true; x.qty=3;
    PL.set('p1',{pid:'p1',name:'Kaëlle',online:true}); netIn({pid:'p1',name:'Kaëlle'},{t:'buy',sid:sh.id,k:x.k,price:shopPrice(sh,x),name:x.data.name});
    return {pub0,n:sh.shop.stock.length,qty:x.qty,ch:(S.chrono||[]).some(e=>/achète/.test(e.text))}; });
  ok(r.pub0===0,'stock visible avant validation MJ'); ok(r.qty===2,'achat non décompté'); ok(r.ch,'achat absent de la chronologie'); noErr(p); });
test('MJ : contrôle des fiches (Bastos et objets hors MJ signalés)',async b=>{ const p=await page(b,'mj');
  const r=await p.evaluate(()=>{ const c={peer:'z',open:true,send(){},close(){}}; NET.conns.add(c);
    const f=(bz,inv)=>({name:'Kaëlle',stats:{FOR:2},pvMax:5,full:{bastos:bz,bankBastos:0,inventory:inv.map(n=>({name:n})),cybernetics:[],bankInventory:[]}});
    netIn(c,{t:'join',pid:'p5',sheet:f(100,['Corde'])});
    netTo('p5',{t:'bought',price:30,item:{name:'Bandage'}}); netIn(c,{t:'sheet',sheet:f(70,['Corde','Bandage'])});
    const clean=!(S.chrono||[]).some(e=>/⚠️/.test(e.text));
    netIn(c,{t:'sheet',sheet:f(5070,['Corde','Bandage','Laser divin'])});
    const L=(S.chrono||[]).map(e=>e.text).join('|'); const sep=!chrList('chr').some(e=>/⚠️/.test(e.text))&&chrList('ctl').some(e=>/⚠️/.test(e.text)); chronoToggle(true); const badge=!document.getElementById('chr-ctln').hidden; return {sep,badge,clean,b:/Bastos ajoutés par le joueur : \+5/.test(L),i:/ajoute lui-même Laser divin/.test(L)}; });
  ok(r.sep,'contrôle mélangé à la chronologie'); ok(r.badge,'pastille du contrôle absente'); ok(r.clean,'achat légitime signalé à tort'); ok(r.b,'Bastos ajoutés non signalés'); ok(r.i,'objet ajouté non signalé'); noErr(p); });
test('MJ : fond importé stocké une seule fois, envoyé une fois au joueur',async b=>{ const p=await page(b,'mj');
  const r=await p.evaluate(()=>{ const big='data:image/webp;base64,'+'A'.repeat(50000); S.decos=[{id:'zz',lbl:'X',deco:big,ar:2}]; S.dg=S.dg||hubDg(); S.dg.tbl={k:'p_zz',sol:'',ar:2}; hubRender(true);
    const shown=!!document.querySelector('.hubt .hb-deco.img'); const st=JSON.stringify(publicState()); const sent=[]; const c={open:true,pid:'q',send:m=>sent.push(m.t)}; netSendTo(c,publicState()); const n1=sent.length; netSendTo(c,publicState()); const n2=sent.length-n1;
    return {shown,small:st.length<40000,once:c.decos&&c.decos.has('zz')&&n2<n1}; });
  ok(r.shown,'fond importé non affiché'); ok(r.small,'image recopiée dans chaque envoi'); ok(r.once,'image envoyée plusieurs fois'); noErr(p); });
test('MJ : changement de scène',async b=>{ const p=await page(b,'mj');
  const r=await p.evaluate(()=>{ if(S.scenes.length<2){ S.scenes.push(clone(S.scenes[0]||{title:'B'})); } loadScene(1); return (S.chrono||[]).some(e=>e.sep&&/SCÈNE N°2/.test(e.text)); });
  ok(r,'séparateur de scène absent'); noErr(p); });
test('MJ : sauvegarde puis rechargement',async b=>{ const p=await page(b,'mj');
  await p.evaluate(()=>{ addToken({type:'mob',name:'Témoin-42',hp:3,hpMax:3,x:0,y:0,stats:{FOR:1,RES:1,CHA:1,SAV:1,DEX:1,PER:1}}); chronoAdd('MJ','','trace-77'); saveLocal(true,true); });
  await p.reload(); await p.waitForTimeout(2500);
  const r=await p.evaluate(()=>({t:S.tokens.some(t=>t.name==='Témoin-42'),c:(S.chrono||[]).some(e=>e.text==='trace-77')}));
  ok(r.t,'MOB perdu au rechargement'); ok(r.c,'chronologie perdue au rechargement'); noErr(p); });
test('MJ : images rangées à part dans la sauvegarde locale, export complet',async b=>{ const p=await page(b,'mj');
  const big='data:image/webp;base64,'+'Q'.repeat(60000);
  await p.evaluate(async big=>{ addToken({type:'mob',name:'Portrait',img:big,hp:3,hpMax:3,x:0,y:0,stats:{FOR:1,RES:1,CHA:1,SAV:1,DEX:1,PER:1}}); saveLocal(true,true); await new Promise(r=>setTimeout(r,1600)); saveLocal(true,true); },big);
  const r1=await p.evaluate(()=>({ls:(ls.get(LS_TABLE)||'').length,ref:(ls.get(LS_TABLE)||'').indexOf('"idb:')>=0,exp:serialize().length}));
  await p.reload(); await p.waitForTimeout(3000);
  const r2=await p.evaluate(()=>{ const t=S.tokens.find(x=>x.name==='Portrait'); return t?t.img.length:0; });
  ok(r1.ref&&r1.ls<r1.exp-50000,'image encore recopiée dans la sauvegarde locale'); ok(r1.exp>60000,'export .adb incomplet'); ok(r2===big.length,'image perdue au rechargement'); noErr(p); });
test('MJ : historique horodaté et restauration',async b=>{ const p=await page(b,'mj');
  await p.evaluate(async()=>{ addToken({type:'mob',name:'Avant',hp:3,hpMax:3,x:0,y:0,stats:{FOR:1,RES:1,CHA:1,SAV:1,DEX:1,PER:1}}); await bakSnap(serialize(),null,true); S.tokens=S.tokens.filter(t=>t.name!=='Avant'); renderAll(); settings(); document.querySelector('.bakd').open=true; await bakList(); });
  await p.waitForTimeout(300); await p.evaluate(()=>document.querySelector('[data-bak]').click()); await p.waitForTimeout(200); await p.evaluate(()=>document.getElementById('bak-ok').click()); await p.waitForTimeout(800);
  ok(await p.evaluate(()=>S.tokens.some(t=>t.name==='Avant')),'restauration sans effet'); noErr(p); });
test('MJ : ardoise désactivée',async b=>{ const p=await page(b,'mj'); const r=await p.evaluate(async()=>{ document.getElementById('b-slate').click(); await new Promise(r=>setTimeout(r,600)); return slOf()===null&&!document.querySelector('.hubt .hslate'); }); ok(r,'l\'ardoise apparaît encore'); noErr(p); });
((n,f)=>{})('MJ : ardoise posée, dessinée par un joueur, ouverte, reprise (ardoise désactivée)',async b=>{ const p=await page(b,'mj');
  const r=await p.evaluate(async()=>{ document.getElementById('b-slate').click(); await new Promise(r=>setTimeout(r,1200)); const on=!!document.querySelector('.hubt .hslate');
    PL.set('p3',{pid:'p3',name:'Kaëlle',online:true}); netIn({pid:'p3',name:'Kaëlle'},{t:'slate',s:{c:1,w:6,p:[100,100,500,500,900,200]}});
    const n=slOf().s.length, pub=publicState().dg.sl.s.length; slOpen(); await new Promise(r=>setTimeout(r,900)); const ov=!!document.querySelector('#slov canvas')&&slOf().by.pid==='MJ'; netIn({pid:'p3',name:'Kaëlle'},{t:'slatehold',on:1}); if(slOf().by.pid!=='MJ') return 'prise volée';
    document.querySelector('#slov [data-q]').click(); await new Promise(r=>setTimeout(r,1500)); const gone=!document.getElementById('slov')&&!slOf().by; netIn({pid:'p3',name:'Kaëlle'},{t:'slatehold',on:1}); if(!(slOf().by&&slOf().by.pid==='p3'&&document.querySelector('.hubt .hslb').disabled===false)) return 'prise joueur'; await new Promise(r=>setTimeout(r,400)); if(!document.querySelector('.hubt .hslb').disabled) return 'bouton non grisé'; netIn({pid:'p3',name:'Kaëlle'},{t:'slatehold',on:0});
    const chr=(S.chrono||[]).some(e=>/ardoise/.test(e.text)); document.getElementById('b-slate').click(); await new Promise(r=>setTimeout(r,300)); const off=!slOf(); document.getElementById('b-slate').click(); const kept=slOf().s.length, pr=/^data:image\/png/.test(slPrint()); return [on,n,pub,ov,gone,chr,off,kept,pr]; });
  ok(JSON.stringify(r)==='[true,1,1,true,true,true,true,1,true]','ardoise : '+JSON.stringify(r)); noErr(p); });
test('MJ : document sur la table, fin de partie, prologue',async b=>{ const p=await page(b,'mj');
  const r=await p.evaluate(async()=>{ chronoAdd('MJ','','avant scène'); const pro=/PROLOGUE|Prologue/.test(chrList('chr')[0].text)||S.scenes[0].title==='Prologue';
    const n={id:777,title:'Lettre',content:'Rendez-vous à minuit',to:[]}; mjNotes().unshift(n); addToken(mnDocTok(n)); hubRender(true); await new Promise(r=>setTimeout(r,500));
    const el=!!document.querySelector('.hubt .hi.hdoc'), t=S.tokens.find(x=>x.noteId===777); docOpen(t.id); await new Promise(r=>setTimeout(r,800)); const txt=/minuit/.test(document.querySelector('#dcov').textContent); document.querySelector('#dcov .dcb.x').click(); await new Promise(r=>setTimeout(r,2400));
    PL.set('p9',{pid:'p9',name:'Kaëlle',online:true}); chronoAdd('Kaëlle','p9','💬 bonjour'); gameEnd(); document.getElementById('ge-ok').click(); const sm=mjNotes().find(x=>/Résumé/.test(x.title)); const end=S.chrono.some(e=>e.end);
    return [pro,el,txt,!document.getElementById('dcov'),!!sm&&/bonjour/.test(sm.content)&&!/🎲/.test(sm.content),end]; });
  ok(JSON.stringify(r)==='[true,true,true,true,true,true]','doc/fin : '+JSON.stringify(r)); noErr(p); });
test('MJ : catalogue de PNJ (base + mes PNJ)',async b=>{ const p=await page(b,'mj');
  const r=await p.evaluate(async()=>{ openLeft('lpnj'); const n=document.querySelectorAll('#lpnj .nprow').length===NPC_BASE.reduce((a,g)=>a+g[1].length,0); npcSave({name:'Berthe',emo:'🍺',hpMax:9,stats:{FOR:5,RES:5},attacks:[]}); npcPlace(npcMine()[0]); const t=S.tokens.find(x=>x.type==='npc'&&/Berthe/.test(x.name)); renderNpcPanel(); return [n,!!t&&t.stats.FOR===5&&t.hpMax===9,npcMine().length===1,!!document.querySelector('#lpnj .bcat[data-g="npc:mine"]')]; });
  ok(JSON.stringify(r)==='[true,true,true,true]','pnj : '+JSON.stringify(r)); noErr(p); });
test('ADB MAP : GPS du MJ, neige chez le joueur sans GPS',async b=>{ const p=await page(b,'mj');
  const r=await p.evaluate(async()=>{ PL.set('pG',{pid:'pG',name:'Testeur',online:true}); openLeft('mapdrw'); await new Promise(r=>setTimeout(r,2500)); const svg=!!document.querySelector('#mapwrap .adm-v svg'); document.querySelector('#mapwrap .adm-sw').click(); $('mapwrap')._adm&&0; gpsSt().grp={x:4300,y:1950}; return [svg,gpsSt().on===true]; });
  ok(JSON.stringify(r)==='[true,true]','mj : '+JSON.stringify(r)); noErr(p);
  const q=await page(b,'aventurier'); const r2=await q.evaluate(async()=>{ openDrawer('mapdrw'); await new Promise(r=>setTimeout(r,2000)); const off=!document.querySelector('#mapwrap .adm-ns').hidden; NETP.gps={on:true,pos:{x:4300,y:1950}}; $('mapwrap')._adm.refresh(); return [off,document.querySelector('#mapwrap .adm-ns').hidden]; });
  ok(JSON.stringify(r2)==='[true,true]','joueur : '+JSON.stringify(r2)); noErr(q); });
test('MJ : Nahrrap\'s s\'ouvre',async b=>{ const p=await page(b,'mj'); await p.evaluate(()=>openLeft('nara')); await p.waitForTimeout(3000);
  const f=p.frames().find(x=>x!==p.mainFrame()); ok(f,'cadre absent'); const k=await f.evaluate(()=>!!document.querySelector('.kbtab')); ok(k,'onglet clavier absent'); noErr(p); });
test('MJ : chronologie, purge confirmée',async b=>{ const p=await page(b,'mj'); await p.evaluate(()=>{ chronoAdd('MJ','','test'); chronoToggle(true); }); ok(await p.evaluate(()=>/test/.test(document.querySelector('#chrono').textContent)),'entrée non affichée');
  await p.evaluate(()=>document.getElementById('chr-purge').click()); await p.waitForTimeout(200); ok(await p.evaluate(()=>(S.chrono||[]).length>0),'purge sans confirmation');
  await p.evaluate(()=>document.getElementById('purge-ok').click()); ok(await p.evaluate(()=>(S.chrono||[]).length===0),'purge non appliquée'); noErr(p); });

test('Accessibilité : animations réduites, contraste, légende, libellés',async b=>{ const ctx=await b.newContext({viewport:{width:1300,height:850},reducedMotion:'reduce'}); const p=await ctx.newPage(); p.errs=[]; p.on('pageerror',e=>p.errs.push(e.message)); await p.goto(`http://localhost:${PORT}/index.html?mode=mj`); await p.waitForTimeout(2500);
  const r=await p.evaluate(()=>{ hubRender(true); A11Y.P.hc=true; A11Y.apply(); return {rm:document.documentElement.classList.contains('rm'),hc:document.documentElement.classList.contains('hc'),leg:!!document.querySelector('.hubt .hslb')}; });
  await p.waitForTimeout(600); const lab=await p.evaluate(()=>[...document.querySelectorAll('button[title]')].filter(b=>!b.textContent.trim()&&!b.getAttribute('aria-label')).length);
  ok(r.rm,'réglage système « réduire les animations » ignoré'); ok(r.hc,'contraste non appliqué'); ok(r.leg,'légende absente'); ok(lab===0,lab+' bouton(s)-icône sans libellé'); noErr(p); });

test('Paramètres en onglets (MJ)',async b=>{ const p=await page(b,'mj'); const n=await p.evaluate(()=>{ settings(); return document.querySelectorAll('#dlg-body .dtabs button').length; }); ok(n>=3,'onglets absents'); noErr(p); });

test('Accueil : choix Aventurier puis chargement de la fiche',async b=>{ const ctx=await b.newContext({viewport:{width:1300,height:850},reducedMotion:'reduce'}); const p=await ctx.newPage(); p.errs=[]; p.on('pageerror',e=>p.errs.push(e.message));
  await p.goto(`http://localhost:${PORT}/index.html`); await p.waitForSelector('.role[data-k="ply"]',{state:'visible',timeout:15000}); await p.click('.role[data-k="ply"]'); await p.waitForTimeout(3000);
  ok(await p.evaluate(()=>typeof C==='object'&&!!C),'la fiche ne s\'ouvre pas depuis l\'accueil'); noErr(p); });
test('Découpage : accueil léger, appli chargée à la demande, fiche vue par le MJ',async b=>{ const sz=fs.statSync(path.join(ROOT,'index.html')).size; ok(sz<400000,'accueil trop lourd : '+sz);
  const p=await page(b,'mj'); const r=await p.evaluate(async()=>{ PL.set('p7',{pid:'p7',name:'Vue',online:true,sheet:{name:'Vue',full:{name:'Vue'}}}); toggleSheet('p7'); await new Promise(r=>setTimeout(r,2500)); return !!document.querySelector('#sp-body iframe'); });
  ok(r,'fiche du joueur non chargée côté MJ'); noErr(p); });

/* ---------- Joueur ---------- */
test('Joueur : chargement sans erreur (PC et mobile)',async b=>{ for(const d of [null,'Pixel 7']){ const p=await page(b,'aventurier',d); ok(await p.evaluate(()=>typeof C==='object'&&!!C),'fiche absente'); noErr(p); } });
test('Joueur : tous les livres se lisent',async b=>{ const p=await page(b,'aventurier','Pixel 7');
  const r=await p.evaluate(()=>BASE_CAT.filter(x=>x.g==='book').map(x=>{ bookRead({name:x.data.name,data:x.data}); const n=+document.querySelector('.bkn').textContent.split('/')[1]; document.querySelector('.bkov').remove(); return [x.data.name,n]; }));
  r.forEach(([n,k])=>ok(k>2,'livre vide : '+n)); noErr(p); });
test('Joueur : le plateau (vue MJ) se charge',async b=>{ const p=await page(b,'aventurier'); const r=await p.evaluate(async()=>{ tbLive(); await new Promise(r=>setTimeout(r,3000)); return !!document.querySelector('.tb-frame'); }); ok(r,'plateau non chargé'); noErr(p); });
test('Joueur : consommer un soin et jeter un objet (confirmation)',async b=>{ const p=await page(b,'aventurier');
  const r=await p.evaluate(()=>{ const g=n=>BASE_CAT.find(x=>x.data.name===n).data; C.inventory.unshift(Object.assign({id:901},g('Bandage'))); renderAll(); const it=C.inventory[0];
    consumeItem(it,C.inventory); const asked=!!document.getElementById('eat-ok'); document.getElementById('eat-ok').click(); return {asked,gone:!C.inventory.some(x=>x.id===901)}; });
  ok(r.asked&&r.gone,'consommation sans confirmation ou non appliquée'); noErr(p); });

(async()=>{ await new Promise(r=>srv.listen(0,r)); global.PORT=srv.address().port; const b=await chromium.launch(); let bad=0;
  for(const t of T){ const t0=Date.now(); try{ await t.fn(b); console.log('✔', t.name, `(${Date.now()-t0} ms)`); }catch(e){ bad++; console.log('✘', t.name, '—', e.message.split('\n')[0]); } }
  await b.close(); srv.close(); console.log(bad?`\n${bad} test(s) en échec sur ${T.length}`:`\nTous les tests passent (${T.length})`); process.exit(bad?1:0); })();
