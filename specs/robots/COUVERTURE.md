# Couverture — rayon « Les robots », hors planche « 🧠 Comment pense un ordinateur »

31 livres, 31 fonctionnalités : 30 dans `specs/robots/` (432 scénarios) et `specs/ateliers/labo-circuits.feature`
(12 scénarios). Étapes : `tests/specs-etapes/robots-commun.mjs`, `robots-electricite.mjs`, `robots-puce.mjs`,
`robots-mouvement.mjs`, `robots-cerveau.mjs`. Défauts du site : `CONSTATS.md`. Choix faits : `QUESTIONS.md`.

Lancer le lot : `cd tests && SPECS='../specs/robots/**/*.feature' RAPPORT=/tmp/rapport-specs-robots.json npx cucumber-js`
(et `SPECS='../specs/ateliers/labo-circuits.feature'` pour le labo).

« Sc. » = nombre de scénarios (exemples des plans comptés) ; « nav. » = dont scénarios joués dans le navigateur.

## ⚡ L'électricité

| Livre | Fonctionnalité | Sc. (nav.) | Ce qui est couvert | Laissé de côté, et pourquoi |
|---|---|---|---|---|
| C'est quoi, l'électricité ? | `electricite.feature` | 17 (17) | hypothèse d'abord sur chaque page, testeur conducteur / isolant, barres, messages de comparaison et rappels | les animations d'électrons (décor) |
| Le circuit qui fait le tour | `circuit.feature` | 16 (16) | plan de travail : traits et points touchés, lampes allumées, interrupteur, série / dérivation (84 %), court-circuit, blocage avant hypothèse | le glisser d'une pièce au doigt (les traits se touchent, c'est le geste du livre) |
| Pousser et couler : tension et courant | `tension-courant.feature` | 15 (13) | loi d'Ohm (règle + graphique), multimètre, curseurs, écarts chiffrés des hypothèses | — |
| La boîte des composants | `composants.feature` | 21 (13) | anneaux de couleur (règle + jeu), LED et résistance, calculette, quiz ; 1 `@bug` (C1) | le dessin de la photorésistance à moins de 25 % (observation) |
| Lire un schéma | `lire-schema.feature` | 13 (13) | bascule dessin ↔ schéma, jeu des symboles, énigmes « je parie pour le schéma A/B » | — |
| Le labo des circuits | `specs/ateliers/labo-circuits.feature` | 12 (4) | 8 scénarios d'origine (solveur, pièces) + plan gardé, mode schéma, électrons, grand plan de travail | l'export / l'impression du circuit ; les scénarios d'origine gardent des identifiants de code (QUESTIONS 1) |

## 🔬 Dans la puce : les semi-conducteurs

| Livre | Fonctionnalité | Sc. (nav.) | Ce qui est couvert | Laissé de côté, et pourquoi |
|---|---|---|---|---|
| Conducteurs, isolants… et entre les deux | `semi-conducteurs.feature` | 8 (8) | cristal chauffé (compteurs), atomes touchés, mobilités, hypothèses | les nombres exacts du cristal (tirés au hasard : « finissent par compter ») |
| Le dopage : N et P | `dopage.feature` | 8 (8) | doper des cases, porteurs comptés, pile branchée, blocage avant hypothèse | — |
| La jonction PN : la diode | `jonction-pn.feature` | 10 (7) | courant direct / inverse (règle), seuil, lumière ; 1 `@bug` (C2) | l'animation des porteurs |
| Le transistor, un robinet à électrons | `transistor.feature` | 13 (7) | gain 100 plafonné (règle), robinet de base, base trop épaisse ; 1 `@bug` (C3) | le MOSFET animé (illustration sans geste jugé) |
| Construis tes composants | `atelier-puce.feature` | 29 (10) | reconnaissance des barres (résistance, diode, LED, transistor), courants, défis, barre dopée au doigt | l'essai libre de toutes les barres possibles (couvert par la règle de reconnaissance) |
| Comment on fabrique une puce | `fabriquer-puce.feature` | 13 (6) | étapes de lithographie dans l'ordre, galette vue en coupe, erreurs d'ordre | les photos et la frise historique (lecture seule) |

## ⚙️ Faire bouger

