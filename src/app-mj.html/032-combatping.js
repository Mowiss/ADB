function combatPing(){ if(isPlayer||!S.combat||S.combat.phase!=='lit') return; const t=orderToks()[S.turn]; if(t&&t.owner) netTo(t.owner,{t:'sys',text:'À vous de jouer !',priv:1,vib:1}); }

/* ---------- rendu du théâtre (MJ et joueurs) ---------- */
let thSig='';
function thRender(force){ const on=!!S.combat; let el=board.querySelector('.theatre');
  document.documentElement.classList.toggle('incombat',on);
  if(!on){ if(el) el.remove(); thSig=''; return; }
  if(!el){ el=document.createElement('div'); el.className='theatre'; el.innerHTML=`<div class="th-bg"></div><div class="th-floor"></div><div class="th-cur l"></div><div class="th-cur r"></div><div class="th-acts"></div><div class="th-ctl"></div>`; board.appendChild(el);
    el.addEventListener('click',e=>{ const a=e.target.closest('.act'); if(a&&!isPlayer){ toggleCard(a.dataset.id); return; } const b=e.target.closest('[data-th]'); if(b){ if(b.dataset.th==='light') combatLight(); else combatDark(); } }); }
  const C=S.combat, cur=(orderToks()[S.turn]||{}).id, P=S.tokens.filter(t=>t.type==='player'&&!t.inveh), E=C.phase==='lit'?S.tokens.filter(t=>t.type==='mob'||t.type==='npc'):[];
  const sig=JSON.stringify([C.phase,C.deco,cur,P.map(t=>[t.id,t.hp,t.hpMax,t.name,t.race,t.sexe,t.img]),E.map(t=>[t.id,t.hp,t.hpMax,t.name,t.img,t.ico,t.hidden])]);
  if(!force&&sig===thSig) return; thSig=sig; el.dataset.phase=C.phase;
  /* placement : deux rangs par camp, le rang du fond plus petit */
  /* perspective : le premier de la file devant (en bas, grand), les suivants s'éloignent en diagonale vers le fond */
  const lay=(L,side)=>L.map((t,k)=>{ const n=L.length, d=n>1?k/(n-1):0, x=14+(k%2?11:d*6), bot=13+d*26, sc=1-d*.4;
      return {t,x:side==='l'?x:100-x,bot,sc,side}; });
  const A=[...lay(P,'l'),...lay(E,'r')].sort((a,b)=>b.bot-a.bot);
  el.querySelector('.th-acts').innerHTML=A.map(({t,x,bot,sc,side})=>{ const pk=t.type==='player'&&typeof persoKey==='function'&&persoKey(t), dead=t.hp!=null&&t.hp<=0, hp=t.hpMax?Math.max(0,Math.min(1,t.hp/t.hpMax)):1;
    const body=pk?`<img class="spr" src="res/persos/${pk}.png" alt="">`:t.img?`<span class="pst"><img src="${esc(t.img)}" alt=""></span>`:`<span class="pst ico">${t.emo?esc(t.emo):IB(IC[t.ico]?t.ico:(t.type==='player'?'user':'skull'))}</span>`;
    return `<div class="act ${side}${pk?' sp':''}${dead?' dead':''}${t.id===cur&&C.phase==='lit'?' cur':''}${t.type==='player'?' pl':''}" data-id="${t.id}" style="left:${x}%;bottom:${bot}%;--sc:${sc}">
      <i class="spot"></i><i class="shd"></i>${t.id===cur&&C.phase==='lit'?'<i class="finger">👇</i>':''}<div class="fig">${body}</div><div class="nm">${esc(t.name||'')}</div>${C.phase==='lit'?`<div class="hpb"><i style="width:${hp*100}%"></i></div>`:''}</div>`; }).join('');
  el.querySelector('.th-ctl').innerHTML=isPlayer?'':C.phase==='intro'?`<button type="button" class="btn" data-th="light">💡 Allumer la scène</button>`:`<button type="button" class="btn" data-th="dark">Éteindre</button>`; }
setInterval(()=>{ if(S.combat||board.querySelector('.theatre')) thRender(); },250);

/* =========================================================
   Tarot du MJ : tirage de 5 cartes (endroit / inversée), oracles, tirages sauvegardés
   Cartes blanches, dessins simplifiés ; dos au logo Aldebaran sur les bandes pastel
   ========================================================= */
