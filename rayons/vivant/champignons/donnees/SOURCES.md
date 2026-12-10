# Sources de la planche « Champignons »

Tous les faits et nombres des 7 livres sont dans `chiffres.js` : pour chacun, le texte du livre, le fichier source
de `brut/` et une **citation recopiée mot pour mot**. `tests/vivant-champignons-check.mjs` vérifie que chaque citation
est bien dans son fichier, que chaque nombre d'un fait est dans sa citation, et que chaque nombre écrit dans un livre
vient d'un fait (ou d'un réglage de jeu annoncé comme tel, voir `REGLAGES`). Rien n'est complété de mémoire.

Téléchargé le **2026-12-10**. Pour tout refaire :

```
python3 telecharger.py        # extraits de Wikipédia (texte brut + numéro de révision) et noms français
python3 resumes.py '<requête>' # résumés d'articles (Europe PMC) ; les requêtes utilisées sont en tête du script
python3 photos.py             # photos Wikimedia Commons (licence vérifiée), réduites à 800 px → ../images/
node construire-especes.mjs   # especes-champignons.json (fiches du rayon Vivant) depuis chiffres.js
```

| Fichier de `brut/` | Source | Licence | Sert à |
|---|---|---|---|
| `wikipedia-<langue>-<article>.json` | Wikipédia (anglais `en`, français `fr`), texte brut de l'article par l'API, avec le numéro et la date de révision dans le fichier | CC BY-SA 4.0 | presque tous les faits (voir `chiffres.js`) |
| `noms-fr.json` | Wikipédia anglais, liens vers l'article français | CC BY-SA 4.0 | noms français des espèces |
| `resumes.json` | Résumés d'articles via Europe PMC : Brown & Hovmøller 2002 (*Science*, doi:10.1126/science.1072678) ; Harmon et al. 2020 (*Carbon Balance and Management*, doi:10.1186/s13021-019-0136-6) ; Middleton 2020 (*PLoS ONE*, doi:10.1371/journal.pone.0226998) ; Gavito et al. 2021 (*Forest Ecology and Management*, doi:10.1016/j.foreco.2020.118636) | résumés cités | spores portées d'un continent à l'autre ; vitesses de décomposition (×244, ×2,6 pour 10 °C, feuilles 6,2 à 10,9 fois plus vite que le bois, 300 ans, 3 mois) |
| `ars-ara-champignons-extrait.txt` | ARS Auvergne-Rhône-Alpes, « Champignons : comment éviter des intoxications ? », <https://www.auvergne-rhone-alpes.ars.sante.fr/champignons-comment-eviter-des-intoxications> (page du 5 août 2025). Site protégé contre les robots : phrases recopiées mot pour mot. | citation courte | « centre antipoison ou centre 15 », jeunes enfants, délai de quelques heures |
| `sante-fr-cueillette-extrait.txt` | Santé.fr / RecoSanté, « Cueillette de champignons : comment prévenir les intoxications ? », <https://sante.fr/cueillette-de-champignons-comment-prevenir-les-intoxications> (23/07/2025) | citation courte | mains lavées, photo de la récolte, ne pas se fier à une application |

Le site de l'Anses (bilan des intoxications) refuse les robots : ses chiffres ne sont pas utilisés.
Les numéros 15 et 112 viennent de l'article Wikipédia « Service d'aide médicale urgente » ; le nombre de centres antipoison (8)
de l'article « Centre antipoison ».

## Réglages des jeux (pas des mesures)

Annoncés comme tels dans les livres (voir `REGLAGES` dans `chiffres.js`) :
- chance de germer d'une spore (1 sur 10 … 1 sur 1 milliard) : la vraie valeur n'est pas connue ;
- demi-vies du jeu des recycleurs (feuilles 6 mois, aiguilles 2 ans, branche 10 ans, souche 60 ans ; sans champignons
  le bois est 20 fois plus lent, les feuilles 4 fois ; sans bactéries 1,5 fois) : dans les ordres de grandeur des sources
  (litière : quelques mois à plusieurs années ; grosses pièces de bois : plusieurs siècles) ;
- échelle du jeu du réseau (1 case = 10 cm) ; vitesse du rond qui grandit (20 cm par an, au milieu de 5 à 40) ;
- ronds du jeu de mesure : schémas à l'échelle tirés au hasard (rayon 1,5 à 24,5 m).
