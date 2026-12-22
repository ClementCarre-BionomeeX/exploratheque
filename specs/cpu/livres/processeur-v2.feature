# language: fr
# Livre « Le processeur labyrinthe v2 » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/processeur-v2.js, logique/instructions2.js (les 26 instructions de deux octets),
#        logique/emulateur2.js (l'ordinateur de référence v2, ses 7 programmes d'essai), logique/vue-cpu2.js,
#        logique/peripheriques2.js (le dé, le labyrinthe-2), logique/niveaux.js (étage 🧭), logique/prediction.js.
# La programmation en blocs du v2 est dans processeur-generateur.feature.

Fonctionnalité: Le processeur labyrinthe v2
  Un processeur plus grand : des instructions de deux octets, 256 cases, un registre X, la retenue, un dé,
  une pile et un labyrinthe dont on casse les murs. Chaque ajout est un défi qui devient une boîte.

  Règle: Les 26 instructions tiennent sur deux octets : le code, puis l'adresse ou le nombre (moteur, sans navigateur)

    Scénario: Six familles d'instructions
      Alors le processeur v2 connaît 26 instructions, rangées en 6 familles : 📜 les 8 d'avant ; 🔢 des nombres et la retenue ; ✖️ le registre X ; 🎲 le dé ; 📚 la pile ; 🧭 le labyrinthe
      Et dans la famille « 📚 la pile » du processeur v2, il y a : EMPILER ; DÉPILER ; APPELER ; RETOUR
      Et dans la famille « 🧭 le labyrinthe » du processeur v2, il y a : VOISIN ; MUR ? ; CASSER ; MARQUER ; LIRE MARQUE

    Plan du scénario: Les octets <code> et <second> se lisent « <instruction> »
      Alors pour le processeur v2, les deux octets <code> et <second> se lisent « <instruction> »

      Exemples:
        | code | second | instruction           |
        | 1    | 200    | CHARGER 200           |
        | 8    | 200    | CHARGER LE NOMBRE 200 |
        | 9    | 100    | AJOUTER LE NOMBRE 100 |
        | 200  | 0      | (code libre 200)      |

  Règle: L'ordinateur de référence v2 fait tourner les programmes d'essai du juge (moteur, sans navigateur)

    Plan du scénario: Le programme d'essai « <programme> »
      Étant donné le programme d'essai « <programme> » du processeur v2
      Quand l'ordinateur de référence v2 le fait tourner jusqu'au bout
      Alors le processeur v2 a affiché <affiches>, puis s'est arrêté après <instructions> instructions et <tics> tics

      Exemples:
        | programme                                      | affiches             | instructions | tics |
        | Les instructions d'avant, sur 256 cases        | 42, 3, 2, 1          | 17           | 51   |
        | Des nombres dans l'instruction, et la retenue  | 44, 252, 252         | 10           | 30   |
        | Le registre X : une boucle sur une liste       | 150, 9, 3            | 58           | 174  |
        | La pile : empiler, dépiler, appeler, retour    | 3, 2, 1, 7, 7        | 21           | 63   |
        | Le dé                                          | 2, 0, 0, 0, 233      | 11           | 33   |
        | Le labyrinthe : voisins, murs, casser, marques | 7, 0, 1, 255, 0, 0, 42 | 31         | 93   |
        | Codes libres et grand saut                     | 9                    | 5            | 15   |

    Scénario: Les instructions d'avant marchent toujours, mais sur 256 cases
      Étant donné le programme d'essai « Les instructions d'avant, sur 256 cases » du processeur v2
      Quand l'ordinateur de référence v2 le fait tourner jusqu'au bout
      Alors la case 250 de la mémoire du processeur v2 contient 42

    Scénario: Le programme des couloirs : pour chaque case, la marquer et casser le mur de l'est
      Étant donné ce programme écrit en instructions du processeur v2 :
        | instruction       | argument |
        | CHARGER LE NOMBRE | 0        |
        | ACC → X           |          |
        | CHARGER LE NOMBRE | 1        |
        | MARQUER           |          |
        | CASSER            |          |
        | X → ACC           |          |
        | AJOUTER LE NOMBRE | 1        |
        | ACC → X           |          |
        | ENLEVER LE NOMBRE | 25       |
        | SAUTER SI ZÉRO    | 22       |
        | SAUTER            | 4        |
        | STOP              |          |
      Alors ce programme tient en 12 instructions, donc 24 octets
      Quand l'ordinateur de référence v2 le fait tourner jusqu'au bout
      Alors le processeur v2 s'est arrêté sans rien afficher, après 227 instructions et 681 tics
      # 5 rangées de 4 murs : au bord est, il n'y a rien à casser
      Et le labyrinthe du processeur v2 a 20 murs cassés
      Et les 25 cases du labyrinthe du processeur v2 portent toutes la marque 1

  Règle: Chaque défi du livre a un montage que le juge accepte, et il donne une boîte (moteur, sans navigateur)

    Plan du scénario: Le juge accepte le montage de référence du défi « <niveau> »
      Étant donné le niveau « <niveau> »
      Quand je pose le montage de référence de ce niveau
      Et je demande au juge de vérifier
      Alors le juge accepte le montage
      Et le juge dit « <verdict> »
      Et ce niveau donne la boîte « <boite> »

      Exemples:
        | niveau                               | boite        | verdict                                                       |
        | Le compteur de programme de 8 fils   | CP-8         | Ton chronogramme suit exactement celui qu'on attendait !      |
        | Le calculateur d'adresse             | ADRESSE      | Les 3 000 cas essayés (dont les plus piégeux) sont justes !   |
        | L'accumulateur qui garde la retenue  | ACU-2        | Ton chronogramme suit exactement celui qu'on attendait !      |
        | Le pointeur de pile                  | PILE         | Ton chronogramme suit exactement celui qu'on attendait !      |
        | Le grand bus : huit places           | BUS-8        | Les 3 000 cas essayés (dont les plus piégeux) sont justes !   |
        | Le décodeur v2 : 26 instructions     | DÉCODEUR-2   | Toutes les lignes de la table sont justes !                   |
        | L'unité de contrôle v2               | UC-2         | Les 3 000 cas essayés (dont les plus piégeux) sont justes !   |
        | Le processeur labyrinthe v2          | PROCESSEUR-2 | Les 7 programmes d'essai tournent exactement comme sur l'ordinateur de référence : mêmes affichages, même arrêt, même mémoire, même labyrinthe ! |

    Scénario: Le compteur de programme de 8 fils repart de 0 avec R, avance, saute jusqu'à la case 200, puis avance encore
      Étant donné le montage de référence du niveau « Le compteur de programme de 8 fils »
      Quand au tic les entrées valent N = 0, A = 0, S = 0, R = 1
      Alors la lampe CP vaut 0
      Quand au tic les entrées valent N = 0, A = 1, S = 0, R = 0
      Alors la lampe CP vaut 1
      Quand au tic les entrées valent N = 200, A = 0, S = 1, R = 0
      Alors la lampe CP vaut 200
      Quand au tic les entrées valent N = 200, A = 1, S = 0, R = 0
      Alors la lampe CP vaut 201

    Plan du scénario: Le calculateur d'adresse choisit <qui>
      Étant donné le montage de référence du niveau « Le calculateur d'adresse »
      Quand les entrées valent CP = 7, RA = 210, X = 3, HAUT = 250, LIBRE = 249, AF = <AF>, AX = <AX>, AP = <AP>, AH = <AH>
      Alors la lampe AD vaut <AD>

      Exemples:
        | qui                           | AF | AX | AP | AH | AD  |
        | CP, pour chercher             | 1  | 0  | 0  | 0  | 7   |
        | RA, l'adresse de l'instruction | 0  | 0  | 0  | 0  | 210 |
        | RA + X                        | 0  | 1  | 0  | 0  | 213 |
        | le HAUT de la pile            | 0  | 0  | 1  | 1  | 250 |
        | la case LIBRE de la pile      | 0  | 0  | 1  | 0  | 249 |

    Scénario: L'accumulateur v2 garde la retenue : 200 + 100 dépasse 255
      Étant donné le montage de référence du niveau « L'accumulateur qui garde la retenue »
      Quand au tic les entrées valent N = 200, OP = 0, P = 1, E = 1
      Alors la lampe ACC vaut 200
      Quand au tic les entrées valent N = 100, OP = 0, P = 0, E = 1
      Alors les lampes valent ACC = 44, Rs = 1

    Scénario: Le pointeur de pile : R le vide, M monte, et LIBRE vaut toujours HAUT − 1
      Étant donné le montage de référence du niveau « Le pointeur de pile »
      Quand au tic les entrées valent M = 0, D = 0, R = 1
      Alors les lampes valent HAUT = 0, LIBRE = 255
      Quand au tic les entrées valent M = 1, D = 0, R = 0
      Alors les lampes valent HAUT = 1, LIBRE = 0

    Plan du scénario: Le décodeur v2 allume la lampe <lampe> pour le code <code>
      Étant donné le montage de référence du niveau « Le décodeur v2 : 26 instructions »
      Quand les entrées valent CODE = <code>
      Alors la lampe <lampe> vaut 1

      Exemples:
        | code | lampe  |
        | 0    | STOP   |
        | 16   | HASARD |
        | 23   | CASSER |

  @navigateur
  Règle: Dans le livre, je découvre chaque ajout en le touchant

    Scénario: Le tableau des 26 instructions
      Étant donné le livre « Le processeur labyrinthe v2 » ouvert à la page « Un processeur trop petit »
      Alors le tableau des instructions du processeur v2 a 26 lignes, de « STOP » à « LIRE MARQUE »
      Et je lis « Familles : 📜 les 8 d'avant 🔢 des nombres et la retenue ✖️ le registre X 🎲 le dé 📚 la pile 🧭 le labyrinthe » dans l'appli

    Scénario: « Montre-moi » lit les deux premières instructions d'un programme de deux octets
      Étant donné le livre « Le processeur labyrinthe v2 » ouvert à la page « Une instruction, deux octets »
      Alors la ligne des cases « 0, 1 » du programme de deux octets se lit « CHARGER LE NOMBRE 200 » et elle est sans couleur
      Et la ligne des cases « 2, 3 » du programme de deux octets se lit « AJOUTER LE NOMBRE 100 » et elle est sans couleur
      Quand je touche le bouton « Montre-moi »
      Alors la ligne des cases « 0, 1 » du programme de deux octets se lit « CHARGER LE NOMBRE 200 » et elle est allumée en vert
      Et la bulle du livre dit « Cases 0 et 1 : 8 et 200 = CHARGER LE NOMBRE 200 : ACC prend 200. Cases 2 et 3 : 9 et 100 = AJOUTER LE NOMBRE 100 : 300 dépasse 255, ACC vaut 44 et la retenue s'allume. »
      Et je lis « 📖 Le premier octet dit QUOI faire, le deuxième dit AVEC QUOI. » dans la page de gauche

    Scénario: La case 210 + X : croire que X = 3 désigne la 3e case
      Étant donné le livre « Le processeur labyrinthe v2 » ouvert à la page « La case a + X »
      Alors mon hypothèse demande « X vaut 3. Le processeur fait CHARGER 210 +X. Quel nombre arrive dans ACC ? (regarde les cases dans l'appli) »
      Et mon hypothèse rappelle « Les cases 210 à 214 contiennent 10, 20, 30, 40, 50. »
      Quand j'écris « 30 » comme hypothèse
      Et je choisis la raison « X = 3, donc la 3e case »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 30. Le résultat : 40. »
      Et la comparaison de mon hypothèse dit « 210 + 3 = 213, et la case 213 contient 40. »
      Et la règle rappelée sous la comparaison dit « On compte à partir de X = 0 : la case 210 + 0 est la première. X = 3, c'est la 4e case. »
      Et la case visée sur la bande est la case 213, qui contient 40
      Et je lis « CHARGER 210 +X avec X = 3 : l'adresse est 210 + 3 = 213, donc ACC prend 40. La même instruction, une autre case ! » dans l'appli

    Scénario: Après mon hypothèse, je change X et la même instruction lit une autre case
      Étant donné le livre « Le processeur labyrinthe v2 » ouvert à la page « La case a + X »
      Quand j'écris « 40 » comme hypothèse
      Et je choisis la raison « Je calcule l'adresse (210 + 3), puis je lis cette case »
      Et je verrouille mon hypothèse
      Et je touche le bouton « 1 » de X, sur la bande des cases 210 à 214
      Alors la case visée sur la bande est la case 211, qui contient 20
      Et je lis « CHARGER 210 +X avec X = 1 : l'adresse est 210 + 1 = 211, donc ACC prend 20. » dans l'appli

    Scénario: Le dé électronique : « Montre-moi » le lance six fois entre 0 et 5
      Étant donné le livre « Le processeur labyrinthe v2 » ouvert à la page « Un dé électronique »
      Alors le dé n'a encore noté aucun tirage
      Quand je touche le bouton « Montre-moi »
      Alors le dé a noté 6 tirages, tous entre 0 et 5
      Et la bulle du livre dit « N = 5 : six tirages, chacun entre 0 et 5, comme un vrai dé à six faces (numérotées de 0 à 5). »
      Et je lis « 🎲 À chaque tic avec T allumé, un nouveau nombre. Sans T, le dé ne bouge pas. » dans la page de gauche

    Scénario: La pile d'assiettes : croire que le premier posé revient en premier
      Étant donné le livre « Le processeur labyrinthe v2 » ouvert à la page « Une pile d'assiettes »
      Alors l'appli attend mon hypothèse : elle ne se laisse pas toucher
      Et mon hypothèse demande « On EMPILE 1, puis 2, puis 3. Puis on DÉPILE une fois. Quel nombre revient dans ACC ? »
      Quand je choisis la carte « 1, le premier posé » de mon hypothèse
      Et je choisis la raison « Premier arrivé, premier servi »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 1, le premier posé. Ce qui revient : 3, le dernier posé. »
      Et la règle rappelée sous la comparaison dit « Ça, c'est une file d'attente (comme à la boulangerie). Une pile, c'est l'inverse : le dernier posé repart en premier. »
      Et l'appli n'attend plus mon hypothèse : elle se laisse toucher
      Et je lis « DÉPILER : ACC prend 3, le HAUT remonte. » dans l'appli
      Et la pile d'assiettes montre, de bas en haut : case 255 : 1 ; case 254 : 2
      Et je lis « 📚 Dernier posé, premier repris : 3, 2, 1. » dans la page de gauche

    Scénario: Je vide la pile, puis je dépile encore : rien à enlever
      Étant donné le livre « Le processeur labyrinthe v2 » ouvert à la page « Une pile d'assiettes »
      Quand je choisis la carte « 3, le dernier posé » de mon hypothèse
      Et je verrouille mon hypothèse
      Et je touche 2 fois le bouton « ⬆️ DÉPILER »
      Alors la pile d'assiettes est vide
      Et je lis « DÉPILER : ACC prend 1, le HAUT remonte. » dans l'appli
      Et je lis « HAUT = 0 (0 : pile vide) · LIBRE = 255 · 0 nombre sur la pile » dans l'appli
      Quand je touche le bouton « ⬆️ DÉPILER »
      Alors je lis « La pile est vide : rien à enlever ! (le processeur, lui, lirait quand même la case 0…) » dans l'appli
      Quand je touche le bouton « ⬇️ EMPILER ACC »
      Alors la pile d'assiettes montre, de bas en haut : case 255 : 1
      Et je lis « EMPILER : 1 va dans la case LIBRE 255, qui devient le HAUT. » dans l'appli

    Scénario: Le labyrinthe qu'on casse : « Montre-moi » casse le mur à l'est de C3
      Étant donné le livre « Le processeur labyrinthe v2 » ouvert à la page « Un labyrinthe qu'on peut casser »
      Alors le labyrinthe dessiné du processeur v2 a 0 mur cassé
      Quand je touche le bouton « Montre-moi »
      Alors le labyrinthe dessiné du processeur v2 a 1 mur cassé
      Et la bulle du livre dit « C3 → est : le mur est cassé (MUR ? répondait 1, maintenant 0). Puis Q = 0 (VOISIN) vers le nord : la case 7 »
      Et je lis « C = 12, A = 0, Q = 0 → S = 7 : la voisine de C3 vers nord : la case 7 (C2). » dans l'appli
      Et je lis « 🔨 Les ordres CA et MQ comptent au tic (l'horloge qui monte) ; la réponse S, elle, est là tout de suite. » dans la page de gauche

    Scénario: L'exemple de la page « Une instruction, deux octets » dit que le code 1 charge une case, pas un nombre
      Étant donné le livre « Le processeur labyrinthe v2 » ouvert à la page « Une instruction, deux octets »
      Alors je lis « code 1, adresse 200 = CHARGER 200 : ACC prend ce qu'il y a dans la case 200. » dans la page de gauche

    Scénario: La bulle de « Montre-moi » appelle la case 7 « C2 », comme l'appli
      Étant donné le livre « Le processeur labyrinthe v2 » ouvert à la page « Un labyrinthe qu'on peut casser »
      Quand je touche le bouton « Montre-moi »
      Alors la bulle du livre dit « vers le nord : la case 7, C2. »

    Scénario: La pile au travail : 3, 2, 1, puis deux fois 7
      Étant donné le livre « Le processeur labyrinthe v2 » ouvert à la page « La pile au travail »
      Quand je choisis la vitesse « 🚀 à fond »
      Et je touche le bouton « ⏯ Jouer »
      Alors le processeur v2 de la page finit par s'arrêter, et l'écran a affiché 3, 2, 1, 7, 7
      Et je lis « ⏹️ 3, 2, 1, 7, 7 : la pile rend les nombres à l'envers, et RETOUR revient chaque fois juste après son APPELER. » dans la page de gauche

    Scénario: Le programme des couloirs casse 20 murs sous mes yeux
      Étant donné le livre « Le processeur labyrinthe v2 » ouvert à la page « Pour chaque case : casser le mur de l'est »
      Quand je touche le bouton « Montre-moi »
      Alors le processeur v2 de la page finit par s'arrêter, sans rien afficher
      Et le labyrinthe dessiné du processeur v2 a 20 murs cassés
      Et je lis « 🔨 5 couloirs : 20 murs cassés (au bord est, il n'y a rien à casser). Les cases ne sont pas toutes reliées : ce n'est pas un labyrinthe parfait. » dans la page de gauche

    Scénario: La vitesse : je parie avant de mesurer
      Étant donné une bibliothèque du labo toute neuve
      Et le livre « Le processeur labyrinthe v2 » ouvert à la page « Combien de temps ? »
      Alors l'appli attend mon hypothèse : elle ne se laisse pas toucher
      Et mon hypothèse demande « Ton ordinateur (la tablette ou le PC) simule ton processeur v2 porte après porte. Combien d'instructions par seconde ? »
      Quand j'écris « 1000000000 » comme hypothèse
      Et je choisis la raison « Un ordinateur va vite : des milliards »
      Et je verrouille mon hypothèse
      Alors la mesure de vitesse annonce un nombre d'instructions par seconde, plus petit qu'un milliard
      Et je lis « Le processeur v2 de l'usine 🔒, simulé porte après porte » dans l'appli
      Et la règle rappelée sous la comparaison dit « Pour un vrai processeur, oui. Mais ici, chaque instruction coûte des milliers de petits calculs à l'ordinateur qui simule. »
      Et je lis « C'est des milliers de fois plus lent qu'un vrai processeur… mais assez pour fabriquer un labyrinthe 5 × 5 en moins d'une seconde ! » dans la page de gauche

    Scénario: La dernière page compte le programme des couloirs
      Étant donné le livre « Le processeur labyrinthe v2 » ouvert à la page « Fabriquer des labyrinthes »
      Alors je lis « Le programme des couloirs : 12 instructions (24 octets), 227 instructions exécutées, 681 tics. » dans l'appli

  @navigateur
  Règle: Dans le livre, les défis passent par mon hypothèse, puis par le juge

    Scénario: Le compteur de programme de 8 fils devient la boîte CP-8
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le compteur de programme de 8 fils » sont réussis avec les montages de référence
      Et le livre « Le processeur labyrinthe v2 » ouvert à la page « Défi : le compteur de programme de 8 fils »
      Quand le montage de référence du niveau « Le compteur de programme de 8 fils » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Et j'écris « 39 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Ton chronogramme suit exactement celui qu'on attendait ! »
      Et la boîte « CP-8 » est rangée dans la bibliothèque du labo, et elle s'ouvre
      Et je lis « 🎉🎁 Ta boîte CP-8 est prête. » dans la page de gauche

    Scénario: Un décodeur v2 vide : le juge dit la première lampe qui manque
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le décodeur v2 : 26 instructions » sont réussis avec les montages de référence
      Et le livre « Le processeur labyrinthe v2 » ouvert à la page « Défi : le décodeur v2 »
      Quand je touche le bouton « ✅ Vérifier »
      Alors mon hypothèse demande « Avant le juge : sur les 256 lignes de la table de vérité, combien ton montage va-t-il en réussir ? »
      Quand j'écris « 256 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🤔 Avec CODE = 0, STOP vaut 0 mais devrait valoir 1. »
      Et le niveau « Le décodeur v2 : 26 instructions » n'est pas coché comme réussi

    Scénario: Le processeur labyrinthe v2 : je parie « tout va passer », et le juge fait tourner 7 programmes
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le processeur labyrinthe v2 » sont réussis avec les montages de référence
      Et le livre « Le processeur labyrinthe v2 » ouvert à la page « Défi : le processeur labyrinthe v2 »
      Quand le montage de référence du niveau « Le processeur labyrinthe v2 » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Alors mon hypothèse demande « Avant le juge : ton processeur va-t-il faire tourner les 7 programmes d'essai exactement comme l'ordinateur de référence ? »
      Quand je choisis la carte « Tout va passer » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Les 7 programmes d'essai tournent exactement comme sur l'ordinateur de référence : mêmes affichages, même arrêt, même mémoire, même labyrinthe ! »
      Et la boîte « PROCESSEUR-2 » est rangée dans la bibliothèque du labo, et elle s'ouvre
      Et je lis « 🎉🎁 Ta boîte PROCESSEUR-2 est prête : un processeur de 256 cases, avec pile et périphériques, construit de tes mains ! » dans la page de gauche