const TARO_D = [
  {n:"N°0 Le Mat",s:"🎭",t:"M",o:"Rencontre d'un mystérieux et loufoque inconnu qui peut aider le groupe dans leur prochaine tâche.",oi:"Rencontre d'un mystérieux et loufoque inconnu qui compte tromper le groupe pour son intérêt (vol, cannibalisme, s'amuser...)."},
  {n:"N°1 Le Bateleur",s:"🪄",t:"M",o:"Rencontre d'un marchand ambulant proposant des objets magiques plus ou moins rares et à des prix raisonnables.",oi:"Rencontre d'un marchand ambulant proposant des objets \"magiques\". Attention car aucun de ses objets ne fonctionne vraiment, voir provoque de graves malédictions."},
  {n:"N°2 La Papesse",s:"📿",t:"M",o:"Découverte imprévue de l'entrée d'une grotte ou d'un temple ancien en ruine. Il semble inhabité. L'endroit parfait pour se reposer ou chercher quelques objets.",oi:"Découverte imprévue de l'entrée d'une grotte ou d'un temple ancien en ruine. Bien qu'en ruine, il semblerait que ça grouille de squatteurs là-dedans."},
  {n:"N°3 L'Impératrice",s:"👸🏼",t:"M",o:"Un émissaire arrive avec un héritage ou une invitation prestigieuse. Son arrivée valide le statut du groupe et leur donne accès à une ressource protégée.",oi:"Un messager apporte un ultimatum ou un ordre de mission trompeur afin de manipuler les attentes du groupe et les pousser à entrer en conflit avec une puissance."},
  {n:"N°4 L'Empereur",s:"🤴🏻",t:"M",o:"Vous entendez une rumeur à propos d'un coup d'État. Aider, passer son chemin ou frapper un grand coup ? Le choix appartient au groupe.",oi:"Vous entendez une rumeur à propos d'un coup d'État. À moins que ce ne soit simplement que des rumeurs sans aucun fondement."},
  {n:"N°5 Le Pape",s:"⛪",t:"M",o:"Rencontre avec une ou des personnes prônant pour leur religion : un mouvement bienveillant avec sa communauté.",oi:"Rencontre avec une ou des personnes prônant pour leur religion : une secte malfaisante qui agit en arrière-plan et tente de convertir grâce à la supercherie."},
  {n:"N°6 L'Amoureux",s:"❤️",t:"M",o:"Le groupe croise une personne ou une créature qui pourrait devenir leur ami ou animal de compagnie, s'ils l'aident dans sa tâche.",oi:"Le groupe croise une personne ou une créature qui pourrait devenir leur ami ou animal de compagnie, mais il les trahira sûrement à la moindre occasion."},
  {n:"N°7 Le Chariot",s:"🛒",t:"M",o:"Trouvaille d'un véhicule, une monture ou un vaisseau en plus ou moins bon état de marche.",oi:"Trouvaille d'un véhicule ou monture. En vérifiant mieux l'état général, le groupe comprend qu'il n'est bon que pour récupérer quelques pièces. Et encore..."},
  {n:"N°8 La Justice",s:"⚖️",t:"M",o:"Le groupe croise une milice ou chasseur(s) de prime à la recherche d'un individu.",oi:"Le groupe croise une milice ou chasseur(s) de prime à la recherche du groupe !"},
  {n:"N°9 L'Hermite",s:"🐚",t:"M",o:"Rencontre avec un autochtone qui sait lire dans l'avenir et propose au groupe de le lire pour l'un d'eux. Peut-être que sa prédiction est vraie ?",oi:"Rencontre avec un autochtone qui sait lire dans l'avenir. Mais celui-là est un charlatan. Il vous manipulera pour vous extorquer ou vous conduire à votre perte."},
  {n:"N°10 La Roue de la Fortune",s:"🛞",t:"M",o:"Le groupe est chanceux ! Ils tombent exactement sur ce qu'ils cherchaient. Et s'ils ne cherchaient rien en particulier, l'un d'eux trébuche sur un objet enseveli.",oi:"Le groupe a perdu un objet de leur paquetage. Ils s'en apercevront plus tard. Sûrement quand ils en auront besoin."},
  {n:"N°11 La Force",s:"💪🏻",t:"M",o:"Vous allez être confronté à une épreuve de FORCE, et pour ce faire vous disposerez d'un avantage.",oi:"Vous allez être confronté à une épreuve de FORCE, et pour ce faire vous disposerez d'un handicap."},
  {n:"N°12 Le Pendu",s:"➰",t:"M",o:"Le groupe tombe sur une ou des personnes prisonnières, ils sont innocents !",oi:"Le groupe tombe sur une ou des personnes prisonnières, ce sont en réalité de vils manants qui profiteront de votre crédulité pour vous attaquer !"},
  {n:"N°13 La Mort",s:"💀",t:"M",o:"Découverte d'un ou plusieurs cadavres, avec les loots qui vont avec. Mais une piste mène sûrement aux coupables.",oi:"Vous arrivez dans une zone où il est possible de croiser un mob légendaire."},
  {n:"N°14 La Tempérance",s:"🫗",t:"M",o:"Des indices arrivent à vos oreilles et vous aideront à résoudre vos problèmes de la meilleure des façons. Si vous n'avez pas de problèmes, ils peuvent vous mener à la richesse.",oi:"Des indices arrivent à vos oreilles mais risquent de vous pousser aux mauvais choix. Si vous n'avez pas de problèmes, ils peuvent vous mener à votre perte."},
  {n:"N°15 Le Diable",s:"😈",t:"M",o:"Vos dernières actions ont en réalité porté préjudice à un grand nombre de personnes. Ceux-ci chercheront à se venger.",oi:"Vos dernières actions ont finalement été bénéfiques pour les communautés avoisinantes. Si vous croisez leurs routes ils seront reconnaissants."},
  {n:"N°16 La Maison Dieu",s:"🗼",t:"M",o:"Découverte d'une entrée vers ce qui pourrait être un donjon, ou un lieu inexploré d'une difficulté peu élevée.",oi:"Découverte d'une entrée vers ce qui pourrait être un donjon, ou un lieu inexploré d'une grande difficulté."},
  {n:"N°17 L'Étoile",s:"⭐",t:"M",o:"Une bonne étoile veille sur le groupe. La prochaine bonne nuit de repos dans un vrai lit régénérera totalement l'ensemble du groupe.",oi:"Vous levez la tête et voyez la comète millénaire zébrer le ciel nocturne."},
  {n:"N°18 La Lune",s:"🌒",t:"M",o:"La prochaine nuit va être étrange. Interrompue par des rêves ou des événements étranges qui apporteront des bonus ou des révélations.",oi:"La prochaine nuit va être étrange. Le rêve se transforme en cauchemar commun. Le groupe sera tourmenté."},
  {n:"N°19 Le Soleil",s:"☀️",t:"M",o:"Il fait une superbe météo. Votre PERCEPTION et/ou votre CHARISME seront améliorés tant que vous êtes en extérieur.",oi:"Il fait une superbe météo. Mais le soleil est de plomb ! Votre FORCE et/ou votre RÉSISTANCE seront pénalisés quand vous êtes en extérieur."},
  {n:"N°20 Le Jugement",s:"👨🏻‍⚖️",t:"M",o:"On vous rappelle à un concours que vous aviez oublié. Un message vous invite à récupérer votre lot... et cette fois, c'est pour de vrai.",oi:"Vous avez participé à un concours. Mais vous ne vous en souvenez plus. Vous recevez un message vous priant de venir récupérer votre lot... Mais c'est un piège."},
  {n:"N°21 Le Monde",s:"🌍",t:"M",o:"L'atmosphère se calme. La météo va changer pour devenir peu à peu clémente et agréable pour voyager.",oi:"Les éléments se déchaînent. La météo va brutalement évoluer vers un chaos absolu. Trouvez un abri au plus vite."},
  {n:"🌿As",v:"As",b:"🪵",t:"N",o:"Une plaine luxuriante, pas de créature ni d'objet mais vous vous y sentez bien.",oi:"La steppe aride. Il n'y a rien ici. Ni créature ni objet et en plus y rester vous met mal à l'aise."},
  {n:"🌿2",v:"2",b:"🪵",t:"N",o:"Vous approchez d'un lieu habité par un ou des créatures faibles.",oi:"Vous approchez d'un lieu habité par une communauté rurale et plutôt pauvre."},
  {n:"🌿3",v:"3",b:"🪵",t:"N",o:"Vous approchez d'un lieu habité par un ou des créatures faibles.",oi:"Vous approchez d'un lieu habité par une communauté rurale et plutôt pauvre."},
  {n:"🌿4",v:"4",b:"🪵",t:"N",o:"Vous approchez d'un lieu habité par un ou des créatures de force moyenne.",oi:"Vous approchez d'un lieu habité par une communauté urbaine et prolétaire."},
  {n:"🌿5",v:"5",b:"🪵",t:"N",o:"Vous approchez d'un lieu habité par un ou des créatures de force moyenne.",oi:"Vous approchez d'un lieu habité par une communauté urbaine et prolétaire."},
  {n:"🌿6",v:"6",b:"🪵",t:"N",o:"Vous approchez d'un lieu habité par un ou des créatures costaudes.",oi:"Vous approchez d'un lieu habité par une communauté urbaine et bourgeoise."},
  {n:"🌿7",v:"7",b:"🪵",t:"N",o:"Vous approchez d'un lieu habité par un ou des créatures puissantes.",oi:"Vous approchez d'un lieu habité par une communauté bourgeoise de noble lignée."},
  {n:"🌿8",v:"8",b:"🪵",t:"N",o:"Vous approchez d'un lieu extérieur, jardin, clairière, cimetière dans un parfait état d'entretien.",oi:"Vous approchez d'un lieu extérieur, jardin, clairière, cimetière en décrépitude, voire un poil lugubre."},
  {n:"🌿9",v:"9",b:"🪵",t:"N",o:"Vous approchez d'une petite bâtisse habitée.",oi:"Vous approchez d'une petite bâtisse à l'abandon."},
  {n:"🌿10",v:"10",b:"🪵",t:"N",o:"Vous approchez d'une grande bâtisse habitée.",oi:"Vous approchez d'une grande bâtisse à l'abandon."},
  {n:"🌿Valet",v:"Valet",b:"🪵",t:"F",o:"Vous approchez d'un bâtiment public fréquenté.",oi:"Vous approchez d'un bâtiment public à l'abandon."},
  {n:"🌿Cavalier",v:"Cavalier",b:"🪵",t:"F",o:"Vous approchez d'un bâtiment public fréquenté.",oi:"Vous approchez d'un bâtiment public à l'abandon."},
  {n:"🌿Dame",v:"Dame",b:"🪵",t:"F",o:"Vous approchez d'un bâtiment religieux fréquenté.",oi:"Vous approchez d'un bâtiment religieux à l'abandon."},
  {n:"🌿Roi",v:"Roi",b:"🪵",t:"F",o:"Vous approchez d'un bâtiment militaire exploité.",oi:"Vous approchez d'un bâtiment militaire à l'abandon."},
  {n:"🏆As",v:"As",b:"🍷",t:"N",o:"Découverte d'un message, information, rumeur, secret, détail intriguant... à connotation positive.",oi:"Découverte d'un message, information, rumeur, secret, détail intriguant... terrible et déroutant."},
  {n:"🏆2",v:"2",b:"🍷",t:"N",o:"Vous rencontrez une créature faible loin de son lieu de vie habituel.",oi:"Vous rencontrez une créature passive loin de son lieu de vie habituel."},
  {n:"🏆3",v:"3",b:"🍷",t:"N",o:"Vous rencontrez une créature faible loin de son lieu de vie habituel.",oi:"Vous rencontrez une créature passive loin de son lieu de vie habituel."},
  {n:"🏆4",v:"4",b:"🍷",t:"N",o:"Vous rencontrez une créature de force moyenne qui arbore un détail intrigant.",oi:"Vous rencontrez une créature de force moyenne qui dévore une personne encore vivante."},
  {n:"🏆5",v:"5",b:"🍷",t:"N",o:"Vous rencontrez une créature de force moyenne qui arbore un détail intrigant.",oi:"Vous rencontrez une créature de force moyenne qui dévore une personne encore vivante."},
  {n:"🏆6",v:"6",b:"🍷",t:"N",o:"Vous rencontrez une créature costaude étrangement calme malgré votre approche.",oi:"Vous rencontrez une créature costaude bien plus agressive qu'à l'habitude, elle vous remarque et dispose de l'initiative."},
  {n:"🏆7",v:"7",b:"🍷",t:"N",o:"Vous découvrez le cadavre d'une créature puissante fraîchement occise. Une piste part d'ici.",oi:"Vous découvrez le cadavre d'une créature puissante fraîchement occise, son prédateur rôde et vous observe. Il est légendaire."},
  {n:"🏆8",v:"8",b:"🍷",t:"N",o:"Il se met soudainement à faire beau.",oi:"Il se met soudainement à pleuvoir."},
  {n:"🏆9",v:"9",b:"🍷",t:"N",o:"Découverte de l'entrée d'une grotte.",oi:"Découverte de l'entrée d'une grotte. C'est en réalité une tanière."},
  {n:"🏆10",v:"10",b:"🍷",t:"N",o:"Vous voyez un prospectus ou pancarte publicitaire annonçant un événement.",oi:"Vous voyez un avis de recherche avec... Votre visage dessus ?!"},
  {n:"🏆Valet",v:"Valet",b:"🍷",t:"F",o:"Rencontre d'un ou plusieurs bardes qui chantent les nouvelles de la contrée, et elles sont plutôt bonnes.",oi:"Rencontre d'un ou plusieurs bardes qui chantent les nouvelles de la contrée, et c'est pas la joie."},
  {n:"🏆Cavalier",v:"Cavalier",b:"🍷",t:"F",o:"Rencontre d'un ou plusieurs bardes qui chantent les nouvelles de la contrée, et elles sont plutôt bonnes.",oi:"Rencontre d'un ou plusieurs bardes qui chantent les nouvelles de la contrée, et c'est pas la joie."},
  {n:"🏆Dame",v:"Dame",b:"🍷",t:"F",o:"Vous rencontrez un ou des personnages issu(s) d'une guilde / secte. Ils tentent de recruter des gens dans la rue.",oi:"Vous rencontrez un ou des personnages issu(s) d'une guilde / secte. Ils veulent vous convertir par la force."},
  {n:"🏆Roi",v:"Roi",b:"🍷",t:"F",o:"Vous entendez parler d'un complot.",oi:"Vous êtes au cœur d'un complot."},
  {n:"⚔️As",v:"As",b:"⚔️",t:"N",o:"Le calme plat.",oi:"Le calme plat."},
  {n:"⚔️2",v:"2",b:"⚔️",t:"N",o:"Vous approchez d'un lieu habité par un ou des créatures faibles, elles n'ont pas l'air en forme.",oi:"Vous approchez d'un lieu habité par un ou des créatures faibles, elles ont l'air survolté."},
  {n:"⚔️3",v:"3",b:"⚔️",t:"N",o:"Vous approchez d'un lieu habité par un ou des créatures faibles, elles n'ont pas l'air en forme.",oi:"Vous approchez d'un lieu habité par un ou des créatures faibles, elles ont l'air survolté."},
  {n:"⚔️4",v:"4",b:"⚔️",t:"N",o:"Vous approchez d'un lieu habité par un ou des créatures de force moyenne, elles n'ont pas l'air en forme.",oi:"Vous approchez d'un lieu habité par un ou des créatures de force moyenne, elles ont l'air survolté."},
  {n:"⚔️5",v:"5",b:"⚔️",t:"N",o:"Vous approchez d'un lieu habité par un ou des créatures de force moyenne, elles n'ont pas l'air en forme.",oi:"Vous approchez d'un lieu habité par un ou des créatures de force moyenne, elles ont l'air survolté."},
  {n:"⚔️6",v:"6",b:"⚔️",t:"N",o:"Vous approchez d'un lieu habité par un ou des créatures costaudes, elles n'ont pas l'air en forme.",oi:"Vous approchez d'un lieu habité par un ou des créatures costaudes, elles ont l'air survolté."},
  {n:"⚔️7",v:"7",b:"⚔️",t:"N",o:"Vous approchez d'un lieu habité par un ou des créatures costaudes, mais elles font la sieste.",oi:"Vous approchez d'un lieu habité par un ou des créatures costaudes, elles sont en chasse."},
  {n:"⚔️8",v:"8",b:"⚔️",t:"N",o:"La flore locale est impressionnante mais ralentit votre progression.",oi:"La flore locale est impressionnante et risque de vous empoisonner."},
  {n:"⚔️9",v:"9",b:"⚔️",t:"N",o:"La flore locale est impressionnante mais ralentit votre progression.",oi:"La flore locale est impressionnante et risque de vous empoisonner."},
  {n:"⚔️10",v:"10",b:"⚔️",t:"N",o:"Vous vous sentez en pleine forme.",oi:"La soif, la faim ou le manque de sommeil vous tiraillent de plus en plus."},
  {n:"⚔️Valet",v:"Valet",b:"⚔️",t:"F",o:"Vous passez devant un relais routier où on offre le café.",oi:"Guet-apens de bandits de grand chemin, brigands, gangs... Bref de mauvais gars pas commodes vous attaquent !"},
  {n:"⚔️Cavalier",v:"Cavalier",b:"⚔️",t:"F",o:"Vous passez devant un relais routier où on offre le café.",oi:"Guet-apens de bandits de grand chemin, brigands, gangs... Bref de mauvais gars pas commodes vous attaquent !"},
  {n:"⚔️Dame",v:"Dame",b:"⚔️",t:"F",o:"Alerte ! Damoiselle/damoiseau en détresse ! Elle est riche et vous récompensera.",oi:"Alerte ! Damoiselle/damoiseau en détresse ! Mais c'est un piège."},
  {n:"⚔️Roi",v:"Roi",b:"⚔️",t:"F",o:"Vous rencontrez un voyageur solitaire et suréquipé... Qu'il ne vaut mieux pas taquiner.",oi:"Vous rencontrez un voyageur solitaire et suréquipé... Qui vous provoque."},
  {n:"💰As",v:"As",b:"🪙",t:"N",o:"Vous trouvez un objet peu précieux posé là, sans surveillance.",oi:"Vous trouvez un objet très précieux posé là, sans surveillance."},
  {n:"💰2",v:"2",b:"🪙",t:"N",o:"Vous rencontrez une ou des créatures faibles en possession d'objets ou trésors.",oi:"Vous approchez d'un lieu habité par un ou des créatures faibles."},
  {n:"💰3",v:"3",b:"🪙",t:"N",o:"Vous rencontrez une ou des créatures faibles en possession d'objets ou trésors.",oi:"Vous approchez d'un lieu habité par un ou des créatures faibles."},
  {n:"💰4",v:"4",b:"🪙",t:"N",o:"Vous rencontrez une ou des créatures de force moyenne en possession d'objets ou trésors.",oi:"Vous approchez d'un lieu habité par un ou des créatures de force moyenne."},
  {n:"💰5",v:"5",b:"🪙",t:"N",o:"Vous rencontrez une ou des créatures de force moyenne en possession d'objets ou trésors.",oi:"Vous approchez d'un lieu habité par un ou des créatures de force moyenne."},
  {n:"💰6",v:"6",b:"🪙",t:"N",o:"Vous rencontrez un ou des créatures costaudes en possession d'objets ou trésors.",oi:"Vous approchez d'un lieu habité par un ou des créatures costaudes."},
  {n:"💰7",v:"7",b:"🪙",t:"N",o:"Vous rencontrez un ou des créatures costaudes en possession d'objets ou trésors.",oi:"Vous approchez d'un lieu habité par un ou des créatures costaudes."},
  {n:"💰8",v:"8",b:"🪙",t:"N",o:"Vous croisez la route d'un marchand ambulant.",oi:"Vous croisez la route d'un marchand ambulant, mais il a déjà tout vendu et se promène avec une forte somme d'argent."},
  {n:"💰9",v:"9",b:"🪙",t:"N",o:"Vous croisez une petite auberge, pension, motel fréquenté.",oi:"Vous croisez une petite auberge, pension, motel à l'abandon."},
  {n:"💰10",v:"10",b:"🪙",t:"N",o:"Vous croisez une grande auberge, pension, motel fréquenté.",oi:"Vous croisez une grande auberge, pension, motel à l'abandon."},
  {n:"💰Valet",v:"Valet",b:"🪙",t:"F",o:"Vous croisez un petit convoi gardé. Ils ont l'air amicaux.",oi:"Vous croisez un petit convoi gardé. Ils ont l'air agressifs."},
  {n:"💰Cavalier",v:"Cavalier",b:"🪙",t:"F",o:"Vous croisez un grand convoi gardé. Ils ont l'air amicaux.",oi:"Vous croisez un grand convoi gardé. Ils ont l'air agressifs."},
  {n:"💰Dame",v:"Dame",b:"🪙",t:"F",o:"Vous rencontrez un ou des personnages richement habillé(s) et équipé(s).",oi:"Vous rencontrez un ou des personnages pauvres, maigres et faibles."},
  {n:"💰Roi",v:"Roi",b:"🪙",t:"F",o:"Vous rencontrez un bourgeois et son ou ses garde(s) du corps.",oi:"Vous rencontrez un brigand et son ou ses acolytes."}
];

