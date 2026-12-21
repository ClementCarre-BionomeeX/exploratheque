# language: fr
# Rayon Le vivant, planche « 🪲 Insectes et scarabées » — « La métamorphose » (livre « vivant/metamorphose »).
# Code : rayons/vivant/livres/metamorphose.js (les quatre stades, la frise des durées, le zoom, complète / incomplète),
#        rayons/vivant/insectes/insectes.js (photos signées, faits sourcés).

@navigateur
Fonctionnalité: La métamorphose : quatre vies en une
  Œuf, larve, nymphe, adulte : une frise montre combien de temps dure chaque stade chez le hanneton, le lucane et la coccinelle.

  Règle: Chaque stade est montré en vrai, en photo

    Scénario: Les quatre stades du hanneton
      Étant donné le livre « La métamorphose » ouvert à la page « Quatre vies en une »
      Quand je touche le bouton « Montre-moi les quatre stades » de la page de gauche
      Alors je lis « Les vrais stades : Hanneton commun » dans l'appli
      Et je lis « larve 3 ans à 4 ans le « ver blanc » » dans l'appli
      Et chaque photo d'insecte de la page est chargée et signée « Photo : … » avec sa licence (au moins 4 photos)

    Scénario: Quand une photo n'est pas celle de la bonne bête, le livre le dit
      Étant donné le livre « La métamorphose » ouvert à la page « Le hanneton : 3 ans sous terre »
      Alors je lis « pas un hanneton : œuf d'un cousin, l'oryctès (Oryctes nasicornis) ; pas de photo libre d'œuf de hanneton » dans l'appli

    Scénario: Complète ou incomplète : le criquet n'a pas de nymphe
      Étant donné le livre « La métamorphose » ouvert à la page « La métamorphose incomplète »
      Quand je touche le bouton « Montre-moi les deux » de la page de gauche
      Alors je lis « Complète (coléoptère) : œuf → larve → nymphe → adulte » dans l'appli
      Et je lis « Incomplète (criquet) : œuf → larve (un petit adulte sans ailes, qui mue plusieurs fois) → adulte. Pas de nymphe. » dans l'appli

  Règle: La frise se lit avec son mode d'emploi

    Scénario: La frise du hanneton explique comment la lire
      Étant donné le livre « La métamorphose » ouvert à la page « Le hanneton : 3 ans sous terre »
      Alors je lis « Comment lire : chaque ligne est la vie d'une espèce, de l'œuf (à gauche) à la fin de l'adulte (à droite). Plus une case est longue, plus ce stade dure » dans l'appli
      Et je lis « partie hachurée : la durée varie ; « ? » : nos sources ne donnent pas de chiffre » dans l'appli

    Scénario: Trois vies sur la même échelle, puis chacune zoomée
      Étant donné le livre « La métamorphose » ouvert à la page « Les trois sur la même frise »
      Quand j'écris « 91 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors je lis « Trois vies, même échelle » dans l'appli
      Quand je touche le bouton « 🔍 Même échelle / zoom » de l'appli
      Alors je lis « zoom : chaque ligne a sa propre échelle » dans l'appli

  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: La larve de la coccinelle : le calcul 6 × 7 − 4 − 8
      Étant donné le livre « La métamorphose » ouvert à la page « La coccinelle : tout en 6 semaines »
      Alors dans l'appli, le bouton « ▶ Faire passer le temps » est grisé
      Et mon hypothèse rappelle « De l'œuf à l'adulte : environ 6 semaines (une semaine = 7 jours). »
      Quand j'écris « 10 » comme hypothèse
      Et je choisis la raison « Le total en jours, moins l'œuf, moins la nymphe »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 10 jours. Le résultat : 30 jours. Il y a 20 jours d'écart : le résultat est plus grand que ce que tu pensais. 6 × 7 = 42 jours en tout, moins 4 et 8 : 30 jours. »
      Et la règle rappelée sous la comparaison dit « Ta raison était la bonne règle : « Le total en jours, moins l'œuf, moins la nymphe ». »
      Et je lis « Il reste pour la larve : 6 × 7 − 4 − 8 = 30 jours environ. » dans la page de gauche
      Et dans l'appli, le bouton « ▶ Faire passer le temps » est utilisable

    Scénario: Le hanneton passe presque toute sa vie en larve
      Étant donné le livre « La métamorphose » ouvert à la page « Les trois sur la même frise »
      Quand j'écris « 50 » comme hypothèse
      Et je choisis la raison « Quatre stades, donc environ un quart chacun »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 91 jours sur 100. Il y a 41 jours sur 100 d'écart : le résultat est plus grand que ce que tu pensais. Entre 91 et 92 jours sur 100, selon les durées courtes ou longues. »
      Et la règle rappelée sous la comparaison dit « Les quatre stades n'ont pas du tout la même durée : 3 à 4 ans de larve contre quelques semaines pour les autres. »
      Et je lis « Presque toute sa vie, le hanneton est un ver blanc sous terre ! » dans la page de gauche
