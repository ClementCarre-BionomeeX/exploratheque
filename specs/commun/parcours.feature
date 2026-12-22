# language: fr
# Les parcours, à l'écran : la page des parcours, l'arbre d'un parcours, l'entrée « 🧭 Parcours » de l'étagère,
# et la place d'un livre dans son parcours (« 🧭 » dans la barre, « Et maintenant ? » à la dernière page).
# Code : parcours.html, commun/parcours.js (la liste, l'arbre), commun/parcours-livre.js (dans un livre),
#        commun/etagere.js (l'entrée de l'étagère), commun/parcours-graphe.js (le parcours choisi par le joueur).

@navigateur
Fonctionnalité: Les parcours, des chemins de livres
  Un parcours me conseille le prochain livre ; je peux toujours ouvrir n'importe lequel.

  Règle: La page des parcours

    Scénario: Dix-sept parcours, chacun avec son but et ma progression
      Étant donné la page des parcours ouverte, avec « Joueur 1 »
      Alors la page des parcours dit « Un parcours, c'est un chemin de livres : on commence par ceux du bas, et chaque livre prépare les suivants, jusqu'au livre-but tout en haut. »
      Et la page des parcours dit « Tu peux toujours ouvrir n'importe quel livre : le parcours te conseille seulement le prochain. »
      Et la page des parcours montre 17 cartes de parcours
      Et la carte du parcours « Ce que je crée m'appartient » dit « 🏁 But : Choisis la licence de ton œuvre »
      Et la carte du parcours « Ce que je crée m'appartient » dit « 0 / 4 livres »

    Scénario: L'arbre pousse vers le haut : le but en haut, le premier livre en bas
      Étant donné la page des parcours ouverte, avec « Joueur 1 »
      Quand je touche la carte du parcours « Ce que je crée m'appartient »
      Alors la page des parcours dit « ✔ Lu • Commencé ★ Prêt à lire Plus tard »
      Et la page des parcours dit « 🌱 Les premiers livres sont en bas : l'arbre pousse vers le haut »
      Et l'arbre du parcours montre, de haut en bas : Choisis la licence de ton œuvre ; Les licences : donner la permission ; Ce qu'on peut faire, ce qu'on ne peut pas ; C'est moi qui l'ai créé !
      Et dans l'arbre, le livre « C'est moi qui l'ai créé ! » est marqué « Prêt à lire »
      Et dans l'arbre, le livre « Choisis la licence de ton œuvre » est marqué « Plus tard »
      Et la page des parcours dit « 👉 Livre suivant conseillé : C'est moi qui l'ai créé ! »

  Règle: Ouvrir un livre depuis un parcours en fait « mon parcours »

    Scénario: Le livre conseillé s'ouvre, et l'étagère me rappelle mon parcours
      Étant donné la page des parcours ouverte, avec « Joueur 1 »
      Quand je touche la carte du parcours « Ce que je crée m'appartient »
      Et je touche le bouton « 👉 Livre suivant conseillé » du parcours
      Alors le livre ouvert a pour titre « C'est moi qui l'ai créé ! »
      Quand je reviens sur l'étagère
      Alors l'entrée « 🧭 Parcours » de l'étagère dit « 🏷️ Ce que je crée m'appartient : 0 / 4 livres · 👉 suivant : C'est moi qui l'ai créé ! »
      Et l'entrée « 🧭 Parcours » de l'étagère dit « Continuer ▶ »
      Quand je touche l'entrée « 🧭 Parcours » de l'étagère
      Alors dans l'arbre, le livre « C'est moi qui l'ai créé ! » est marqué « Commencé »

    Scénario: Sans parcours choisi, l'étagère invite à en choisir un
      Étant donné l'étagère de la bibliothèque ouverte, avec « Joueur 1 »
      Alors l'entrée « 🧭 Parcours » de l'étagère dit « 17 chemins de livres, des premiers jusqu'à un livre-but »
      Et l'entrée « 🧭 Parcours » de l'étagère dit « Choisir un parcours ▶ »
      Quand je touche l'entrée « 🧭 Parcours » de l'étagère
      Alors la page des parcours montre 17 cartes de parcours

  Règle: Dans un livre, je vois sa place dans le parcours

    Scénario: À la dernière page, « Et maintenant ? » propose la suite
      Étant donné la page des parcours ouverte, avec « Joueur 1 »
      Quand je touche la carte du parcours « Ce que je crée m'appartient »
      Et dans l'arbre, je touche le livre « C'est moi qui l'ai créé ! »
      Alors la barre du livre montre le bouton de parcours « 🧭 Parcours »
      Quand je tourne les pages jusqu'à « Signe ton œuvre »
      Alors la fin du livre dit « 🧭 Et maintenant ? »
      Et la fin du livre dit « Après ce livre, tu peux lire : « Ce qu'on peut faire, ce qu'on ne peut pas » »
      Et la fin du livre dit « Dans le parcours 🏷️ « Ce que je crée m'appartient » : 1 / 4 livres. »
      Et la fin du livre dit « 👉 Livre suivant du parcours : Ce qu'on peut faire, ce qu'on ne peut pas »
      Et la fin du livre ne propose rien « avant ce livre »
      Quand je touche, à la fin du livre, « 👉 Livre suivant du parcours »
      Alors le livre ouvert a pour titre « Ce qu'on peut faire, ce qu'on ne peut pas »
