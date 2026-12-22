# language: fr
# Rayon Villes — les calculs derrière les huit livres, vérifiés sans navigateur sur les cartes d'exemple des livres.
# Code : rayons/villes/geo.js (dist, km, kruskal, prim, reseauMinBrut, echangeQuiRaccourcit, dijkstra, compterChemins,
#        nbTours, meilleurTour, plusProcheVoisin, decroiser, fermat, steiner, verdictEuler, cheminEuler,
#        filsIndispensables, reseauSolideBrut, reseauSolideSimple, villesCoupees), rayons/villes/donnees.js (les cartes).
# Étapes : tests/specs-etapes/villes-moteur.mjs.

Fonctionnalité: Les calculs du rayon Villes
  Ce que les livres affirment (« c'est le plus court », « personne ne peut faire mieux », « impossible ») repose sur ces calculs.

  Règle: Un fil se mesure à vol d'oiseau, arrondi au dixième de km (moteur, sans navigateur)

    Scénario: La diagonale d'un carreau, et le triangle 3-4-5
      Alors un fil de 1 carreau en largeur et 1 carreau en hauteur mesure « 1,4 » km
      Et un fil de 3 carreaux en largeur et 4 carreaux en hauteur mesure « 5,0 » km
      Et un fil de 6 carreaux en largeur et 8 carreaux en hauteur mesure « 10,0 » km

  Règle: Relier — tout relié sans boucle, c'est toujours villes − 1 fils (moteur, sans navigateur)

    Scénario: Deux fils posés sur 7 villes laissent 5 morceaux, sans boucle
      Étant donné la carte des 7 villes à relier du rayon Villes
      Quand je pose sur cette carte les fils « A–B, B–C »
      Alors le réseau est en 5 morceaux
      Et 0 fil est sur une boucle

    Scénario: Un fil de trop ferme une boucle
      Étant donné la carte des 7 villes à relier du rayon Villes
      Quand je pose sur cette carte les fils « A–B, B–C, C–D, D–G, G–F, F–E, A–F »
      Alors le réseau est en 1 morceau
      Et 6 fils sont sur une boucle

  Règle: Le moins de fil — les familles et la tache trouvent le même total, et personne ne fait mieux (moteur, sans navigateur)

    Scénario: Sur la carte du livre, 6 fils pour 21,2 km, quelle que soit la méthode
      Étant donné la carte du réseau le plus court du rayon Villes
      Alors les familles (Kruskal) relient tout avec 6 fils, pour « 21,2 » km
      Et la tache (Prim), partie de n'importe quelle ville, arrive au même total « 21,2 » km
      Et essayer tous les réseaux ne trouve pas plus court que les familles
      Et aucun échange ne raccourcit le réseau des familles

    Scénario: Sur 20 cartes au hasard, les deux méthodes sont toujours d'accord
      Étant donné 20 cartes de 8 villes tirées au hasard
      Alors sur chaque carte, les familles et la tache trouvent le même total, avec villes − 1 fils

    Scénario: Une chaîne A, B, C… relie tout mais n'est pas la plus courte : les échanges la ramènent au minimum
      Étant donné la carte du réseau le plus court du rayon Villes
      Quand je pose sur cette carte les fils « A–B, B–C, C–D, D–E, E–F, F–G »
      Alors un échange raccourcit ce réseau : ajouter « B–E », enlever « C–D »
      Et d'échange en échange, ce réseau arrive à « 21,2 » km en 2 échanges

  Règle: Le chemin le plus court — l'onde passe les villes à l'encre de la plus proche à la plus lointaine (moteur, sans navigateur)

    Scénario: De A à I par les routes
      Étant donné le réseau de routes du livre « Le chemin le plus court »
      Alors l'onde (Dijkstra) trouve de A à I « 12,6 » km, par « A → C → E → F → I »
      Et les villes passent à l'encre dans l'ordre « A, C, B, E, D, F, G, H, I », de la plus proche à la plus lointaine
      Et il y a 18 chemins différents de A à I, et essayer tous les chemins donne la même longueur que l'onde

  Règle: Le grand tour — le nombre de tours explose, et le plus proche voisin n'est pas toujours le meilleur (moteur, sans navigateur)

    Scénario: Combien de tours ?
      Alors 5 villes donnent 12 tours différents
      Et 6 villes donnent 60 tours différents
      Et 12 villes donnent 19958400 tours différents

    Scénario: Sur la tournée du facteur, le plus proche voisin fait un peu trop
      Étant donné la carte de la tournée du facteur du rayon Villes
      Alors le meilleur tour fait « 26,3 » km et le plus proche voisin « 27,1 » km

    Scénario: Sur la carte piège, décroiser raccourcit le tour du voisin
      Étant donné la carte du piège du plus proche voisin du rayon Villes
      Alors décroiser le tour du voisin le raccourcit, sans jamais battre le meilleur tour

  Règle: Le carrefour — au meilleur endroit, les fils font des angles de 120° (moteur, sans navigateur)

    Scénario: Trois villes en triangle
      Étant donné la carte des trois villes en triangle du rayon Villes
      Alors le meilleur carrefour donne « 12,0 » km au lieu de « 12,9 » km, et ses trois fils font des angles de 120°

    Scénario: Quatre villes en carré
      Étant donné la carte des quatre villes en carré du rayon Villes
      Alors deux carrefours donnent « 16,4 » km au lieu de « 18,0 » km

  Règle: Sans lever le crayon — 0 ou 2 points impairs, sinon c'est impossible (moteur, sans navigateur)

    Scénario: Les ponts de Königsberg : 4 points impairs
      Étant donné le dessin « Les ponts de Königsberg » du livre « Tracer sans lever le crayon »
      Alors ce dessin a 4 points impairs : « impossible »
      Et aucun trajet ne passe une fois par chaque route

    Scénario: La maison : 2 points impairs
      Étant donné le dessin « La maison » du livre « Tracer sans lever le crayon »
      Alors ce dessin a 2 points impairs : « possible, de l'un à l'autre »
      Et un trajet passe une fois et une seule par chaque route

    Scénario: L'étoile : aucun point impair
      Étant donné le dessin « L'étoile » du livre « Tracer sans lever le crayon »
      Alors ce dessin a 0 point impair : « possible, en revenant au départ »
      Et un trajet passe une fois et une seule par chaque route

  Règle: La panne — sans boucle tout fil est indispensable ; le réseau solide le moins cher se trouve en essayant tout (moteur, sans navigateur)

    Scénario: Sur la carte du saboteur
      Étant donné la carte du saboteur du rayon Villes
      Alors dans le réseau le plus court, les 6 fils sont tous indispensables
      Et le réseau solide le moins cher a 7 fils et fait « 27,4 » km ; la méthode simple en fait « 31,5 »

    Scénario: Couper un fil d'un réseau sans boucle isole les villes du petit côté
      Étant donné la carte du saboteur du rayon Villes
      Quand je pose sur cette carte les fils « F–G, E–F, A–B, A–D, B–C, B–E »
      Alors avec ces fils, couper « A–B » isole 2 villes
