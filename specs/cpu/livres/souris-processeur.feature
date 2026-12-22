# language: fr
# Livre « Le processeur labyrinthe » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/souris-processeur.js (le périphérique à essayer, tic par tic, bonk),
#        logique/souris.js (le périphérique), logique/vue-labyrinthe.js (son dessin), logique/niveaux.js
#        (decodeur-souris, uc-souris, processeur-souris), logique/emulateur.js (PROGRAMMES_SOURIS).
# (Les capteurs, le bonk et les défis programmés de la souris : specs/cpu/06-processeur-labyrinthe.feature.)

Fonctionnalité: Le processeur labyrinthe : brancher une souris sur mon processeur
  Le labyrinthe 5 × 5 est un périphérique d'usine : on l'achète tout fait et on le branche. Quatre codes libres
  du processeur (8 à 11) deviennent AVANCER, TOURNER À GAUCHE, TOURNER À DROITE et REGARDER.

  Règle: Les boîtes de l'étage de la souris (moteur, sans navigateur)

    Scénario: Le décodeur de la souris allume une ligne pour chacun des codes 8 à 11, et aucune pour les autres
      Étant donné le montage de référence du niveau « Le décodeur de la souris »
      Quand les entrées valent CODE = 8
      Alors les lampes valent AVANCER = 1, GAUCHE = 0, DROITE = 0, REGARDER = 0
      Quand les entrées valent CODE = 11
      Alors les lampes valent AVANCER = 0, GAUCHE = 0, DROITE = 0, REGARDER = 1
      Quand les entrées valent CODE = 3
      Alors les lampes valent AVANCER = 0, GAUCHE = 0, DROITE = 0, REGARDER = 0

    Scénario: L'unité de contrôle de la souris : AVANCER allume MAV, REGARDER fait parler le labyrinthe vers ACC
      Étant donné le montage de référence du niveau « L'unité de contrôle de la souris »
      Quand les entrées valent CODE = 8, Z = 0, T0 = 0, T2 = 1
      Alors les lampes valent MAV = 1, MTG = 0, MTD = 0, PL = 0, EA = 0
      Quand les entrées valent CODE = 11, Z = 0, T0 = 0, T2 = 1
      Alors les lampes valent MAV = 0, PL = 1, EA = 1, P = 1

    Plan du scénario: Le juge accepte le montage de référence de chaque défi du livre
      Étant donné le niveau « <niveau> »
      Quand je pose le montage de référence de ce niveau
      Et je demande au juge de vérifier
      Alors le juge accepte le montage
      Et le juge dit « <phrase> »
      Et ce niveau donne la boîte « <boîte> »

      Exemples:
        | niveau                           | boîte             | phrase                                                                    |
        | Le décodeur de la souris         | DÉCODEUR-SOURIS   | Toutes les lignes de la table sont justes !                               |
        | L'unité de contrôle de la souris | UC-SOURIS         | Toutes les lignes de la table sont justes !                               |
        | Le processeur labyrinthe         | PROCESSEUR-SOURIS | Les 9 programmes d'essai tournent exactement comme sur l'ordinateur de référence |

  @navigateur
  Règle: Dans le livre, le périphérique tout seul

    Scénario: Les ordres ne comptent qu'au moment où l'horloge monte
      Étant donné le livre « Le processeur labyrinthe » ouvert à la page « Un labyrinthe à brancher »
      Alors je lis « Q = 0 : « un mur devant ? » → S = 0 (non, un passage). » dans l'appli
      Et je lis « 👣 0 pas » dans l'appli
      Quand je bascule l'interrupteur « AV » du plan
      Alors je lis « 👣 0 pas » dans l'appli
      Quand je touche le bouton « ⏭️ Un tic »
      Alors je lis « 👣 1 pas » dans l'appli
      Et je lis « en B1, regarde vers l'est → » dans l'appli
      Et je lis « ⏱️ Les ordres ne comptent qu'au moment où l'horloge MONTE (le tic) » dans la page de gauche
      Quand je touche le bouton « ⏭️ Un tic »
      Alors je lis « 👣 1 pas » dans l'appli

    Scénario: Le « Montre-moi » fait deux pas vers l'est
      Étant donné le livre « Le processeur labyrinthe » ouvert à la page « Un labyrinthe à brancher »
      Quand je touche le bouton « Montre-moi »
      Alors la bulle du livre dit « Q = 0 (devant) : S vaut 0, un passage. Deux tics avec AV allumé : la souris a fait deux pas vers l'est. »
      Et je lis « 👣 2 pas » dans l'appli
      Et je lis « en C1, regarde vers l'est → » dans l'appli

    Scénario: Le tableau des instructions de la souris
      Étant donné le livre « Le processeur labyrinthe » ouvert à la page « Quatre codes libres prennent du service »
      Alors je lis « 1000 0000 AVANCER » dans l'appli
      Et je lis « 1011 0011 REGARDER 3 » dans l'appli

  @navigateur
  Règle: Dans le livre, le processeur labyrinthe tic par tic

    Scénario: La souris au bout du couloir
      Étant donné le livre « Le processeur labyrinthe » ouvert à la page « La souris au bout du couloir »
      Quand je choisis la vitesse « 🚀 à fond »
      Et je touche le bouton « ⏯ Jouer »
      Alors le processeur finit par s'arrêter
      Et je lis « 🧀 sur le fromage ! » dans l'appli
      Et je lis « 💥 0 bonk » dans l'appli
      Et je lis « 🧀 Le fromage ! Le dernier AFFICHER montre 0 : « j'y suis ». » dans la page de gauche

    Scénario: Bonk : trois AVANCER ne font pas trois cases
      Étant donné le livre « Le processeur labyrinthe » ouvert à la page « Bonk ! »
      Alors l'appli attend mon hypothèse : elle ne se laisse pas toucher
      Quand j'écris « 3 » comme hypothèse
      Et je choisis la raison « Trois AVANCER, trois cases »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 3 cases. Le résultat : 2 cases. Il y a 1 case d'écart : le résultat est plus petit que ce que tu pensais. 2 pas et 1 bosse : le processeur ne « voit » rien tout seul, c'est au programme de regarder avant d'avancer. »
      Et la règle rappelée sous la comparaison dit « Le processeur obéit, mais le périphérique ne traverse pas les murs : le premier AVANCER fait juste « bonk ». »
      # Le 2e ordre (AVANCER) se cogne à son 3e tic : 6 tics en tout, un par un.
      Quand je touche 6 fois le bouton « ⏭️ Un tic »
      Alors je lis « 💥 1 bonk » dans l'appli
      Et je lis « 💥 Bonk ! Lis la phrase jaune pendant T2 » dans la page de gauche
      Quand je choisis la vitesse « 🚀 à fond »
      Et je touche le bouton « ⏯ Jouer »
      Alors le processeur finit par s'arrêter
      Et je lis « 👣 2 pas » dans l'appli
      Et je lis « 💥 1 bonk » dans l'appli

    Scénario: Bonk : à pleine vitesse aussi, le livre dit de lire la phrase jaune
      Étant donné le livre « Le processeur labyrinthe » ouvert à la page « Bonk ! »
      Quand j'écris « 2 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je choisis la vitesse « 🚀 à fond »
      Et je touche le bouton « ⏯ Jouer »
      Alors le processeur finit par s'arrêter
      Et je lis « 💥 1 bonk » dans l'appli
      Et je lis « 💥 Bonk ! Lis la phrase jaune pendant T2 » dans la page de gauche

  @navigateur
  Règle: Dans le livre, les défis

    Scénario: Le décodeur de la souris devient la boîte DÉCODEUR-SOURIS
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le décodeur de la souris » sont réussis avec les montages de référence
      Et le livre « Le processeur labyrinthe » ouvert à la page « Défi : le décodeur de la souris »
      Quand le montage de référence du niveau « Le décodeur de la souris » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Et j'écris « 16 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Toutes les lignes de la table sont justes ! »
      Et la boîte « DÉCODEUR-SOURIS » est rangée dans la bibliothèque du labo, et elle s'ouvre
      Et je lis « 🎉🎁 Ta boîte DÉCODEUR-SOURIS est prête. » dans la page de gauche

    Scénario: Le processeur labyrinthe : je parie « tout va passer », et le juge fait tourner 9 programmes
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le processeur labyrinthe » sont réussis avec les montages de référence
      Et le livre « Le processeur labyrinthe » ouvert à la page « Défi : le processeur labyrinthe »
      Quand le montage de référence du niveau « Le processeur labyrinthe » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Alors mon hypothèse demande « Avant le juge : ton processeur va-t-il faire tourner les 9 programmes d'essai exactement comme l'ordinateur de référence ? »
      Quand je choisis la carte « Tout va passer » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Les 9 programmes d'essai tournent exactement comme sur l'ordinateur de référence : mêmes affichages, même arrêt, même mémoire ! »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : Tout va passer. C'est bien ce qui se passe ! Tous les essais passent. »
      Et la boîte « PROCESSEUR-SOURIS » est rangée dans la bibliothèque du labo, et elle s'ouvre
