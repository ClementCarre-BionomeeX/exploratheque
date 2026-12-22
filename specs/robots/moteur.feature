# language: fr
# Rayon Les robots — planche « ⚙️ Faire bouger » : le livre « Comment tourne un moteur ».
# Code : rayons/robots/livres/moteur.js (aimants, rotor animé, film image par image),
#        rayons/robots/moteurs/calculs.js (courantBobine, pasRotor, toursApres).

Fonctionnalité: Comment tourne un moteur
  Une bobine entre deux aimants s'arrête dès qu'elle est en face. L'astuce du moteur : le collecteur
  inverse le courant deux fois par tour, et la bobine court après un aimant qu'elle ne rattrape jamais.

  Règle: Sans collecteur la bobine s'arrête en face, avec lui elle tourne sans fin (moteur, sans navigateur)

    Scénario: Sans collecteur, pas même un tour
      Alors en 10 secondes, la bobine sans collecteur fait moins d'un tour
      Et sans collecteur, la bobine finit arrêtée à un demi-tour de son départ, pile en face des aimants

    Scénario: Avec le collecteur, les tours s'enchaînent
      Alors en 10 secondes, la bobine avec collecteur fait plus de 10 tours

  @navigateur
  Règle: Les pôles contraires s'attirent, les mêmes se repoussent

    Contexte:
      Étant donné le livre « Comment tourne un moteur » ouvert à la page « Les aimants se courent après »

    Scénario: Un sud face à un nord : clac
      Quand je touche le bouton « 🤏 Approcher »
      Alors je lis « Clac ! Un sud et un nord face à face : ils s'attirent et se collent. » dans l'appli

    Scénario: Deux sud face à face se repoussent
      Quand je touche le bouton « 🔄 Retourner l'aimant de droite »
      Et je touche le bouton « 🤏 Approcher »
      Alors je lis « Deux sud face à face : ils se repoussent. L'aimant de droite glisse et s'éloigne. » dans l'appli
      Et je lis « Un moteur, c'est un aimant qui en poursuit un autre… sans jamais le rattraper. » dans la page de gauche

  @navigateur
  Règle: Une bobine seule s'arrête en face de l'aimant

    Contexte:
      Étant donné le livre « Comment tourne un moteur » ouvert à la page « Une bobine qui s'arrête en face »

    Scénario: La bobine attend mon hypothèse, courant coupé
      Alors je lis « courant coupé » dans l'appli
      Et je ne peux pas encore toucher « Rallumer depuis le début »

    Scénario: Je croyais qu'elle tournerait sans fin
      Quand je choisis la carte « tourne sans fin » de mon hypothèse
      Et je choisis la raison « Avec son élan, elle continue »
      Et je verrouille mon hypothèse
      Alors à la question « On allume la bobine », la comparaison dit « Ce qui se passe : s'arrête, un bout en face d'un aimant. »
      Et la règle rappelée sous la comparaison dit « elle dépasse et se balance… mais l'aimant la ramène, et elle finit collée en face »
      Et je lis « Ce n'est pas un moteur, c'est une boussole ! » dans la page de gauche
      Et le moteur dessiné reste à 0 tour fait

  @navigateur
  Règle: Avec le collecteur, le moteur complet tourne

    Scénario: « Montre-moi le moteur complet » le fait tourner
      Étant donné le livre « Comment tourne un moteur » ouvert à la page « Le collecteur : changer de sens au bon moment »
      Quand je touche le bouton « Montre-moi le moteur complet »
      Alors le moteur dessiné a fait au moins 3 tours

  @navigateur
  Règle: Deux inversions par tour

    Contexte:
      Étant donné le livre « Comment tourne un moteur » ouvert à la page « Sois le collecteur ! »

    Scénario: Le bouton d'inversion attend mon hypothèse
      Alors je ne peux pas encore toucher « Inverser le courant »

    Scénario: Deux fois par tour, pile la bonne valeur
      Quand j'écris « 2 » comme hypothèse
      Et je choisis la raison « Un bout passe en face d'un aimant deux fois par tour »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 2 fois. Pile la bonne valeur ! »
      Et la comparaison de mon hypothèse dit « Une inversion à chaque demi-tour »
      Et je peux maintenant toucher « Inverser le courant »
      Et je lis « appuie sur 🔄 Inverser le courant au bon moment pour que la bobine fasse 3 tours » dans la page de gauche

    Scénario: Une seule fois par tour, c'est trop peu
      Quand j'écris « 1 » comme hypothèse
      Et je choisis la raison « Une fois par tour, au départ »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 2 fois. »

  @navigateur
  Règle: Le film se lit image par image, en boucle

    Scénario: Quatre images, puis on revient à la première
      Étant donné le livre « Comment tourne un moteur » ouvert à la page « Le film, image par image »
      Alors je lis « Image 1 sur 4 » dans l'appli
      Et je lis « Le bout bleu de la bobine est un pôle sud. » dans l'appli
      Quand je touche le bouton « Image suivante ▶ »
      Alors je lis « Image 2 sur 4 » dans l'appli
      Et je lis « Sans astuce, la bobine s'arrêterait ici, collée. » dans l'appli
      Quand je touche 2 fois le bouton « Image suivante ▶ »
      Alors je lis « Deux inversions par tour : la bobine ne s'arrête jamais. » dans l'appli
      Quand je touche le bouton « Image suivante ▶ »
      Alors je lis « Image 1 sur 4 » dans l'appli

  @navigateur
  Règle: Retourner la pile fait tourner à l'envers

    Contexte:
      Étant donné le livre « Comment tourne un moteur » ouvert à la page « Et pour tourner à l'envers ? »

    Scénario: La pile attend mon hypothèse
      Alors je ne peux pas encore toucher « Retourner la pile »

    Plan du scénario: Je parie « <pari> »
      Quand je choisis la carte « <pari> » de mon hypothèse
      Et je choisis la raison « <raison> »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « <comparaison> »
      Et la règle rappelée sous la comparaison dit « <rappel> »
      Et je lis « Il tourne à l'envers ! Tous les pôles de la bobine s'échangent » dans la page de gauche

      Exemples:
        | pari              | raison                                  | comparaison                                 | rappel                                                         |
        | tourne à l'envers | Les pôles de la bobine s'échangent : toutes les poussées changent de côté | C'est bien ce qui se passe !                | Ta raison était la bonne règle                                 |
        | tourne pareil     | Le collecteur remet tout dans le bon sens | Ce qui se passe : tourne à l'envers.      | mais en partant de l'autre sens : il garde le nouveau sens     |
        | s'arrête          | Le moteur n'aime pas le courant à l'envers | Ce qui se passe : tourne à l'envers.     | Un petit moteur à aimants ne craint rien                       |
