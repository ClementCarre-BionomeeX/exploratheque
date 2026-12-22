# Les défauts connus du site, en une page

Liste de tous les défauts du site vus en écrivant les specs, rayon par rayon, **les plus gênants d'abord**.
Rien n'est corrigé ici : cette page sert à choisir quoi corriger. Le détail de chaque défaut (où il est dans le
code, comment le voir) est dans le `CONSTATS.md` indiqué au bout de la ligne.

- **Gravité** (estimée) : **grande** = l'enfant lit quelque chose de faux, ou voit un mot de programme à l'écran ;
  **moyenne** = ça gêne ou ça embrouille ; **petite** = une faute d'accord, un détail.
- **Figé** : « oui » quand un scénario étiqueté `@bug` décrit le défaut. Ce scénario passe aujourd'hui et cassera
  le jour de la correction : c'est le signal pour retirer la ligne d'ici. La règle est dans `specs/LISEZMOI.md`.
- « à confirmer » : lu dans le code ou vu une fois, pas rejoué à la main.

48 défauts au 21 décembre 2026 : 3 grands, 21 moyens, 24 petits. Avec les 10 du rayon « L'énergie » (specs du 22 décembre :
1 grand, 8 moyens, 1 petit) : 58 défauts, 4 grands, 29 moyens, 25 petits.

