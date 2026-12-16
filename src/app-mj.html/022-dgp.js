

const dgOn=()=>!!(S.dg&&S.dg.on);

function dgPub(){ if(!S.dg) return null; return {maq:S.dg.maq||null,on:!!S.dg.on,hub:!!S.dg.hub,tbl:S.dg.tbl||null,solk:S.dg.solk||null,tbb:S.dg.tbb||null,sl:S.dg.sl||null,th:S.dg.th,c:S.dg.c}; }

/* recentrer : toute la zone construite à l'écran */

function dgEnsure(){ if(!S.dg) S.dg={on:false,th:'pierre',c:{}}; if(!S.dg.c) S.dg.c={}; return S.dg; }

