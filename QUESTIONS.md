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

## Projets (« 💾 Mes projets » dans les ateliers) — 15/12, phase 1 : atelier à blocs des labyrinthes
Fichiers : commun/projets.js (couche commune + galerie + bouton), rayons/labyrinthes/blocs/projets-laby.js (vignettes, deux galeries),
commun/synchro.js (reunirProjets), tests/projets.cjs.
Choix appliqués (à revoir si besoin) :
- PR1. Une clé par atelier et par joueur : « exploratheque.projets.<atelier> » = { v, courant, projets: { id: { id, nom, cree, maj, verrou, donnees } }, tombes, migre }. Nombre illimité ; si l'appareil est plein, la bulle le dit et rien n'est écrasé.
- PR2. Labyrinthes : deux ateliers, donc deux galeries : « labyrinthes-blocs » (🔨 Fabriquer, données = l'ancien donnees.programme) et « labyrinthes-souris » (🐭 Sortir, = donnees['programme-souris']). Le bouton 💾 ouvre la galerie du mode affiché (sous-titre de la fenêtre). Raison : les deux programmes n'ont pas les mêmes blocs.
- PR3. Migration une fois par joueur et par atelier (drapeau « migre » dans la clé) : « Mon projet » (courant) + « Mon projet — copie de sécurité » 🔒, identiques. donnees.programme / programme-souris ne sont plus jamais écrits (copie de secours de plus) ; si une page d'avant (cache hors ligne) les change, le programme est rangé dans un nouveau projet « Programme retrouvé » (empreinte gardée dans « migre »).
- PR4. Enregistrement automatique (400 ms, et tout de suite en quittant la page) TOUJOURS dans le projet courant. Ouvrir, Nouveau, Dupliquer… enregistrent d'abord le projet qu'on quitte. Pas de « pas enregistré ? ».
- PR5. Exemples (Montre-moi, « Voir en blocs » &programme=, &souris=, « mettre la main droite », programme de départ) : ne remplacent aucun projet. L'exemple devient un nouveau projet « Exemple : <titre> » seulement quand on le change (ou 💾 Enregistrer) ; la bulle dit que le projet quitté n'a pas bougé. « ↩ Programme d'avant » juste après un exemple ramène dans le projet quitté (aucun projet créé). Recharger la page revient au projet courant.
- PR6. Verrou 🔒 : verrouiller sans question ; déverrouiller avec confirmation ; un projet verrouillé ne se jette pas, s'ouvre toujours en COPIE (« … (copie) ») ; si on verrouille le projet ouvert puis qu'on le change, les changements vont dans une copie.
- PR7. Jeter : confirmation dans la fenêtre (jamais de confirm() du navigateur), tombe datée. Jeter le projet ouvert ouvre le plus récent non verrouillé (sinon un programme de départ en attente).
- PR8. Vignettes : calculées seulement quand la galerie s'ouvre, une par une, jamais stockées (rien de lourd dans la synchro) : le labyrinthe que fabrique le programme (hasard fixé, 12 × 12 au plus, 6000 étapes au plus) ; pour la souris, son labyrinthe et son trajet.
- PR9. Synchro : pas de collection à part dans sauvegarde.json : les clés « exploratheque.projets.* » voyagent déjà avec le joueur (stockage clé par clé) ; synchro.js les fusionne projet par projet (le plus récent par maj ; tombes réunies, oubliées après 120 j ; un projet changé ailleurs APRÈS avoir été jeté revient). Deux appareils qui migrent chacun de leur côté avant la première synchro donnent deux paires « Mon projet » (rien ne se perd ; à jeter à la main).
- PR10. Le projet courant voyage avec la clé (le plus frais gagne) : un autre appareil rouvre le même projet. Une page déjà ouverte garde son projet en mémoire.
