# Sources d'Aldebaran

Les fichiers publiés `app-mj.html`, `app-ply.html` et `index.html` sont **construits** à partir de ce dossier :
chaque sous-dossier porte le nom du fichier produit et contient ses morceaux (`.html`, `.css`, `.js`)
dans l'ordre donné par `manifest.txt`. La construction est une simple concaténation.

- Modifier : éditer les morceaux ici, jamais les fichiers publiés.
- Construire : `python3 tools/build.py` (`--check` pour vérifier sans écrire).
- Publier : `tests/deploy.sh "message"` (construit, teste, puis met en ligne).

La construction refuse d'écraser un fichier publié modifié à la main depuis la dernière construction.
Pour ajouter un morceau : créer le fichier et l'insérer à sa place dans `manifest.txt`.
