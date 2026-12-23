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
Phase 2 (15/12) : tous les autres ateliers. Choix appliqués :
- PR11. Couche « par les clés » (brancherProjets, def.projets dans le livre) : le projet = les clés de mémoire de l'atelier (livre.lire/garder) et, au besoin, des clés du localStorage du joueur. L'atelier ne change presque pas. Ouvrir un autre projet RECHARGE la page (l'atelier relit tout) ; avant, on attend 0,5 s que ses enregistrements différés arrivent dans le projet quitté.
- PR12. Exemples : livre.projets.exemple(nom) juste avant de les charger (nom par défaut : le texte du Montre-moi). Un exemple ne devient un projet (« Exemple : … ») que si l'enfant TOUCHE ensuite l'atelier (doigt, souris, clavier dans la double page ; pas la navigation). Conséquence voulue : après un Montre-moi, tant qu'on n'a pas rouvert son projet (💾 ou rechargement), le travail suivant va dans le nouveau projet « Exemple : … », jamais par-dessus l'ancien. Le bouton 💾 le dit.
- PR13. Ce qui est dans un projet : dés = règles A et B ; machines mystères = machines fabriquées + séance scientifique (carnet de labo, versions du modèle) — étoiles, records, machines du jour restent au joueur ; carnet d'expériences = tout le carnet ; robot = programmes des missions + Mon monde ; labo des circuits = le grand plan ; labo de logique = montages (plan libre + niveaux en cours) — bibliothèque de boîtes, niveaux réussis, mode libre restent au joueur (champs de la même clé, brutes [{ cle, champs }]) ; processeur et souris-processeur = programme de chaque défi et du mode libre ; composants = barre + matériau ; carnet d'écrivain = tout le carnet ; plan d'histoire = le plan ; fabrique ton personnage = le jeu de fiches + la fiche choisie.
- PR14. Fiches personnage : clé partagée par plusieurs livres (héros, mythes, histoire libre, BD) → « miroir » : la clé porte toujours le projet ouvert ; ce qu'un autre livre y a écrit est repris dans le projet ouvert au prochain passage dans la fabrique. Pas de « Programme retrouvé » pour ces clés.
- PR15. BD : pas déplacées. Une BD = un projet, toujours dans IndexedDB (la synchro BD par entrée continue). « 📚 Mes BD » ouvre la fenêtre commune (gestes asynchrones) avec en tête le choix portrait/paysage/modèle pour ✨ Nouveau. Migration : chaque BD reçoit une copie de sécurité 🔒 (doc.verrou, doc.securite) ; la galerie a donc deux cartes par BD d'avant (à jeter à la main une fois rassuré). Une BD verrouillée ouverte : le premier changement part dans une copie.
- PR16. Atelier de chimie : seulement de la progression (atomes et molécules découverts, quiz, cours, tutos) : pas de projets, rien touché (ni la copie gros-livres, ni le dépôt atelier-chimie).
- PR17. tests/science-machines.cjs échouait déjà sur main (4991b67) avant cette phase (champ « mot » invisible, page 1) : pas lié aux projets, non corrigé.
- PR18. tests/robots-cerveau-gestes-atelier-robot.cjs : « un programme vide » vidait le localStorage en pleine page ; le travail ouvert est maintenant en mémoire : le test vide aussi l'espace.
- PR19. cpu-v2 : « Mon processeur fabrique des labyrinthes » = un projet par jeu de programmes (gen-<défi>, gen-libre) ; un programme importé de l'atelier des labyrinthes (&depuis=atelier) est un exemple. « Le processeur labyrinthe v2 » n'a pas de programme gardé (rien à brancher).

## Parcours (« 🧭 Parcours » : prérequis et sagas) — 19/12
Fichiers : rayons/parcours/prerequis.js (seule source des prérequis, avec une raison par lien), rayons/parcours.js (les parcours :
un but chacun, l'arbre se calcule), commun/parcours-graphe.js (calculs), parcours.html + commun/parcours.js (la page),
commun/parcours-livre.js (« avant / après » dans les livres), rayons/parcours/PROPOSITION.md et TROUS.md, tests/parcours-check.mjs,
tests/parcours.cjs. Choix appliqués (à revoir si besoin) :
- PA1. Les prérequis ne sont pas dans les catalogues mais dans un seul fichier (prerequis.js) : une seule source, une raison par lien,
  les catalogues restent inchangés. Prérequis DIRECTS seulement (le test refuse un doublon déjà impliqué).
- PA2. Ordre des planches pris comme progression quand le texte le confirme (« la suite », « tu as vu », même atelier) :
  cartes (compter → … → pièges, en chaîne), électricité (électricité → circuit → tension → composants → schéma → labo),
  puce, portes → mémoire → calcul → processeur (d'après l'arbre des niveaux du labo de logique, rayons/robots/logique/niveaux.js,
  simplifié : suivre-programme après la mémoire vive, souris-processeur après « Programmer mon processeur »).
- PA3. Discutables : atomes/tableau ← Atelier de chimie ; robots/electricite ← Atelier de chimie (les électrons) ;
  science/mesurer ← bonne-experience et science/modeles ← mesurer (sinon « Faire de la science » n'a pas de chaîne) ;
  vivant/mycelium ← « On ne goûte jamais » (sécurité d'abord) ; creer/methode-jardinier ← histoire-chemin (savoir ce qu'est une
  histoire avant de choisir sa méthode) ; robots/aller-plus-loin ← atelier-robot + fabriquer-led ; villes/relier ← labyrinthes/secret.
- PA4. Pas retenus comme prérequis (simples renvois) : villes/moins-de-fil → labyrinthes/kruskal et prim (le livre réexplique
  Kruskal et Prim) ; science/intuitions → cartes/pieges ; vivant/compter-insectes et sporee → probabilites/attendre-le-6 ;
  les renvois des robots vers science/modeles ; creer/atelier-bd → ma-licence (le badge licence renvoie au livre).
- PA5. Les livres « gros livre à part » (l'Atelier de chimie, adresse gros-livres/) ne gardent pas de progression : depuis le
  parcours, l'ouvrir le marque « lu » (c'est un atelier libre). L'étagère ne change pas pour eux.
- PA6. « Le grand chantier » (47 livres) garde le processeur qui fabrique des labyrinthes comme vraie racine des deux grands
  chemins ; « De l'atome au processeur » s'arrête au processeur labyrinthe (32 livres), comme la chaîne demandée.
- PA7. Guider sans verrouiller : « plus tard » est seulement grisé, tout s'ouvre. Livre suivant conseillé = un livre commencé dont
  les prérequis sont lus, sinon le plus bas de l'arbre dont les prérequis sont lus.
- PA8. Seul état gardé : le parcours choisi (« exploratheque.parcours.choisi », par joueur grâce à la couche des profils, synchronisé
  comme les autres clés : le plus récent gagne). Le reste se calcule depuis la progression.

## Téléphone (onglets 📖 Lire / 🛠 Faire) — 22/12
Cadrage : CADRAGE-TELEPHONE.md (audit, barres, inventaire de la navigation, verdicts par atelier). Le code attend les specs Gherkin
(fil specs). Choix appliqués dans le cadrage (à revoir si besoin) :
- T1. Détection : `(max-width: 600px), (max-height: 500px) and (pointer: coarse)` ; une fenêtre d'ordinateur de moins de 600 px
  de large prend aussi la mise en page téléphone.
- T2. Barres : en haut 📚 / 📖 Lire / 🛠 Faire / ☰ ; en bas ◀ page n/N · sous-page ▶ + points. En paysage, les boutons du haut
  passent dans une gouttière à gauche (la hauteur est rare). 💾 Mes projets, 👤 Qui joue ?, 🧭 Parcours, 📑 Sommaire vont dans ☰
  (2 touchers) : l'enregistrement est automatique, Mes projets n'est pas une action fréquente.
- T3. Seul le verrou d'un « Mon hypothèse » complet bascule sur Faire ; les lignes compactes d'un questionnaire non (sinon un
  aller-retour à chaque ligne). Le point ● sur l'onglet Lire signale la comparaison et les réponses écrites.
- T4. Échelle plancher de l'appli ajustée : 0,75 (en dessous le texte SVG passe sous 12 px) ; en dessous, variante ou bandeau
  « 📱 Plus confortable sur tablette » qui ne bloque pas.
- T5. Les pages d'accueil (bibliothèque, Parcours, Qui joue ?) sont des listes et défilent ; une rangée de raccourcis amène à
  chaque rayon en un toucher. Réglages de la famille restent derrière Qui joue ? (réservés aux parents).
- T6. ⤢ Agrandir et ▲ Replier disparaissent sur téléphone (les onglets les remplacent) ; `livre.agrandir(true)` → Faire.
- T7. L'Atelier de chimie (gros livre, autre dépôt) est hors de ce chantier.

### Téléphone — choix du code (branche `telephone-code`, 22/12), appliqués sans attendre
- T8. Couché, le texte (Lire) passe sur **deux colonnes** seulement si l'ordre de lecture est gardé : la colonne de gauche se
  remplit d'abord, aucun bloc n'est à cheval (break-inside), et une sous-page qui contient une boîte d'hypothèse, un tableau
  ou une figure reste sur une colonne, toute la largeur. Pour chaque sous-page, le mode qui place le plus de texte gagne.
  (Une seule colonne partout donnerait plus de sous-pages et casserait deux specs : « Les bulles » doit tenir sur une
  sous-page en 740 × 360, et le premier « Montre-moi » doit être visible en 915 × 412.)
- T9. Sur Faire, ◀ ▶ tournent les **pages** (pas les sous-pages du texte) et le numéro dit seulement « Page n/N ».
- T10. Une boîte « Mon hypothèse » plus haute que l'écran s'ouvre : ses **étapes** vont sur des sous-pages (chacune entière,
  le cadre de la boîte répété). Couché, l'étape des cartes est serrée (cartes en largeur, raisons sur deux colonnes, verrou à
  côté) pour que cartes et verrou restent sur la même sous-page.
- T11. L'ajustement de l'appli essaie dans l'ordre : telle quelle, une colonne plus étroite (un dessin proportionnel
  rapetisse), puis le zoom jusqu'à 0,75 ; les cibles gardent 44 px à l'écran (leur taille minimale est divisée par le zoom).
  Sinon : la variante du livre, ou le bandeau « 📱 Plus confortable sur tablette » (aussi quand un panneau de variante est
  encore trop grand). Contrôle générique : aucun élément visible de l'appli ne sort de la zone Faire.
- T12. Les variantes sont **déclarées par le livre**, sans toucher à l'appli : `telephonePanneaux` (des onglets en haut de
  Faire, un panneau à la fois, choisis par sélecteurs ; un onglet sans rien à cette page est caché ; au moins deux onglets)
  et `telephoneGalerie` (une liste qu'on feuillette par pages, « ◀ précédentes / suivantes ▶ »). Un « Montre-moi » ouvre
  le panneau où il s'est passé quelque chose.
- T13. Ateliers à blocs : la réserve est cachée par la feuille de style (pas par Blockly, qui détruirait ses blocs) et ne
  compte plus dans la largeur ; « ✋ en main » se pose au toucher suivant (sur le fond : à l'endroit touché ; sur un bloc :
  accroché dessous). 🗑 jette le dernier bloc touché. Les boutons ＋ / − du téléphone doublent ceux de l'atelier.
- T14. Labos : toucher une pièce de la réserve de logique ne la pose plus tout de suite (sur téléphone) : elle est en main,
  et se pose là où l'on touche le plan. Au labo des circuits, l'outil choisi reste en main (on pose plusieurs fils d'affilée),
  et un toucher hors d'un trait pose sur le trait le plus proche.
- T15. vitesse-sens : l'interrupteur « Marche / Arrêt » n'existe que sur téléphone (sur tablette, garder le doigt appuyé est
  facile) ; le bouton à tenir reste là.
- T16. Atelier de BD : sur un écran peu haut (moins de 640 px, ex. 1024 × 560), outils sur trois colonnes et options
  serrées ; aux tailles habituelles rien ne change.
- T17. Parcours CPU : un jeu de panneaux commun à tout le rayon des robots (`rayons/robots/logique/telephone-cpu.js` :
  pari, expérience, graphique, montage, mémoire, processeur, sorties, chronogramme, consigne) et un jeu par défaut pour les
  livres qui n'en déclarent pas (pari, expérience, graphique : `PANNEAUX_DEFAUT` dans commun/telephone.js). Ils ne s'affichent
  qu'aux pages où ils trouvent quelque chose. Un pari verrouillé dans l'appli ouvre le panneau suivant (l'expérience).
- T18. Le tableau périodique se lit sur téléphone en trois tranches de six colonnes (« colonnes 1–6 / 7–12 / 13–18 »),
  pour garder des cases de 44 px ; la légende et les propriétés vont dans un second panneau.
- T19. Cibles dessinées en SVG (graphiques lisibles, atomes du dopage, cases de la puce, points de cause-ou-hasard…) : sur
  téléphone, chacune reçoit une zone touchable transparente de 44 px (un `<rect class="tel-zone">`, dans son `<g>` ou dans un
  `<g>` qui l'enveloppe et prend son rôle) ; le dessin ne change pas, et les zones disparaissent hors téléphone. Quand les
  cibles sont très serrées (nuage de points), les zones se chevauchent : la dernière dessinée gagne.
- T20. Un lien seul dans son bloc (pas dans une phrase), une cellule de tableau à toucher, un champ de texte, une ligne de
  tableau cliquable : 44 px au moins sur téléphone.
- T21. Ateliers à blocs sur téléphone : une seule poubelle (🗑 de la barre du bas ; la poubelle grise de Blockly est cachée
  et n'avale plus un bloc lâché dans son coin) et une seule paire ＋ / − (celle du bas, à côté de « ➕ Blocs » ; celles de la
  barre du haut sont cachées, « ⤢ Tout voir » reste). Les barres de défilement de Blockly sont cachées sur le programme (on le
  déplace au doigt ou avec ＋ / −) ; celle de la réserve reste. Les couleurs « conditions » et « relances » des dés sont
  foncées (#a65f00, #267a4c) pour un texte blanc AA.
- T22. Phase 3, Vivant : une boîte qui défile d'elle-même (l'arbre du vivant, la colonne d'eau de la descente) compte comme
  « Faire défile » pour la spec 21 ; sur téléphone elle devient une fenêtre feuilletée (def.telephoneFenetres) : plus de
  défilement au doigt, des boutons ▲ ▼ (◀ ▶ si elle est plus large) l'avancent de 80 % de sa taille. L'atelier de BD a ses
  panneaux mais garde le bandeau tant que la spec 10 le demande (A-SIGNALER 6).
- T23. Robots, « Le retourné plus 1 » (soustraction p. 2) sur téléphone debout : 8 bits de 44 px et l'étiquette de la
  ligne ne tiennent pas côte à côte. Décision (coordinateur, 23/12) : l'étiquette de chaque ligne passe AU-DESSUS de ses
  8 bits (avec, à sa droite, le 9ᵉ chiffre qui tombe et le total « = n ») ; la marge de l'appli ne change pas, les bits
  gardent 44 px. Seulement sur téléphone debout (rayons/robots/robots.css) ; même table pour les autres livres d'opérations.