const TARO_ICO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="10" height="15" rx="1.6" transform="rotate(-10 8.5 12.5)"/><rect x="10" y="3.5" width="10" height="15" rx="1.6" fill="var(--paper,#fff)"/><path d="M15 7.6l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z"/></svg>';
const TARO_LOGO='data:image/png;base64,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';
const TARO_INK='#2b2d3a', TARO_INV='#d4483f', TARO_BANDS=['#f6d65a','#8ec3ec','#9fd59a','#f49a92','#f3a2cf','#b5a1e1'];
const TARO_SUIT={'🌿':{n:'Bâtons',k:'baton',c:'#9fd59a'},'🏆':{n:'Coupes',k:'coupe',c:'#8ec3ec'},'⚔️':{n:'Épées',k:'epee',c:'#b5a1e1'},'💰':{n:'Deniers',k:'denier',c:'#f6d65a'}};
/* dessins des arcanes majeurs (boîte 100 × 100) : [tracé principal rempli de couleur, détails au trait] */
const TARO_MAJ=[
  ['M20 70Q30 32 50 26Q70 32 80 70Z','M20 70L11 40M50 26V9M80 70L89 40M18 70H82V80H18Z<circle cx="11" cy="37" r="4"/><circle cx="50" cy="6" r="4"/><circle cx="89" cy="37" r="4"/>'],
  ['M72 22l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L63 29l6-1z','M28 78L66 36M18 86H82M26 86V96M74 86V96'],
  ['M50 36Q35 29 18 33V79Q35 75 50 81Q65 75 82 79V33Q65 29 50 36Z','M50 36V81M26 44H42M26 52H42M58 44H74M58 52H74M45 8A11 11 0 1 0 57 22A9 9 0 1 1 45 8Z'],
  ['M20 72L24 36L39 55L50 26L61 55L76 36L80 72Z','M18 80H82<circle cx="24" cy="33" r="3.5"/><circle cx="50" cy="22" r="3.5"/><circle cx="76" cy="33" r="3.5"/><circle cx="50" cy="60" r="5"/>'],
  ['M28 62A22 22 0 1 0 72 62A22 22 0 1 0 28 62Z','M50 40V18M41 26H59M28 62H72M50 62V84'],
  ['M24 24A8 8 0 1 0 24.1 24Z','M30 30L74 74M62 62L70 54M68 68L76 60M70 30L26 74M38 62L30 54M32 68L24 60<circle cx="76" cy="24" r="8"/>'],
  ['M38 60C22 46 28 30 38 40C48 30 54 46 38 60Z','M62 76C46 62 52 46 62 56C72 46 78 62 62 76Z'],
  ['M20 46H80L74 70H26Z','M26 46Q50 20 74 46<circle cx="32" cy="79" r="9"/><circle cx="68" cy="79" r="9"/><circle cx="32" cy="79" r="2"/><circle cx="68" cy="79" r="2"/>'],
  ['M9 56Q20 68 31 56ZM69 56Q80 68 91 56Z','M50 14V86M32 86H68M18 30H82M20 30L9 56M20 30L31 56M80 30L69 56M80 30L91 56<circle cx="50" cy="12" r="3"/>'],
  ['M50 53Q43 45 50 36Q57 45 50 53Z','M50 10V20M37 28L50 20L63 28ZM38 28H62V64H38ZM35 64H65V71H35Z'],
  ['M50 18A32 32 0 1 0 50.1 18Z','<circle cx="50" cy="50" r="9"/>M50 18V41M50 59V82M18 50H41M59 50H82M27 27L44 44M56 56L73 73M73 27L56 44M44 56L27 73'],
  ['M50 50C40 34 18 34 18 50C18 66 40 66 50 50C60 34 82 34 82 50C82 66 60 66 50 50Z','M30 84Q50 70 70 84'],
  ['M50 66A8 8 0 1 0 50.1 66Z','M16 14H84M28 14V24M72 14V24M50 14V30M50 30V58M50 38L60 44L50 49M50 58L40 66M50 58L60 66'],
  ['M30 50Q30 22 50 22Q70 22 70 50Q70 60 62 63V74H38V63Q30 60 30 50Z','M44 66V74M50 66V74M56 66V74<circle cx="41" cy="48" r="5" fill="currentColor"/><circle cx="59" cy="48" r="5" fill="currentColor"/>M48 58L50 54L52 58'],
  ['M16 28H38L34 46H20ZM62 62H84L80 80H66Z','M36 31Q56 38 68 62M27 46V52M73 80V86'],
  ['M50 36A22 22 0 1 0 50.1 36Z','M34 44Q22 30 28 15Q36 29 41 37M66 44Q78 30 72 15Q64 29 59 37M40 55L47 58M60 55L53 58M41 68Q50 75 59 68'],
  ['M36 86V36H64V86Z','M36 36V28H42V36M47 36V28H53V36M58 36V28H64V36M45 52H55V66H45ZM74 6L62 28H70L58 48'],
  ['M50 14L56 40L82 34L60 50L82 66L56 60L50 86L44 60L18 66L40 50L18 34L44 40Z','<circle cx="50" cy="50" r="4"/>'],
  ['M62 14A36 36 0 1 0 62 86A28 28 0 1 1 62 14Z','M70 30l1.5 3 3 .5-2.2 2 .5 3-2.8-1.5-2.8 1.5.5-3-2.2-2 3-.5zM78 58l1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2-1.5-1.4 2-.3z'],
  ['M50 32A18 18 0 1 0 50.1 32Z','M50 8V22M50 78V92M8 50H22M78 50H92M20 20L30 30M70 70L80 80M80 20L70 30M30 70L20 80'],
  ['M16 54H46L74 36V76L46 60H16Z','M10 50V64M80 44Q88 56 80 68M86 38Q98 56 86 74'],
  ['M50 14A26 36 0 1 0 50.1 14Z','M30 24l-6 2M24 40l-6 1M22 60l-6-1M28 76l-5 4M70 24l6 2M76 40l6 1M78 60l6-1M72 76l5 4M50 40l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z']];
