function stampWanted(){ return ($('ljet').classList.contains('open')&&!JP.edit||$('litem').classList.contains('open')&&!IP.edit)&&!!jetRead; }
/* Volet ITEMS : mobilier et lumières (tampon comme les MOBs) */
const IP={sec:'inv',edit:null,cfg:null,item:null};
/* Objets : tout le catalogue de l'appli Aventurier + les objets des fiches des joueurs + ceux créés par le MJ */
