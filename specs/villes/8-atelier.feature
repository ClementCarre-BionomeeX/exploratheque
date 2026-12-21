# language: fr
# Rayon Villes — le livre « Atelier des villes » (livre.html?l=villes/atelier).
# Code : rayons/villes/livres/atelier.js, rayons/villes/geo.js, rayons/villes/jeu.js, rayons/villes/carte.js.
#        commun/hypothese.js (« 🔬 Mon hypothèse »).
# Étapes : tests/specs-etapes/villes-*.mjs, labyrinthes-commun.mjs, commun-hypothese.mjs.

@navigateur
Fonctionnalité: Atelier des villes
  Ma carte à moi : je pose des villes et des fils, puis je lance les méthodes des autres livres dessus.

  Règle: Fabrique ta carte — l'outil 🏠 Villes ajoute, enlève et garde mes villes ; l'outil 🔌 Fils pose des fils

    Scénario: L'atelier s'ouvre sur la carte des 7 villes, sans fil
      Étant donné le livre « Atelier des villes » ouvert à la page « Fabrique ta carte »
      Alors la carte montre 7 villes
      Et la carte montre 0 fil
      Et les pastilles de la carte disent « 7 villes »
      Et les pastilles de la carte disent « 7 morceaux »

    Scénario: Toucher la grille ajoute une ville, toucher une ville l'enlève
      Étant donné le livre « Atelier des villes » ouvert à la page « Fabrique ta carte »
      Quand je touche le point (5 ; 1) de la grille de la carte
      Alors la carte montre 8 villes
      Et les pastilles de la carte disent « 8 villes »
      Quand je touche sur la carte la ville « H »
      Alors la carte montre 7 villes

    Scénario: Pas plus de 12 villes dans l'atelier
      Étant donné le livre « Atelier des villes » ouvert à la page « Fabrique ta carte »
      Quand je touche le point (1 ; 0) de la grille de la carte
      Et je touche le point (5 ; 1) de la grille de la carte
      Et je touche le point (5 ; 6) de la grille de la carte
      Et je touche le point (9 ; 5) de la grille de la carte
      Et je touche le point (1 ; 4) de la grille de la carte
      Alors la carte montre 12 villes
      Quand je touche le point (6 ; 2) de la grille de la carte
      Alors la bulle du livre dit « 12 villes au plus dans l'atelier. »
      Et la carte montre 12 villes

    Scénario: Avec l'outil 🔌 Fils, je relie des villes : les fils d'une boucle passent en rouge
      Étant donné le livre « Atelier des villes » ouvert à la page « Fabrique ta carte »
      Quand je touche l'outil « Fils » sous la carte
      Et je relie sur la carte les villes « A–B, B–F, A–F, F–G »
      Alors la carte montre 4 fils, dont 3 en rouge
      Et les pastilles de la carte disent « 4 fils »
      Et les pastilles de la carte disent « 4 morceaux »
      Et les pastilles de la carte disent « boucles »
      Et la carte montre 7 villes

    Scénario: Ma carte est gardée : je la retrouve en rouvrant l'atelier
      Étant donné le livre « Atelier des villes » ouvert à la page « Fabrique ta carte »
      Quand je touche le point (5 ; 1) de la grille de la carte
      Et je touche l'outil « Fils » sous la carte
      Et je relie sur la carte les villes « A–H »
      Et je recharge la page
      Et je tourne les pages jusqu'à « Fabrique ta carte »
      Alors la carte montre 8 villes
      Et la carte montre 1 fil

    Scénario: Le saboteur de l'atelier met aussi une ville en panne
      Étant donné le livre « Atelier des villes » ouvert à la page « Fabrique ta carte »
      Quand je touche l'outil « Fils » sous la carte
      Et je relie sur la carte les villes « A–B, B–C, C–D »
      Et je touche l'outil « Saboteur » sous la carte
      Alors les pastilles de la carte disent « 3 fils indispensables »
      Quand je touche sur la carte la ville « B »
      Alors les pastilles de la carte disent « coupée »

    # CONSTATS labyrinthes n° 6 : les villes E, F, G, qui n'avaient déjà aucun fil, sont comptées elles aussi comme « coupées ».
    @bug
    Scénario: Défaut : couper le fil C–D annonce « 4 villes coupées ! », en comptant les villes qui n'avaient aucun fil
      Étant donné le livre « Atelier des villes » ouvert à la page « Fabrique ta carte »
      Quand je touche l'outil « Fils » sous la carte
      Et je relie sur la carte les villes « A–B, B–C, C–D »
      Et je touche l'outil « Saboteur » sous la carte
      Et je touche sur la carte la ville « B »
      Et je touche sur la carte le fil « C–D »
      Alors les pastilles de la carte disent « 4 villes coupées ! »

  Règle: Les méthodes, sur ta carte — chaque bouton lance une méthode des autres livres, ou dit ce qui manque

    Scénario: « Le plus court ? » juge mon réseau et annonce la longueur du plus court
      Étant donné le livre « Atelier des villes » ouvert à la page « Les méthodes, sur ta carte »
      Quand je touche l'outil « Le plus court ? » sous la carte
      Alors la bulle du livre dit « Ton réseau n'est pas tout relié (7 morceaux). Le réseau le plus court fait 22,8 km. »
      Quand je relie sur la carte les villes « A–B, C–D, C–F, E–F, B–C, F–G »
      Et je touche l'outil « Le plus court ? » sous la carte
      Alors la bulle du livre dit « 22,8 km : c'est le réseau le plus court ! »
      Quand je relie sur la carte les villes « A–E »
      Et je touche l'outil « Le plus court ? » sous la carte
      Alors la bulle du livre dit « Il y a une boucle : un fil est de trop. Le réseau le plus court fait 22,8 km. »

    Scénario: « 👪 Familles » lance le film de Kruskal sur ma carte, jusqu'au réseau le plus court
      Étant donné le livre « Atelier des villes » ouvert à la page « Les méthodes, sur ta carte »
      Alors aucun film n'est lancé sous la carte
      Quand je touche l'outil « Familles (Kruskal) » sous la carte
      Alors la bulle du livre dit « Au départ, aucun fil. Chaque ville est seule dans sa famille : 7 villes, 7 familles. »
      Quand je touche « ⏭ » dans le film de la carte
      Alors la bulle du livre dit « Une seule famille : tout est relié, avec 6 fils (villes − 1). Total : 22,8 km. C'est le réseau le plus court possible. »
      Et la carte montre 6 fils

    Scénario: « 🟠 Tache » (Prim) arrive au même total que les familles
      Étant donné le livre « Atelier des villes » ouvert à la page « Les méthodes, sur ta carte »
      Quand je touche l'outil « Tache (Prim) » sous la carte
      Alors la bulle du livre dit « La tache part de A. Elle va grandir ville par ville. »
      Et le compteur du film de la carte affiche « 1 / 8 »
      Quand je touche « ⏭ » dans le film de la carte
      Alors la bulle du livre dit « La tache a recouvert toutes les villes, avec 6 fils. Total : 22,8 km. »

    Scénario: L'onde et le crayon ont besoin de fils
      Étant donné le livre « Atelier des villes » ouvert à la page « Les méthodes, sur ta carte »
      Quand je touche l'outil « Onde (Dijkstra) » sous la carte
      Alors la bulle du livre dit « L'onde roule sur tes fils (ce sont les routes). Pose d'abord des fils avec l'outil 🔌 Fils. »
      Quand je touche l'outil « Sans lever le crayon ? » sous la carte
      Alors la bulle du livre dit « Pose d'abord des fils. »

    Scénario: L'onde de l'atelier roule sur mes fils, d'une ville à une autre
      Étant donné le livre « Atelier des villes » ouvert à la page « Les méthodes, sur ta carte »
      Quand je touche l'outil « Fils » sous la carte
      Et je relie sur la carte les villes « A–B, B–C »
      Et je touche l'outil « Onde (Dijkstra) » sous la carte
      Alors la bulle du livre dit « Touche la ville de départ, puis la ville d'arrivée. L'onde ne roule que sur tes fils. »
      Quand je touche sur la carte, dans l'ordre, les villes « A, G »
      Alors la bulle du livre dit « G n'est pas reliée à A : l'onde ne l'atteindra jamais. »

    Scénario: « Sans lever le crayon ? » compte les villes impaires de mon réseau
      Étant donné le livre « Atelier des villes » ouvert à la page « Les méthodes, sur ta carte »
      Quand je touche l'outil « Fils » sous la carte
      Et je relie sur la carte les villes « A–B, B–C »
      Et je touche l'outil « Sans lever le crayon ? » sous la carte
      Alors la bulle du livre dit « 2 villes impaires : possible, en partant d'une ville impaire »
      Quand je relie sur la carte les villes « F–G »
      Et je touche l'outil « Sans lever le crayon ? » sous la carte
      Alors la bulle du livre dit « Tes fils ne sont pas tous reliés : impossible de tout tracer d'un seul trait. »

    Scénario: Le meilleur tour et le réseau solide, comparés aux méthodes simples
      Étant donné le livre « Atelier des villes » ouvert à la page « Les méthodes, sur ta carte »
      Quand je touche l'outil « Meilleur tour » sous la carte
      Alors la bulle du livre dit « Le meilleur tour fait 28,1 km. Le plus proche voisin (depuis A) fait 28,1 km. »
      Quand je touche l'outil « Réseau solide » sous la carte
      Alors la bulle du livre dit « Méthode simple : 31,7 km. Le vrai meilleur (en essayant tout) : 28,1 km. La méthode simple n'est pas parfaite ici ! »

    Scénario: Avec une seule ville, les méthodes demandent d'abord des villes
      Étant donné le livre « Atelier des villes » ouvert à la page « Les méthodes, sur ta carte »
      Quand je touche sur la carte, dans l'ordre, les villes « A, A, A, A, A, A »
      Alors la carte montre 1 ville
      Quand je touche l'outil « Familles (Kruskal) » sous la carte
      Alors la bulle du livre dit « Il faut au moins 2 villes. Choisis l'outil 🏠 Villes et touche la grille. »
      Et aucun film n'est lancé sous la carte
      Quand je touche l'outil « Plus proche voisin » sous la carte
      Alors la bulle du livre dit « Il faut au moins 3 villes. »
