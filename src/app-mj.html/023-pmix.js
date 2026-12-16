




/* relief : monter / descendre ; en « pente », les cases voisines suivent marche par marche */


/* peindre les faces de mur vues depuis une case */


/* =========================================================
   Construction v2 : formes qui fusionnent, creuser en refermant, zones (déplacer, copier, tourner, supprimer)
   ========================================================= */



/* textures des pièces : le thème de la scène s'il a ses images, sinon la crypte (sol, murs et plafond texturés) */


/* texture d'un mur proche, pour refermer une pièce dans le même style */

/* cellules d'une forme : rectangle, ellipse (dans le cadre tiré) ou polygone (sommets aux coins de cases) */

/* AJOUTER : sol (+ plafond) ; les murs suivent le contour. Si la forme mord sur une pièce existante, les deux fusionnent (plus de murs entre elles) ;
   si elle la touche seulement, le mur commun reste (ses deux faces peuvent différer) */

/* CREUSER / EFFACER : tout ce qui est dans la forme disparaît ; si c'était bâti (des murs), les pièces voisines sont refermées par un mur */
/* une pièce est « bâtie » si on trouve un mur visible en parcourant ses cases (sinon c'est un extérieur ouvert : on ne referme pas) */



/* ---------- zones : extraire, vider, poser, tourner ---------- */






/* bords d'une zone : là où un côté est vide et l'autre une pièce bâtie, on referme */






/* ---------- modèles de pièces : posés d'un clic (coin haut-gauche) ---------- */

   /* modèles construits (vidés quand les textures choisies changent) */




