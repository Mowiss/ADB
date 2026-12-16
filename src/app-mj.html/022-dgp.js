

   /* relief abandonné : sol plat */
   /* cache d'une image 3D : chaque case n'est lue qu'une fois par image */



const dgOn=()=>!!(S.dg&&S.dg.on);

/* MUR : blocs posés sur une case (texture + hauteur) ; {no:1} = pas de mur (bord invisible) */
/* supports (bar, table) : de vrais volumes bas sur lesquels on pose des objets ; ils bloquent le passage comme un bloc */




/* MUR tracé sur l'arête entre deux cases : {t:texture,h:hauteur} ; sans mur tracé, le bord est invisible (on voit au loin sans pouvoir y aller) */




/* CIEL : plafond d'une case (texture + hauteur), {no:1} = ciel ouvert ; sinon le style de la case décide */
/* dehors : pas de plafond, ou un plafond de feuillage (jungle, prairie) */

   /* pas de plafond sans plafond posé */
/* hauteur des murs de part et d'autre d'une porte (le linteau monte jusque-là ; la porte reste 1 × 1) */
   /* la face peinte du côté d'où l'on regarde */


/* portes : posées sur l'arête entre deux cases ; clé « i,j,h » (bord haut de la case) ou « i,j,v » (bord gauche) */
   /* clés d'arête mémorisées : pas de nouvelle chaîne à chaque pas du rendu */


                    /* porte cachée pas encore trouvée : un mur comme les autres */
   /* ancienne « porte TP » : devient une porte qui téléporte */

/* passage déclenché en allant de (pi,pj) à (i,j) : porte TP franchie, sinon le passage posé sur la case d'arrivée */

/* ---------- végétation : sprites croisés en X (deux plans à 45°, façon N64), un par case ---------- */







/* ---------- sources de lumière : candélabres posés par case ; ils éclairent le décor autour d'eux (couleur, portée) ---------- */

/* objets de décor posés par case (poubelles…) : sprite 3D, on ne les traverse pas */

/* taille des objets : les gros se posent au sol ; les petits (caisse enregistreuse…) aussi sur un bar ou une table */





/* luminaire posé : type seul (texte) ou réglé {k, c (couleur #rrggbb), p (puissance), st : on / off / broken} */




/* lumières à flamme : la flamme du dessin est retirée, puis rejouée en effet animé quand la lumière est allumée (elle naît et s'éteint en douceur) */










function dgPub(){ if(!S.dg) return null; return {maq:S.dg.maq||null,on:!!S.dg.on,hub:!!S.dg.hub,tbl:S.dg.tbl||null,solk:S.dg.solk||null,tbb:S.dg.tbb||null,sl:S.dg.sl||null,th:S.dg.th,c:S.dg.c}; }


/* réglages d'une porte : ouverte / fermée, verrouillée ou non */

/* une porte ouverte au clic se referme seule au bout de 3 s (pas si quelqu'un est dans l'encadrement) */

   /* porte plaquée contre un mur : rien derrière */

/* murs tracés tout autour d'une zone (carte de test) : texture et hauteur du style de chaque case */

/* recentrer : toute la zone construite à l'écran */

function dgEnsure(){ if(!S.dg) S.dg={on:false,th:'pierre',c:{}}; if(!S.dg.c) S.dg.c={}; return S.dg; }



/* ---------- vue du dessus (MJ, écran de projection) ---------- */
/* sol du plan : la texture du set en version simplifiée (petite, adoucie, teintée de sa couleur de plan) */


/* chiffres de hauteur : seulement en édition, volet Donjon ouvert */

/* sentiers : tracés à main levée, peints sur le sol avec une texture de terre fixe (calée sur la grille, pas sur le tracé) et des bords en fondu */





/* le sentier ne passe pas un mur ni une porte : du point du tracé jusqu'au pixel, aucun bord bâti traversé */
/* le sentier reste dans la pièce où il commence : cases reliées sans franchir de mur ni de porte */



