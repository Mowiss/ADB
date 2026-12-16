function stampWanted(){ return ($('ljet').classList.contains('open')&&!JP.edit||$('litem').classList.contains('open')&&!IP.edit)&&!!jetRead; }
/* Volet ITEMS : mobilier et lumières (tampon comme les MOBs) */
const IP={sec:'inv',edit:null,cfg:null,item:null};
