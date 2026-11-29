# outils-site

Contrôles et outils du site (sans réseau). Les pages juridiques et le support ne s'éditent pas ici : elles sont générées par le dépôt privé de l'app (`docs/LEGAL/WEB-BETA/regenerer.py`).

- `verif_site.py <dossier du site>` : liens internes, ancres, HTML bien formé, domaines externes autorisés.
- `verif_textes.py` : chaque page juridique/support égale sa copie `versions/<id>-1.0.html` (hors habillage).
- `chrome.py` : charge l'habillage commun depuis l'app (`ENTAME_APP=<checkout de l'app>`), utilisé par `accueil.py` et `liens.py`.
- `accueil.py` (périmé, index.html fait foi) et `liens.py` (migration unique appliquée) : conservés pour mémoire.
- `partage-1200x630.svg` : source de la vignette de partage.