| Livre | Fonctionnalité | Sc. (nav.) | Ce qui est couvert | Laissé de côté, et pourquoi |
|---|---|---|---|---|
| L'aimant qu'on allume | `electroaimant.feature` | 19 (11) | modèle des trombones (tours × piles, clou, plafond 12), grue, boussole, bobine, saturation, sonnette, atelier libre | la page d'histoire (Sturgeon et Henry, lecture seule) ; garder le doigt sur la sonnette (on utilise « Bouton bloqué ») |
| Comment tourne un moteur | `moteur.feature` | 15 (13) | bobine sans / avec collecteur (règle), aimants qui s'attirent ou se repoussent, film image par image, pile retournée | le jeu « Sois le collecteur » lui-même (adresse en temps réel, QUESTIONS 7) ; la page des trois sortes de moteurs (lecture seule) |
| Plus vite, moins vite, à l'envers | `vitesse-sens.feature` | 33 (16) | tension moyenne, pont en H (16 positions), défi vérifié une fois, interrupteurs touchés, position interdite, table de vérité, manette | le jeu du doigt « à moitié vite » (adresse en temps réel) ; le curseur lent → très vite (courbe dessinée, pas de texte jugé) |
| Les muscles des robots | `actionneurs.feature` | 18 (11) | servo (impulsion ↔ angle), pas à pas, vérins, quiz complet et correction ; 1 `@bug` (C4) | le son du haut-parleur (pas d'audio en test) |
| Engrenages : vite ou fort ? | `engrenages.feature` | 22 (11) | rapports, sens, étages, solutions du défi (règles) ; deux roues, roue folle, simulateur, réducteur, défi, vélo | les niveaux 2 à 5 du défi à l'écran (leur règle est couverte par les solutions) ; la machine d'Anticythère (lecture seule) |

## 👁️ Sentir

| Livre | Fonctionnalité | Sc. (nav.) | Ce qui est couvert | Laissé de côté, et pourquoi |
|---|---|---|---|---|
| Les sens des robots | `capteurs.feature` | 14 (8) | simulateur (roues, crans, pare-chocs, lumière, ligne), robot sans capteur, pare-chocs, lampe, crans, « Quel capteur ? » | poser la lampe ou conduire jusqu'au ruban au doigt (terrain libre, rien de jugé) ; les pages infrarouge et écho (mêmes gestes) |
| Voir une ligne noire | `suiveur-ligne.feature` | 14 (8) | réglages de la piste (règle), seuil noir / blanc, un capteur, deux capteurs, tableau des virages | un tour de piste complet à l'écran (40 s d'animation : couvert par la règle) |
| Voir avec des échos | `ultrason.feature` | 16 (8) | distance ↔ temps, bruit et moyenne, freinage (règles) ; aller-retour, trois calculs, mur en biais, dix mesures, « stop à 20 cm » | le cône de son avec le poteau déplacé au doigt (rien de jugé) |
| Les capteurs cachés de ta tablette | `capteurs-tablette.feature` | 8 (7) | mode simulation annoncé, curseurs qui penchent, vol = zéro, robot qui tient debout | les vrais capteurs (absents du navigateur de test) ; niveau à bulle et bille (adresse en temps réel) ; boussole (affichage seul) |

## 🤖 Le cerveau du robot

| Livre | Fonctionnalité | Sc. (nav.) | Ce qui est couvert | Laissé de côté, et pourquoi |
|---|---|---|---|---|
| Sentir, décider, agir | `sentir-decider-agir.feature` | 11 (9) | thermostat (règle + pari), robot ou pas robot, un tour de boucle, ordre des règles, mur qui bouge | la course complète des deux cerveaux devant le mur (animation longue) ; « À toi de faire un cerveau » (même questionnaire) |
| Les petits véhicules qui ont peur ou qui aiment | `vehicules.feature` | 11 (6) | quatre câblages (règle), véhicule 1, Peureux, Fonceur, « Qui est qui ? » ; 1 `@bug` (C6) | déplacer la lampe au doigt (terrain libre) ; tortues de Grey Walter (lecture seule) |
| Roues, chenilles ou pattes ? | `roues-pattes.feature` | 13 (8) | roues différentielles et rayon du cercle (règle), pari du chemin, défi du cercle, chenilles, pattes, jeu des terrains | l'animation des pattes et du rocker-bogie (décor) |
| Le bras qui attrape | `bras-robot.feature` | 16 (7) | cinématique directe et inverse, portée, gobelet (règles) ; curseurs d'angles, dessin touché, autre solution, pince à vide | la partie complète « balle dans le gobelet » à l'écran (suite de gestes au pixel près : la règle `tombe` la couvre) |
| L'atelier du robot | `atelier-robot.feature` | 19 (8) | interprète (attendre, tourner, départ manquant), six missions (exemple réussi, vide refusé), hypothèse des 5 s, Montre-moi → prédiction → verdict, consignes | assembler les blocs au doigt (Blockly : autre lot, QUESTIONS 5) ; l'éditeur de « Mon monde à moi » |

## 🛠️ À fabriquer pour de vrai

| Livre | Fonctionnalité | Sc. (nav.) | Ce qui est couvert | Laissé de côté, et pourquoi |
|---|---|---|---|---|
| Avant de bricoler : la sécurité | `securite.feature` | 5 (5) | pile contre prise (153 fois), court-circuit en dessin, jeu des huit situations et sa correction | les six règles d'or (lecture seule) |
| Allumer une LED | `fabriquer-led.feature` | 19 (13) | modèle à seuil (règle), banc d'essai (piles, sens, couleur, résistance), défi, fiche à cocher gardée ; constat C5 | l'impression de la fiche (boîte du navigateur) |
| Fabriquer un électroaimant | `fabriquer-electroaimant.feature` | 7 (7) | carnet de mesures (ajout, refus, relecture, mémoire, effacement), trois paris « modèle contre vraie bobine », fiche | l'expérience réelle (hors écran) |
| Le moteur le plus simple du monde | `moteur-simple.feature` | 5 (5) | fil soulevé, aimant retourné, fiche gardée | — |
| Pour aller plus loin | `aller-plus-loin.feature` | 4 (3) | calculette d'engrenages (règle + écran), comparaison des trois cartes | pages de lecture (pilote de moteur, imprimante 3D, idées de projets) |
