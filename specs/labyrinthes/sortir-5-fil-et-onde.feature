# language: fr
# Rayon Labyrinthes — le livre « Le fil et l'onde » (livre.html?l=labyrinthes/profondeur-largeur).
# Code : rayons/labyrinthes/livres/profondeur-largeur.js (les pages et le jeu), rayons/labyrinthes/chemins/chercheurs.js (les méthodes de recherche),
#        rayons/labyrinthes/chemins/vue.js (l'appli, le lecteur pas à pas), chemins/labyrinthes.js (les labyrinthes d'exemple).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Le fil et l'onde
  Le fil fonce (en profondeur), l'onde s'étale (en largeur) et écrit dans chaque case sa distance au départ.

  Règle: À toi de jouer — je suis l'onde : je sors de la file la case la plus proche du départ

    Scénario: Je choisis comme l'onde jusqu'au fromage
      Étant donné le livre des labyrinthes « Le fil et l'onde » ouvert à la page « Sois l'onde »
      Quand je touche à chaque fois la case que choisirait l'onde, jusqu'au fromage
      Alors la bulle dit « 🧀 L'onde touche le fromage : »
      Et la bulle dit que j'ai choisi comme l'onde à chaque fois
      Et la bulle dit « Pour retrouver le chemin, on part du fromage et on descend les nombres un par un »
      Et la réussite « onde » du livre est gardée

    Scénario: Un bon choix est confirmé dans la bulle
      Étant donné le livre des labyrinthes « Le fil et l'onde » ouvert à la page « Sois l'onde »
      Quand je touche 1 fois la case que choisirait l'onde
      Alors la bulle dit « Bien ! »

    Scénario: Une case plus lointaine est refusée, et l'onde prend la bonne
      Étant donné le livre des labyrinthes « Le fil et l'onde » ouvert à la page « Sois l'onde »
      Quand je touche une case de la liste qui n'est pas celle que choisirait l'onde
      Alors la bulle dit « Pas encore ! »
      Et la bulle dit « L'onde touche d'abord les cases les plus proches : elle prend »

    Scénario: Une case que l'onde n'a pas encore touchée ne peut pas être choisie
      Étant donné le livre des labyrinthes « Le fil et l'onde » ouvert à la page « Sois l'onde »
      Quand je touche une case que l'onde n'a pas encore dans sa liste
      Alors la bulle dit « n'est pas dans la file : l'onde ne l'a pas encore touchée. »

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Le fil, pas à pas » : je parie « 35 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Le fil et l'onde » ouvert à la page « Le fil, pas à pas »
      Alors mon hypothèse me demande « Quand le fil arrivera au fromage, combien de cases aura-t-il visitées (grisées) ? »
      Et le lecteur pas à pas attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. Le panneau « Le fil (la pile) » montre les cases du fil, la » est encore cachée
      Quand j'écris « 35 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 35 cases. Le résultat : 35 cases. Pile la bonne valeur ! »
      Et le lecteur pas à pas est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. Le panneau « Le fil (la pile) » montre les cases du fil, la » est maintenant visible

    Scénario: Page « Le fil, pas à pas » : je parie « 18 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Le fil et l'onde » ouvert à la page « Le fil, pas à pas »
      Alors mon hypothèse me demande « Quand le fil arrivera au fromage, combien de cases aura-t-il visitées (grisées) ? »
      Et le lecteur pas à pas attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. Le panneau « Le fil (la pile) » montre les cases du fil, la » est encore cachée
      Quand j'écris « 18 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 18 cases. Le résultat : 35 cases. Il y a 17 cases d'écart : le résultat est plus grand que ce que tu pensais. »
      Et le lecteur pas à pas est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. Le panneau « Le fil (la pile) » montre les cases du fil, la » est maintenant visible

    Scénario: Page « L'onde, pas à pas » : je parie « 28 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Le fil et l'onde » ouvert à la page « L'onde, pas à pas »
      Alors mon hypothèse me demande « Quel nombre l'onde écrira-t-elle dans la case du fromage 🧀 ? »
      Et le lecteur pas à pas attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. À chaque étape, on sort la première case de la file, et on » est encore cachée
      Quand j'écris « 28 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 28 pas. Le résultat : 28 pas. Pile la bonne valeur ! »
      Et le lecteur pas à pas est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. À chaque étape, on sort la première case de la file, et on » est maintenant visible

    Scénario: Page « L'onde, pas à pas » : je parie « 10 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Le fil et l'onde » ouvert à la page « L'onde, pas à pas »
      Alors mon hypothèse me demande « Quel nombre l'onde écrira-t-elle dans la case du fromage 🧀 ? »
      Et le lecteur pas à pas attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. À chaque étape, on sort la première case de la file, et on » est encore cachée
      Quand j'écris « 10 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 10 pas. Le résultat : 28 pas. Il y a 18 pas d'écart : le résultat est plus grand que ce que tu pensais. »
      Et le lecteur pas à pas est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶. À chaque étape, on sort la première case de la file, et on » est maintenant visible

    Scénario: Page « Le plus court chemin » : je parie « 16 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Le fil et l'onde » ouvert à la page « Le plus court chemin »
      Alors mon hypothèse me demande « Dans ce labyrinthe tressé, le fil trouve un chemin de 32 pas. Combien de pas fera le chemin de l'onde ? »
      Et le bouton « Remontre-moi le fil et l'onde dans un labyrinthe tressé » du texte est encore caché
      Quand j'écris « 16 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 16 pas. Le résultat : 16 pas. Pile la bonne valeur ! »
      Et le bouton « Remontre-moi le fil et l'onde dans un labyrinthe tressé » du texte est maintenant visible

    Scénario: Page « Le plus court chemin » : je parie « 32 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Le fil et l'onde » ouvert à la page « Le plus court chemin »
      Alors mon hypothèse me demande « Dans ce labyrinthe tressé, le fil trouve un chemin de 32 pas. Combien de pas fera le chemin de l'onde ? »
      Et le bouton « Remontre-moi le fil et l'onde dans un labyrinthe tressé » du texte est encore caché
      Quand j'écris « 32 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 32 pas. Le résultat : 16 pas. Il y a 16 pas d'écart : le résultat est plus petit que ce que tu pensais. »
      Et le bouton « Remontre-moi le fil et l'onde dans un labyrinthe tressé » du texte est maintenant visible

    Scénario: Page « L'onde des deux côtés » : je parie « 63 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « Le fil et l'onde » ouvert à la page « L'onde des deux côtés »
      Alors mon hypothèse me demande « Une seule onde sort 86 cases de sa file avant de toucher le fromage. Et les deux ondes, combien en tout ? »
      Et le bouton « Remontre-moi les deux ondes » du texte est encore caché
      Quand j'écris « 63 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 63 cases. Le résultat : 63 cases. Pile la bonne valeur ! »
      Et le bouton « Remontre-moi les deux ondes » du texte est maintenant visible

    Scénario: Page « L'onde des deux côtés » : je parie « 86 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « Le fil et l'onde » ouvert à la page « L'onde des deux côtés »
      Alors mon hypothèse me demande « Une seule onde sort 86 cases de sa file avant de toucher le fromage. Et les deux ondes, combien en tout ? »
      Et le bouton « Remontre-moi les deux ondes » du texte est encore caché
      Quand j'écris « 86 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 86 cases. Le résultat : 63 cases. Il y a 23 cases d'écart : le résultat est plus petit que ce que tu pensais. »
      Et le bouton « Remontre-moi les deux ondes » du texte est maintenant visible
