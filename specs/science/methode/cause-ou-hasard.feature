# language: fr
# Rayon Faire de la science, planche « 🔍 La méthode » — « Ensemble ne veut pas dire « à cause de » » (livre « science/cause-ou-hasard »).
# Code : rayons/science/livres/cause-ou-hasard.js (les 8 pages), rayons/science/methode/correlation.js (le moteur : la ville,
#        les enfants, les courbes du hasard, la force du lien), rayons/science/methode/correlation-ui.js (les nuages de points).

Fonctionnalité: Ensemble ne veut pas dire « à cause de » : chercher la cause cachée
  Plus on vend de glaces, plus il y a de coups de soleil. Les glaces brûlent-elles la peau ? Je cherche la chose cachée
  qui fait bouger les deux (la chaleur), je teste par une expérience, et je vois ce que le pur hasard sait fabriquer.

  Règle: La force du lien se calcule : de −100 % à 100 %

    Scénario: Deux séries qui montent ensemble, ou en sens contraire
      Alors la force du lien entre les séries « 1, 2, 3 » et « 2, 4, 6 » vaut 100 %
      Et la force du lien entre les séries « 1, 2, 3 » et « 6, 4, 2 » vaut −100 %

    Scénario: Dans la ville inventée, glaces et coups de soleil vont ensemble… sauf à température égale
      Alors la ville inventée compte 52 semaines, et le lien entre glaces et coups de soleil y vaut 90 %
      Et parmi les seules semaines de 18 à 22 °C, ce lien tombe à moins de 10 % (en valeur absolue)

    Scénario: L'expérience : fermer le marchand de glaces ne change pas les coups de soleil
      Alors l'expérience du marchand fermé tire au sort 8 semaines parmi les 17 semaines chaudes
      Et marchand fermé ou ouvert, les coups de soleil des semaines chaudes diffèrent de moins de 2 par semaine

    Scénario: Les grands pieds ne font pas lire mieux : c'est l'âge
      Alors les 60 enfants inventés ont un lien pieds-lecture de 85 %, mais de 17 % seulement chez les 8 ans

    Scénario: Avec assez de courbes, le hasard seul fabrique des paires qui se ressemblent
      Alors parmi 500 courbes il y a 124 750 paires possibles
      Et deux courbes de 10 années vont dans le même sens toutes les années par pur hasard une fois sur 512
      Et avec 500 courbes, on attend environ 243,7 paires qui vont toujours dans le même sens

  @navigateur
  Règle: L'enquête des glaces : mon hypothèse d'abord, puis la cause cachée

    Scénario: Si je réponds « Oui », le livre ne me donne pas tort tout de suite : il m'invite à enquêter
      Étant donné le livre de science « Ensemble ne veut pas dire « à cause de » » ouvert à la page « Les glaces et les coups de soleil »
      Quand je choisis la carte « Oui » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est ce que les points ont l'air de dire… Mais méfie-toi : on va enquêter. »
      Et la règle rappelée après mon hypothèse est « Une autre chose fait peut-être bouger les deux »

    Scénario: Le nuage de points de toute l'année affiche la force du lien
      Étant donné le livre de science « Ensemble ne veut pas dire « à cause de » » ouvert à la page « La force du lien »
      Alors je lis dans l'appli du livre : « Force du lien entre glaces et coups de soleil (toute l'année) : 90 % »

    Scénario: À température égale, le lien disparaît
      Étant donné le livre de science « Ensemble ne veut pas dire « à cause de » » ouvert à la page « À température égale »
      Quand je touche le bouton de la page de gauche « Montre-moi les semaines de 18 à 22 °C »
      Alors je lis dans l'appli du livre : « (seulement les 14 semaines de 18 à 22 °C) : −2 % »

    Scénario: L'expérience du marchand fermé : avec ou sans glaces, presque autant de coups de soleil
      Étant donné le livre de science « Ensemble ne veut pas dire « à cause de » » ouvert à la page « Tester une cause : l'expérience »
      Quand je touche le bouton de la page de gauche « Montre-moi l'expérience »
      Alors je lis dans l'appli du livre : « parmi les 17 semaines chaudes (au moins 18 °C), 8 tirées au sort ont le marchand fermé. »
      Et je lis dans l'appli du livre : « Sans glaces : 14,1 coups de soleil par semaine ; avec glaces : 14,9. Presque pareil ! »

  @navigateur
  Règle: D'autres liens trompeurs : les pieds et la lecture, le pur hasard

    Scénario: La cause cachée des « grands pieds, bons lecteurs » est l'âge
      Étant donné le livre de science « Ensemble ne veut pas dire « à cause de » » ouvert à la page « Grands pieds, bons lecteurs ? »
      Quand je choisis la carte « l'âge » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! Colorié par âge, le nuage se range en paquets »
      Et la règle rappelée après mon hypothèse est « Colorié par cette chose, le nuage se range en paquets »
      Et je lis dans la page de gauche du livre : « Regarde seulement les 8 ans : force du lien 17 %. »

    Scénario: Avec 500 courbes sans aucun rapport, on trouve une paire qui va toujours dans le même sens
      Étant donné le livre de science « Ensemble ne veut pas dire « à cause de » » ouvert à la page « Rien que le hasard »
      Quand je touche le bouton de la page de gauche « Montre-moi avec 500 courbes »
      Alors je lis dans l'appli du livre : « Parmi 500 courbes, il y a 124 750 paires possibles. »
      Et la bulle du livre dit : « Trouvé, avec 500 courbes : deux courbes qui n'ont rien à voir vont dans le même sens 9 années sur 9. Avec 124 750 paires, on en attendait environ 243,7. »
      Et le trophée « hasard » de ce livre est gagné
