/* touche $ : écrit le symbole Bastos ₿ dans tous les champs de texte */
document.addEventListener('beforeinput',function(e){ if(e.data!=='$') return; const t=e.target; if(!t) return;
  if((t.tagName==='TEXTAREA'||(t.tagName==='INPUT'&&/^(text|search|url|)$/i.test(t.getAttribute('type')||'')))&&typeof t.selectionStart==='number'){ e.preventDefault(); t.setRangeText('₿',t.selectionStart,t.selectionEnd,'end'); t.dispatchEvent(new Event('input',{bubbles:true})); }
  else if(t.isContentEditable){ e.preventDefault(); document.execCommand('insertText',false,'₿'); } },true);