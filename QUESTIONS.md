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

## Synchro (joueurs entre appareils, dossier privé GitHub) — 13/12
Fichiers : commun/synchro.js (cycle, fusion), commun/famille.js (écran), vendor/qrcode (MIT), tests/synchro.cjs (faux GitHub), NOTICE-SYNCHRO.md.
Choix appliqués (à revoir si besoin) :
- S1. Réglages derrière une multiplication (6–9 × 12–19), bouton « 👪 Réglages de la famille » toujours visible dans « Qui joue ? ». Ce n'est pas un verrou.
- S2. Clé dans « exploratheque.profil.synchro » (clé commune de l'appareil, jamais exportée) ; état ✓/⚠ dans « exploratheque.profil.synchro.etat », affiché par Profils.bouton() : donc aussi dans l'Atelier de chimie, qui ne synchronise pas lui-même (ses clés sont dans le même localStorage : c'est l'étagère ou un livre qui les envoie).
- S3. sauvegarde.json = { format: exploratheque-sauvegarde, version 1, exporte, profils: [fichier « Sauver un joueur » + id + maj], tombes }. Un joueur porte « maj » (création, renommage) ; « anciennesBases » reste propre à chaque appareil.
- S4. Réunion (rien ne se perd) pour exploratheque.progression.v1 (pages vues, fini, réussites ; données : la plus récente, sauf record*/best*/meilleur* au plus grand) et lego-atomes, mol-builder, jeux-chimie, cours-quiz, cours-chimie (listes réunies, nombres au max, vrai l'emporte). Conséquence : une case décochée du cours de chimie se recoche si un autre appareil l'avait cochée. Une clé effacée plus récemment que l'autre copie reste effacée (remise à zéro voulue).
- S5. Autres clés : la plus récente (dates « @dates ») ; à date égale (clés d'avant les dates), choix identique sur tous les appareils (le texte le plus grand) pour que tout converge.
- S6. Première synchro d'un appareil : un joueur local du même nom qu'un joueur du dossier devient ce joueur (les deux « Joueur 1 » de la migration ne font qu'un, données fusionnées). Ensuite, seuls les id comptent.
- S7. BD (IndexedDB) entrée par entrée (la plus récente par « modifie ») ; effacement reconnu par la liste des entrées déjà échangées → tombe. Une entrée de plus de 1 Mo, ou au-delà de 8 Mo en tout, reste sur l'appareil ; les réglages le disent (« N images de BD trop lourdes »). Jamais de changement de version d'une base ouverte par l'appli.
- S8. Déclencheurs : ouverture d'une page (sauf si la dernière synchro a moins d'1 min et rien n'a changé), retour sur la page, page cachée si changement, toutes les 5 min si changement, changement de joueur (attend au plus 4 s), bouton « Synchroniser maintenant ». Une synchro coupée parce qu'on quitte la page ne met pas ⚠.
- S9. Ce qui arrive d'un autre appareil recharge l'étagère si le joueur actif a changé ; un livre ouvert n'est jamais rechargé ; « Qui joue ? » se redessine.
- S10. Lien #sync= vers la racine du site ; QR dessiné par qrcode.js (Kazuhiko Arase, MIT, compatible LGPL-3.0, crédité). jsQR (lecture de QR) non copié : l'appareil photo du téléphone suffit.
- S11. Lien de clé pré-rempli avec target_name=ClementCarre-BionomeeX (propriétaire), expires_in=none, contents=write ; le choix « Only select repositories » reste manuel (GitHub ne le pré-remplit pas).
- S12. Faux GitHub des tests : adresse injectée par window.EXPLORATHEQUE_API_ESSAI, lue seulement quand le site tourne sur 127.0.0.1/localhost.
