# outils-site

Contrôles et outils du site (sans réseau). Les pages juridiques et le support ne s'éditent pas ici : elles sont générées par le dépôt privé de l'app (`docs/LEGAL/WEB-BETA/regenerer.py`).

- `verif_site.py <dossier du site>` : liens internes, ancres, HTML bien formé, domaines externes autorisés.
- `verif_textes.py` : chaque page juridique/support égale sa copie `versions/<id>-1.0.html` (hors habillage).
- `chrome.py` : charge l'habillage commun depuis l'app (`ENTAME_APP=<checkout de l'app>`), utilisé par `accueil.py` et `liens.py`.
- `accueil.py` (périmé, index.html fait foi) et `liens.py` (migration unique appliquée) : conservés pour mémoire.
- `partage-1200x630.svg` : source de la vignette de partage.
- `etat.py avant|lance|verifier` : deux états du site à partir d'une seule source (les variantes sont dans le script).
  1. `avant` : « Bientôt sur iPhone », aucun badge, aucun lien App Store, pas de bannière Safari, pastille « Télécharger » absente (en-tête de toutes les pages).
  2. `lance` : un seul badge officiel sur l'accueil (identifiant 6837186193), pastille « Télécharger » en-tête, lien texte sur `/t/` et `/a/`.
  3. Les pages portent des blocs `<!-- etat:NOM -->…<!-- /etat:NOM -->` réécrits par le script (y compris dans l'habillage des pages juridiques, jamais dans leur texte ; générateur : `habillage.py` du dépôt applicatif) ; la branche est commitée en état `avant`.
  4. `verifier` (lancé aussi après chaque bascule) refuse tout état mélangé ou comptant un mauvais nombre de badges ou de liens App Store.
  5. Ensuite : `verif_site.py .`, `verif_textes.py` et `node outils-site/test_fragments.js` (analyse des fragments `/t/` et `/a/`, sans réseau).