/* enseignes (boîte -10..10) */
const TARO_PIP={baton:'M-2.2 9L-1.3-9H1.3L2.2 9ZM1.3-3Q7-6 5.5 0Q3.5-1.5 1.3-.5',coupe:'M-7-8H7Q7 2 0 3Q-7 2-7-8ZM0 3V7M-4.5 8H4.5',epee:'M0-10L2.2 4H-2.2ZM-5.5 4H5.5M0 4V9',denier:'M0-8A8 8 0 1 0 .1-8ZM0-3.5L1.1-1.1 3.5-.8 1.7.9 2.2 3.3 0 2.1-2.2 3.3-1.7.9-3.5-.8-1.1-1.1Z'};
const TARO_POS={1:[[100,140]],2:[[100,90],[100,190]],3:[[100,70],[100,140],[100,210]],4:[[70,90],[130,90],[70,190],[130,190]],5:[[70,85],[130,85],[100,140],[70,195],[130,195]],6:[[70,75],[130,75],[70,140],[130,140],[70,205],[130,205]],
  7:[[70,70],[130,70],[100,105],[70,140],[130,140],[70,210],[130,210]],8:[[70,70],[130,70],[100,105],[70,140],[130,140],[100,175],[70,210],[130,210]],9:[[70,65],[130,65],[70,115],[130,115],[100,140],[70,165],[130,165],[70,215],[130,215]],10:[[70,65],[130,65],[100,90],[70,115],[130,115],[70,165],[130,165],[100,190],[70,215],[130,215]]};
const taroPath=(d,fill,sw)=>d.split(/(<[^>]+>)/).filter(Boolean).map(p=>p[0]==='<'?p.replace(/<(\w+)/,`<$1 fill="${/fill=/.test(p)?'':'none'}"`).replace('fill=""',''):`<path d="${p}" fill="${fill||'none'}"/>`).join('');
const taroFrame=(acc,body,label,top)=>`<svg viewBox="0 0 200 320" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="198" height="318" rx="12" fill="#fff" stroke="${TARO_INK}" stroke-opacity=".25" stroke-width="2"/>
  <rect x="9" y="9" width="182" height="302" rx="8" fill="none" stroke="${acc}" stroke-width="1.6"/>${top?`<text x="100" y="32" text-anchor="middle" font-family="Quicksand,sans-serif" font-weight="800" font-size="13" letter-spacing="2" fill="${acc}">${top}</text>`:''}
  ${body}<line x1="34" y1="266" x2="166" y2="266" stroke="${acc}" stroke-opacity=".5"/><text x="100" y="288" text-anchor="middle" font-family="Josefin Sans,Bastos,Quicksand,sans-serif" font-weight="600" font-size="12" letter-spacing="2.4" fill="${TARO_INK}">${label}</text></svg>`;
function taroSuitOf(c){ for(const k in TARO_SUIT) if(c.n.indexOf(k)===0) return TARO_SUIT[k]; return TARO_SUIT['💰']; }
function taroName(c){ if(c.t==='M') return c.n.replace(/^N°\d+\s/,''); const s=taroSuitOf(c); return `${c.v} ${c.v==='As'?'d\'':'de '}${s.n}`; }
function taroSvg(i,inv){ const c=TARO_D[i], acc=inv?TARO_INV:TARO_INK, rot=inv?' transform="rotate(180 100 145)"':'';
  if(c.t==='M'){ const n=+((c.n.match(/^N°(\d+)/)||[])[1]||0), A=TARO_MAJ[n]||TARO_MAJ[0], col=TARO_BANDS[n%6];
    return taroFrame(acc,`<g${rot}><circle cx="100" cy="145" r="74" fill="${col}" fill-opacity=".22"/><g transform="translate(32 77) scale(1.36)" stroke="${TARO_INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none">${taroPath(A[0],col)}${taroPath(A[1])}</g></g>`,taroName(c).toUpperCase(),['0','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI'][n]); }
  const s=taroSuitOf(c), pip=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" stroke="${TARO_INK}" stroke-width="${2/k*1.2}" stroke-linecap="round" stroke-linejoin="round"><path d="${TARO_PIP[s.k]}" fill="${s.c}"/></g>`;
  if(c.t==='F'){ const crown={Valet:'M80 96Q100 78 120 96Z',Cavalier:'M80 108Q82 88 100 86Q118 88 120 108ZM100 86Q104 70 118 64M106 80Q112 72 122 72',Dame:'M82 98L88 84L100 92L112 84L118 98M100 78V86',Roi:'M80 100L83 78L92 90L100 74L108 90L117 78L120 100Z'}[c.v]||'';
    const body=`<path d="M62 210Q64 162 100 158Q136 162 138 210Z" fill="${s.c}" fill-opacity=".55"/>`;
    return taroFrame(acc,`<g${rot}><circle cx="100" cy="145" r="74" fill="${s.c}" fill-opacity=".16"/><g stroke="${TARO_INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none">${body}<circle cx="100" cy="124" r="22" fill="#fff"/><path d="${crown}" fill="${s.c}"/></g>${pip(100,236,1.6)}</g>`,taroName(c).toUpperCase(),c.v.toUpperCase()); }
  const n=c.v==='As'?1:+c.v, P=TARO_POS[n]||TARO_POS[1], k=n===1?3.6:n<=4?2.5:n<=6?2.1:1.75;
  return taroFrame(acc,`<g${rot}>${P.map(([x,y])=>pip(x,y,k)).join('')}</g>`,taroName(c).toUpperCase(),c.v==='As'?'AS':c.v); }
function taroBack(n){ const id='tb'+Math.random().toString(36).slice(2,7);
  return `<svg viewBox="0 0 200 320" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${id}"><rect x="1" y="1" width="198" height="318" rx="12"/></clipPath></defs><rect x="1" y="1" width="198" height="318" rx="12" fill="#fff"/>
  <g clip-path="url(#${id})"><g transform="translate(100 176) rotate(-14)">${TARO_BANDS.map((c,i)=>`<rect x="-200" y="${-112+i*38}" width="400" height="30" fill="${c}" opacity=".62"/>`).join('')}</g></g>
  <rect x="1" y="1" width="198" height="318" rx="12" fill="none" stroke="${TARO_INK}" stroke-opacity=".25" stroke-width="2"/><rect x="9" y="9" width="182" height="302" rx="8" fill="none" stroke="${TARO_INK}" stroke-opacity=".35"/>
  <g transform="translate(100 150)"><circle r="54" fill="#fff"/><image href="${TARO_LOGO}" x="-50" y="-50" width="100" height="100"/></g>
  <text x="100" y="230" text-anchor="middle" font-family="Josefin Sans,Bastos,Quicksand,sans-serif" font-size="14" letter-spacing="5" fill="${TARO_INK}">ALDEBARAN</text>${n!=null?`<text x="100" y="292" text-anchor="middle" font-family="Quicksand,sans-serif" font-weight="800" font-size="12" fill="${TARO_INK}" opacity=".55">${n}</text>`:''}</svg>`; }
