# language: fr
# Rayon « Créer et raconter », planche « ✍️ Raconter une histoire » — livre « Le chemin d'une histoire ».
# Code : rayons/creer/livres/histoire-chemin.js (les pages), rayons/creer/histoire/frise.js (les cinq étapes, les cartes
#        de l'histoire de Tom qu'on glisse), rayons/creer/histoire/des.js (les dés à histoires).

Fonctionnalité: Le chemin d'une histoire — le schéma en cinq étapes
  Situation initiale, élément perturbateur, péripéties, élément de résolution, situation finale :
  l'enfant remet l'histoire de Tom dans l'ordre, regarde la tension monter, change de narrateur et lance les dés à histoires.

  Règle: Les dés à histoires (moteur, sans navigateur)

    Scénario: Quatre dés : un héros, un lieu, un problème, un objet magique
      Quand je lance les dés à histoires
      Alors j'obtiens un héros, un lieu, un problème et un objet magique pris sur les faces des dés

    Scénario: Un dé gardé ne change pas quand on relance
      Étant donné un premier lancer des dés à histoires
      Quand je relance 20 fois en gardant le dé « 🧒 Un héros »
      Alors le héros n'a jamais changé
      Et le lieu a changé au moins une fois

    Scénario: L'amorce d'histoire assemble les quatre tirages
      Étant donné les dés à histoires posés sur « un chat détective », « au fond du jardin », « une tempête approche » et « un sac sans fond »
      Alors l'amorce dit « Il était une fois un chat détective, qui vivait au fond du jardin. Un jour, une tempête approche… Heureusement, il y avait un sac sans fond. »

  @navigateur
  Règle: Remettre l'histoire de Tom dans l'ordre : tout poser, puis une seule vérification

    Contexte:
      Étant donné le livre « Le chemin d'une histoire » ouvert à la page « Remets l'histoire dans l'ordre »

    Scénario: Il faut poser les cinq cartes avant de vérifier
      Quand je touche le bouton « 🔒 Je vérifie mon ordre »
      Alors la bulle du livre dit « Pose d'abord les cinq cartes : ton ordre complet, c'est ton hypothèse. Ensuite, une seule vérification. »

    Scénario: Le bon ordre, en glissant les cartes
      Quand je glisse les cartes de l'histoire de Tom dans cet ordre :
        | carte                  |
        | Il était une fois      |
        | Un jour, une bourrasque |
        | Alors Tom grimpa       |
        | Heureusement, Tom eut  |
        | Finalement, Tom attacha |
      Alors je lis « 📖 L'histoire, dans cet ordre : Il était une fois un garçon, Tom » dans l'appli
      Quand je touche le bouton « 🔒 Je vérifie mon ordre »
      Alors la bulle du livre dit « 👍 Ton ordre tient : les petits mots »
      Et le livre a gardé 1 hypothèse en mémoire, dont 1 proche du résultat

    Scénario: Un ordre à l'envers est comparé au bon, sans gronder
      Quand je glisse les cartes de l'histoire de Tom dans cet ordre :
        | carte                  |
        | Finalement, Tom attacha |
        | Heureusement, Tom eut  |
        | Alors Tom grimpa       |
        | Un jour, une bourrasque |
        | Il était une fois      |
      Et je touche le bouton « 🔒 Je vérifie mon ordre »
      Alors la bulle du livre dit « 🤔 Ton ordre : 1 carte sur 5 à la bonne place. L'ordre de l'histoire : 1. Il était une fois un garçon… »
      Et la bulle du livre dit « Les petits mots du début de chaque carte étaient les indices. »
      Et le bouton « 🔒 Je vérifie mon ordre » ne peut plus être touché

  @navigateur
  Règle: La tension monte, les verbes changent de temps, le narrateur change de place

    Scénario: Une péripétie de plus allonge le chemin jusqu'au sommet
      Étant donné le livre « Le chemin d'une histoire » ouvert à la page « Monter jusqu'au sommet »
      Alors la frise de l'histoire a 5 cases
      Et je lis « ⛰️ point culminant » dans l'appli
      Quand je touche le bouton « ➕ Une péripétie de plus »
      Alors la frise de l'histoire a 6 cases
      Et je lis « Tom redescendit chercher le gardien du phare. » dans l'appli

    Scénario: Les verbes sont coloriés selon leur temps
      Étant donné le livre « Le chemin d'une histoire » ouvert à la page « Le temps des verbes »
      Alors je lis « imparfait passé simple présent » dans l'appli
      Et le verbe « arracha » est colorié en passé simple, « vivait » en imparfait et « court » en présent

    Scénario: La même scène, vue de trois façons
      Étant donné le livre « Le chemin d'une histoire » ouvert à la page « Le narrateur et le point de vue »
      Quand je touche le bouton « 👁️ Par les yeux de Tom »
      Alors je lis « Je monte les marches une à une. Mon cœur cogne. » dans l'appli
      Et je lis « point de vue interne, récit à la première personne » dans l'appli
      Quand je touche le bouton « 🌍 Le narrateur sait tout »
      Alors je lis « Il ne sait pas que la clé est cachée sous le paillasson. » dans l'appli
      Et la bulle du livre dit « Le narrateur omniscient peut dire des choses que Tom ne sait pas »

  @navigateur
  Règle: Les dés à histoires, dans le livre

    Scénario: Lancer, garder un dé, relancer
      Étant donné le livre « Le chemin d'une histoire » ouvert à la page « Les dés à histoires »
      Alors je lis « Lance les dés pour inventer le début d'une histoire. » dans l'appli
      Quand je touche le bouton « 🎲 Lancer les dés »
      Alors l'appli finit par écrire une amorce qui commence par « Il était une fois »
      Quand je garde le dé « 🧒 Un héros » et je relance 5 fois
      Alors le héros de l'amorce est toujours le même
