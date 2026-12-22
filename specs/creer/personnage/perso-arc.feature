# language: fr
# Rayon « Créer et raconter », planche « 🧑‍🎨 Créer un personnage » — livre « Ce qu'il veut, ce qui l'en empêche, son défaut ».
# Code : rayons/creer/livres/perso-arc.js (trois personnages, le tri dehors/dedans, l'arc en trois temps, la machine à arc).

@navigateur
Fonctionnalité: Ce qu'il veut, ce qui l'en empêche, son défaut — l'arc d'un personnage
  Un personnage veut quelque chose, un obstacle l'en empêche, son défaut complique tout…
  et à la fin, il a appris quelque chose.

  Règle: Trois personnages d'exemple

    Scénario: Bip le robot : ce qu'il veut, l'obstacle, le défaut
      Étant donné le livre « Ce qu'il veut, ce qui l'en empêche, son défaut » ouvert à la page « Ce qu'il veut »
      Quand je touche le bouton « Bip, le robot »
      Alors je lis « 🎯 Ce qu'il veut réussir le gâteau d'anniversaire de sa voisine » dans l'appli
      Et je lis « 🌀 Son défaut il a tellement peur de se tromper qu'il n'ose pas essayer » dans l'appli

    Scénario: L'arc de Bip, en trois temps
      Étant donné le livre « Ce qu'il veut, ce qui l'en empêche, son défaut » ouvert à la page « Un personnage qui change »
      Quand je touche le bouton « L'arc de Bip »
      Alors je lis « Au début : Bip relit la recette cent fois sans toucher à la farine. » dans l'appli
      Et je lis « Ce que Bip apprend : que se tromper fait partie d'apprendre. » dans l'appli

  Règle: Obstacle du dehors ou du dedans ? Je trie tout, puis une seule vérification

    Contexte:
      Étant donné le livre « Ce qu'il veut, ce qui l'en empêche, son défaut » ouvert à la page « Son défaut : l'obstacle du dedans »

    Scénario: Il faut tout trier avant de vérifier
      Quand je range l'obstacle « Il pleut à verse. » du côté « Dehors »
      Et je touche le bouton « 🔒 Je vérifie mon tri »
      Alors je lis « Trie d'abord tout : encore 7 obstacles sans réponse. Ensuite, une seule vérification. » dans l'appli

    Scénario: Le bon tri
      Quand je trie les obstacles ainsi :
        | obstacle                          | côté   |
        | Il pleut à verse.                 | Dehors |
        | Elle n'ose pas parler.            | Dedans |
        | Le pont est cassé.                | Dehors |
        | Il veut tout, tout de suite.      | Dedans |
        | Un autre veut gagner aussi.       | Dehors |
        | Elle n'écoute jamais les conseils. | Dedans |
        | La nuit tombe trop tôt.           | Dehors |
        | Il se moque des plus lents.       | Dedans |
      Et je touche le bouton « 🔒 Je vérifie mon tri »
      Alors je lis « 👍 Ton tri tient, obstacle par obstacle. » dans l'appli
      Et le livre a gardé 1 hypothèse en mémoire, dont 1 proche du résultat

    Scénario: Tout « dehors » : la moitié est à revoir, sans recommencer au hasard
      Quand je range les 8 obstacles du côté « Dehors »
      Et je touche le bouton « 🔒 Je vérifie mon tri »
      Alors je lis « 🤔 4 sur 8 triés comme le livre. » dans l'appli
      Et je lis « Elle n'ose pas parler. 🌧️ Dehors 🌀 Dedans 🤔 plutôt 🌀 dedans » dans l'appli
      Et le bouton « 🔒 Je vérifie mon tri » ne peut plus être touché

  Règle: La machine à arc

    Scénario: Un exemple remplit la machine, qui raconte l'arc en trois temps
      Étant donné le livre « Ce qu'il veut, ce qui l'en empêche, son défaut » ouvert à la page « À toi : la machine à arc »
      Quand je touche le bouton « Remplis avec un exemple »
      Alors je lis « Au début : » dans l'appli
      Et je lis « À la fin : » dans l'appli
      Et je lis « et c'est grâce à ça qu'il ou elle s'en sort » dans l'appli

    Scénario: Mon arc est gardé dans une fiche personnage
      Étant donné le livre « Ce qu'il veut, ce qui l'en empêche, son défaut » ouvert à la page « À toi : la machine à arc »
      Quand j'écris « Capucine » dans le champ « Son nom »
      Et je touche l'idée « apprendre à nager »
      Et je touche l'idée « la neige a fondu »
      Et je touche l'idée « trop timide »
      Et je touche l'idée « à oser »
      Alors je lis « Au début : Capucine veut apprendre à nager. Son défaut : trop timide. » dans l'appli
      Quand je touche le bouton « 💾 Garder dans ma fiche »
      Alors la bulle du livre dit « 💾 C'est gardé dans la fiche de Capucine. »