/* état (sauvé avec la partie) */
const taroSt=()=>S.taro||(S.taro={pioche:[],tirage:[],jalons:[]});
let TARO_NEW=-1, TARO_DRAG=null;
function taroNew(){ const T=taroSt(), idx=[]; while(idx.length<5){ const r=Math.floor(Math.random()*TARO_D.length); if(!idx.includes(r)) idx.push(r); } T.pioche=idx.map(i=>({i,inv:Math.random()>.5})); T.tirage=[]; markDirty(); renderTaro(); }
function taroDraw(){ const T=taroSt(); if(!T.pioche.length){ taroNew(); return; } T.tirage.push(T.pioche.shift()); TARO_NEW=T.tirage.length-1; markDirty(); renderTaro(); }
function taroSave(){ const T=taroSt(); if(!T.tirage.length) return; const num=(T.jalons.reduce((m,j)=>Math.max(m,j.num),0))+1; T.jalons.push({num,cartes:T.tirage.map(t=>({i:t.i,inv:t.inv}))}); markDirty(); renderTaro(); toast(`Tirage ${num} sauvegardé`); }
function renderTaro(){ const box=$('taro-body'); if(!box) return; const T=taroSt();
  box.innerHTML=`<div class="taro-top">
      <button type="button" class="taro-deck${T.pioche.length?'':' empty'}" id="taro-deck" title="${T.pioche.length?`Tirer une carte (${T.pioche.length} restante${T.pioche.length>1?'s':''})`:'Nouveau tirage'}">${T.pioche.length?'<i></i><i></i>':''}${taroBack(T.pioche.length||null)}</button>
      <div class="taro-acts"><button class="btn" type="button" id="taro-new">${IB('dice')}Nouveau tirage</button><button class="btn ghost" type="button" id="taro-save" ${T.tirage.length?'':'disabled'}>${IB('save')}Sauvegarder</button>
        ${T.jalons.length?`<div class="taro-jal">${T.jalons.slice().reverse().map(j=>`<span class="taro-j"><button type="button" data-tj="${j.num}">✦ Tirage ${j.num}</button><button type="button" class="x" data-tjd="${j.num}" title="Supprimer" aria-label="Supprimer">${IB('x')}</button></span>`).join('')}</div>`:''}</div></div>
    <div class="taro-row" id="taro-row">${T.tirage.map((t,i)=>`<div class="taro-card${t.inv?' inv':''}${i===TARO_NEW?' flip':''}" draggable="true" data-ti="${i}">${taroSvg(t.i,t.inv)}</div>`).join('')}</div>
    <div class="taro-or">${T.tirage.map(t=>{ const c=TARO_D[t.i]; return `<div class="taro-o${t.inv?' inv':''}"><b>${esc(taroName(c))} <small>${t.inv?'↕ Inversée':'↑ Endroit'}</small></b><p>${esc(t.inv&&c.oi?c.oi:c.o)}</p></div>`; }).join('')}</div>`;
  TARO_NEW=-1;
  $('taro-deck').onclick=taroDraw; $('taro-new').onclick=taroNew; $('taro-save').onclick=taroSave;
  box.querySelectorAll('[data-tj]').forEach(b=>b.onclick=()=>{ const j=T.jalons.find(x=>x.num===+b.dataset.tj); if(!j) return; T.tirage=j.cartes.map(c=>({i:c.i,inv:c.inv})); T.pioche=[]; markDirty(); renderTaro(); });
  box.querySelectorAll('[data-tjd]').forEach(b=>b.onclick=()=>{ T.jalons=T.jalons.filter(x=>x.num!==+b.dataset.tjd); markDirty(); renderTaro(); });
  /* réordonner les cartes en les glissant */
  box.querySelectorAll('.taro-card').forEach(el=>{ el.ondragstart=e=>{ TARO_DRAG=+el.dataset.ti; e.dataTransfer.effectAllowed='move'; el.classList.add('drag'); }; el.ondragend=()=>{ el.classList.remove('drag'); TARO_DRAG=null; };
    el.ondragover=e=>{ e.preventDefault(); el.classList.add('over'); }; el.ondragleave=()=>el.classList.remove('over');
    el.ondrop=e=>{ e.preventDefault(); el.classList.remove('over'); const to=+el.dataset.ti; if(TARO_DRAG==null||TARO_DRAG===to) return; const it=T.tirage.splice(TARO_DRAG,1)[0]; T.tirage.splice(to,0,it); markDirty(); renderTaro(); }; }); }

