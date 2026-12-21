# language: fr
# Livre « Le chef d'orchestre » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/unite-controle.js (les trois temps, la table de commande), logique/emulateur.js
#        (ucAttendu, SIGNAUX), logique/niveaux.js (sequenceur, decodeur-instr, uc), logique/vue-cpu.js (phraseTemps).

Fonctionnalité: Le séquenceur et l'unité de contrôle, le chef d'orchestre
  Chaque instruction se joue en trois temps : chercher, décoder, exécuter. À chaque temps, l'unité de contrôle
  allume des fils de commande : qui parle sur le bus (PR, PA), qui écoute (EI, EA, ER, EE), qui avance ou saute.

  Règle: Les boîtes du chef (moteur, sans navigateur)

    Scénario: Le séquenceur compte un, deux, trois, puis recommence, et STOP allume ARRÊT
      Étant donné le montage de référence du niveau « Le séquenceur : un, deux, trois »
      Quand au tic les entrées valent R = 1, STOP = 0
      Alors les lampes valent T0 = 1, T1 = 0, T2 = 0, ARRÊT = 0
      Quand au tic les entrées valent R = 0, STOP = 0
      Alors les lampes valent T0 = 0, T1 = 1, T2 = 0
      Quand au tic les entrées valent R = 0, STOP = 0
      Alors les lampes valent T0 = 0, T1 = 0, T2 = 1
      Quand au tic les entrées valent R = 0, STOP = 0
      Alors les lampes valent T0 = 1, T1 = 0, T2 = 0
      Quand au tic les entrées valent R = 0, STOP = 1
      Alors les lampes valent ARRÊT = 1

    Scénario: Le décodeur d'instructions allume une ligne par code, et aucune pour un code libre
      Étant donné le montage de référence du niveau « Le décodeur d'instructions »
      Quand les entrées valent CODE = 7
      Alors les lampes valent AFF = 1, STOP = 0, CHARGER = 0
      Quand les entrées valent CODE = 12
      Alors les lampes valent STOP = 0, CHARGER = 0, RANGER = 0, ADD = 0, SOUS = 0, SAUT = 0, SAUTZ = 0, AFF = 0

    Plan du scénario: L'unité de contrôle de référence allume les bons fils
      Étant donné le montage de référence du niveau « L'unité de contrôle »
      Quand les entrées valent CODE = <CODE>, Z = <Z>, T0 = <T0>, T2 = <T2>
      Alors les lampes valent PR = <PR>, PA = <PA>, EI = <EI>, AV = <AV>, SA = <SA>, EA = <EA>, ER = <ER>, EE = <EE>, STOP = <STOP>

      Exemples:
        | ce qui se joue                    | CODE | Z | T0 | T2 | PR | PA | EI | AV | SA | EA | ER | EE | STOP |
        | chercher (toutes les instructions) | 1    | 0 | 1  | 0  | 1  | 0  | 1  | 1  | 0  | 0  | 0  | 0  | 0    |
        | exécuter CHARGER                  | 1    | 0 | 0  | 1  | 1  | 0  | 0  | 0  | 0  | 1  | 0  | 0  | 0    |
        | exécuter RANGER                   | 2    | 0 | 0  | 1  | 0  | 1  | 0  | 0  | 0  | 0  | 1  | 0  | 0    |
        | exécuter SAUTER SI ZÉRO, ACC = 0  | 6    | 1 | 0  | 1  | 0  | 0  | 0  | 0  | 1  | 0  | 0  | 0  | 0    |
        | exécuter SAUTER SI ZÉRO, ACC ≠ 0  | 6    | 0 | 0  | 1  | 0  | 0  | 0  | 0  | 0  | 0  | 0  | 0  | 0    |
        | exécuter AFFICHER                 | 7    | 0 | 0  | 1  | 0  | 1  | 0  | 0  | 0  | 0  | 0  | 1  | 0    |
        | exécuter STOP                     | 0    | 0 | 0  | 1  | 0  | 0  | 0  | 0  | 0  | 0  | 0  | 0  | 1    |

    Plan du scénario: Le juge accepte le montage de référence de chaque défi du livre
      Étant donné le niveau « <niveau> »
      Quand je pose le montage de référence de ce niveau
      Et je demande au juge de vérifier
      Alors le juge accepte le montage
      Et le juge dit « <phrase> »
      Et ce niveau donne la boîte « <boîte> »

      Exemples:
        | niveau | boîte | phrase |
        | Le séquenceur : un, deux, trois | SÉQUENCEUR | Ton chronogramme suit exactement celui qu'on attendait ! |
        | Le décodeur d'instructions | DÉCODEUR-CODE | Toutes les lignes de la table sont justes ! |
        | L'unité de contrôle | UC | Toutes les lignes de la table sont justes ! |

  @navigateur
  Règle: Dans le livre, les trois temps

    Scénario: Trois tics font une instruction entière
      Étant donné le livre « Le chef d'orchestre » ouvert à la page « Chercher, décoder, exécuter »
      Alors je lis « T0 · chercher : CP vaut 0, donc la RAM montre la case 0 (0001 1101) et la dit sur le bus. Au tic, RI la range, et CP avance à 1. » dans l'appli
      Quand je touche le bouton « ⏭️ Un tic »
      Alors je lis « T1 · décoder : RI contient 0001 1101 = CHARGER 13. Le décodeur allume la ligne CHARGER ; l'adresse de la RAM vient maintenant de l'instruction : la case 13 (elle contient 3). » dans l'appli
      Quand je touche le bouton « ⏭️ Un tic »
      Alors je lis « T2 · exécuter CHARGER 13 : la RAM dit 3 sur le bus ; au tic, ACC le prend. » dans l'appli
      Quand je touche le bouton « ⏭️ Un tic »
      Alors je lis « 👉 CP = 1 · 📜 RI = CHARGER 13 · 🏺 ACC = 3 · 3 tics » dans l'appli
      Et je lis « ⏭️ Un tic = un temps. Trois tics = une instruction entière. » dans la page de gauche

    Scénario: Jusqu'au STOP, le compte à rebours affiche 3, 2, 1, 0
      Étant donné le livre « Le chef d'orchestre » ouvert à la page « Chercher, décoder, exécuter »
      Quand je touche 66 fois le bouton « ⏭️ Un tic »
      Alors je lis « 📺 Affichés : 3, 2, 1, 0 » dans l'appli
      Et je lis « ⏹️ Arrêté : le programme a rencontré STOP. » dans l'appli
      Et je lis « ⏹️ STOP : le programme a affiché 3, 2, 1, 0, puis s'est arrêté. » dans la page de gauche

  @navigateur
  Règle: Dans le livre, la table de commande : je propose toute la table, puis je la vérifie une seule fois

    Scénario: La bonne table, du premier coup
      Étant donné le livre « Le chef d'orchestre » ouvert à la page « Qui parle, qui écoute ? »
      Quand je coche ces cases dans la table de commande :
        | ligne                         | cases      |
        | T2 · STOP                     | STOP       |
        | T2 · CHARGER                  | PR, EA, P  |
        | T2 · RANGER                   | PA, ER     |
        | T2 · ADDITIONNER              | PR, EA     |
        | T2 · SOUSTRAIRE               | PR, EA, OP |
        | T2 · SAUTER                   | SA         |
        | T2 · SAUTER SI ZÉRO (Z = 1)   | SA         |
        | T2 · AFFICHER                 | PA, EE     |
      Et je touche le bouton « 🔒 Je vérifie ma table »
      Alors je lis « 🎉 Ta table de commande est juste du premier coup ! C'est exactement ce que fera ton unité de contrôle. » dans l'appli
      Et je lis « ✅ Cette table, c'est le plan de ton unité de contrôle : chaque colonne deviendra une porte ou deux. » dans la page de gauche

    Scénario: Une table où j'ai seulement coché CHARGER : les lignes qui clochent sont nommées, et la table est figée
      Étant donné le livre « Le chef d'orchestre » ouvert à la page « Qui parle, qui écoute ? »
      Quand je coche ces cases dans la table de commande :
        | ligne        | cases     |
        | T2 · CHARGER | PR, EA, P |
      Et je touche le bouton « 🔒 Je vérifie ma table »
      Alors je lis « 75 cases justes sur 87. 12 cases ne collent pas (en rouge), dans : T2 · STOP ; T2 · RANGER ; T2 · ADDITIONNER ; T2 · SOUSTRAIRE ; T2 · SAUTER ; T2 · SAUTER SI ZÉRO (Z = 1) ; T2 · AFFICHER. » dans l'appli
      Et je lis « Pour chacune, demande-toi : qui doit PARLER sur le bus ? qui doit ÉCOUTER ? » dans l'appli
      Et la table de commande montre 12 cases en rouge
      Et la table de commande ne se laisse plus cocher
      Quand je touche le bouton « 👀 Montre-moi la bonne table »
      Alors la table de commande montre 0 case en rouge
      Et la ligne « T2 · AFFICHER » de la table de commande a les cases cochées : PA, EE
      Quand je touche le bouton « ↺ Une nouvelle table »
      Alors la ligne « T2 · AFFICHER » de la table de commande n'a aucune case cochée

  @navigateur
  Règle: Dans le livre, les défis

    Scénario: Le décodeur d'instructions devient la boîte DÉCODEUR-CODE
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le décodeur d'instructions » sont réussis avec les montages de référence
      Et le livre « Le chef d'orchestre » ouvert à la page « Défi : le décodeur d'instructions »
      Quand le montage de référence du niveau « Le décodeur d'instructions » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Et j'écris « 16 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Toutes les lignes de la table sont justes ! »
      Et la boîte « DÉCODEUR-CODE » est rangée dans la bibliothèque du labo, et elle s'ouvre
      Et je lis « 🎁 Ta boîte DÉCODEUR-CODE est prête. » dans la page de gauche
