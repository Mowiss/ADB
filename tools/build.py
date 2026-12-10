#!/usr/bin/env python3
"""Construit les fichiers publiés à partir de src/ : chaque dossier src/<fichier>/ contient
manifest.txt (liste ordonnée des morceaux) ; la sortie est leur concaténation exacte.
Usage : python3 tools/build.py [--check]   (--check : vérifie sans écrire)"""
import os, sys, hashlib, json
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(ROOT,'src')
def build(name):
    d=os.path.join(SRC,name); parts=[l.strip() for l in open(os.path.join(d,'manifest.txt'),encoding='utf-8') if l.strip() and not l.startswith('#')]
    return b''.join(open(os.path.join(d,p),'rb').read() for p in parts)
check='--check' in sys.argv; bad=0
H=os.path.join(SRC,'.built-hashes.json'); hashes=json.load(open(H)) if os.path.exists(H) else {}
sha=lambda b: hashlib.sha256(b).hexdigest()
for name in sorted(os.listdir(SRC)):
    if not os.path.isfile(os.path.join(SRC,name,'manifest.txt')): continue
    out=build(name); dst=os.path.join(ROOT,name)
    if check:
        same=os.path.exists(dst) and open(dst,'rb').read()==out
        print(('ok  ' if same else 'DIFF'),name); bad+=not same
    else:
        cur=open(dst,'rb').read() if os.path.exists(dst) else None
        if cur is not None and name in hashes and sha(cur)!=hashes[name] and cur!=out:
            print('ARRÊT :',name,'a été modifié à la main depuis la dernière construction — reporter la modification dans src/'+name+'/'); bad+=1; continue
        if cur!=out: open(dst,'wb').write(out); print('construit',name,len(out),'octets')
        hashes[name]=sha(out)
if not check: json.dump(hashes,open(H,'w'),indent=1)
sys.exit(1 if bad else 0)
