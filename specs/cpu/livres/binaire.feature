# language: fr
# Livre « Compter en binaire » (rayon Les robots, planche « 🧠 Comment pense un ordinateur »).
# Code : rayons/robots/livres/binaire.js (le compteur à lampes, écrire un octet, lire un nombre, l'addition posée),
#        logique/plan.js (le bus d'interrupteurs dont on touche les chiffres).

@navigateur
Fonctionnalité: Compter en binaire, avec des lampes allumées et éteintes
  Avec deux chiffres seulement, 1 + 1 ne tient plus dans une colonne : on écrit 0 et on retient 1.
  Les fils d'un octet valent 128, 64, 32, 16, 8, 4, 2 et 1.

  Règle: Compter sur 4 fils

    Scénario: 0111 + 1 : croire qu'il y aura une lampe de plus
      Étant donné le livre « robots/binaire » ouvert à la page « Deux chiffres seulement »
      Alors l'appli du livre est floutée et ne se laisse pas toucher
      Quand j'écris « 4 » comme hypothèse
      Et je choisis la raison « On ajoute 1, donc une lampe de plus »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 4 lampes. Le résultat : 1 lampe. Il y a 3 lampes d'écart : le résultat est plus petit que ce que tu pensais. 0111 + 1 = 1000 = 8 : trois retenues à la file, comme 999 + 1 = 1000. »
      Et la règle rappelée sous la comparaison dit « Avec nos chiffres aussi, 999 + 1 donne 1000 »
      Et la lampe « L » du plan montre 8

    Scénario: Après 15, le compteur de 4 fils repart à 0
      Étant donné le livre « robots/binaire » ouvert à la page « Deux chiffres seulement »
      Quand j'écris « 1 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche 7 fois le bouton « ➕ 1 »
      Alors la lampe « L » du plan montre 15
      Et le texte du livre dit « ✅ 1111 = 8 + 4 + 2 + 1 = 15 : avec 4 fils, on ne peut pas aller plus haut. »
      Quand je touche le bouton « ➕ 1 »
      Alors la lampe « L » du plan montre 0
      Quand je touche le bouton « ➖ 1 »
      Alors la lampe « L » du plan montre 15

  Règle: Écrire un octet : j'écris mon nombre, puis je le vérifie une seule fois

    Scénario: 13 juste, 100 raté de 4, 255 juste : chaque écart est expliqué fil par fil
      Étant donné le livre « robots/binaire » ouvert à la page « Un octet : 8 lampes »
      Quand je règle le bus « N » du plan sur 13, fil par fil
      Et je touche le bouton « 🔒 Je vérifie »
      Alors l'appli du livre dit « ✅ 00001101 = 8 + 4 + 1 = 13. »
      Et la lampe « L » du plan montre 0
      Quand je règle le bus « N » du plan sur 96, fil par fil
      Et je touche le bouton « 🔒 Je vérifie »
      Alors l'appli du livre dit « Tu as écrit 01100000 = 64 + 32 = 96 (4 de moins). 100 s'écrit 01100100 = 64 + 32 + 4. »
      Quand je règle le bus « N » du plan sur 255, fil par fil
      Et je touche le bouton « 🔒 Je vérifie »
      Alors l'appli du livre dit « ✅ 11111111 = 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255. »
      Et le texte du livre dit « ✅ Les 3 nombres sont faits ! »
      Et le bouton « 🔒 Je vérifie » ne se laisse plus toucher

  Règle: Lire un nombre binaire : additionner les lampes allumées

    Scénario: Trois nombres bien lus à la suite
      Étant donné le livre « robots/binaire » ouvert à la page « Lire un nombre binaire »
      Quand je réponds la somme des lampes allumées
      Alors l'appli du livre dit « (1 sur 3) »
      Quand je réponds la somme des lampes allumées
      Et je réponds la somme des lampes allumées
      Alors l'appli du livre dit « (3 sur 3) »
      Et le texte du livre dit « ✅ 3 nombres lus ! »

    Scénario: Une mauvaise lecture est expliquée, et un autre nombre arrive
      Étant donné le livre « robots/binaire » ouvert à la page « Lire un nombre binaire »
      Quand je réponds 1 de plus que la somme des lampes allumées
      Alors l'appli du livre dit « (1 d'écart). Voici un autre nombre. »
      Et l'appli du livre dit la somme des lampes qui étaient allumées

  Règle: L'addition posée, colonne par colonne

    Scénario: 11 + 6 : une retenue en entraîne une autre
      Étant donné le livre « robots/binaire » ouvert à la page « L'addition posée en binaire »
      Quand j'écris « 2 » comme hypothèse
      Et je choisis la raison « Il y a deux colonnes où les deux chiffres valent 1 »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 2 retenues. Le résultat : 3 retenues. »
      Et la comparaison de mon hypothèse dit « 11 + 6 = 17 = 10001 : une fois la première retenue lancée, elle passe de colonne en colonne jusqu'au 16. »
      Et la règle rappelée sous la comparaison dit « une retenue peut en entraîner une autre : 0 + 1 + 1 (la retenue) fait aussi 10. »
      Et l'appli du livre dit « Fini : 11 + 6 = 17 (la dernière retenue vaut 16 : 17 = 16 + 1). »
      Et le texte du livre dit « ✅ Addition finie. »

    Scénario: Poser l'addition moi-même, une colonne à la fois
      Étant donné le livre « robots/binaire » ouvert à la page « L'addition posée en binaire »
      Quand j'écris « 3 » comme hypothèse
      Et je verrouille mon hypothèse
      Et je touche le bouton « ➡️ Colonne suivante »
      Alors l'appli du livre dit « Touche les chiffres de A et de B pour les changer, puis « ➡️ Colonne suivante » »
      Quand je touche le bouton « ➡️ Colonne suivante »
      Alors l'appli du livre dit « Colonne des 1 : 1 + 0 = 1. »
      Quand je touche le bouton « ➡️ Colonne suivante »
      Alors l'appli du livre dit « Colonne des 2 : 1 + 1 = 10 (on écrit 0, on retient 1). »
