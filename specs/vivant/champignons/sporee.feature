# language: fr
# Rayon Le vivant, planche « 🍄 Les champignons » — « Des milliards de spores » (livre « vivant/sporee »).
# Code : rayons/vivant/livres/sporee.js (le compte, le vent, le jeu « chaque spore tente sa chance », l'expérience de la sporée),
#        rayons/vivant/champignons/modeles.js (attendus, tirerGermes : importés dans Node).

Fonctionnalité: Des milliards de spores : rare × énorme = presque sûr
  Un champignon lâche des milliards de spores. Chacune a une chance minuscule de germer… mais elles sont si nombreuses
  que cela arrive quand même. Le livre finit par une vraie expérience, à faire avec un adulte.

  Règle: Le calcul de la chance (moteur) (moteur, sans navigateur)

    Scénario: La moyenne, c'est nombre de spores × chance
      Alors 1 000 spores qui ont chacune 1 chance sur 1 000 000 de germer donnent en moyenne 0,001 champignon
      Et 4 650 000 000 spores qui ont chacune 1 chance sur 1 000 000 de germer donnent en moyenne 4 650 champignons

    Scénario: Le hasard tourne autour de la moyenne
      Alors un tirage de 1 000 spores à 1 chance sur 1 000 000 donne un nombre entier de champignons, entre 0 et 2
      Et un tirage de 4 650 000 000 spores à 1 chance sur 1 000 000 donne un nombre entier de champignons, entre 4 300 et 5 000

  @navigateur
  Règle: Hypothèse d'abord, réponse ensuite

    Scénario: Compter 4,65 milliards de spores prendrait 147 ans
      Étant donné le livre « Des milliards de spores » ouvert à la page « Des milliards de milliards »
      Quand j'écris « 10 » comme hypothèse
      Et je choisis la raison « Une par seconde, ça va vite : quelques jours »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 147 ans. Le résultat est 15 fois plus grand que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « 4 650 000 000 ÷ 31 557 600 ≈ 147 ans : plus qu'une vie entière. »
      Et la règle rappelée sous la comparaison dit « Une journée n'a « que » 86 400 secondes : il en faudrait plus de 50 000 pour compter 4,65 milliards. »

    Scénario: 1 000 spores : presque toujours aucun champignon
      Étant donné le livre « Des milliards de spores » ouvert à la page « Une toute petite chance »
      Quand je choisis la carte « Presque toujours aucun » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « C'est bien ce qui se passe ! En moyenne, 1 nouveau champignon tous les 1 000 lâchers. »
      Et je lis « En moyenne : 1 000 × (1 chance sur 1 million) = presque 0 nouveau(x) champignon(s). » dans l'appli

    Scénario: 4,65 milliards de spores : des milliers de champignons
      Étant donné le livre « Des milliards de spores » ouvert à la page « Rare × énorme = presque sûr »
      Quand j'écris « 100 » comme hypothèse
      Et je choisis la raison « C'est très rare : presque aucun »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Le résultat : 4 650 champignons. Le résultat est 50 fois plus grand que ce que tu pensais. »
      Et la comparaison de mon hypothèse dit « 4 650 000 000 ÷ 1 000 000 = 4 650. »
      Et la règle rappelée sous la comparaison dit « mais répété 4,65 milliards de fois, ça arrive des milliers de fois. »

    Scénario: Le jeu écrit « 4,65 milliards de spores », avec « de »
      Étant donné le livre « Des milliards de spores » ouvert à la page « Rare × énorme = presque sûr »
      Quand j'écris « 100 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors je lis « 4,65 milliards de spores » dans l'appli
      Et je ne lis pas « milliards spores » dans l'appli

    Scénario: La sporée du champignon de Paris est brune
      Étant donné le livre « Des milliards de spores » ouvert à la page « Fais ta sporée (avec un adulte) »
      Quand je choisis la carte « Blanche » de mon hypothèse
      Et je choisis la raison « Les sporées blanches sont les plus nombreuses »
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ce qui se passe : Brun foncé. »
      Et la règle rappelée sous la comparaison dit « Bien raisonné pour un champignon inconnu ! Mais ici, un indice est plus fort : les lamelles du champignon de Paris brunissent… parce qu'elles se couvrent de spores brunes. »

  @navigateur
  Règle: Le jeu des spores se lit avec son mode d'emploi

    Scénario: Un lâcher de 4,65 milliards de spores, lu en phrase
      Étant donné le livre « Des milliards de spores » ouvert à la page « Rare × énorme = presque sûr »
      Quand j'écris « 4650 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors l'aide « 📖 Comment lire ce jeu » est déjà dépliée et explique en 4 points, dont « Le pré vert montre les nouveaux champignons qui ont poussé après un lâcher »
      Et je lis « En moyenne : 4,65 milliards × (1 chance sur 1 million) = 4 650 nouveau(x) champignon(s). » dans l'appli
      Quand je touche le bouton « 🎲 Lâcher les spores ! » de l'appli
      Et je touche dans l'appli l'élément lisible « 4 »
      Alors la phrase de lecture dit « La moyenne attendue était 4 650 : le hasard fait un peu plus ou un peu moins à chaque essai. »

  @navigateur
  Règle: L'expérience de la sporée se fait avec un adulte, sans champignon cueilli

    Scénario: Les consignes de sécurité de l'expérience
      Étant donné le livre « Des milliards de spores » ouvert à la page « Fais ta sporée (avec un adulte) »
      Alors je lis « 🧑‍🤝‍🧑 Avec un adulte. Prends un champignon de Paris acheté au magasin, bien ouvert, aux lamelles brunes (pas un champignon cueilli dehors). » dans l'appli
      Et je lis « 🧤 Mets des gants (ou lave-toi les mains avant et après). On ne goûte jamais, on ne le met pas à la bouche. » dans l'appli
