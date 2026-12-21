# language: fr
# Rayon Labyrinthes — le livre « La main sur le mur » (livre.html?l=labyrinthes/main-sur-le-mur).
# Code : rayons/labyrinthes/livres/main-sur-le-mur.js (les pages et le jeu), rayons/labyrinthes/chemins/chercheurs.js (les méthodes de recherche),
#        rayons/labyrinthes/chemins/vue.js (l'appli, le lecteur pas à pas), chemins/labyrinthes.js (les labyrinthes d'exemple).
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/labyrinthes-*.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: La main sur le mur
  La main droite toujours sur le mur : ça marche dans un labyrinthe parfait, pas autour d'un îlot. Le Pledge répare ça avec un cap et un compteur.

  Règle: À toi de jouer — je fais les pas de la main droite, un seul essai par pas

    Scénario: Je choisis à chaque pas comme la main droite, jusqu'au fromage
      Étant donné le livre des labyrinthes « La main sur le mur » ouvert à la page « À toi, main droite »
      Quand je fais chaque pas comme la main droite, jusqu'au fromage
      Alors la bulle dit « 🧀 Sorti en »
      Et la bulle dit « sans jamais lâcher le mur ! »
      Et la bulle dit que j'ai choisi comme la main droite à chaque fois
      Et la réussite « main » du livre est gardée

    Scénario: Un pas de travers est expliqué, et la souris fait le bon pas à ma place
      Étant donné le livre des labyrinthes « La main sur le mur » ouvert à la page « À toi, main droite »
      Quand je fais un pas que la main droite ne ferait pas
      Alors la bulle dit « La main droite essaie dans l'ordre : »
      Et la bulle dit « la souris y est allée pour toi. »
      Quand je fais chaque pas comme la main droite, jusqu'au fromage
      Alors la bulle dit que j'ai choisi comme la main droite toutes les fois sauf une

  @paris
  Règle: Hypothèse d'abord, réponse ensuite — je verrouille mon pari, puis le livre montre et compare sans juger

    Scénario: Page « Pas à pas » : je parie « 36 », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La main sur le mur » ouvert à la page « Pas à pas »
      Alors mon hypothèse me demande « Combien de pas fera la souris, allers-retours compris, avant d'arriver au fromage ? »
      Et le lecteur pas à pas attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. La flèche : où regarde la souris. » est encore cachée
      Quand j'écris « 36 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 36 pas. Le résultat : 36 pas. Pile la bonne valeur ! 8 pas de plus que le chemin : ce sont les allers-retours. »
      Et le lecteur pas à pas est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. La flèche : où regarde la souris. » est maintenant visible

    Scénario: Page « Pas à pas » : je parie « 28 », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La main sur le mur » ouvert à la page « Pas à pas »
      Alors mon hypothèse me demande « Combien de pas fera la souris, allers-retours compris, avant d'arriver au fromage ? »
      Et le lecteur pas à pas attend mon hypothèse : ses boutons sont éteints
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. La flèche : où regarde la souris. » est encore cachée
      Quand j'écris « 28 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : 28 pas. Le résultat : 36 pas. Il y a 8 pas d'écart : le résultat est plus grand que ce que tu pensais. 8 pas de plus que le chemin : ce sont les allers-retours. »
      Et le lecteur pas à pas est débloqué : ses boutons marchent
      Et la suite du texte « Appuie sur ⏮ puis Étape ▶ et lis la bulle. La flèche : où regarde la souris. » est maintenant visible

    Scénario: Page « Le tour de la haie » : je parie « Deux fois », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La main sur le mur » ouvert à la page « Le tour de la haie »
      Alors mon hypothèse me demande « Sans fromage, la souris fait le tour complet de la haie et revient en 🏠. Combien de fois passe-t-elle dans chaque couloir ? »
      Et le bouton « Remontre-moi le tour complet » du texte est encore caché
      Quand je choisis la carte « Deux fois » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Deux fois. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi le tour complet » du texte est maintenant visible

    Scénario: Page « Le tour de la haie » : je parie « Une fois », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La main sur le mur » ouvert à la page « Le tour de la haie »
      Alors mon hypothèse me demande « Sans fromage, la souris fait le tour complet de la haie et revient en 🏠. Combien de fois passe-t-elle dans chaque couloir ? »
      Et le bouton « Remontre-moi le tour complet » du texte est encore caché
      Quand je choisis la carte « Une fois » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Une fois. Ce qui se passe : Deux fois. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi le tour complet » du texte est maintenant visible

    Scénario: Page « Quand ça rate » : je parie « Elle tourne en rond pour toujours », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La main sur le mur » ouvert à la page « Quand ça rate »
      Alors mon hypothèse me demande « La souris part de 🏠, la main droite sur le mur. Trouvera-t-elle le fromage ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Elle tourne en rond pour toujours » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Elle tourne en rond pour toujours. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi » du texte est maintenant visible

    Scénario: Page « Quand ça rate » : je parie « Elle trouve la sortie », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La main sur le mur » ouvert à la page « Quand ça rate »
      Alors mon hypothèse me demande « La souris part de 🏠, la main droite sur le mur. Trouvera-t-elle le fromage ? »
      Et le bouton « Remontre-moi » du texte est encore caché
      Quand je choisis la carte « Elle trouve la sortie » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Elle trouve la sortie. Ce qui se passe : Elle tourne en rond pour toujours. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi » du texte est maintenant visible

    Scénario: Page « Un cap et un compteur » : je parie « Elle trouve la sortie », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La main sur le mur » ouvert à la page « Un cap et un compteur »
      Alors mon hypothèse me demande « Avec son cap et son compteur, le Pledge fera-t-il sortir la souris partie du milieu ? »
      Et le bouton « Remontre-moi le Pledge » du texte est encore caché
      Quand je choisis la carte « Elle trouve la sortie » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Elle trouve la sortie. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi le Pledge » du texte est maintenant visible

    Scénario: Page « Un cap et un compteur » : je parie « Elle tourne en rond pour toujours », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La main sur le mur » ouvert à la page « Un cap et un compteur »
      Alors mon hypothèse me demande « Avec son cap et son compteur, le Pledge fera-t-il sortir la souris partie du milieu ? »
      Et le bouton « Remontre-moi le Pledge » du texte est encore caché
      Quand je choisis la carte « Elle tourne en rond pour toujours » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Elle tourne en rond pour toujours. Ce qui se passe : Elle trouve la sortie. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi le Pledge » du texte est maintenant visible

    Scénario: Page « Pourquoi le compteur ? » : je parie « Elle tourne en rond pour toujours », et c'est ce qui arrive
      Étant donné le livre des labyrinthes « La main sur le mur » ouvert à la page « Pourquoi le compteur ? »
      Alors mon hypothèse me demande « Sans compteur : on lâche le mur dès qu'on regarde vers l'est. La souris sortira-t-elle ? »
      Et le bouton « Remontre-moi le Pledge sans compteur » du texte est encore caché
      Quand je choisis la carte « Elle tourne en rond pour toujours » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Elle tourne en rond pour toujours. C'est bien ce qui se passe ! »
      Et le bouton « Remontre-moi le Pledge sans compteur » du texte est maintenant visible

    Scénario: Page « Pourquoi le compteur ? » : je parie « Elle trouve la sortie », et la comparaison m'explique l'écart
      Étant donné le livre des labyrinthes « La main sur le mur » ouvert à la page « Pourquoi le compteur ? »
      Alors mon hypothèse me demande « Sans compteur : on lâche le mur dès qu'on regarde vers l'est. La souris sortira-t-elle ? »
      Et le bouton « Remontre-moi le Pledge sans compteur » du texte est encore caché
      Quand je choisis la carte « Elle trouve la sortie » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors la comparaison de mon hypothèse dit « Ton hypothèse : Elle trouve la sortie. Ce qui se passe : Elle tourne en rond pour toujours. Une surprise : c'est comme ça qu'on apprend quelque chose de nouveau. »
      Et le bouton « Remontre-moi le Pledge sans compteur » du texte est maintenant visible
