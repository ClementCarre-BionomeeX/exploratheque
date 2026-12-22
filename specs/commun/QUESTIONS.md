# Questions — rayon « Créer et raconter » et fonctions communes

Aucune question n'a arrêté le travail : chaque fois, le choix recommandé a été appliqué. Les voici, pour
que Clément puisse dire s'il veut autre chose.

| # | Question | Choix appliqué |
|---|----------|----------------|
| 1 | Où ranger les specs du rayon Créer ? | Un dossier par planche, un fichier par livre : `specs/creer/<planche>/<livre>.feature` (même nom que le fichier du livre). Les fonctions communes sont dans `specs/commun/`. |
| 2 | Faut-il déplacer `specs/ateliers/bd.feature` et `mes-projets.feature` ? | Non : ils restent où ils sont, inchangés (ils passent). Les nouveaux scénarios de l'atelier BD sont dans `specs/creer/bd/atelier-bd.feature`, ceux des projets dans `specs/commun/mes-projets-*.feature`, avec mes propres étapes. |
| 3 | Un défaut du site : scénario qui échoue, ou scénario qui décrit ce qu'on voit ? | Il décrit ce qu'on voit, étiqueté `@bug`, avec un commentaire, et le défaut est dans CONSTATS.md. La suite reste verte ; le scénario cassera quand le défaut sera corrigé. |
| 4 | Les jeux tirés au hasard (dés à histoires, cartes des contes, dictionnaire de la BD, « une autre histoire ») | Les règles du tirage sont décrites côté moteur (Node). Dans le navigateur, on vérifie ce qui est toujours vrai (le nombre de cartes, « une seule réponse », la forme de la comparaison), pas la valeur tirée. |
| 5 | Les étapes « ouvrir un livre à telle page » passent par le programme, pas par des clics | La phrase est neutre (« le livre … ouvert à la page … », « je vais à la page … du livre »), jamais « je touche ». La vraie navigation (Suivant, clavier, chapitres, adresse) est décrite une fois, dans `specs/commun/livre-ouvert.feature`. |
| 6 | Réutiliser les étapes d'un autre agent quand la phrase convient ? | Seulement celles du socle (`commun-hypothese.mjs`, `ateliers.mjs` : « je touche « … » », « la bulle dit « … » », l'atelier BD, la galerie 💾). Pour le reste, des phrases à moi, plus précises (« dans l'appli, je lis … », « la consigne de la planche dit … »), pour ne pas dépendre d'un fichier qui bouge. |
| 7 | La synchronisation de la famille parle à GitHub : jusqu'où la décrire ? | Seulement ce qui marche sans réseau ni clé (question pour les parents, explication, refus d'une fausse clé, rien ne part). Tout appel qui sortirait du site est coupé et compté pendant ces scénarios. L'état « branché » n'est pas simulé : il lancerait une synchronisation. |
| 8 | La fusion des projets entre deux appareils | Décrite côté moteur (`reunirProjets`), sans réseau. Les heures des scénarios sont comptées depuis « il y a trois jours », parce que le site oublie les effacements au bout de 120 jours. |
| 9 | « 🔊 Lis-moi » : la voix ne s'entend pas dans un test | On écoute ce que le livre demande au navigateur de lire (texte, langue), et l'étape le dit. |
| 10 | Le service worker | Le site de test est en http, où il ne s'inscrit pas. On décrit l'inscription (quelles pages la chargent, rien d'inscrit en http) et deux règles lues dans `sw.js`. Le cache hors ligne n'est pas testé. |
| 11 | Le dossier `gros-livres/` (l'Atelier de chimie) | Son contenu est décrit ailleurs (`specs/ateliers/chimie.feature`, `specs/atomes/`). Ici : sa place sur l'étagère, son adresse, le bouton du joueur, et le lien cassé hors du site en ligne (CONSTATS.md). |
| 12 | L'étape « le livre a noté la réussite « clé » » parlait avec des noms du code | Supprimée (personne ne s'en servait). Les réussites se voient par ce que l'enfant voit : la bulle, la marque sur l'étagère. |
| 13 | Les nombres du catalogue (9 rayons, 180 livres, 15 parcours) sont écrits en dur | Oui : ces scénarios servent d'inventaire. Ils sont à mettre à jour quand un livre est ajouté (le message d'échec donne le nouveau nombre). |

## Mise à jour après la revue du 21/12/2026

- **`@bug` : une seule règle pour tout le dépôt**, écrite dans `specs/LISEZMOI.md`. Tout scénario dont un « Alors » attend un
  défaut noté dans un `CONSTATS.md` porte `@bug` et le commentaire `# CONSTATS <dossier> n° X` ; la ligne fautive est isolée
  dans un petit scénario. Les choix notés plus haut sur ce sujet sont remplacés par cette règle.
- **Vocabulaire commun** : ouvrir un livre, tourner les pages, lire la page de gauche, l'appli et la bulle, toucher un bouton,
  « Mon hypothèse » se disent d'une seule façon dans tous les rayons (`tests/specs-etapes/commun-livre.mjs` et
  `commun-hypothese.mjs`, tableau dans `specs/LISEZMOI.md`). Les phrases propres à cette tranche citées plus haut ont été réécrites.
- Les nombres de scénarios écrits dans `COUVERTURE.md` datent d'avant cette revue : les scénarios `@bug` isolés en ajoutent quelques-uns.
- Ligne 6 du tableau : « je touche « … » » et « la bulle dit « … » » n'existent plus ; ce sont « je touche le bouton « Nom entier » »
  et « la bulle du livre dit « … » ».
