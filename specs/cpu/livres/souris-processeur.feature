# language: fr
# Livre « Le processeur labyrinthe » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/souris-processeur.js (le périphérique à essayer, tic par tic, bonk),
#        logique/souris.js (le périphérique), logique/vue-labyrinthe.js (son dessin), logique/niveaux.js
#        (decodeur-souris, uc-souris, processeur-souris), logique/emulateur.js (PROGRAMMES_SOURIS).
# (Les capteurs, le bonk et les défis programmés de la souris : specs/cpu/06-processeur-labyrinthe.feature.)

Fonctionnalité: Le processeur labyrinthe : brancher une souris sur mon processeur
  Le labyrinthe 5 × 5 est un périphérique d'usine : on l'achète tout fait et on le branche. Quatre codes libres
  du processeur (8 à 11) deviennent AVANCER, TOURNER À GAUCHE, TOURNER À DROITE et REGARDER.

  Règle: Les boîtes de l'étage de la souris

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
      Étant donné le livre « robots/souris-processeur » ouvert à la page « Un labyrinthe à brancher »
      Alors l'appli du livre dit « Q = 0 : « un mur devant ? » → S = 0 (non, un passage). »
      Et l'appli du livre dit « 👣 0 pas »
      Quand je bascule l'interrupteur « AV » du plan
      Alors l'appli du livre dit « 👣 0 pas »
      Quand je touche le bouton « ⏭️ Un tic »
      Alors l'appli du livre dit « 👣 1 pas »
      Et l'appli du livre dit « en B1, regarde vers l'est → »
      Et le texte du livre dit « ⏱️ Les ordres ne comptent qu'au moment où l'horloge MONTE (le tic) »
      Quand je touche le bouton « ⏭️ Un tic »
      Alors l'appli du livre dit « 👣 1 pas »

    Scénario: Le « Montre-moi » fait deux pas vers l'est
      Étant donné le livre « robots/souris-processeur » ouvert à la page « Un labyrinthe à brancher »
      Quand je touche le bouton « Montre-moi »
      Alors le livre me dit « Q = 0 (devant) : S vaut 0, un passage. Deux tics avec AV allumé : la souris a fait deux pas vers l'est. »
      Et l'appli du livre dit « 👣 2 pas »
      Et l'appli du livre dit « en C1, regarde vers l'est → »

    Scénario: Le tableau des instructions de la souris
      Étant donné le livre « robots/souris-processeur » ouvert à la page « Quatre codes libres prennent du service »
      Alors l'appli du livre dit « 1000 0000 AVANCER »
      Et l'appli du livre dit « 1011 0011 REGARDER 3 »

  @navigateur
  Règle: Dans le livre, le processeur labyrinthe tic par tic

    Scénario: La souris au bout du couloir
      Étant donné le livre « robots/souris-processeur » ouvert à la page « La souris au bout du couloir »
      Quand je choisis la vitesse « 🚀 à fond »
      Et je touche le bouton « ⏯ Jouer »
      Alors le processeur finit par s'arrêter
      Et l'appli du livre dit « 🧀 sur le fromage ! »
      Et l'appli du livre dit « 💥 0 bonk »
      Et le texte du livre dit « 🧀 Le fromage ! Le dernier AFFICHER montre 0 : « j'y suis ». »

    Scénario: Bonk : trois AVANCER ne font pas trois cases
      Étant donné le livre « robots/souris-processeur » ouvert à la page « Bonk ! »
      Alors l'appli du livre est floutée et ne se laisse pas toucher
      Quand j'écris « 3 » comme hypothèse
      Et je choisis la raison « Trois AVANCER, trois cases »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 3 cases. Le résultat : 2 cases. Il y a 1 case d'écart : le résultat est plus petit que ce que tu pensais. 2 pas et 1 bosse : le processeur ne « voit » rien tout seul, c'est au programme de regarder avant d'avancer. »
      Et la règle rappelée sous la comparaison dit « Le processeur obéit, mais le périphérique ne traverse pas les murs : le premier AVANCER fait juste « bonk ». »
      # Le 2e ordre (AVANCER) se cogne à son 3e tic : 6 tics en tout, un par un.
      # (À la vitesse « 🚀 à fond », cette phrase n'apparaît pas : voir CONSTATS.md.)
      Quand je touche 6 fois le bouton « ⏭️ Un tic »
      Alors l'appli du livre dit « 💥 1 bonk »
      Et le texte du livre dit « 💥 Bonk ! Lis la phrase jaune pendant T2 »
      Quand je choisis la vitesse « 🚀 à fond »
      Et je touche le bouton « ⏯ Jouer »
      Alors le processeur finit par s'arrêter
      Et l'appli du livre dit « 👣 2 pas »
      Et l'appli du livre dit « 💥 1 bonk »

  @navigateur
  Règle: Dans le livre, les défis

    Scénario: Le décodeur de la souris devient la boîte DÉCODEUR-SOURIS
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le décodeur de la souris » sont réussis avec les montages de référence
      Et le livre « robots/souris-processeur » ouvert à la page « Défi : le décodeur de la souris »
      Quand le montage de référence du niveau « Le décodeur de la souris » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Et j'écris « 16 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Toutes les lignes de la table sont justes ! »
      Et la boîte « DÉCODEUR-SOURIS » est rangée dans la bibliothèque du labo, et elle s'ouvre
      Et le texte du livre dit « 🎉🎁 Ta boîte DÉCODEUR-SOURIS est prête. »

    Scénario: Le processeur labyrinthe : je parie « tout va passer », et le juge fait tourner 9 programmes
      Étant donné une bibliothèque du labo où les niveaux d'avant « Le processeur labyrinthe » sont réussis avec les montages de référence
      Et le livre « robots/souris-processeur » ouvert à la page « Défi : le processeur labyrinthe »
      Quand le montage de référence du niveau « Le processeur labyrinthe » est chargé sur le plan du défi
      Et je touche le bouton « ✅ Vérifier »
      Alors mon hypothèse me demande « Avant le juge : ton processeur va-t-il faire tourner les 9 programmes d'essai exactement comme l'ordinateur de référence ? »
      Quand je choisis la carte « Tout va passer » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors le juge du défi dit « 🎉 Les 9 programmes d'essai tournent exactement comme sur l'ordinateur de référence : mêmes affichages, même arrêt, même mémoire ! »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : Tout va passer. C'est bien ce qui se passe ! Tous les essais passent. »
      Et la boîte « PROCESSEUR-SOURIS » est rangée dans la bibliothèque du labo, et elle s'ouvre