/* Nahrrap's : le traducteur de Narakéen, intégré tel quel dans un cadre (chargé à la première ouverture) */
const NARA_B64='';
/* écriture narakéenne dans les textes : [nk]…[/nk] s'affiche en signes (même moteur que Nahrrap's) */
const Duploye = (() => {
  // t: l=ligne (a=angle, l=longueur) · a=arc (a=tangente de départ, s=balayage, r=rayon) · o=cercle (r)
  // d:1 = signe pointé ; tailles en unités (1 = longueur du P)
  const DEF_SIGNS = [
    {id:'P', lab:'P', g:'Consonnes', ex:'pa', t:'l', a:90, l:1, k:'p', u:0x1BC02},
    {id:'T', lab:'T', g:'Consonnes', ex:'ta', t:'l', a:0, l:1, k:'t', u:0x1BC03},
    {id:'F', lab:'F', g:'Consonnes', ex:'fa, ph', t:'l', a:60, l:1.05, k:'f', u:0x1BC04},
    {id:'K', lab:'K', g:'Consonnes', ex:'ca, qu, k', t:'l', a:120, l:1.05, k:'k', u:0x1BC05},
    {id:'L', lab:'L', g:'Consonnes', ex:'la', t:'l', a:-45, l:1.3, k:'l', u:0x1BC06},
    {id:'B', lab:'B', g:'Consonnes', ex:'ba', t:'l', a:90, l:2, k:'b', u:0x1BC07},
    {id:'D', lab:'D', g:'Consonnes', ex:'da', t:'l', a:0, l:2, k:'d', u:0x1BC08},
    {id:'V', lab:'V', g:'Consonnes', ex:'va', t:'l', a:60, l:2.1, k:'v', u:0x1BC09},
    {id:'G', lab:'G', g:'Consonnes', ex:'ga, gu', t:'l', a:120, l:2.1, k:'g', u:0x1BC0A},
    {id:'R', lab:'R', g:'Consonnes', ex:'ra', t:'l', a:-45, l:2.6, k:'r', u:0x1BC0B},
    {id:'M', lab:'M', g:'Arcs', ex:'ma', t:'a', a:180, s:-180, r:.62, k:'m', u:0x1BC19},
    {id:'N', lab:'N', g:'Arcs', ex:'na', t:'a', a:0, s:180, r:.62, k:'n', u:0x1BC1A},
    {id:'CH', lab:'CH', g:'Arcs', ex:'chat', t:'a', a:-90, s:180, r:.7, k:'c', u:0x1BC1B},
    {id:'S', lab:'S', g:'Arcs', ex:'sa, ce, ç', t:'a', a:90, s:-180, r:.7, k:'s', u:0x1BC1C},
    {id:'GN', lab:'GN', g:'Arcs', ex:'agneau', t:'a', a:0, s:180, r:.62, d:1, k:'h', u:0x1BC22},
    {id:'JH', lab:'J', g:'Arcs', ex:'ja, ge', t:'a', a:-90, s:180, r:.7, d:1, k:'j', u:0x1BC23},
    {id:'Z', lab:'Z', g:'Arcs', ex:'za, rose', t:'a', a:90, s:-180, r:.7, d:1, k:'z', u:0x1BC25},
    {id:'A', lab:'A', g:'Voyelles', ex:'a, à', t:'o', r:.2, k:'a', u:0x1BC41},
    {id:'O', lab:'O', g:'Voyelles', ex:'o, au, eau', t:'o', r:.3, k:'o', u:0x1BC44},
    {id:'OU', lab:'OU', g:'Voyelles', ex:'ou', t:'o', r:.3, d:1, k:'w', u:0x1BC5B},
    {id:'I', lab:'I', g:'Voyelles', ex:'i, y', t:'a', a:180, s:-180, r:.17, k:'i', u:0x1BC46},
    {id:'E', lab:'É', g:'Voyelles', ex:'é, è, ai', t:'a', a:90, s:-180, r:.2, k:'e', u:0x1BC47},
    {id:'U', lab:'U', g:'Voyelles', ex:'u', t:'a', a:90, s:-90, r:.5, k:'u', u:0x1BC51},
    {id:'EU', lab:'EU', g:'Voyelles', ex:'eu, œu, e', t:'a', a:0, s:-90, r:.5, k:'y', u:0x1BC52},
    {id:'AN', lab:'AN', g:'Nasales', ex:'an, en', t:'a', a:-90, s:90, r:.3, k:'1', u:0x1BC64},
    {id:'ON', lab:'ON', g:'Nasales', ex:'on', t:'a', a:0, s:-90, r:.3, k:'2', u:0x1BC62},
    {id:'IN', lab:'IN', g:'Nasales', ex:'in, ain', t:'a', a:0, s:90, r:.3, k:'3', u:0x1BC63},
    {id:'UN', lab:'UN', g:'Nasales', ex:'un', t:'a', a:90, s:-90, r:.3, k:'4', u:0x1BC61},
  ];
  const N = (id, lab, g, ex, c, k) => ({id, lab, g, ex, t:'p', c, k});
  const NARA_SIGNS = [
    N('P','P','Lames','pa','r .3 -1; r .3 1','p'),
    N('T','T','Lames','ta','r .3 1; r .3 -1','t'),
    N('K','K','Lames','ca, qu','r .12 -1.5; r .45 1.5','k'),
    N('B','B','Lames','ba','r .3 -1; t -90 .35; r .3 1','b'),
    N('D','D','Lames','da','r .3 1; t 90 .35; r .3 -1','d'),
    N('G','G','Lames','ga, gu','r .12 -1.5; t -60 .35; r .45 1.5','g'),
    N('F','F','Croissants','fa, ph','c .3 -1.3 .6 0','f'),
    N('S','S','Croissants','sa, ce','c .3 1.3 .6 0','s'),
    N('CH','CH','Croissants','chat','c .2 -1.1 .4 0; c .2 1.1 .4 0','c'),
    N('V','V','Croissants','va','c 0 -.65 .3 -.65; t -90 .35; c .3 0 .3 .65','v'),
    N('Z','Z','Croissants','za, rose','c 0 .65 .3 .65; t 90 .35; c .3 0 .3 -.65','z'),
    N('JH','J','Croissants','ja, ge','c .2 -1.1 .4 0; c .2 1.1 .4 0; t -40 .35','j'),
    N('L','L','Boucles','la','r .15 0; a 0 -360 .3; r .45 0','l'),   /* sortie allongée : le signe suivant part après la boucle, pas dessus */
    N('R','R','Boucles','ra','r .15 0; a 0 360 .3; r .45 0','r'),
    N('M','M','Boucles','ma','r .1 -1.1; a -80 330 .16; r .12 1.1','m'),
    N('N','N','Boucles','na','r .1 1.1; a 80 -330 .16; r .12 -1.1','n'),
    N('GN','GN','Boucles','agneau','r .1 1.1; a 80 -330 .16; r .12 -1.1; d -90 .45','h'),
    N('A','A','Voyelles','a, à','r .16 0; d -90 .5; r .16 0','a'),
    N('E','É','Voyelles','é, è, ai','r .16 0; d 90 .5; r .16 0','e'),
    N('I','I','Voyelles','i, y','r .16 0; t -90 .5; r .16 0','i'),
    N('U','U','Voyelles','u','r .16 0; t 90 .5; r .16 0','u'),
    N('EU','EU','Voyelles','eu, e','r .16 0; d -90 .5; d 90 .5; r .16 0','y'),
    N('O','O','Voyelles','o, au','r .16 0; o .14 -90 .62; r .16 0','o'),
    N('OU','OU','Voyelles','ou','r .16 0; o .14 90 .62; r .16 0','w'),
    N('AN','AN','Nasales','an, en','r .16 0; t -65 .5; t -115 .5; r .16 0','1'),
    N('ON','ON','Nasales','on','r .16 0; o .14 -90 .62; d -90 .62; r .16 0','2'),
    N('IN','IN','Nasales','in, ain','r .16 0; t -90 .5; d -90 .78; r .16 0','3'),
    N('UN','UN','Nasales','un','r .16 0; t 65 .5; t 115 .5; r .16 0','4'),
  ];
  const ALPHABETS = {nara:{nom:'Narakéen', signs:NARA_SIGNS}, duploye:{nom:'Duployé', signs:DEF_SIGNS}};
  let SIGNS = NARA_SIGNS.map(s => ({...s}));
  let SG = {};
  const reindex = () => { SG = {}; SIGNS.forEach(s => SG[s.id] = s); };
  reindex();
  const VOWELS = new Set(['A','O','OU','I','E','EU','U','AN','ON','IN','UN']);

  /* ---------- Phonétique française → codes ---------- */
  const VW = 'aeiouyàâäéèêëîïôöûùüœæ';
  const isV = ch => !!ch && VW.includes(ch);
  const S_ = str => new Set(str.split(' '));
  const EXC = {
    'est':'E','et':'E','es':'E','les':'L E','des':'D E','mes':'M E','tes':'T E','ses':'S E','ces':'S E','ai':'E',
    'eu':'U','eus':'U','eut':'U','eût':'U','femme':'F A M','femmes':'F A M','monsieur':'M EU S I EU','messieurs':'M E S I EU',
    'oignon':'O GN ON','pays':'P E I','fils':'F I S','tous':'T OU','ville':'V I L','villes':'V I L','mille':'M I L',
    'tranquille':'T R AN K I L','village':'V I L A JH','villages':'V I L A JH','hier':'I E R','million':'M I L I ON','millions':'M I L I ON','milliard':'M I L I A R','milliards':'M I L I A R','narakéen':'N A R A K E IN','narakéens':'N A R A K E IN','narakéenne':'N A R A K E E N','narakéennes':'N A R A K E E N','août':'OU T',
    'examen':'E G Z A M IN','sept':'S E T','huit':'U I T','dix':'D I S','six':'S I S','cinq':'S IN K','neuf':'N EU F',
    'vingt':'V IN','vingts':'V IN','cent':'S AN','cents':'S AN','second':'S EU G ON','seconde':'S EU G ON D',
    'secondes':'S EU G ON D','temps':'T AN','corps':'K O R','sens':'S AN S','fait':'F E','faits':'F E',
    'faisons':'F EU Z ON','faisait':'F EU Z E','faisaient':'F EU Z E','faisant':'F EU Z AN','oui':'OU I',
    'ennui':'AN N U I','ennemi':'E N M I','ennemis':'E N M I','automne':'O T O N','clef':'K L E','nez':'N E',
    'chez':'CH E','christ':'K R I S T','écho':'E K O','orchestre':'O R K E S T R','chœur':'K EU R','chorale':'K O R A L',
    "aujourd'hui":'O JH OU R D U I','sud':'S U D','ouest':'OU E S T','net':'N E T','but':'B U T','bus':'B U S',
    'os':'O S','ours':'OU R S','mars':'M A R S','plus':'P L U','œil':'EU I','oeil':'EU I','yeux':'I EU',
    'solennel':'S O L A N E L','emmener':'AN M EU N E','eh':'E','ah':'A','oh':'O','un':'UN','une':'U N','qu':'K',
    'fusil':'F U Z I','gentil':'JH AN T I','outil':'OU T I','persil':'P E R S I','sourcil':'S OU R S I',
    'tabac':'T A B A','estomac':'E S T O M A','porc':'P O R','donc':'D ON K','doigt':'D OU A','doigts':'D OU A',
    'respect':'R E S P E','aspect':'A S P E','instinct':'IN S T IN','album':'A L B O M','maximum':'M A K S I M O M',
    'minimum':'M I N I M O M','parfum':'P A R F UN','femme':'F A M','sixième':'S I Z I E M','deuxième':'D EU Z I E M',
    'second':'S EU G ON','monsieur':'M EU S I EU','pied':'P I E','pieds':'P I E',
  };
  const KEEP_SX = S_('bus os ours mars tennis bonus virus cactus sens hélas as jadis oasis maïs atlas iris express fils lys index lynx thorax box fax ibis lotus campus autobus rhinocéros albatros vis métis tournevis gratis biceps bis ananas plexus terminus');
  const KEEP_T = S_('net but brut chut dot mat rapt transit zut scout internet déficit granit test contact direct correct exact intact compact strict district tact toast compost ouest est huit sept');
  const KEEP_D = S_('sud david bled raid stand');
  const KEEP_P = S_('cap cep stop top slip hip hop rap ketchup handicap gap scalp');
  const KEEP_ER = S_('mer fer hier cher fier amer hiver enfer cancer super laser poster revolver éther master leader hamburger bitter cuiller ver');
  const ENT_KEEP = S_('content parent président différent souvent présent accident argent comment client lent vent dent cent talent absent urgent évident excellent intelligent prudent récent violent patient agent serpent gent moment sergent incident adolescent innocent décent ardent résident équivalent permanent précédent accent continent couvent torrent régent compétent fréquent apparent transparent conscient coefficient orient occident dissident confident indifférent impatient insolent opulent succulent turbulent fervent adjacent latent pertinent éminent imminent parlement gouvernement événement élément segment ciment sent ment');
  let LEXSET = new Set();
  let USER = {}; // mot → "CODES ESPACÉS"

  function endings(w) {
    if (w.length > 2 && /[sx]$/.test(w) && !KEEP_SX.has(w)) w = w.slice(0, -1);
    if (/aient$/.test(w)) return w.slice(0, -5) + 'è';
    if (/[vt]ient$/.test(w) && !ENT_KEEP.has(w)) return w.slice(0, -1);
    if (/ient$/.test(w) && ENT_KEEP.has(w)) return w.slice(0, -4) + 'ian';
    if (/ent$/.test(w) && w.length >= 5 && !ENT_KEEP.has(w) && LEXSET.has(w.slice(0, -2))) return w.slice(0, -2);
    if (/ez$/.test(w) && w.length > 2) return w.slice(0, -2) + 'é';
    if (/er$/.test(w) && w.length >= 4 && !KEEP_ER.has(w)) return w.slice(0, -2) + 'é';
    if (/ed$/.test(w) && w.length >= 3) return w.slice(0, -2) + 'é';
    if (/et$/.test(w) && w.length >= 3 && !KEEP_T.has(w)) return w.slice(0, -2) + 'è';
    if (/t$/.test(w) && !KEEP_T.has(w)) return w.slice(0, -1);
    if (/d$/.test(w) && !KEEP_D.has(w)) return w.slice(0, -1);
    if (/p$/.test(w) && !KEEP_P.has(w)) return w.slice(0, -1);
    if (/[nur]g$/.test(w)) return w.slice(0, -1);
    if (/nc$/.test(w)) return w.slice(0, -1);
    if (/z$/.test(w)) return w.slice(0, -1);
    return w;
  }

  function core(s) {
    const out = [], n = s.length; let i = 0;
    const P = (...c) => out.push(...c);
    const nasal = j => { const c = s[j]; if (c !== 'n' && c !== 'm') return false; const d = s[j + 1];
      if (d === undefined) return true; return !(isV(d) || d === 'n' || d === 'm' || d === 'h'); };
    const soft = ch => !!ch && 'eiyéèêëîï'.includes(ch);
    const CM = {p:'P',b:'B',t:'T',d:'D',f:'F',v:'V',l:'L',r:'R',m:'M',n:'N'};
    while (i < n) {
      const c = s[i], c1 = s[i + 1] || '', c2 = s[i + 2] || '', prev = s[i - 1] || '';
      const at = x => s.startsWith(x, i);
      if (at('eau')) { P('O'); i += 3; continue; }
      if (at('aill')) { P('A','I'); i += 4; continue; }
      if (at('ail') && i + 3 === n) { P('A','I'); i += 3; continue; }
      if (at('eill')) { P('E','I'); i += 4; continue; }
      if (at('eil') && i + 3 === n) { P('E','I'); i += 3; continue; }
      if (at('ueill') || at('euill')) { P('EU','I'); i += 5; continue; }
      if ((at('ueil') || at('euil')) && i + 4 === n) { P('EU','I'); i += 4; continue; }
      if (at('ouill')) { P('OU','I'); i += 5; continue; }
      if ((at('ain') || at('aim') || at('ein') || at('eim')) && nasal(i + 2)) { P('IN'); i += 3; continue; }
      if (at('ay') && isV(c2)) { P('E','I'); i += 2; continue; }
      if (at('ai') || at('aî') || at('ei') || at('eî') || at('ay') || at('ey')) { P('E'); i += 2; continue; }
      if (at('au')) { P('O'); i += 2; continue; }
      if (at('oin') && nasal(i + 2)) { P('OU','IN'); i += 3; continue; }
      if (at('oy') && isV(c2)) { P('OU','A','I'); i += 2; continue; }
      if (at('oi') || at('oî')) { P('OU','A'); i += 2; continue; }
      if (at('ou') || at('où') || at('oû')) { P('OU'); i += 2; continue; }
      if (at('œu') || at('eu') || at('eû')) { P('EU'); i += 2; continue; }
      if (c === 'œ') { P('EU'); i++; continue; }
      if (at('ienc')) { P('I','AN'); i += 3; continue; }
      if (at('ien') && nasal(i + 2)) { P('I','IN'); i += 3; continue; }
      if ((at('an') || at('am') || at('en') || at('em')) && nasal(i + 1)) { P('AN'); i += 2; continue; }
      if ((at('on') || at('om')) && nasal(i + 1)) { P('ON'); i += 2; continue; }
      if ((at('in') || at('im') || at('yn') || at('ym') || at('în')) && nasal(i + 1)) { P('IN'); i += 2; continue; }
      if ((at('un') || at('um')) && nasal(i + 1)) { P('UN'); i += 2; continue; }
      if (at('ill')) { if (i === 0) P('I','L'); else if (isV(prev)) P('I'); else P('I','I'); i += 3; continue; }
      if (at('il') && i + 2 === n && isV(prev)) { P('I'); i += 2; continue; }
      if (at('ch')) { P(c2 === 'r' || c2 === 'l' ? 'K' : 'CH'); i += 2; continue; }
      if (at('ph')) { P('F'); i += 2; continue; }
      if (at('th')) { P('T'); i += 2; continue; }
      if (at('gn')) { P('GN'); i += 2; continue; }
      if (at('qu')) { P('K'); i += 2; continue; }
      if (at('gu') && soft(c2)) { P('G'); i += 2; continue; }
      if (at('ge') && 'aoâôu'.includes(c2) && c2) { P('JH'); i += 2; continue; }
      if (c === 'g') { P(soft(c1) ? 'JH' : 'G'); i += c1 === 'g' ? 2 : 1; continue; }
      if (at('sc') && soft(c2)) { P('S'); i += 2; continue; }
      if (at('ss')) { P('S'); i += 2; continue; }
      if (c === 's') { P(isV(prev) && isV(c1) ? 'Z' : 'S'); i++; continue; }
      if (at('cc') && soft(c2)) { P('K','S'); i += 2; continue; }
      if (at('ck') || at('cc')) { P('K'); i += 2; continue; }
      if (c === 'c') { P(soft(c1) ? 'S' : 'K'); i++; continue; }
      if (c === 'ç') { P('S'); i++; continue; }
      if (c === 'x') { if (i === 1 && prev === 'e' && isV(c1)) P('G','Z'); else P('K','S'); i++; continue; }
      if (at('tion') && i > 0 && prev !== 's' && prev !== 'x') { P('S','I','ON'); i += 4; continue; }
      if (c === 'h') { i++; continue; }
      if (c === 'w') { P('OU'); i++; continue; }
      if (c === 'j') { P('JH'); i++; continue; }
      if (c === 'z') { P('Z'); i++; continue; }
      if (c === 'k' || c === 'q') { P('K'); i++; continue; }
      if (CM[c]) { P(CM[c]); i += c1 === c ? 2 : 1; continue; }
      if ('éèêë'.includes(c)) { P('E'); i++; continue; }
      if (c === 'e') {
        if (i === n - 1) { P('@'); i++; continue; }
        const a = s[i + 1], b = s[i + 2], cons = ch => !!ch && !isV(ch);
        if (a === 'x') { P('E'); i++; continue; }
        if (cons(a) && i + 2 === n) { P('E'); i++; continue; }
        if (cons(a) && cons(b)) {
          const pr = a + b;
          if (['ch','ph','th','gn'].includes(pr) || ((b === 'r' || b === 'l') && a !== b && 'pbtdfvgkc'.includes(a))) P('@'); else P('E');
          i++; continue;
        }
        P('@'); i++; continue;
      }
      if ('aàâä'.includes(c)) { P('A'); i++; continue; }
      if ('oôö'.includes(c)) { P('O'); i++; continue; }
      if ('iîïy'.includes(c)) { P('I'); i++; continue; }
      if ('uûùü'.includes(c)) { P('U'); i++; continue; }
      i++;
    }
    return out;
  }

  const PREF = {l:['L'], d:['D'], j:['JH'], m:['M'], t:['T'], s:['S'], c:['S'], n:['N'], qu:['K'],
    jusqu:['JH','U','S','K'], lorsqu:['L','O','R','S','K'], puisqu:['P','U','I','S','K'], quelqu:['K','E','L','K']};
  const cache = new Map();

  function phon(word) {
    let w = word.toLowerCase().replace(/’/g, "'");
    if (USER[w]) return USER[w].split(/\s+/).filter(Boolean);
    if (cache.has(w)) return cache.get(w).slice();
    let res;
    if (EXC[w]) res = EXC[w].split(' ');
    else if (w.includes('-')) res = w.split('-').filter(Boolean).flatMap(p => phon(p));
    else {
      const m = w.match(/^(l|d|j|m|t|s|c|n|qu|jusqu|lorsqu|puisqu|quelqu)'(.+)$/);
      if (m) res = [...PREF[m[1]], ...phon(m[2])];
      else {
        const raw = core(endings(w.replace(/'/g, '')));
        const hasV = raw.some(c => VOWELS.has(c));
        res = [];
        let used = false;
        raw.forEach(c => { if (c === '@') { if (!hasV && !used) { res.push('EU'); used = true; } } else res.push(c); });
      }
    }
    cache.set(w, res);
    return res.slice();
  }

  /* ---------- Lexique inversé ---------- */
  let ENTRIES = [], IDX = new Map();
  const EXTRA = {"c'est":5.5,"j'ai":19.5,"qu'il":29.5,"n'est":39.5,"d'un":59.5,"d'une":69.5,"qu'elle":89.5,"s'il":119.5,
    "c'était":159.5,"s'est":139.5,"l'un":149.5,"qu'on":179.5,"l'on":199.5,"n'a":219.5,"aujourd'hui":249.5,"l'a":259.5,
    "j'en":299.5,"m'a":329.5,"jusqu'à":349.5,"d'autres":399.5,"lorsqu'il":799.5};
  function buildLexicon(words) {
    LEXSET = new Set(words); cache.clear();
    const all = words.map((w, i) => [w, i]).concat(Object.entries(EXTRA)).concat(Object.keys(USER).map(w => [w, -1]));
    all.sort((a, b) => a[1] - b[1]);
    ENTRIES = []; IDX = new Map(); const seen = new Set();
    for (const [w, r] of all) {
      if (seen.has(w)) continue; seen.add(w);
      const k = phon(w).join(' '); if (!k) continue;
      ENTRIES.push({w, k, r});
      if (!IDX.has(k)) IDX.set(k, []); IDX.get(k).push(w);
    }
  }
  const SPELL = {P:'p',B:'b',T:'t',D:'d',F:'f',V:'v',K:'k',G:'g',L:'l',R:'r',M:'m',N:'n',GN:'gn',CH:'ch',JH:'j',S:'s',Z:'z',
    A:'a',O:'o',OU:'ou',I:'i',E:'é',EU:'eu',U:'u',AN:'an',ON:'on',IN:'in',UN:'un'};
  const spell = codes => codes.map(c => SPELL[c] || '').join('');
  function candidates(codes, max = 8) {
    const k = codes.join(' ');
    const exact = (IDX.get(k) || []).slice(0, max);
    const res = exact.map(w => ({w, exact: true}));
    if (res.length < max && k) {
      const pre = k + ' ';
      for (const e of ENTRIES) { if (res.length >= max) break; if (e.k.startsWith(pre) && !res.some(x => x.w === e.w)) res.push({w: e.w, exact: false}); }
    }
    return {exact: exact.length > 0, list: res, fallback: spell(codes)};
  }

  /* ---------- Géométrie ---------- */
  const parseCmds = c => String(c || '').split(/[;\n]/).map(p => p.trim().split(/\s+/)).filter(p => p[0]).map(p => [p[0].toLowerCase(), +p[1], +p[2], +p[3], +p[4]]);
  const rad = d => d * Math.PI / 180, dir = d => [Math.cos(rad(d)), Math.sin(rad(d))];
  const f = v => Math.round(v * 100) / 100;
  /* pas de signes qui se chevauchent : on dessine, on cherche une collision, on glisse une petite liaison avant le signe fautif, on recommence */
  function geom(codes, U) {
    const conn = {}; let g = geomCore(codes, U, conn);
    for (let it = 0; it < 10; it++) { const k = geomHit(g, U); if (k < 0) break; conn[k] = (conn[k] || 0) + 1; if (conn[k] > 4) break; g = geomCore(codes, U, conn); }
    return g;
  }
  function geomHit(g, U) {
    const P = g.parts, near = (a, b, t) => { for (const p of a) for (const q of b) if ((p[0]-q[0])**2 + (p[1]-q[1])**2 < t*t) return true; return false; };
    const keep = (pts, J, r) => pts.filter(p => Math.hypot(p[0]-J[0], p[1]-J[1]) > r);
    for (let a = 1; a < P.length; a++) {
      const A = P[a], J = A.pts[0];
      for (let b = 0; b < a; b++) { const B = P[b], adj = b === a - 1;
        const pa = keep(A.pts, J, adj ? .45*U : .2*U), pb = adj ? keep(B.pts, J, .45*U) : B.pts;
        if (near(pa, pb, .32*U)) return A.i; } }
    for (const C of g.circ) { const [cx, cy, r] = C.c;
      for (const Pp of P) { if (Pp.i === C.pv || Pp.i === C.nx) continue; if (Pp.pts.some(p => Math.hypot(p[0]-cx, p[1]-cy) < r + .3*U)) return C.nx != null ? C.nx : Pp.i; }
      for (const D of g.circ) if (D !== C && D.i > C.i) { const [dx, dy, dr] = D.c; if (Math.hypot(dx-cx, dy-cy) < r + dr + .1*U && Math.abs(D.i - C.i) > 1) return D.nx != null ? D.nx : -1; } }
    return -1;
  }
  function geomCore(codes, U, conn) {
    let x = 0, y = 0, d = 'M0 0';
    const items = [], pts = [[0, 0]], circles = [], dots = [], parts = [], circ = [];
    let ci = -1, sp = null; const sample = (x0, y0, x1, y1, n) => { for (let k = 0; k <= n; k++) sp.push([x0 + (x1-x0)*k/n, y0 + (y1-y0)*k/n]); };
    for (const c of codes) { ci++;
      const s = SG[c]; if (!s) continue;
      if (s.t === 'o') { items.push({s, circle: true, ci}); continue; }
      if (conn[ci]) { const L = .55 * U * conn[ci], nx = x + L * .94, ny = y - L * .34; d += ` L${f(nx)} ${f(ny)}`; pts.push([nx, ny]); x = nx; y = ny; }   /* liaison montante, comme une écriture cursive */
      sp = []; parts.push({i: ci, pts: sp});
      if (s.t === 'p') {
        const x0 = x, y0 = y; let ta = null, tb = null;
        for (const cm of parseCmds(s.c)) {
          const [op, A, B, C] = cm;
          if (op === 'l') { const [dx, dy] = dir(A), L = B * U; sample(x, y, x + dx * L, y + dy * L, 6); x += dx * L; y += dy * L; d += ` L${f(x)} ${f(y)}`; pts.push([x, y]); if (ta === null) ta = A; tb = A; }
          else if (op === 'a') {
            const r = C * U, cw = B > 0, [px, py] = dir(A + (cw ? 90 : -90)), cx = x + px * r, cy = y + py * r;
            const a0 = A + (cw ? -90 : 90), steps = Math.max(1, Math.ceil(Math.abs(B) / 90 - 1e-9));
            for (let k = 1; k <= steps; k++) { const ang = a0 + B * k / steps; x = cx + r * Math.cos(rad(ang)); y = cy + r * Math.sin(rad(ang)); d += ` A${f(r)} ${f(r)} 0 0 ${cw ? 1 : 0} ${f(x)} ${f(y)}`; }
            for (let k = 0; k <= 12; k++) { const ang = a0 + B * k / 12, q = [cx + r * Math.cos(rad(ang)), cy + r * Math.sin(rad(ang))]; pts.push(q); sp.push(q); }
            if (ta === null) ta = A; tb = A + B;
          }
          else if (op === 'r') { sample(x, y, x + A * U, y + B * U, 6); x += A * U; y += B * U; d += ` L${f(x)} ${f(y)}`; pts.push([x, y]); const an = Math.atan2(B, A) * 180 / Math.PI; if (ta === null) ta = an; tb = an; }
          else if (op === 'c') {
            const qx = x + A * U, qy = y + B * U, ex = x + C * U, ey = y + cm[4] * U;
            for (let k = 1; k <= 10; k++) { const t = k / 10, u = 1 - t, q = [u*u*x + 2*u*t*qx + t*t*ex, u*u*y + 2*u*t*qy + t*t*ey]; pts.push(q); sp.push(q); }
            d += ` Q${f(qx)} ${f(qy)} ${f(ex)} ${f(ey)}`;
            const a1 = Math.atan2(qy - y, qx - x) * 180 / Math.PI, a2 = Math.atan2(ey - qy, ex - qx) * 180 / Math.PI;
            if (ta === null) ta = a1; tb = a2; x = ex; y = ey;
          }
          else if (op === 't') { const [dx, dy] = dir(A), L = B * U, ex = x + dx * L, ey = y + dy * L; sample(x, y, ex, ey, 5); d += ` L${f(ex)} ${f(ey)} L${f(x)} ${f(y)}`; pts.push([ex, ey]); }
          else if (op === 'o') { const r = A * U, an = isNaN(B) ? -90 : B, ds = isNaN(C) ? A : C, [dx, dy] = dir(an), c = [x + dx * ds * U, y + dy * ds * U]; circles.push([c[0], c[1], r]); pts.push([c[0] - r, c[1] - r], [c[0] + r, c[1] + r]); }
          else if (op === 'd') { const [dx, dy] = dir(A), c = [x + dx * B * U, y + dy * B * U]; dots.push(c); pts.push(c); }
        }
        if (ta !== null) items.push({s, ci, x0, y0, x1: x, y1: y, ta, tb});
        continue;
      }
      if (s.t === 'l') {
        const [dx, dy] = dir(s.a), L = s.l * U, nx = x + dx * L, ny = y + dy * L;
        sample(x, y, nx, ny, Math.max(4, Math.round(s.l * 5))); d += ` L${f(nx)} ${f(ny)}`; pts.push([nx, ny]);
        items.push({s, ci, x0: x, y0: y, x1: nx, y1: ny, ta: s.a, tb: s.a}); x = nx; y = ny;
      } else {
        const r = s.r * U, cw = s.s > 0, [px, py] = dir(s.a + (cw ? 90 : -90)), cx = x + px * r, cy = y + py * r;
        const a0 = s.a + (cw ? -90 : 90), steps = Math.max(1, Math.ceil(Math.abs(s.s) / 90 - 1e-9));
        let ex = x, ey = y;
        for (let k = 1; k <= steps; k++) {
          const ang = a0 + s.s * k / steps; ex = cx + r * Math.cos(rad(ang)); ey = cy + r * Math.sin(rad(ang));
          d += ` A${f(r)} ${f(r)} 0 0 ${cw ? 1 : 0} ${f(ex)} ${f(ey)}`;
        }
        for (let k = 0; k <= 12; k++) { const ang = a0 + s.s * k / 12, q = [cx + r * Math.cos(rad(ang)), cy + r * Math.sin(rad(ang))]; pts.push(q); sp.push(q); }
        if (s.d) dots.push([cx, cy]);
        items.push({s, ci, x0: x, y0: y, x1: ex, y1: ey, ta: s.a, tb: s.a + s.s}); x = ex; y = ey;
      }
    }
    const strokes = items.filter(it => !it.circle);
    items.forEach((it, i) => {
      if (!it.circle) return;
      let pv = null, nx = null, stack = 0;
      for (let j = i - 1; j >= 0; j--) { if (!items[j].circle) { pv = items[j]; break; } stack++; }
      for (let j = i + 1; j < items.length; j++) if (!items[j].circle) { nx = items[j]; break; }
      const r = it.s.r * U; let P, o;
      if (pv && nx) {
        P = [pv.x1, pv.y1]; const a = dir(pv.tb), b = dir(nx.ta);
        o = [a[0] - b[0], a[1] - b[1]];
        if (Math.hypot(...o) < 0.15) o = [a[1], -a[0]];
      } else if (nx) { P = [nx.x0, nx.y0]; const b = dir(nx.ta); o = [-b[0], -b[1]]; }
      else if (pv) { P = [pv.x1, pv.y1]; const a = dir(pv.tb); o = [a[0], a[1]]; }
      else { P = [0, 0]; o = [0, -1]; }
      const m = Math.hypot(...o) || 1; o = [o[0] / m, o[1] / m];
      let off = r;
      for (let j = i - stack; j < i; j++) off += 2 * items[j].s.r * U;
      const c = [P[0] + o[0] * off, P[1] + o[1] * off];
      circles.push([c[0], c[1], r]); if (it.s.d) dots.push(c); circ.push({i: it.ci, c: [c[0], c[1], r], pv: pv && pv.ci, nx: nx && nx.ci});
      pts.push([c[0] - r, c[1] - r], [c[0] + r, c[1] + r]);
    });
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    pts.forEach(([a, b]) => { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); });
    return {d: d.length > 4 ? d : '', circles, dots, box: {x0, y0, x1, y1}, parts, circ};
  }
  function svgWord(codes, U, sw, color, pad = 4) {
    const g = geom(codes, U), b = g.box, w = b.x1 - b.x0 + pad * 2, h = b.y1 - b.y0 + pad * 2;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f(b.x0 - pad)} ${f(b.y0 - pad)} ${f(w)} ${f(h)}" width="${f(w)}" height="${f(h)}">` + inner(g, sw, color) + '</svg>';
  }
  function inner(g, sw, color) {
    let s = '';
    if (g.d) s += `<path d="${g.d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    g.circles.forEach(([x, y, r]) => s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="none" stroke="${color}" stroke-width="${sw}"/>`);
    g.dots.forEach(([x, y]) => s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(sw * .9, 1.4))}" fill="${color}"/>`);
    return s;
  }
  const unicode = codes => codes.map(c => SG[c] && SG[c].u ? String.fromCodePoint(SG[c].u) : '').join('');

  return {
    DEF_SIGNS, NARA_SIGNS, ALPHABETS, VOWELS, phon, geom, inner, svgWord, unicode, candidates, spell, buildLexicon,
    get signs() { return SIGNS; }, get SG() { return SG; },
    setSigns(arr) { const UP = {'r .15 0; a 0 360 .3; r .15 0':'r .15 0; a 0 360 .3; r .45 0','r .15 0; a 0 -360 .3; r .15 0':'r .15 0; a 0 -360 .3; r .45 0'}; SIGNS = arr.map(s => { const o = {...s}; if (UP[o.c]) o.c = UP[o.c]; return o; }); reindex(); },   /* anciennes boucles L/R enregistrées : sortie allongée */
    setUser(u) { USER = {...u}; cache.clear(); },
    get user() { return USER; },
    entriesCount: () => ENTRIES.length,
  };
})();
if (typeof module !== 'undefined') module.exports = Duploye;


/* ---------- chiffres et symboles narakéens (unités de U, ligne de base y = 0, vers le haut = négatif) ----------
   les chiffres ont tous un socle (trait sous la ligne) pour ne pas les confondre avec les lettres */
