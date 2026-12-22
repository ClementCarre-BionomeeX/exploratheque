# language: fr
# Rayon Labyrinthes — l'atelier à blocs (livre « labyrinthes/atelier-blocs »).
# Code : rayons/labyrinthes/blocs/atelier.js (l'atelier), interprete.js (le moteur), programmes/ (les 10 méthodes officielles),
#        livres/atelier-blocs.js (les pages, les paris et les défis), commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/ateliers.mjs, labyrinthes-blocs.mjs, labyrinthes-commun.mjs, commun-hypothese.mjs.
# Depuis le 19/12 (« hypothèse d'abord, réponse ensuite »), il n'y a plus de bouton « ✔ Vérifie mon programme » :
# on prédit d'abord sur combien de labyrinthes le programme réussira, et c'est le verrou du pari qui lance les essais.

@navigateur
Fonctionnalité: Fabriquer des labyrinthes avec des blocs
  L'enfant assemble des blocs façon Scratch (« pour chaque case », « si la pièce dit pile », « casser le mur… »)
  puis fait tourner son programme sur une grille. Le juge dit si le labyrinthe obtenu est parfait :
  tout est relié, et il n'y a aucune boucle.

  Scénario: Un programme officiel s'ouvre par son adresse, en blocs
    Étant donné l'atelier à blocs des labyrinthes ouvert avec la méthode « Le fil d'Ariane »
    Alors le programme est chargé en plus de 6 blocs
    Et la bulle du livre dit « écrit en blocs »

  Plan du scénario: Les méthodes officielles donnent un labyrinthe parfait
    Étant donné l'atelier à blocs des labyrinthes ouvert avec la méthode « <methode> »
    Quand la vitesse est mise au plus rapide et je touche « ▶ Lecture »
    Alors le juge dit que le labyrinthe est parfait
    Et la bulle du livre dit « Bravo, ton labyrinthe est parfait ! »

    Exemples:
      | methode         |
      | Le fil d'Ariane |
      | L'arbre binaire |

  Scénario: Le pas à pas avance d'une étape et allume le bloc en cours
    Étant donné l'atelier à blocs des labyrinthes ouvert avec la méthode « Le fil d'Ariane »
    Quand je touche le bouton « ⏹ Recommencer »
    Et je touche 5 fois le bouton « ⏭ Pas à pas »
    Alors l'atelier a fait 5 étapes
    Et un bloc est allumé dans le programme

  Scénario: Aucun bloc n'a de petit trou rond
    Étant donné l'atelier à blocs des labyrinthes ouvert
    Alors aucun bloc, ni du programme ni de la réserve, n'a de petit trou rond à remplir

  Règle: Avant de voir tourner un programme, je parie sur ce qu'il fera

    Scénario: Le programme qui ne s'arrête jamais attend mon pari, puis il est arrêté gentiment
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Lecture, vitesse et juge »
      Alors mon hypothèse demande « Ce programme s'arrêtera-t-il tout seul ? »
      Et mon hypothèse rappelle « Une case devient « visitée » seulement quand un bloc la marque. »
      Et le bouton « Relance-le » du texte est encore caché
      Quand je choisis la carte « Non, jamais » de mon hypothèse
      Et je choisis la raison « Aucun bloc ne marque de case : la condition reste vraie »
      Et je verrouille mon hypothèse
      Alors l'atelier finit par s'arrêter tout seul
      Et la bulle du livre dit « il tourne en rond sans rien changer sur le plateau »
      Et la comparaison de mon hypothèse dit « Ton hypothèse : Non, jamais. C'est bien ce qui se passe ! »
      Et le bouton « Relance-le » du texte est maintenant visible

    Scénario: Après le pari, « Relance-le » rejoue le programme qui tourne en rond
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Lecture, vitesse et juge »
      Quand je choisis la carte « Oui, il s'arrête » de mon hypothèse
      Et je verrouille mon hypothèse
      Alors l'atelier finit par s'arrêter tout seul
      Et la comparaison de mon hypothèse dit « Une surprise »
      Quand je touche le bouton « ⏹ Recommencer »
      Et je touche le bouton « Relance-le »
      Alors l'atelier finit par s'arrêter tout seul
      Et la bulle du livre dit « Ce n'est pas grave, ça arrive à tous les programmeurs ! »

  Règle: Un défi se vérifie en verrouillant une prédiction, sur 5 hasards différents

    Scénario: Défi 1, jamais vers l'ouest : le fil d'Ariane rate partout, l'arbre binaire réussit partout
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Défi 1 : jamais vers l'ouest »
      Alors mon hypothèse demande « Je vais lancer ton programme 5 fois, avec des hasards différents. Combien de labyrinthes parfaits, sans un seul pas vers l'ouest ? »
      Quand la méthode « Le fil d'Ariane » est chargée, sur une grille 5 × 5
      Et j'écris « 5 » comme hypothèse
      Et je choisis la raison « Je l'ai regardé tourner une fois et ça a marché »
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Le pion a fait un pas vers l'ouest »
      Et la comparaison de mon hypothèse dit « Le premier labyrinthe raté est montré à droite, et la bulle dit ce qui s'est passé. »
      Et la règle rappelée sous la comparaison dit « Un essai ne prouve rien : le hasard change à chaque lancement. »
      Et le plateau de l'atelier à blocs montre la flèche du pas vers l'ouest
      Et le défi de la page « Défi 1 : jamais vers l'ouest » n'est pas noté réussi dans le livre
      Quand je touche le bouton « ↺ Nouveau pari pour une nouvelle version »
      Et la méthode « L'arbre binaire » est chargée, sur une grille 5 × 5
      Et j'écris « 5 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Bravo ! Le pion n'a jamais fait un pas vers l'ouest, et tous les labyrinthes sont parfaits. »
      Et la comparaison de mon hypothèse dit « Réussi partout : ton programme tient sa promesse. »
      Et le défi de la page « Défi 1 : jamais vers l'ouest » est noté réussi dans le livre

    Scénario: Défi 2, 5 blocs au plus : un programme trop long ne laisse pas verrouiller le pari
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Défi 2 : 5 blocs au plus »
      Quand la méthode « Le fil d'Ariane » est chargée, sur une grille 5 × 5
      Et j'écris « 5 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Ton programme a 9 blocs (sans compter 🏁). Il en faut 5 au plus. »
      Et mon hypothèse attend toujours d'être verrouillée
      Et le défi de la page « Défi 2 : 5 blocs au plus » n'est pas noté réussi dans le livre

    Scénario: Défi 2, 5 blocs au plus : un programme court mais faux, puis un programme court et juste
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Défi 2 : 5 blocs au plus »
      Quand le programme « aller au hasard, puis répéter 3 fois : avancer vers l'est » est chargé, sur une grille 5 × 5
      Et j'écris « 0 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Pas encore ! J'ai essayé ton programme sur une grille 5 × 5, avec plusieurs hasards différents. »
      Et la bulle du livre dit « Le labyrinthe n'est pas tout relié »
      Et la comparaison de mon hypothèse dit « Le résultat : 0 labyrinthe »
      Et le défi de la page « Défi 2 : 5 blocs au plus » n'est pas noté réussi dans le livre
      Quand je touche le bouton « ↺ Nouveau pari pour une nouvelle version »
      Et le programme « marquer, puis tant qu'il reste des cases non visitées : aller en une case visitée, avancer vers un voisin non visité » est chargé, sur une grille 5 × 5
      Et j'écris « 5 » comme hypothèse
      Et je choisis la raison « Mon programme suit une règle qui marche quels que soient les dés »
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Bravo ! Avec seulement 4 blocs, ton programme fait des labyrinthes parfaits. »
      Et la comparaison de mon hypothèse dit « Réussi partout : ton programme tient sa promesse. »
      Et le défi de la page « Défi 2 : 5 blocs au plus » est noté réussi dans le livre

    Scénario: Défi 3, réparer la promenade qui fait des boucles
      Étant donné l'atelier à blocs des labyrinthes ouvert à la page « Défi 3 : répare ce programme »
      Quand je touche le bouton « Montre-moi le programme »
      Et l'atelier est mis en pause
      Et j'écris « 5 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « boucles (cases en rouge) »
      Et le plateau de l'atelier à blocs montre des cases en rouge
      Et la comparaison de mon hypothèse dit « Le premier labyrinthe raté est montré à droite »
      Et le défi de la page « Défi 3 : répare ce programme » n'est pas noté réussi dans le livre
      Quand je touche le bouton « ↺ Nouveau pari pour une nouvelle version »
      Et le programme « aller au départ, marquer, puis tant qu'il reste des cases non visitées : aller en un voisin, et si la case n'est pas visitée : casser le mur vers la case d'avant, marquer » est chargé, sur une grille 5 × 5
      Et j'écris « 5 » comme hypothèse
      Et je verrouille mon hypothèse
      Alors la bulle du livre dit « Bravo, programme réparé ! Plus aucune boucle : tous les labyrinthes sont parfaits. »
      Et le défi de la page « Défi 3 : répare ce programme » est noté réussi dans le livre
