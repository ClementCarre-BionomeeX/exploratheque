# language: fr
# Rayon Labyrinthes — le livre « La craie de Trémaux » (livre.html?l=labyrinthes/tremaux).
# Code : rayons/labyrinthes/livres/tremaux.js (les pages et le jeu), rayons/labyrinthes/chemins/chercheurs.js (les méthodes de recherche),
#        rayons/labyrinthes/chemins/vue.js (l'appli, le lecteur pas à pas), chemins/labyrinthes.js (les labyrinthes d'exemple).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: La craie de Trémaux
  Un trait de craie à chaque passage dans un couloir, jamais plus de deux : la méthode sort de tous les labyrinthes.

  Règle: À toi de jouer — je choisis le couloir, la craie se met toute seule, et les règles sont vérifiées à chaque pas

    Scénario: Je suis les règles de la craie jusqu'au fromage
      Étant donné le livre des labyrinthes « La craie de Trémaux » ouvert à la page « À toi, avec la craie »
      Quand je suis les règles de la craie à chaque pas, jusqu'au fromage
      Alors la bulle dit « 🧀 Trouvé en »
      Et la bulle dit que j'ai suivi les règles à chaque fois
      Et la bulle dit « Les couloirs à un seul trait (en vert) forment le chemin du retour »
      Et la réussite « craie » du livre est gardée

    Scénario: Un couloir interdit est refusé avec la règle, et la souris prend un couloir permis
      Étant donné le livre des labyrinthes « La craie de Trémaux » ouvert à la page « À toi, avec la craie »
      Quand je prends un couloir que les règles de la craie interdisent
      Alors la bulle dit « Pas là ! »
      Et la bulle dit « pour toi. »
      Quand je suis les règles de la craie à chaque pas, jusqu'au fromage
      Alors la bulle dit que j'ai suivi les règles toutes les fois sauf une

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Pas à pas » : je parie « Deux traits », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La craie de Trémaux » ouvert à la page « Pas à pas »
      Alors mon hypothèse me demande « Pendant toute la recherche, combien de traits de craie, au plus, un même couloir recevra-t-il ? »
      Et le lecteur pas à pas attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle : elle dit quelle règle sert à chaque pas. » est encore cachée
      Quand je choisis la carte « Deux traits » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Deux traits. C'est bien ce qui se passe ! »
      Et le lecteur pas à pas est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle : elle dit quelle règle sert à chaque pas. » est maintenant visible

    Scénario: Page « Pas à pas » : je parie « Un trait », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La craie de Trémaux » ouvert à la page « Pas à pas »
      Alors mon hypothèse me demande « Pendant toute la recherche, combien de traits de craie, au plus, un même couloir recevra-t-il ? »
      Et le lecteur pas à pas attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle : elle dit quelle règle sert à chaque pas. » est encore cachée
      Quand je choisis la carte « Un trait » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Un trait. Ce qui se passe : Deux traits. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le lecteur pas à pas est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle : elle dit quelle règle sert à chaque pas. » est maintenant visible

    Scénario: Page « Pourquoi ça marche partout » : je parie « 34 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La craie de Trémaux » ouvert à la page « Pourquoi ça marche partout »
      Alors mon hypothèse me demande « Avec la craie, combien de pas fera la souris pour trouver le fromage ? »
      Et le bouton « Remontre-moi le piège de la main droite » du texte est encore caché
      Quand j'écris « 34 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 34 pas. Le résultat : 34 pas. Pile la bonne valeur ! C'est bien moins que 110, la limite des deux traits. »
      Et le bouton « Remontre-moi le piège de la main droite » du texte est maintenant visible

    Scénario: Page « Pourquoi ça marche partout » : je parie « 55 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La craie de Trémaux » ouvert à la page « Pourquoi ça marche partout »
      Alors mon hypothèse me demande « Avec la craie, combien de pas fera la souris pour trouver le fromage ? »
      Et le bouton « Remontre-moi le piège de la main droite » du texte est encore caché
      Quand j'écris « 55 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 55 pas. Le résultat : 34 pas. Il y a 21 pas d'écart : le résultat est plus petit que ce que tu pensais. C'est bien moins que 110, la limite des deux traits. »
      Et le bouton « Remontre-moi le piège de la main droite » du texte est maintenant visible
