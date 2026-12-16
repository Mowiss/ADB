

/* baie de fenêtre sur 1 à 3 cases : l'arête choisie est l'ancre, les suivantes (vers la droite / le bas) en font partie */




/* un seul type de porte : styles du décor, grille et porte cachée (le mur lui-même, qui s'ouvre) */








/* plafond de feuillage : touffes de feuilles avec des trous (on voit le ciel à travers) */

/* sols en image (trottoir, route cyberpunk) : grandes dalles qui couvrent plusieurs cases, sans répétition à chaque mètre */
/* fenêtre en image (cyberpunk) : cadre en relief, vitre transparente (alpha 128 dans l'image) */

/* fenêtres « en relief » : image + carte de hauteur (fronton, pilastres, jardinière, touffes très en avant), vitres transparentes (alpha 60-200) */



/* portes en image : remplacent la texture de porte du set (le battant coulisse comme les autres) */

/* portes « en relief » : carte de hauteur jusqu'à 25 cm (fronton, chambranle, imposte en retrait, végétation très en avant) — rendu en parallaxe, le fond prend la texture du mur */

   /* porte à grille (évidée) */


/* plafonds en image */
/* murs en image : continus le long du mur (cw cases de large, ch de haut) */
/* Flamingo : maisons victoriennes (3 façades, 8 m × 6,4 m) ; escaliers au rez-de-chaussée, étages répétés au-dessus ; relief + parallaxe */

/* fit : l'image prend toute la hauteur du mur (sa largeur suit, proportions gardées) */



/* vues derrière les fenêtres : un décor lointain, en parallaxe, qui éclaire la pièce */
/* l'image suit la scène : jour, nuit, ou temps gris (pluie, orage…) avec un filtre de pluie */



   /* anciennes valeurs (cjour, cnuit…) : cyberpunk */




/* interrupteurs : fixés sur un mur, côté d'une case ; reliés par câble à des lumières, portes, barils… */


/* cadres dorés (ceux des succès) : accrochés au mur, côté d'une case ; ils montrent une image compressée */




/* case contre un mur : le mur le plus proche du clic, côté de cette case (sans porte) */
/* fenêtre sous le clic (arête proche) */





/* écrans : petits objets ; éteint = noir, allumé = neige, ou un GIF importé (compressé en planche d'images) */




/* le sprite de l'écran, avec ce qu'il affiche à cet instant */


/* GIF → planche horizontale de petites images (64×48), 40 images au plus, en WebP compressé */

   /* a : case haut/gauche de l'arête */







/* câble : le clic suivant choisit l'élément relié */




/* heure du jour (molette du MJ) : soleil, coucher, lune et étoiles */
