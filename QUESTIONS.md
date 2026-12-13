<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->
# Questions et choix transverses (hors rayons)

## Profils (joueurs sur un même appareil) — 13/12
Fichiers : commun/profils.js (couche de stockage, chargée en premier partout), commun/qui-joue.js (écran « Qui joue ? »),
tests/profils.cjs, tests/profils-chimie.py (met la couche dans l'Atelier de chimie).
Choix appliqués (à revoir si besoin) :
- P1. « Qui joue ? » s'affiche sur l'étagère au premier lancement, puis à chaque visite (onglet) dès qu'il y a 2 joueurs ou plus ; avec un seul joueur, plus jamais après le premier choix. Un lien direct vers un livre ne demande pas : il prend le dernier joueur choisi (le bouton joueur est visible en haut).
- P2. Le joueur choisi est gardé pour l'onglet (sessionStorage) ET pour l'appareil (dernier choisi). Une page ouverte garde son joueur jusqu'au rechargement : deux onglets avec deux joueurs ne se mélangent pas.
- P3. Préfixe des clés : « joueur:<id>:<clé> » ; bases IndexedDB « joueur:<id>:<nom> ». Clés communes : celles qui commencent par « exploratheque.profil » (liste, dernier choisi, « déjà vu »). Le réglage « Lis-moi » et la taille de l'enfant (vivant) sont par joueur.
- P4. Migration : la première appli qui charge la couche (étagère, livre ou chimie) range les clés connues (exploratheque.*, lire-graphique-*, vivant-*, lego-atomes, mol-builder, jeux-chimie, cours-*, tuto-*) dans « Joueur 1 », une seule fois (la liste des joueurs existe ensuite). Les autres clés du domaine (Sudoku…) ne bougent pas. Les BD (IndexedDB) ne sont pas copiées : « Joueur 1 » garde les bases sans préfixe (drapeau anciennesBases).
- P5. Mettre en ligne l'Exploratheque ET l'Atelier de chimie en même temps : une vieille version de l'un écrirait des clés sans préfixe, que personne ne relirait.
- P6. On ne peut pas supprimer le dernier joueur (on peut le renommer). Suppression = confirmation dans l'écran, efface clés et bases du joueur.
- P7. Export : un fichier JSON par joueur { format, version, profil, stockage, dates, bases } ; « dates » = date de dernière modification de chaque clé (tenue par la couche dans « joueur:<id>:@dates »), pour la future synchronisation ; les Blob éventuels deviennent des data: URL ({$blob}). Import : nouveau joueur (nom suffixé « (2) » si déjà pris) ou remplacement d'un joueur (confirmation).
- P8. Atelier de chimie (dépôt séparé) : couche recopiée en ligne en tête (identique à commun/profils.js, vérifié par le test) ; son bouton joueur mène à ../exploratheque/?joueur&retour=… puis revient. Dans la copie gros-livres/, la couche est chargée par <script src="../../commun/profils.js"> (une seule couche dans l'Exploratheque).
- P9. Non préfixés : localStorage.key(i)/length (aucun code ne s'en sert). Deux onglets qui migrent exactement en même temps pourraient créer deux « Joueur 1 » (cas ignoré).
- P10. Codes de partage (#bd=…, codes des machines) : inchangés, ils ne passent pas par le stockage.