**Bilan du 22 décembre 2026** : ✅ 58 corrigés (branche `corrections-defauts`, specs remises à l'endroit), il n'en reste aucun.
Les deux derniers, approuvés par Clément le 22/12 : l'hypothèse verrouillée n'est plus perdue quand on quitte un livre
de Villes pendant l'essai (`commun/hypothese.js` la garde par `livre.garder` au verrou), et « Les savants qui avaient tort »
ne donne plus la réponse quand il n'y a pas de pari. Les 10 du rayon « L'énergie » ont suivi le même jour ; quatre d'entre eux
(n° 4, 7, 8, 10) venaient de l'écriture des nombres dans `commun/hypothese.js` : « pile » quand l'hypothèse et le résultat
s'écrivent pareil, et puissances de dix pour les nombres géants ou minuscules.

## Dans tous les livres : « 🔬 Mon hypothèse »

| Où | Ce qui ne va pas | Gravité | Figé | Détail |
|---|---|---|---|---|
| ✅ Les livres où l'on écrit un nombre « à peu près » (Villes, Labyrinthes, Le vivant…) | Quand on trouve exactement le bon nombre, le livre répond « Presque pile ! » au lieu de « Pile la bonne valeur ! ». | moyenne | oui | [commun n° 10](commun/CONSTATS.md) |
| ✅ Les mêmes livres | Le nombre qu'on écrit est arrondi : on écrit 273, le livre garde « 270 pas ». Impossible de proposer la valeur exacte. | moyenne | oui | [labyrinthes n° 2](labyrinthes/CONSTATS.md) |
| ✅ Les livres où l'unité est « ms » (Les robots, « Le langage du servo ») | « 1,5 ms » devient « 1,5 m » : on lit des mètres au lieu de millisecondes. | moyenne | oui | [robots n° C4](robots/CONSTATS.md) |
| ✅ Les livres à petites boîtes d'hypothèse (planche BD, questionnaires) | Le carnet « 📒 Tes hypothèses » n'a pas de bouton : les hypothèses sont gardées mais on ne peut jamais les relire. | moyenne | non | [commun n° 3](commun/CONSTATS.md) |
| ✅ Tous les livres | « parce que il y a peu de routes » : la raison est recopiée sans faire « parce qu'il ». | petite | oui | [commun n° 7](commun/CONSTATS.md) |
| ✅ Tous les livres | Quand on écrit un nombre trop grand ou des lettres, l'hypothèse est corrigée mais le champ garde ce qu'on a tapé. | petite | non | [commun n° 9](commun/CONSTATS.md) |

## Les robots

| Livre | Ce qui ne va pas | Gravité | Figé | Détail |
|---|---|---|---|---|
| ✅ La boîte des composants, « Calculer la résistance » | La réponse affichée est « Le calcul dit : undefined. » et la calculette ne montre pas le cas impossible. | grande | oui | [robots n° C1](robots/CONSTATS.md) |
| ✅ Les petits véhicules…, « Qui est qui ? » | L'explication de l'Amoureux et de l'Explorateur dit le contraire de ce qu'ils font à l'écran. | grande | oui | [robots n° C6](robots/CONSTATS.md) |
| ✅ La jonction PN : la diode, « La lumière fait du courant » | Le dessin dit « 0,02 mA », la phrase juste dessous dit « presque rien ». | moyenne | oui | [robots n° C2](robots/CONSTATS.md) |
| ✅ Le transistor, « Ouvre le robinet » | Une raison proposée parle de « 0,05 mA », mais le champ ne permet pas d'écrire 0,05 (il met 0). | moyenne | oui | [robots n° C3](robots/CONSTATS.md) |
| ✅ Allumer une LED | Le banc d'essai oublie mes réglages dès que je passe par la page 1 ou par le défi : 3 piles redeviennent 2. | moyenne | oui | [robots n° C5](robots/CONSTATS.md) |
| ✅ Voir avec des échos, « Freiner avant le mur » | Le livre annonce « 19 cm », la jauge du robot arrêté montre autre chose (16,5 cm). À confirmer. | petite | non | [robots n° C8](robots/CONSTATS.md) |
| ✅ Fabriquer une puce, le jeu de la photolithographie | Si on touche « 🔄 Nouvelle galette » pendant que le livre montre les 5 étapes, la démonstration continue sur la galette neuve et efface le message. | petite | non | [robots n° C9](robots/CONSTATS.md) |
| ✅ Les capteurs cachés de ta tablette, « Un robot qui tient debout » | Une erreur dans la console au verrou de l'hypothèse. Rien de visible pour l'enfant. | petite | non | [robots n° C7](robots/CONSTATS.md) |

## Les robots : « 🧠 Comment pense un ordinateur »

| Livre | Ce qui ne va pas | Gravité | Figé | Détail |
|---|---|---|---|---|
| ✅ Processeur v2, « Un labyrinthe qu'on peut casser » | La bulle de « Montre-moi » appelle la case 7 « B2 » ; c'est « C2 » (l'appli à côté le dit bien). | moyenne | oui | [cpu n° 1](cpu/CONSTATS.md) |
| ✅ Les portes logiques, « La porte ET », « La porte OU » | Le réglage de départ ne compte pas : après avoir vu les 4 lignes, il faut en refaire une 5e. | moyenne | oui | [cpu n° 4](cpu/CONSTATS.md) |
| ✅ Mon processeur fabrique des labyrinthes | L'explication d'une ligne de sous-programme disparaît aussitôt ; il faut toucher deux fois. À confirmer. | moyenne | oui | [cpu n° 3](cpu/CONSTATS.md) |
| ✅ Ma souris a un processeur, « Bonk ! » | À pleine vitesse, la phrase « 💥 Bonk ! Lis la phrase jaune… » n'apparaît pas. À confirmer. | moyenne | non | [cpu n° 2](cpu/CONSTATS.md) |
| ✅ Programmer en octets, « Défi : la somme » | « ton programme affiche rien au lieu de 42 » : il faudrait « n'affiche rien ». | petite | oui | [cpu n° 6](cpu/CONSTATS.md) |
| ✅ Processeur v2, « Une instruction, deux octets » | « code 1, nombre 200 » : le code 1 charge la CASE 200, pas le nombre 200. Le mot embrouille. | petite | non | [cpu n° 5](cpu/CONSTATS.md) |

## Probabilités : les cartes

| Livre | Ce qui ne va pas | Gravité | Figé | Détail |
|---|---|---|---|---|
| ✅ Je sais déjà quelque chose, « Le labo des indices » | Des cartes grisées restent comptées comme gagnantes : « 2 cartes qui gagnent sur 12 » alors que le texte dit « aucun as n'est possible ». | grande | oui | [probabilites n° C3](probabilites/CONSTATS.md) |
| ✅ Et, ou, sauf, « Le laboratoire » | « A ET B : 1 cartes ». | petite | oui | [probabilites n° C2](probabilites/CONSTATS.md) |
| ✅ Est-ce un jeu juste ? | Le signe moins change d'une phrase à l'autre : « −13 » puis « -13 ». | petite | oui | [probabilites n° C11](probabilites/CONSTATS.md) |

## Probabilités : les dés

| Livre | Ce qui ne va pas | Gravité | Figé | Détail |
|---|---|---|---|---|
| ✅ Atelier à blocs des dés, les défis en pourcentage | « Il y a 21 points % d'écart ». | petite | oui | [probabilites n° C1](probabilites/CONSTATS.md) |

## Atomes

| Livre | Ce qui ne va pas | Gravité | Figé | Détail |
|---|---|---|---|---|
| ✅ La lumière et les couleurs, « La règle des couleurs » | La réponse (« 530 nanomètres : du vert. ») est déjà affichée avant qu'on ait fait son hypothèse. | moyenne | oui | [probabilites n° C10](probabilites/CONSTATS.md) |
| ✅ L'Atelier de chimie | Le lien « ⚛️ Combien de neutrons mettre ? La règle → » ne marche que sur le site en ligne (ailleurs : page introuvable). | moyenne | non | [commun n° 4](commun/CONSTATS.md) |
| ✅ C'est quoi, un atome ?, « Le grand zoom » | Le bouton « 🔍 Zoomer ×10 » marche avant l'hypothèse : on peut compter les zooms au lieu de prévoir. | petite | oui | [probabilites n° C5](probabilites/CONSTATS.md) |
| ✅ Les matériaux des Anciens, « L'élément caché » | « Ce n'est pas calcium : c'est le aluminium. » | petite | oui | [probabilites n° C6](probabilites/CONSTATS.md) |
| ✅ La lumière et les couleurs | « LED bleu », « des atomes de aluminium », « Chaque photon verte ». | petite | oui | [probabilites n° C7](probabilites/CONSTATS.md) |
| ✅ Le tableau des éléments | « solide, liquide ou gaz à 20 °c » (petit c). | petite | non | [probabilites n° C4](probabilites/CONSTATS.md) |

## Villes et réseaux

| Livre | Ce qui ne va pas | Gravité | Figé | Détail |
|---|---|---|---|---|
| ✅ Atelier des villes, le saboteur | Les villes qui n'avaient déjà aucun fil sont comptées comme « coupées » par la panne : « 4 villes coupées ! ». | moyenne | oui | [labyrinthes n° 6](labyrinthes/CONSTATS.md) |
| ✅ Relier toutes les villes, Le moins de fil, Le chemin le plus court, Sans lever le crayon | Si on quitte le livre pendant l'essai, l'hypothèse verrouillée est perdue : il faut la refaire. | moyenne | oui | [labyrinthes n° 7](labyrinthes/CONSTATS.md) |

## Labyrinthes

| Livre | Ce qui ne va pas | Gravité | Figé | Détail |
|---|---|---|---|---|
| ✅ Le labyrinthe qui pousse tout seul, page des réparations | Le texte dit que la tresse ne laisse « plus de culs-de-sac » ; il en reste quelques-uns. | petite | non | [labyrinthes n° 5](labyrinthes/CONSTATS.md) |
| ✅ Le labyrinthe qui pousse tout seul, « Change la règle » | « 1 cases (en violet) coupées », « 1 culs-de-sac ». | petite | oui | [labyrinthes n° 4](labyrinthes/CONSTATS.md) |
| ✅ Les livres à hypothèse « comparer » | « Il n'y a que une boucle… » : il faut « qu'une ». | petite | non | [labyrinthes n° 3](labyrinthes/CONSTATS.md) |

## Le vivant

| Livre | Ce qui ne va pas | Gravité | Figé | Détail |
|---|---|---|---|---|
| ✅ Les fiches des espèces, le Scarabée doré | La fiche n'a aucun fait à lire, seulement une photo (les 56 autres en ont). | moyenne | oui | [vivant n° 7](vivant/CONSTATS.md) |
| ✅ La fiche d'une espèce, « Grand ou petit ? » | « Combien de fois toi » perd sa virgule : 9,3 est affiché « 9 fois ». | moyenne | oui | [vivant n° 3](vivant/CONSTATS.md) |
| ✅ Le duel des espèces | « Toi : 1 cartes · Ordinateur : 1 cartes ». | petite | oui | [vivant n° 8](vivant/CONSTATS.md) |
| ✅ Des milliards de spores | « 4,65 milliards spores lâchées » : il manque « de ». | petite | non | [vivant n° 4](vivant/CONSTATS.md) |
| ✅ La grande descente | « Montre-moi le sommet de l'Everest » s'arrête à 2 088 m au lieu de 2 087 m. À confirmer. | petite | oui | [vivant n° 6](vivant/CONSTATS.md) |

## Faire de la science

| Livre | Ce qui ne va pas | Gravité | Figé | Détail |
|---|---|---|---|---|
| ✅ Les savants qui avaient tort, les 7 pages « Ce qui s'est passé » | Sans hypothèse, la page demande de revenir en faire une… et donne la réponse dans la même phrase. | moyenne | oui | [vivant n° 1](vivant/CONSTATS.md) |
| ✅ La machine mystère, « Annoncer la règle » | Annoncer une règle fausse ajoute à mes tests un « pari NON » que je n'ai pas fait. | moyenne | oui | [vivant n° 2](vivant/CONSTATS.md) |
| ✅ Une expérience honnête, « Combien de plantes ? » | « 1 pots sur 2 recevront l'engrais ». | petite | non | [vivant n° 5](vivant/CONSTATS.md) |

## Créer et raconter

| Livre | Ce qui ne va pas | Gravité | Figé | Détail |
|---|---|---|---|---|
| ✅ Choisis la licence de ton œuvre, « Ton badge et ta mention » | Le mot « null » s'affiche sous le badge « tous droits réservés ». | moyenne | oui | [commun n° 1](commun/CONSTATS.md) |
| ✅ Le problème et le méchant, « À toi : le problème de ton héros » | « nullnullnull » s'affiche sous la phrase du héros quand on a déjà une fiche. | moyenne | oui | [commun n° 2](commun/CONSTATS.md) |
| ✅ Le héros et ce qu'il veut, la fiche | « … mais a peur de le noir » (il faudrait « du noir »). | petite | non | [commun n° 5](commun/CONSTATS.md) |
| ✅ Raconter en images, « Montrer l'émotion sur le visage » | « Lou aurait l'air a peur avec d'autres sourcils… ». | petite | non | [commun n° 6](commun/CONSTATS.md) |
| ✅ Tous les livres du rayon, « 🔊 Lis-moi » | La voix colle le titre à la première phrase, sans pause. À confirmer à l'oreille. | petite | non | [commun n° 8](commun/CONSTATS.md) |

## L'énergie

| Livre | Ce qui ne va pas | Gravité | Figé | Détail |
|---|---|---|---|---|
| ✅ Le zéro absolu, « La course au froid » | Le record de froid est annoncé à « 0 kelvin » (« Ton hypothèse : 0 kelvin. Le résultat : 0 kelvin. ») sur la page qui prépare « on n'atteint jamais 0 K ». | grande | oui | [energie n° 10](energie/CONSTATS.md) |
| ✅ C'est quoi, l'énergie ?, « La chaleur et la lumière » | Les billes de l'eau à 80 °C vont à peine plus vite que celles de l'eau à 5 °C, alors que le texte dit « bien plus vite ». | moyenne | oui | [energie n° 1](energie/CONSTATS.md) |
| ✅ Rien ne se perd, tout se transforme, « Les convertisseurs » | La chaîne donnée par « Montre-moi une chaîne qui marche », une fois vérifiée, compte comme ma réussite. | moyenne | oui | [energie n° 2](energie/CONSTATS.md) |
| ✅ Rien ne se perd, tout se transforme, « La rampe du skateur » | Le mot « null » est écrit dans l'appli, entre les boutons et la note. | moyenne | oui | [energie n° 3](energie/CONSTATS.md) |
| ✅ Le joule, « Une pomme, un mètre » | J'écris 10 joules, le résultat est « 10 joules », et le livre répond « seulement 0 joule d'écart ». | moyenne | oui | [energie n° 4](energie/CONSTATS.md) |
| ✅ Le joule, la règle des énergies | La pomme, repère du livre, vaut « 1 × 10⁰ J » au lieu de « 1 J ». | moyenne | oui | [energie n° 5](energie/CONSTATS.md) |
| ✅ Où va l'énergie perdue ?, « Une chaîne de pertes » | Le vert et les rouges du diagramme font 100,4 J pour 100 J au départ ; on ne peut pas écrire 13,6 comme hypothèse. | moyenne | oui | [energie n° 6](energie/CONSTATS.md) |
| ✅ Du chaud vers le froid : l'entropie, « 100 billes : un nombre géant » | Le résultat est écrit « 100 891 344 545 564 210 mille milliards de fois ». | moyenne | oui | [energie n° 7](energie/CONSTATS.md) |
| ✅ Le moteur à chaleur de Carnot et Le zéro absolu (trois pages) | 273,15 devient « 273 » dans la comparaison : « Pile la bonne valeur ! » est impossible, on lit « 0 kelvin d'écart » ou « 0,15 » entre deux nombres identiques. | moyenne | oui | [energie n° 8](energie/CONSTATS.md) |
| ✅ Le zéro absolu, « Plus froid, plus lent » | 293 K vaut « 20 °C » à l'ouverture, puis « 19,85 °C » dès qu'on touche le curseur. | petite | oui | [energie n° 9](energie/CONSTATS.md) |

## Ce qui n'est pas dans cette liste

- Les « observations » des `CONSTATS.md` (choses à savoir, pas des défauts sûrs) : par exemple les deux comptes de
  niveaux « sur 56 » et « sur 45 » (cpu n° 7), ou le pare-chocs qui reste bloqué avant la deuxième hypothèse.
- Ce que les specs ne regardent pas du tout (hors ligne, tablette debout, synchronisation de la famille…) : voir les
  `COUVERTURE.md`.
