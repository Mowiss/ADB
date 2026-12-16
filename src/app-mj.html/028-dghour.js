const dgHour=()=>{ if(window.TM_INTRO&&TM_INTRO.on&&S.hour==null){ const d=new Date(); return d.getHours()+d.getMinutes()/60; } return S.hour!=null?+S.hour:(S.light===false?23:13); };
function dgDay(h){ const e=Math.sin((h-6)/12*Math.PI); return Math.max(0,Math.min(1,(e+.12)/.42)); }

