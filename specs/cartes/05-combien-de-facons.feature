# language: fr
# Livre « Combien de façons ? » (rayon Cartes) : ranger des cartes, la factorielle, 52 !.
# Code décrit : rayons/cartes/livres/combien-de-facons.js (cases, liste des ordres, machine à factorielles,
# repères REPERES, paires d'as, pari, simulation), rayons/cartes/widgets.js, rayons/cartes/jeu.js (factorielle).
@navigateur
Fonctionnalité: Combien de façons ? — ranger des cartes, jusqu'à 52 !
  Je compte de combien de façons on peut ranger des cartes en ligne. Le nombre grandit
  si vite qu'avec 52 cartes il dépasse le nombre d'atomes de la Terre.

  Règle: Je prédis le nombre de façons, puis la liste se dessine

    Scénario: Trois cartes : 6 façons, la liste complète arrive après ma prédiction
      Étant donné le livre de cartes « Combien de façons ? » ouvert à la page « Ranger trois cartes »
      Alors la liste des rangements est vide
      Quand j'écris « 5 » et je verrouille à la question « De combien de façons peut-on ranger 3 cartes en ligne ? »
      Alors la réponse à la question « De combien de façons peut-on ranger 3 cartes en ligne ? » dit « Le résultat : 6 façons. »
      Et la réponse à la question « De combien de façons peut-on ranger 3 cartes en ligne ? » dit « Tu étais proche : seulement 1 façon d'écart. »
      Et la réponse à la question « De combien de façons peut-on ranger 3 cartes en ligne ? » dit « Chaque carte peut être en premier (3 choix), puis il reste 2 choix, puis 1. »
      Et la liste des rangements montre 6 façons
      Et la consigne de la grille des cartes dit « 3 × 2 × 1 = 6 façons »
      Et la page de gauche dit « essaie d'en trouver une septième »

    Scénario: Le truc des cases : 3 choix, puis 2, puis 1
      Étant donné le livre de cartes « Combien de façons ? » ouvert à la page « Le truc des cases »
      Quand je touche « Montre-moi les cases »
      Alors les cases à remplir finissent par dire « 3 choix », « 2 choix » et « 1 choix »
      Et la consigne de la grille des cartes dit « 3 × 2 × 1 = 6 façons »

    Scénario: Une carte de plus : 24 façons, et pas « quelques-unes de plus »
      Étant donné le livre de cartes « Combien de façons ? » ouvert à la page « Une carte de plus »
      Quand j'écris « 8 » et je verrouille à la question « De combien de façons peut-on ranger 4 cartes en ligne ? » avec la raison « Une carte de plus, donc quelques façons de plus »
      Alors la réponse à la question « De combien de façons peut-on ranger 4 cartes en ligne ? » dit « Le résultat : 24 façons. »
      Et la réponse à la question « De combien de façons peut-on ranger 4 cartes en ligne ? » dit « chacune des 6 façons d'avant peut accueillir la nouvelle carte à 4 places. 6 × 4 = 24. »
      Et la liste des rangements montre 24 façons
      Et la consigne de la grille des cartes dit « 4 × 3 × 2 × 1 = 24 façons »

    Scénario: Les paires d'as : 6, car l'ordre ne compte pas
      Étant donné le livre de cartes « Combien de façons ? » ouvert à la page « Et pour une paire de cartes ? »
      Quand j'écris « 4 » et je verrouille à la question « Avec les 4 as, combien de paires différentes » avec la raison « 4 as, donc 4 paires »
      Alors la réponse à la question « Avec les 4 as, combien de paires différentes » dit « Le résultat : 6 paires. »
      Et la réponse à la question « Avec les 4 as, combien de paires différentes » dit « Chaque as peut aller avec les 3 autres : ça fait plus de paires que d'as. »
      Et la liste des rangements montre 6 façons

  Règle: La machine à factorielles compare n ! à des nombres de la nature

    Scénario: 6 ! puis 10 !
      Étant donné le livre de cartes « Combien de façons ? » ouvert à la page « Le point d'exclamation »
      Alors la machine à factorielles dit « 6 ! = 720 »
      Et la machine à factorielles dit « 1 × 2 × 3 × 4 × 5 × 6 »
      Quand je touche « Montre-moi 10 ! »
      Alors la machine à factorielles dit « 10 ! = 3 628 800 »
      Et la machine à factorielles dit « 1 × 2 × 3 × … × 9 × 10 »
      Et la machine à factorielles dit « ✔ plus que les jours d'une vie de 80 ans (environ 29 000) »
      Et la machine à factorielles dit « … pas encore les humains sur Terre (environ 8 milliards) »

    Scénario: Le curseur de la machine s'ouvre après mes trois prédictions
      Étant donné le livre de cartes « Combien de façons ? » ouvert à la page « La machine à factorielles »
      Alors le curseur de la machine à factorielles est bloqué
      Quand j'écris « 12 » et je verrouille à la question « dépasse-t-on les humains sur Terre »
      Alors la réponse à la question « dépasse-t-on les humains sur Terre » dit « Le résultat : 14 cartes. »
      Et la réponse à la question « dépasse-t-on les humains sur Terre » dit « Tu étais proche : seulement 2 cartes d'écart. »
      Et la machine à factorielles dit « 14 ! = 87 178 291 200 »
      Et la page de gauche dit « ✔ Dès 14 cartes : 14 ! = 87 178 291 200, plus de 87 milliards. »
      Et le curseur de la machine à factorielles est bloqué
      Quand j'écris « 21 » et je verrouille à la question « dépasse-t-on les grains de sable »
      Alors la réponse à la question « dépasse-t-on les grains de sable » dit « Pile la bonne valeur ! »
      Quand j'écris « 30 » et je verrouille à la question « dépasse-t-on les atomes de la Terre »
      Alors la réponse à la question « dépasse-t-on les atomes de la Terre » dit « Il y a 12 cartes d'écart : le résultat est plus grand que ce que tu pensais. »
      Et la machine à factorielles dit « 42 ! = un nombre de 52 chiffres »
      Et la machine à factorielles dit « ✔ plus que les atomes qui forment la Terre entière (environ 1 suivi de 50 zéros) »
      Et le curseur de la machine à factorielles est libre
      Quand je règle la machine à factorielles sur 13 cartes
      Alors la machine à factorielles dit « 13 ! = 6 227 020 800 »
      Et la machine à factorielles dit « … pas encore les humains sur Terre (environ 8 milliards) »

    Scénario: 52 ! a 68 chiffres
      Étant donné le livre de cartes « Combien de façons ? » ouvert à la page « 52 ! en entier »
      Alors la machine à factorielles dit « 20 ! = 2 432 902 008 176 640 000 »
      Et le curseur de la machine à factorielles est bloqué
      Quand j'écris « 38 » et je verrouille à la question « Combien de chiffres a le nombre 52 ! ? » avec la raison « 52, c'est un peu plus de 2 × 20, donc environ 2 × 19 chiffres »
      Alors la réponse à la question « Combien de chiffres a le nombre 52 ! ? » dit « Le résultat : 68 chiffres. »
      Et la réponse à la question « Combien de chiffres a le nombre 52 ! ? » dit « 52 ! ≈ 8 suivi de 67 zéros : 68 chiffres. »
      Et la réponse à la question « Combien de chiffres a le nombre 52 ! ? » dit « Doubler le nombre de cartes fait bien plus que doubler les chiffres »
      Et la machine à factorielles dit « 52 ! = un nombre de 68 chiffres »
      Et la machine à factorielles dit « 80 658 175 170 943 878 571 660 636 856 403 766 975 289 505 440 883 277 824 000 000 000 000 »
      Et le curseur de la machine à factorielles est libre

  Règle: Mon mélange est presque sûrement unique

    Scénario: Le pari sur le mélange
      Étant donné le livre de cartes « Combien de façons ? » ouvert à la page « Parie : ton mélange est-il unique ? »
      Alors mon hypothèse rappelle « 52 ! ≈ 8 suivi de 67 zéros : c'est le nombre d'ordres possibles pour un paquet. »
      Quand je choisis la carte « Oui, sûrement » de mon hypothèse
      Et je choisis la raison « Il y a eu des milliards de parties depuis des siècles »
      Et je verrouille mon hypothèse
      Alors l'explication de mon hypothèse dit « Le calcul dit : Presque sûrement jamais. »
      Et l'explication de mon hypothèse dit « tu crées très probablement un ordre que personne n'a jamais vu. »
      Et la règle rappelée sous ma comparaison dit « on n'arrive qu'à 3 suivi de 27 zéros mélanges : une poussière à côté de 52 !. »

    Scénario: Retrouver l'ordre de départ : 1 fois sur 24 avec 4 cartes, jamais avec 52
      Étant donné le livre de cartes « Combien de façons ? » ouvert à la page « Retrouver l'ordre de départ »
      Alors la simulation des cartes est fermée par « 🔒 Fais d'abord ta prédiction »
      Quand j'écris « 250 » comme hypothèse
      Et je choisis la raison « 4 cartes, donc 1 fois sur 4 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 250 fois. »
      Et la comparaison de mon hypothèse dit « Le calcul prévoyait environ 42 (1 000 ÷ 24). Et pour 52 cartes : 0, même avec des milliards de mélanges. »
      Et la règle rappelée sous ma comparaison dit « Il y a 4 cartes, mais 24 rangements : l'ordre de départ n'est qu'un rangement sur 24. »
      Et la série « 4 cartes » de la simulation compte 1 000 essais
      Et la part réussie de la série « 4 cartes » est entre 2 % et 7 %
      Et la part réussie de la série « 3 cartes » est entre 12 % et 22 %
      Et la simulation des cartes dit « 0 réussite sur 1 000 essais »
