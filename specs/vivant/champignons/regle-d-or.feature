# language: fr
# Rayon Le vivant, planche « 🍄 Les champignons » — la règle de sécurité qui vaut pour TOUS les livres de la planche.
# Code : rayons/vivant/champignons/champignons.js (SECURITE, bandeauSecurite, preparer), rayons/vivant/catalogue.js (ordre de l'étagère),
#        rayons/vivant/livres/*.js des sept livres de la planche (cartes et boutons proposés à l'enfant).

Fonctionnalité: Champignons : on ne goûte jamais, et on ne joue jamais à « comestible ou mortel »
  Reconnaître un champignon qui se mange est un travail de spécialiste. Le site ne propose donc aucun jeu
  qui entraînerait un enfant à deviner si un champignon est bon : il répète partout la règle d'or.

  Règle: La règle d'or ouvre la planche (moteur, sans navigateur)

    Scénario: « On ne goûte jamais » est le premier livre de l'étagère des champignons
      Alors « On ne goûte jamais » est le premier livre de la planche des champignons
      Et la planche des champignons compte 7 livres

  Règle: Aucun jeu ne fait deviner si un champignon se mange (moteur, sans navigateur)

    Scénario: Aucune carte à choisir ne parle de manger
      Alors aucun livre de la planche des champignons ne propose de carte ou de bouton « comestible », « mortel », « ça se mange » à choisir

  @navigateur
  Règle: Le bandeau de sécurité est affiché dans l'appli de chaque livre

    Scénario: Les sept livres montrent le bandeau sur toutes leurs pages
      Alors sur chaque page de chaque livre de la planche des champignons, l'appli montre le bandeau « 🖐️ On ne goûte jamais un champignon cueilli »

    Scénario: Le bandeau dit aussi quoi faire si quelqu'un en a mangé
      Étant donné le livre « Le réseau sous la forêt » ouvert à la page « Le marché sous la forêt »
      Alors le bandeau « 🖐️ On ne goûte jamais un champignon cueilli » est affiché en haut de l'appli, avec « centre antipoison ou 15 »
